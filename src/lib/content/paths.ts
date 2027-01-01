/** 文章列表页路径：始终带前导与末尾斜杠。 */
export const POSTS_LIST_PATH = "/posts/";

/** 文章详情路由首段：详情挂在 /p/<slug>/，与列表页 /posts/ 分开。 */
export const POSTS_DETAIL_SEGMENT = "p";

/** 标签云页路径：始终带前导与末尾斜杠。 */
export const TAGS_LIST_PATH = "/tags/";

/** 归档页路径：始终带前导与末尾斜杠。 */
export const ARCHIVES_PATH = "/archives/";

/** 项目页路径：始终带前导与末尾斜杠。 */
export const PROJECTS_PATH = "/projects/";

/** 关于页路径：始终带前导与末尾斜杠。 */
export const ABOUT_PATH = "/about/";

/** 搜索页路径：始终带前导与末尾斜杠。 */
export const SEARCH_PATH = "/search/";

/** 站内文章详情统一路径：始终带前导与末尾斜杠，与 trailingSlash: "always" 对齐。 */
export function postPath(slug: string): string {
  return `/${POSTS_DETAIL_SEGMENT}/${slug}/`;
}

/** 从站内文章详情链接提取 slug；非详情路径（含旧的 /posts/<slug>/ 形态）返回 undefined。 */
export function postSlugFromPath(href: string): string | undefined {
  const prefix = `/${POSTS_DETAIL_SEGMENT}/`;
  if (!href.startsWith(prefix)) return undefined;
  const rest = href.slice(prefix.length);
  const end = rest.search(/[/?#]/);
  const slug = end === -1 ? rest : rest.slice(0, end);
  return slug === "" ? undefined : slug;
}

/** 单标签页路径：slug 里的中文保留原字并做 URL 编码，带前导与末尾斜杠。 */
export function tagPath(slug: string): string {
  return `/tags/${encodeURIComponent(slug)}/`;
}
