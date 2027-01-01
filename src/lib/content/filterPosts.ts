import type { BlogPostLike } from "./posts.ts";

export interface FilterPostsOptions {
  now: Date;
  dev: boolean;
  scheduledMarginMinutes?: number;
}

const DEFAULT_SCHEDULED_MARGIN_MINUTES = 15;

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
