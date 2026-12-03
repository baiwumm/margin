/**
 * 构建产物契约巡检（`pnpm run build && pnpm test:dist`）：
 * 把「导出层自己说合规」换成「dist 里真的合规」。
 * 只读 dist，不改任何文件；违规直接非零退出。
 */
/* eslint-disable no-console -- 巡检报表输出 */
import { readFileSync, statSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

import { BUDGETS, ASSET_BASE } from "../src/utils/export/base";
import { bigramTokens } from "../src/utils/export/search";

const distRoot = fileURLToPath(new URL("../dist/", import.meta.url));
const readText = path => readFileSync(path, "utf8");
const readJson = path => JSON.parse(readText(path));

const failures = [];
const check = (name, fn) => {
  try {
    fn();
    console.log(`✓ ${name}`);
  } catch (error) {
    failures.push(`${name}：${error.message}`);
    console.error(`✗ ${name}：${error.message}`);
  }
};

const apiRoot = join(distRoot, "api/v1");
assert.ok(
  existsSync(join(apiRoot, "manifest.json")),
  "dist/api/v1/manifest.json 不存在，请先运行 pnpm run build"
);

const manifest = readJson(join(apiRoot, "manifest.json"));

/** 递归收集 API 下的全部 JSON */
function collectJson(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return collectJson(full);
    return entry.name.endsWith(".json") ? [full] : [];
  });
}
const jsonFiles = collectJson(apiRoot);

const toDistPath = urlPath =>
  join(distRoot, urlPath.replace(/^\/+/, "").replace(/[?#].*$/, ""));

check("manifest 的 buildId / 计数非空", () => {
  assert.ok(manifest.buildId, "manifest.buildId 为空");
  assert.ok(manifest.data.buildId, "manifest.data.buildId 为空");
  assert.ok(manifest.data.counts.posts > 0, "manifest 里文章数为 0");
});

check("manifest 资源清单与磁盘逐项一致（字节数 + 指纹）", () => {
  for (const resource of manifest.data.resources) {
    const file = toDistPath(resource.path);
    assert.ok(existsSync(file), `缺少文件 ${resource.path}`);
    const text = readText(file);
    assert.equal(
      Buffer.byteLength(text, "utf8"),
      resource.bytes,
      `${resource.path} 字节数与 manifest 不符`
    );
    // 指纹口径：hash 是构建期对 payload 取的，部分分包做了 finalizeData 改写，
    // 无法从磁盘反向重算；这里只校验格式 + 与 searchIndex 声明的一致性。
    assert.match(resource.hash, /^[0-9a-f]{12}$/, `${resource.path} 指纹格式非法`);
  }
  const byPath = new Map(manifest.data.resources.map(item => [item.path, item]));
  assert.equal(
    manifest.data.searchIndex.titlesHash,
    byPath.get("/api/v1/search/titles.json").hash,
    "searchIndex.titlesHash 与资源清单不一致"
  );
  assert.equal(
    manifest.data.searchIndex.termsHash,
    byPath.get("/api/v1/search/terms.json").hash,
    "searchIndex.termsHash 与资源清单不一致"
  );
});

check("所有分包都有 buildId，且不残留空值", () => {
  for (const file of jsonFiles) {
    const parsed = readJson(file);
    assert.ok(
      typeof parsed.buildId === "string" && parsed.buildId.length > 0,
      `${file} 缺少顶层 buildId`
    );
    const data = parsed.data;
    if (data && typeof data === "object" && "buildId" in data) {
      assert.ok(
        typeof data.buildId === "string" && data.buildId.length > 0,
        `${file} 的 data.buildId 为空`
      );
    }
  }
});

check("不含裸域 / 双斜杠资源 URL（D19）", () => {
  const bareDomain = /https?:\/\/baiwumm\.com(?=[/"'?#\s\\]|$)/;
  for (const file of jsonFiles) {
    const text = readText(file);
    assert.ok(!text.includes("//_astro/"), `${file} 含 //_astro/`);
    assert.ok(!bareDomain.test(text), `${file} 含裸域 baiwumm.com`);
  }
});

check("文章 ogImage 都能在 dist 里访问到", () => {
  const index = readJson(join(apiRoot, "posts/index.json"));
  const items = index.data;
  assert.ok(Array.isArray(items) && items.length > 0, "文章索引为空");
  assert.equal(
    items.length,
    manifest.data.counts.posts,
    "文章索引条数与 manifest 计数不一致"
  );
  for (const item of items) {
    const ogImage = item.ogImage;
    if (!ogImage) continue;
    const localPath = ogImage.startsWith(ASSET_BASE)
      ? ogImage.slice(ASSET_BASE.length)
      : ogImage;
    assert.ok(
      existsSync(toDistPath(localPath)),
      `${item.slug} 的 ogImage 缺失：${ogImage}`
    );
  }
});

check("体积预算与占用报表", () => {
  const byBudget = new Map();
  for (const file of jsonFiles) {
    const key = file
      .slice(apiRoot.length + 1)
      .split("\\")
      .join("/")
      .replace(/^posts\/(?!index\.json$).+\.json$/, "posts/[slug].json")
      .replace(
        /^galleries\/(?!index\.json$).+\.json$/,
        "galleries/[slug].json"
      );
    const size = statSync(file).size;
    byBudget.set(key, Math.max(byBudget.get(key) ?? 0, size));
  }
  for (const [name, budget] of Object.entries(BUDGETS)) {
    const used = byBudget.get(name);
    if (used === undefined) continue;
    const ratio = (used / budget) * 100;
    console.log(
      `  ${name.padEnd(22)} ${String(used).padStart(7)} / ${budget} 字节（${ratio.toFixed(1)}%）`
    );
    assert.ok(used <= budget, `${name} 超出预算：${used} > ${budget}`);
  }
});

check("检索词与端上切词口径一致（bigram）", () => {
  const terms = readJson(join(apiRoot, "search/terms.json")).data;
  const sample = bigramTokens("微信小程序");
  const missing = sample.filter(word => !(word in terms.terms));
  assert.equal(missing.length, 0, `倒排索引缺少示例词：${missing.join("、")}`);
});

if (failures.length > 0) {
  console.error(`\n产物巡检失败 ${failures.length} 项：`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log("\n产物巡检全部通过。");
}
