import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const ROOT = process.cwd();
const tokensCss = readFileSync(
  path.join(ROOT, "src/styles/tokens.css"),
  "utf8",
);
const lightCss = readFileSync(
  path.join(ROOT, "public/giscus/giscus-light.css"),
  "utf8",
);
const darkCss = readFileSync(
  path.join(ROOT, "public/giscus/giscus-dark.css"),
  "utf8",
);

function blockOf(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`${escaped}\\s*\\{([\\s\\S]*?)\\}`));
  assert.ok(match, `缺少选择器 ${selector}`);
  return match[1];
}

function readCustomProperties(block: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const match of block.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
    map.set(`--${match[1]}`, match[2].replace(/\s+/g, " ").trim());
  }
  return map;
}

const tokenLight = readCustomProperties(blockOf(tokensCss, ":root"));
const tokenDark = readCustomProperties(
  blockOf(tokensCss, 'html[data-theme="dark"]'),
);
const giscusLight = readCustomProperties(blockOf(lightCss, ":root"));
const giscusDark = readCustomProperties(blockOf(darkCss, ":root"));

const MIRRORED: Array<[string, string]> = [
  ["--g-bg", "--background"],
  ["--g-fg", "--foreground"],
  ["--g-muted-fg", "--foreground-soft"],
  ["--g-faint-fg", "--muted-foreground"],
  ["--g-accent", "--accent"],
  ["--g-accent-soft", "--accent-soft"],
  ["--g-border", "--border"],
  ["--g-border-strong", "--border-strong"],
  ["--g-card", "--surface"],
  ["--g-card-hover", "--surface-subtle"],
];

const DERIVED: Array<[string, string]> = [
  ["--g-border-soft", "color-mix(in srgb, var(--g-border) 60%, transparent)"],
  ["--g-control", "color-mix(in srgb, var(--g-fg) 6%, transparent)"],
  ["--g-control-hover", "var(--g-accent-soft)"],
  ["--g-shadow", "none"],
  ["--g-radius", "12px"],
  ["--g-radius-sm", "8px"],
];

const PRIMER_MAPPING: Array<[string, string]> = [
  ["--color-canvas-default", "transparent"],
  ["--color-canvas-inset", "transparent"],
  ["--color-canvas-overlay", "var(--g-card)"],
  ["--color-border-default", "var(--g-border)"],
  ["--color-border-muted", "var(--g-border)"],
  ["--color-fg-default", "var(--g-fg)"],
  ["--color-fg-muted", "var(--g-muted-fg)"],
  ["--color-accent-fg", "var(--g-accent)"],
  ["--color-accent-emphasis", "var(--g-accent)"],
  ["--color-accent-muted", "var(--g-accent-soft)"],
  ["--color-accent-subtle", "var(--g-accent-soft)"],
  ["--color-btn-outline-border", "var(--g-border-strong)"],
];

const OLD_PALETTE = [
  "#f5f5f3",
  "#353538",
  "#0b0b0b",
  "#24272c",
  "#2a2d33",
  "#1158d1",
  "#008fec",
  "#7cadff",
  "#2264e3",
  "rgba(53, 53, 56",
  "rgba(246, 247, 248",
  "rgba(17, 88, 209",
  "rgba(0, 143, 236",
  "rgba(124, 173, 255",
];

for (const [name, giscus, tokens] of [
  ["light", giscusLight, tokenLight],
  ["dark", giscusDark, tokenDark],
] as const) {
  describe(`giscus ${name} 主题 CSS`, () => {
    it("10 个 --g-* 与 tokens.css 对应 token 一致", () => {
      for (const [giscusVar, tokenVar] of MIRRORED) {
        assert.equal(
          giscus.get(giscusVar),
          tokens.get(tokenVar),
          `${giscusVar} 应等于 ${tokenVar}`,
        );
      }
    });

    it("派生变量与固定值符合约定", () => {
      for (const [giscusVar, expected] of DERIVED) {
        assert.equal(giscus.get(giscusVar), expected, giscusVar);
      }
    });

    it("Primer 变量映射符合 ui-spec §5.5 表", () => {
      for (const [primerVar, expected] of PRIMER_MAPPING) {
        assert.equal(giscus.get(primerVar), expected, primerVar);
      }
    });

    it("声明 color-scheme", () => {
      assert.match(
        blockOf(name === "light" ? lightCss : darkCss, ":root"),
        new RegExp(`color-scheme:\\s*${name}\\s*;`),
      );
    });

    it("经 @import 引用站点 Maple Mono CN 字体并带同步的回退 @font-face", () => {
      const css = name === "light" ? lightCss : darkCss;
      assert.ok(
        css.includes('@import url("/fonts/maple-mono-cn/maple-mono-cn.css");'),
      );
      assert.ok(css.includes('font-family: "Maple Fallback Cascadia";'));
      assert.ok(css.includes('font-family: "Maple Fallback Consolas";'));
      assert.ok(css.includes('font-family: "Maple Fallback CJK";'));
      assert.ok(css.includes("size-adjust: 120%;"));
    });

    it("不含旧调色板、wotfard 与旧字体目录", () => {
      const css = (name === "light" ? lightCss : darkCss).toLowerCase();
      for (const legacy of OLD_PALETTE) {
        assert.equal(css.includes(legacy), false, `仍包含 ${legacy}`);
      }
      assert.equal(css.includes("wotfard"), false, "仍包含 wotfard");
      assert.equal(css.includes("/giscus/fonts/"), false, "仍引用旧字体目录");
    });

    it("没有非 none 的 box-shadow，也没有 box-shadow 过渡", () => {
      const css = name === "light" ? lightCss : darkCss;
      const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");
      for (const match of stripped.matchAll(/box-shadow\s*:\s*([^;]+);/g)) {
        assert.match(
          match[1].replace(/\s+/g, " ").trim(),
          /^none(\s*!important)?$/,
          `box-shadow 非 none：${match[1]}`,
        );
      }
      assert.equal(
        /transition(?:-property)?\s*:[^;]*box-shadow/.test(stripped),
        false,
        "transition 仍包含 box-shadow",
      );
    });

    it("过渡显式列属性并带减少动态兜底", () => {
      const css = name === "light" ? lightCss : darkCss;
      const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");
      assert.equal(
        /transition\s*:\s*all\b/.test(stripped),
        false,
        "出现 transition: all",
      );
      assert.ok(stripped.includes("@media (prefers-reduced-motion: reduce)"));
      assert.ok(stripped.includes("@media (hover: hover)"));
    });
  });
}
