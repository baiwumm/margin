/** 文章列表页路径：始终带前导与末尾斜杠。 */
export const POSTS_LIST_PATH = "/posts/";

/** 站内文章详情统一路径：始终带前导与末尾斜杠，与 trailingSlash: "always" 对齐。 */
export function postPath(slug: string): string {
  return `/posts/${slug}/`;
}
