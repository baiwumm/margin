export interface BlogPostLike {
  slug: string;
  title: string;
  description: string;
  pubDatetime: Date;
  modDatetime?: Date;
  tags: string[];
  body: string;
  featured?: boolean;
  draft?: boolean;
  series?: string;
  timezone?: string;
}

export function effectivePostDate(
  post: Pick<BlogPostLike, "pubDatetime" | "modDatetime">,
): Date {
  return post.modDatetime ?? post.pubDatetime;
}

export function sortPostsBySiteOrder<T extends BlogPostLike>(
  posts: readonly T[],
): T[] {
  return [...posts].sort(
    (a, b) => effectivePostDate(b).getTime() - effectivePostDate(a).getTime(),
  );
}

/** 最新列表按有效日期倒序取前 N 篇（不排除 featured，徽标由条目自行展示），不修改原数组。 */
export function selectHomeLatest<T extends BlogPostLike>(
  posts: readonly T[],
  limit = 6,
): T[] {
  const visible = posts.filter((post) => !post.draft);
  return sortPostsBySiteOrder(visible).slice(0, Math.max(0, limit));
}
