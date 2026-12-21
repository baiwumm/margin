/**
 * routes ↔ app.config 一致性（S5 / P2-3）：
 * ① src/utils/routes.ts 声明的每个路由常量都出现在 app.config.ts 的 pages /
 *    subPackages / tabBar 声明内；
 * ② app.config.ts 声明的每个页面文件真实存在（.tsx）；
 * ③ 预加载的 preloadRule 引用的分包都在 subPackages 声明内。
 * 两头都是文本解析（与构建期同源），防止「路由常量指向未注册页面」与
 * 「声明页面无文件」两类断链。
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..");

/* ── app.config.ts 解析（Taro defineAppConfig 的 ts 源） ────────────── */
const configSrc = readFileSync(join(ROOT, "src/app.config.ts"), "utf8");

/** 顶层键锚定：行首恰好两空格缩进（内层数组缩进更深，不会误配） */
function extractStringArray(name: string): string[] {
  const re = new RegExp("\\n  " + name + ":\\s*\\[([^\\]]*)\\]");
  const m = re.exec(configSrc);
  if (!m) throw new Error(`app.config.ts 未找到顶层 ${name}`);
  return [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
}

function extractSubPackages(): { root: string; pages: string[] }[] {
  // 外层数组以行首两空格的 ], 收束（内层 pages 的 ] 缩进更深）
  const block = /\n  subPackages:\s*\[([\s\S]*?)\n  \],/.exec(configSrc);
  if (!block) throw new Error("app.config.ts 未找到 subPackages");
  const out: { root: string; pages: string[] }[] = [];
  const groupRe = /root:\s*["']([^"']+)["']\s*,\s*pages:\s*\[([^\]]*)\]/g;
  let m: RegExpExecArray | null;
  while ((m = groupRe.exec(block[1]))) {
    out.push({
      root: m[1],
      pages: [...m[2].matchAll(/["']([^"']+)["']/g)].map(x => x[1]),
    });
  }
  return out;
}

const mainPages = extractStringArray("pages");
const subPackages = extractSubPackages();
const allPages = [
  ...mainPages,
  ...subPackages.flatMap(sp => sp.pages.map(p => `${sp.root}/${p}`)),
];
const subpkgRoots = subPackages.map(sp => sp.root);

/* ── routes.ts 解析 ─────────────────────────────────────────────── */
const routesSrc = readFileSync(join(ROOT, "src/utils/routes.ts"), "utf8");
const routeValues = [...routesSrc.matchAll(/=\s*"([^"]+)"/g)].map(m => m[1]);

describe("routes ↔ app.config 一致性（S5）", () => {
  it("app.config 声明的每个页面文件真实存在（.tsx）", () => {
    const missing = allPages.filter(p => !existsSync(join(ROOT, "src", p + ".tsx")));
    expect(missing).toEqual([]);
  });

  it("routes.ts 的每个路由常量都在页面声明内（含无扩展名 tab 路径）", () => {
    const declaredSet = new Set(allPages);
    const bad = routeValues.filter(v => !declaredSet.has(v.replace(/^\//, "")));
    expect(bad).toEqual([]);
  });

  it("主包页面 ≥5（tab 声明齐备）且都在 pages/ 下", () => {
    expect(mainPages.length).toBeGreaterThanOrEqual(5);
    for (const p of mainPages) expect(p.startsWith("pages/")).toBe(true);
  });

  it("preloadRule 引用的分包都在 subPackages 声明内", () => {
    const ruleRe = /"(pages[^"]*)":\s*\{[^}]*"packages":\s*\[([^\]]*)\]/g;
    let m: RegExpExecArray | null;
    while ((m = ruleRe.exec(configSrc))) {
      for (const pkg of [...m[2].matchAll(/"([^"]+)"/g)].map(x => x[1])) {
        expect(subpkgRoots).toContain(pkg);
      }
    }
  });

  it("tabBar.list 的 pagePath 都在主包声明内", () => {
    // tabBar 的 list 项是对象字面量风格 pagePath: "…"，逐行提取
    const listLines = configSrc.split("\n").filter(l => /pagePath:\s*"/.test(l));
    const paths = listLines.map(l => /pagePath:\s*"([^"]+)"/.exec(l)![1]);
    expect(paths.length).toBe(mainPages.length);
    for (const p of paths) expect(mainPages).toContain(p);
  });
});
