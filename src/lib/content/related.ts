export interface RelatedPostLike {
  slug: string;
  tags: readonly string[];
}

/**
 * 相关阅读：按共同标签数降序，同分保持传入顺序（调用方传入站点顺序）；
 * 排除当前文章，最多返回 limit 篇，不足时不补无关文章。
 */
export function selectRelatedPosts<T extends RelatedPostLike>(
  current: RelatedPostLike,
  posts: readonly T[],
  limit = 3,
): T[] {
  const currentTags = new Set(current.tags);
  return posts
    .filter((post) => post.slug !== current.slug)
    .map((post, index) => ({
      post,
      index,
      shared: post.tags.filter((tag) => currentTags.has(tag)).length,
    }))
    .filter((item) => item.shared > 0)
    .sort((a, b) => b.shared - a.shared || a.index - b.index)
    .slice(0, Math.max(0, limit))
    .map((item) => item.post);
}
