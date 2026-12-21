#!/usr/bin/env node
/**
 * 产物自洽巡检（P2-1 / S2，审计建议）：对 dist/ 做四类断言，违规即退出非零。
 * 在 CI 的 build:weapp 之后运行；把审计期靠仓库外临时脚本做的检查固化下来。
 *
 * 1. 包体：主包 ≤ 1.5MB（红线）、总包 ≤ 6MB（微信硬线）
 * 2. 页面闭环：app.json 声明的页面在产物中齐备（js + wxml）；主包 pages/ 下
 *    不允许出现声明之外的页面级文件（共享 chunk 在子包 sub-common 下，不误报）
 * 3. 禁用模式：dist *.js 无 `process.`；*.wxss 无 `@supports` / `color-mix(` /
 *    空格斜杠 rgba（WXSS 硬约束，AGENTS.md / D19/D20/D38/D41/D45/D47）
 * 4. custom-tab-bar：wxss 无 `var(`（D19：CSS 变量不可达，关键视觉必须 tsx 内联）
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ROOT = process.cwd();
const DIST = join(ROOT, "dist");
const SUBPKG_ROOTS = ["pagesA", "pagesB"];
const MAIN_BUDGET = 1.5 * 1024 * 1024;
const TOTAL_BUDGET = 6 * 1024 * 1024;

const failures = [];
const check = (ok, message) => {
  if (!ok) failures.push(message);
};

if (!statSync(DIST, { throwIfNoEntry: false })?.isDirectory()) {
  console.error("[test:dist] dist/ 不存在，请先 pnpm build:weapp");
  process.exit(1);
}

/** 递归收集文件（相对 dist 的 posix 路径 + 字节数） */
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else out.push({ rel: relative(DIST, full).split(sep).join("/"), bytes: st.size });
  }
  return out;
}
const files = walk(DIST);

/* 1. 包体 */
const isSubpkg = rel => SUBPKG_ROOTS.some(r => rel === r || rel.startsWith(r + "/"));
const mainBytes = files.filter(f => !isSubpkg(f.rel)).reduce((a, f) => a + f.bytes, 0);
const totalBytes = files.reduce((a, f) => a + f.bytes, 0);
check(mainBytes <= MAIN_BUDGET, `主包 ${(mainBytes / 1024).toFixed(1)}KB 超红线 1.5MB`);
check(totalBytes <= TOTAL_BUDGET, `总包 ${(totalBytes / 1024).toFixed(1)}KB 超微信硬线 6MB`);

/* 2. 页面闭环（以构建产物 app.json 为准 = 声明的实际落盘形态） */
const appJson = JSON.parse(readFileSync(join(DIST, "app.json"), "utf8"));
const declared = [
  ...appJson.pages.map(p => p),
  ...(appJson.subPackages ?? []).flatMap(sp => sp.pages.map(p => `${sp.root}/${p}`)),
];
for (const page of declared) {
  for (const ext of [".js", ".wxml"]) {
    const exists = files.some(f => f.rel === page + ext);
    check(exists, `声明页面缺产物：${page}${ext}`);
  }
}
// 主包反向闭环：pages/ 下的页面级 js 必须都在声明内（排除子包与共享 chunk 目录）
const declaredSet = new Set(declared);
for (const f of files) {
  if (!f.rel.startsWith("pages/") || !f.rel.endsWith(".js")) continue;
  const depth = f.rel.split("/").length;
  if (depth !== 3) continue; // pages/<name>/<file>.js 才是页面级；共享 chunk 略深
  const pagePath = f.rel.replace(/\.js$/, "");
  check(declaredSet.has(pagePath), `产物存在未声明页面：${f.rel}`);
}
// tabBar 自定义：list 项必须在主包 pages 声明内
for (const item of appJson.tabBar?.list ?? []) {
  check(declaredSet.has(item.pagePath), `tabBar 项未声明：${item.pagePath}`);
}

/* 3. 禁用模式 */
const JS_FORBIDDEN = [/process\./];
const WXSS_FORBIDDEN = [/@supports/, /color-mix\(/, /rgba?\([^)]*\s\/\s[^)]*\)/];
for (const f of files) {
  if (f.rel.endsWith(".js")) {
    const src = readFileSync(join(DIST, f.rel), "utf8");
    for (const re of JS_FORBIDDEN) {
      if (re.test(src)) failures.push(`dist/${f.rel} 命中禁用模式 ${re}（js）`);
    }
  }
  if (f.rel.endsWith(".wxss")) {
    const src = readFileSync(join(DIST, f.rel), "utf8");
    for (const re of WXSS_FORBIDDEN) {
      if (re.test(src)) failures.push(`dist/${f.rel} 命中禁用模式 ${re}（wxss）`);
    }
  }
}

/* 4. custom-tab-bar 无 var( */
const tabbarWxss = files.filter(f => f.rel.startsWith("custom-tab-bar/") && f.rel.endsWith(".wxss"));
for (const f of tabbarWxss) {
  const src = readFileSync(join(DIST, f.rel), "utf8");
  if (/var\(/.test(src)) failures.push(`dist/${f.rel} 含 var(（D19：custom-tab-bar 内 CSS 变量不可达）`);
}

/* 结果 */
const fmt = b => (b / 1024).toFixed(1);
console.log(`[test:dist] 主包 ${fmt(mainBytes)}KB / 总包 ${fmt(totalBytes)}KB / 页面 ${declared.length} 个 / 文件 ${files.length} 个`);
if (failures.length > 0) {
  console.error(`[test:dist] ${failures.length} 项违规：`);
  for (const m of failures) console.error("  ✗ " + m);
  process.exit(1);
}
console.log("[test:dist] 全部通过");
