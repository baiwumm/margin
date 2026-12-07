#!/usr/bin/env node
/**
 * 校验 infisical 注入的环境变量是否齐备（只打印键名与 set/MISSING，绝不输出值）。
 *
 *   pnpm secrets:check
 *   infisical run --env prod -- node scripts/check-env.mjs
 *
 * 必需键是构建期真的会用到、缺了就少内容的三个私有变量；`PUBLIC_*` 在 `astro.config.ts`
 * 的 env schema 里都是 optional，缺失只影响对应入口渲染（社交链接、Giscus、站点验证等）。
 * 退出码：全部存在 0；有缺失 1。
 */

/* eslint-disable no-console -- CLI 自检输出（同 scripts/check-links.mjs） */

const REQUIRED = ["GITHUB_TOKEN", "TOKEN_USAGE_ORIGIN", "TOKEN_USAGE_PAGE_TOKEN"];

const optional = [
  "PUBLIC_SOCIAL_GITHUB",
  "PUBLIC_SOCIAL_X",
  "PUBLIC_SOCIAL_LINKEDIN",
  "PUBLIC_SOCIAL_EMAIL",
  "PUBLIC_GISCUS_REPO",
  "PUBLIC_GISCUS_REPO_ID",
  "PUBLIC_GISCUS_CATEGORY",
  "PUBLIC_GISCUS_CATEGORY_ID",
  "PUBLIC_GOOGLE_SITE_VERIFICATION",
];

const isSet = (key) => Boolean(String(process.env[key] ?? "").trim());
const missing = REQUIRED.filter((key) => !isSet(key));

for (const key of REQUIRED) {
  console.log(`${isSet(key) ? "set    " : "MISSING"} ${key}`);
}
for (const key of optional) {
  console.log(`${isSet(key) ? "set    " : "-      "} ${key}（可选）`);
}

if (missing.length > 0) {
  console.error(`\n缺失 ${missing.length} 个必需键：${missing.join(", ")}`);
  console.error("检查：已 infisical login、目录已 infisical init、命令带了 --env prod。");
  process.exitCode = 1;
} else {
  console.log(`\n${REQUIRED.length} 个必需键全部已注入。`);
}
