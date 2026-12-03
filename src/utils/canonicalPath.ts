/**
 * 站内 HTML 页面的规范路径：统一带尾斜杠。
 *
 * 与 `Layout.astro` 的 canonical、Sitemap 输出一致；根路径 `/` 与带文件扩展名的
 * 资源（如 `/og.png`、`/rss.xml`）保持原样。Giscus 以 `location.pathname` 作为
 * Discussion 标题，评论页必须先归一化地址栏再注入评论脚本，否则同一篇文章会因
 * 入口不同（站内链接无尾斜杠 / Sitemap 与搜索结果有尾斜杠）分裂出两份 Discussion。
 */
const FILE_NAME_PATTERN = /\/[^/]*\.[a-z0-9]+$/i;

export function normalizePagePath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  if (FILE_NAME_PATTERN.test(pathname)) return pathname;
  return `${pathname.replace(/\/+$/, "")}/`;
}
