/** 文章列表页路径：始终带前导与末尾斜杠。 */
export const POSTS_LIST_PATH = "/posts/";

/** 标签云页路径：始终带前导与末尾斜杠。 */
export const TAGS_LIST_PATH = "/tags/";

/** 归档页路径：始终带前导与末尾斜杠。 */
export const ARCHIVES_PATH = "/archives/";

/** 站内文章详情统一路径：始终带前导与末尾斜杠，与 trailingSlash: "always" 对齐。 */
export function postPath(slug: string): string {
  return `/posts/${slug}/`;
}

/** 单标签页路径：slug 里的中文保留原字并做 URL 编码，带前导与末尾斜杠。 */
export function tagPath(slug: string): string {
  return `/tags/${encodeURIComponent(slug)}/`;
}
