/**
 * WXSS / 端上原语硬约束扫描（S4 / P2-3，AGENTS.md 硬约束 + D19/D20/D38/D41/D45/D47）。
 * 源码层固化审计期的临时扫描规则：src/ 与 custom-tab-bar 全量 scss + tab-bar tsx。
 * 产物层的同规则检查在 scripts/check-dist.mjs（test:dist），本测试防的是源头。
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = resolveRoot("src");
const TAB_BAR = resolveRoot("src/custom-tab-bar");

function resolveRoot(p: string): string {
  return join(__dirname, "..", p);
}

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const scssFiles = walk(SRC).filter(f => f.endsWith(".scss") || f.endsWith(".css"));
const tabbarTsx = walk(TAB_BAR).filter(f => f.endsWith(".tsx"));
const tabbarScss = walk(TAB_BAR).filter(f => f.endsWith(".scss") || f.endsWith(".css"));

/** 规则 = [名称, 正则, 适用文件集]；违例清单在断言消息里可读 */
type Rule = { name: string; re: RegExp; files: string[]; reason: string };
const rules: Rule[] = [
  {
    name: "no-at-supports",
    re: /@supports/,
    files: scssFiles,
    reason: "D20：@supports 不写，backdrop-filter 一律裸声明",
  },
  {
    name: "no-color-mix",
    re: /color-mix\(/,
    files: scssFiles,
    reason: "D20：color-mix()/oklab 构建期预计算为固定值",
  },
  {
    name: "no-oklab",
    re: /oklab\(|oklch\(/,
    files: scssFiles,
    reason: "D20：oklab 构建期预计算为固定值",
  },
  {
    name: "rgba-comma-style",
    re: /rgba?\([^)]*\s\/\s[^)]*\)/,
    files: scssFiles,
    reason: "D19/D38：rgba 一律逗号写法（空格斜杠真机不可靠）",
  },
  {
    name: "no-universal-selector",
    re: /^\s*\*\s*[,{]/,
    files: scssFiles,
    reason: "D41：`*` 通配不写（显式书写）",
  },
  {
    name: "no-hover-variant",
    re: /:hover/,
    files: scssFiles,
    reason: "D45：hover 变体不写（按压态替代）",
  },
  {
    name: "no-var-in-tabbar",
    re: /var\(/,
    files: [...tabbarScss, ...tabbarTsx.filter(f => !f.endsWith(".ts"))].filter(f =>
      f.endsWith(".scss") || f.endsWith(".css") || f.endsWith(".tsx")
    ),
    reason: "D19：custom-tab-bar 内 WXSS 的 CSS 变量不可达，关键视觉全部 tsx 内联",
  },
];

describe("WXSS 硬约束源码扫描（S4）", () => {
  it("扫描面覆盖：src 下 scss ≥30 个、custom-tab-bar 文件齐备", () => {
    expect(scssFiles.length).toBeGreaterThanOrEqual(30);
    expect(tabbarTsx.length + tabbarScss.length).toBeGreaterThanOrEqual(2);
  });

  for (const rule of rules) {
    it(`规则 ${rule.name}：0 命中（${rule.reason}）`, () => {
      const violations: string[] = [];
      for (const file of rule.files) {
        const lines = readFileSync(file, "utf8").split("\n");
        lines.forEach((line, i) => {
          // 注释行不扫（规则说明文字本身会提到禁用词）
          const code = line.replace(/\/\/.*$/, "").replace(/^[^{]*\*{1,2}/, "");
          if (/^\s*\*|^\/\*|^\/\/|^\s*\/\*/.test(line)) return;
          if (rule.re.test(code)) {
            violations.push(
              `${relative(process.cwd(), file).split(sep).join("/")}:${i + 1}  ${line.trim().slice(0, 80)}`
            );
          }
        });
      }
      expect(violations).toEqual([]);
    });
  }
});
