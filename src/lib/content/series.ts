export interface SeriesPostLike {
  slug: string;
  pubDatetime: Date;
  series?: string;
}

/** 系列文章：同系列按首次发布时间升序排列，用于正文下方的系列导航。 */
export function selectSeriesPosts<T extends SeriesPostLike>(
  current: SeriesPostLike,
  posts: readonly T[],
): T[] {
  if (!current.series) return [];
  return posts
    .filter((post) => post.series === current.series)
    .sort((a, b) => a.pubDatetime.getTime() - b.pubDatetime.getTime());
}
