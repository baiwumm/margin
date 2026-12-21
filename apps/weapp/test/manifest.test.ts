import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  DEFAULT_BASE,
  checkForUpdate,
  currentBase,
  loadLocalManifest,
  resetManifestState,
} from "@/services/api/manifest";
import {
  enforceWaterMark,
  getWaterLevel,
  readCache,
  writeCache,
  resetMemoryCache,
} from "@/services/cache";
import { setPlatformAdapter } from "@/services/platform";
import type { Manifest } from "@/types/api";
import { MockPlatform } from "./helpers/mock-platform.ts";


let mp: MockPlatform;

function makeManifest(buildId: string): Manifest {
  return {
    schemaVersion: 1,
    buildId,
    generatedAt: "2026-09-29T00:00:00Z",
    assetBase: "https://www.baiwumm.com",
    site: { title: "Margin", author: "白雾茫茫丶", desc: "边白" },
    counts: { posts: 74, galleries: 3, moments: 9, tags: 62, images: 246 },
    resources: [],
    searchIndex: {
      titlesPath: "/api/v1/search/titles.json",
      titlesHash: "h1",
      termsPath: "/api/v1/search/terms.json",
      termsHash: "h2",
      termsMinChars: 2,
      strategy: "bigram",
    },
  };
}

const MANIFEST_URL = `${DEFAULT_BASE}/api/v1/manifest.json`;

beforeEach(() => {
  mp = new MockPlatform();
  setPlatformAdapter(mp.adapter);
  resetMemoryCache();
  resetManifestState();
});

describe("manifest 流程（api-contract §7 启动三步）", () => {
  it("bootstrap：currentBase = DEFAULT_BASE；本地无 manifest → loadLocalManifest null", async () => {
    expect(currentBase()).toBe(DEFAULT_BASE);
    expect(await loadLocalManifest()).toBe(null);
  });

  it("200 → 存 manifest + etag；buildId 变 → 标记 changed（旧键由集合层写新后清，D84/a）", async () => {
    mp.storage.set("manifest", JSON.stringify(mp.envelope(makeManifest("bOld"))));
    mp.storage.set("api:site:bOld", "old-envelope");
    mp.json(MANIFEST_URL, mp.envelope(makeManifest("bNew")), '"etag-1"');

    const res = await checkForUpdate();
    expect(res).toMatchObject({ ok: true, changed: true, buildId: "bNew" });
    // D84/a：manifest 步不再删旧键——部署沿断网时旧键仍在服务
    expect(mp.storage.has("api:site:bOld")).toBe(true);
    expect(mp.storage.get("manifest:etag")).toBe('"etag-1"');
    // base 更新后仍指向同一 host
    expect(currentBase()).toBe("https://www.baiwumm.com");
  });

  it("304 → changed: false", async () => {
    // 先放本地 manifest + etag
    const m1 = makeManifest("b1");
    mp.storage.set(
      "manifest",
      JSON.stringify(mp.envelope(m1))
    );
    mp.storage.set("manifest:etag", '"etag-1"');
    mp.route(MANIFEST_URL, opts =>
      opts.header?.["If-None-Match"] === '"etag-1"'
        ? { statusCode: 304, data: "", header: {} }
        : { statusCode: 500, data: "", header: {} }
    );
    const res = await checkForUpdate();
    expect(res).toMatchObject({ ok: true, changed: false });
  });

  it("网络失败 → ok: false（继续用本地缓存，失败模式好）", async () => {
    mp.route(MANIFEST_URL, () => new Error("timeout"));
    const res = await checkForUpdate();
    expect(res).toEqual({ ok: false });
  });

  it("生产运行时（无 process 全局）失败仍 resolve { ok: false } 而非 reject", async () => {
    // 回归 H2：catch 内引用 process（真机无此全局）会让失败分支抛错，
    // 若有人重新引入 process 引用，本用例会以 reject / TypeError 失败
    mp.route(MANIFEST_URL, () => new Error("timeout"));
    vi.stubGlobal("process", undefined);
    try {
      const res = await checkForUpdate();
      expect(res).toEqual({ ok: false });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("enforceWaterMark：>70% 水位触发主动淘汰（D84/b）", async () => {
    // limit 4MB：4 条 × 900KB ≈ 3.6MB ⇒ 水位 0.9 > 0.7
    mp.limitSizeKb = 4 * 1024;
    const chunk = "x".repeat(900 * 1024);
    for (const k of ["a", "b", "c", "d"]) {
      await writeCache("api:post-" + k + ":b1", chunk);
    }
    // 人为膨胀 LRU 元数据（模拟漂移）：4 × 1.2MB = 4.8MB > 4MB 预算
    const lru = JSON.parse((await readCache("api:lru")) ?? "{}");
    for (const k of Object.keys(lru)) lru[k].bytes = 1.2 * 1024 * 1024;
    await writeCache("api:lru", JSON.stringify(lru));

    const level = await getWaterLevel();
    expect(level.shouldEvict).toBe(true);
    await enforceWaterMark();
    // 最旧的 a 被主动淘汰（预算压回 4MB 内），最新的 d 保留
    expect(await readCache("api:post-a:b1")).toBe(null);
    expect(await readCache("api:post-d:b1")).toBeTruthy();
  });

  it("loadLocalManifest 从 storage 恢复（重启场景）", async () => {
    const m1 = makeManifest("b1");
    mp.storage.set("manifest", JSON.stringify(mp.envelope(m1)));
    const loaded = await loadLocalManifest();
    expect(loaded?.buildId).toBe("b1");
    expect(currentBase()).toBe("https://www.baiwumm.com");
  });

  it("形状守卫（D85 / S3）：manifest 结构不对 → ok:false，本地 manifest 不动", async () => {
    mp.storage.set("manifest", JSON.stringify(mp.envelope(makeManifest("bOld"))));
    // 200 但 data 缺 assetBase / site（结构坏）
    mp.json(MANIFEST_URL, mp.envelope({ buildId: "bBad" }));

    const res = await checkForUpdate();
    expect(res).toEqual({ ok: false });
    // cachedState 未被污染：loadLocalManifest 仍回 bOld
    const local = await loadLocalManifest();
    expect(local?.buildId).toBe("bOld");
  });
});
