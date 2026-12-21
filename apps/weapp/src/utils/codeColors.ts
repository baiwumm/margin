/**
 * 代码块配色的端上消费口（M2 步 5）。
 *
 * 背景：`CodeToken.c` 是**索引**，指向 margin 构建期按文章渲染顺序累积去重的
 * `globalColors`（markdown.ts:128-148），所以配色表必须与同一批正文同源，端上无法自建。
 * 配色表由 manifest 下发（675d1a7 起），`Manifest.codeColors` 已是契约字段
 * （加性可选，2026-12-08 P1-9 对齐）；字段缺失（旧版本站点）时返回空表，
 * 代码块自然退回单色，不报错。
 */
import type { CodeColors, Manifest } from "@/types/api";

export function readCodeColors(manifest: Manifest | null | undefined): CodeColors[] {
  const table = manifest?.codeColors;
  return Array.isArray(table) ? table : [];
}

/**
 * Shiki 代码块底色/默认字色，取线上 `<pre class="astro-code ...">` 的
 * `--shiki-light-bg / --shiki-dark-bg / --shiki-light / --shiki-dark` 实测原值
 * （主题对 = one-light / one-dark-pro，margin astro.config shikiConfig；底色为站点
 * typography.css 覆盖后的实测值：浅色白卡、暗色 #121212）。
 */
export const SHIKI_SURFACE = {
  light: { bg: "#ffffff", fg: "#383a42" },
  dark: { bg: "#121212", fg: "#abb2bf" },
} as const;

/** 索引 → 当前主题下的 CSS 颜色；单边缺失（空串）时返回 undefined 走默认字色 */
export function tokenColor(
  colors: CodeColors | undefined,
  theme: keyof typeof SHIKI_SURFACE
): string | undefined {
  const hex = colors?.[theme];
  return hex ? `#${hex}` : undefined;
}
