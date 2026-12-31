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

export interface FilterPostsOptions {
  now: Date;
  dev: boolean;
  scheduledMarginMinutes?: number;
}

const DEFAULT_SCHEDULED_MARGIN_MINUTES = 15;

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

/** 只负责草稿与定时可见性过滤，保持传入顺序；列表排序统一交给 sortPostsBySiteOrder。 */
export function filterPosts<T extends BlogPostLike>(
  posts: readonly T[],
  options: FilterPostsOptions,
): T[] {
  const marginMs =
    (options.scheduledMarginMinutes ?? DEFAULT_SCHEDULED_MARGIN_MINUTES) *
    60_000;
  const nowMs = options.now.getTime();
  return posts.filter((post) => {
    if (post.draft) return false;
    if (options.dev) return true;
    return nowMs > post.pubDatetime.getTime() - marginMs;
  });
}

/** 最新列表按有效日期倒序取前 N 篇（不排除 featured，徽标由条目自行展示），不修改原数组。 */
export function selectHomeLatest<T extends BlogPostLike>(
  posts: readonly T[],
  limit = 6,
): T[] {
  const visible = posts.filter((post) => !post.draft);
  return sortPostsBySiteOrder(visible).slice(0, Math.max(0, limit));
}
