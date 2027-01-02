/**
 * Giscus 标题与主题口径的唯一实现（architecture.md §7）：
 * 页面 pathname 归一、comment-titles.json 键与主题 URL 都由这里导出。
 * 零 DOM、零 astro:env 依赖，浏览器脚本、构建期端点与 node --test 直接共用。
 */

export type GiscusResolvedTheme = "light" | "dark";

export interface GiscusLocationLike {
  protocol: string;
  origin: string;
}

/** 页面 pathname 归一：补前导斜杠、尾部归一为恰好一个，根为 `/`。 */
export function normalizePathname(p: string): string {
  const trimmed = p.replace(/^\/+/, "").replace(/\/+$/, "");
  if (trimmed === "") return "/";
  return `/${trimmed}/`;
}

/** comment-titles.json 的键：去掉首尾全部 `/`（`/p/a/` → `p/a`，`/` → 空串）。 */
export function toTitleKey(p: string): string {
  return p.replace(/^\/+|\/+$/g, "");
}

/** https 下用站点自定义主题 CSS；非 https 退回 giscus 内置主题（giscus 不接受 http 主题 URL）。 */
export function giscusThemeFor(
  resolved: GiscusResolvedTheme,
  location: GiscusLocationLike,
): string {
  if (location.protocol === "https:") {
    const origin = location.origin.replace(/\/+$/, "");
    return `${origin}/giscus/giscus-${resolved}.css`;
  }
  return resolved === "dark" ? "transparent_dark" : "noborder_light";
}
