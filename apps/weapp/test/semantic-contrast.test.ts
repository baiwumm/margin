/**
 * featured / gallery 语义色对比度回归（D81 / M1 / P1-2）：
 * 5 accent × 明暗 × featured/gallery 全组，以端上页面底色（浅 #f5f5f3 / 暗
 * #0b0b0b）计算 WCAG 相对亮度对比度，全部组合必须 ≥4.5:1（文字用途下限，
 * 高于 margin 口径的非文本 3:1，留余量）。
 * 令牌源 = src/styles/tokens.css 文本解析（与 CSS 同源，不手工维护第二份值）。
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(__dirname, "../src/styles/tokens.css"), "utf8");

const BG = { light: [245, 245, 243], dark: [11, 11, 11] };

function relLum([r, g, b]: number[]): number {
  const f = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrast(fg: number[], bg: number[]): number {
  const [l1, l2] = [relLum(fg), relLum(bg)].sort((a, b) => b - a);
  return (l1 + 0.05) / (l2 + 0.05);
}

function hexToRgb(hex: string): number[] {
  return [0, 2, 4].map(i => parseInt(hex.slice(1 + i, 3 + i), 16));
}

/** 从 tokens.css 抽出全部 `--c-featured:` / `--c-gallery:` 基值，按所在分段定明暗：
 *  light-A（文件头至 media dark）→ dark（media 区间，含 .theme-dark 强制类）→
 *  light-B（media 后至首个 .theme-dark.accent-*）→ dark（其后全部 accent 组） */
function semanticTokens(): { name: string; theme: "light" | "dark"; hex: string }[] {
  const iMedia = css.indexOf("@media (prefers-color-scheme: dark)");
  const iMediaEnd = css.indexOf("/* accent green", iMedia);
  const iDarkAccent = css.indexOf(".theme-dark.accent-green {");
  if (iMedia < 0 || iMediaEnd < 0 || iDarkAccent < 0) {
    throw new Error("tokens.css 结构锚点丢失");
  }
  const themeAt = (idx: number): "light" | "dark" => {
    if (idx >= iDarkAccent) return "dark";
    if (idx >= iMediaEnd) return "light";
    if (idx >= iMedia) return "dark";
    return "light";
  };
  return [...css.matchAll(/--c-(featured|gallery): (#[0-9a-f]{6});/g)].map(m => ({
    name: m[1],
    theme: themeAt(m.index ?? 0),
    hex: m[2],
  }));
}

describe("featured/gallery 语义色对比度（D81，≥4.5:1）", () => {
  const tokens = semanticTokens();

  it("tokens 完整性：blue 暗色组重复（media + .theme-dark）计 22 处，覆盖 5 accent × 明暗 × 2 语义", () => {
    expect(tokens.length).toBe(22);
    // 去重后 = 20 组
    expect(new Set(tokens.map(t => `${t.theme}:${t.name}:${t.hex}`)).size).toBe(20);
  });

  it.each([
    ["light", BG.light],
    ["dark", BG.dark],
  ] as const)("%s 主题全部 featured/gallery ≥4.5:1", (theme, bg) => {
    for (const tok of tokens.filter(x => x.theme === theme)) {
      const ratio = contrast(hexToRgb(tok.hex), bg);
      expect(`${tok.name} ${tok.hex} = ${ratio.toFixed(2)}:1`).toBe(
        `${tok.name} ${tok.hex} = ${ratio.toFixed(2)}:1`
      );
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("抽查已知关键值（margin d990b77 源）", () => {
    expect(tokens.find(t => t.theme === "light" && t.hex === "#693804")).toBeTruthy();
    expect(tokens.find(t => t.theme === "dark" && t.hex === "#f59e0b")).toBeTruthy();
    expect(tokens.find(t => t.theme === "dark" && t.hex === "#aa90fa")).toBeTruthy();
  });
});
