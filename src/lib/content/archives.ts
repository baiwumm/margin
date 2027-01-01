import { getDateParts } from "./datetime.ts";

export interface ArchivePostLike {
  pubDatetime: Date;
  timezone?: string;
}

export interface ArchiveMonthGroup<T> {
  /** 两位月份（"01"–"12"）。 */
  month: string;
  posts: T[];
}

export interface ArchiveYearGroup<T> {
  year: string;
  months: ArchiveMonthGroup<T>[];
  count: number;
}

/**
 * 归档分组：按 pubDatetime（单篇 timezone ?? 默认时区）分年月，年 / 月 / 月内均降序，
 * 空月不出现；传入的必须是 filterPosts 过滤后的可见文章。
 */
export function groupPostsByArchive<T extends ArchivePostLike>(
  posts: readonly T[],
  defaultTimezone: string,
): ArchiveYearGroup<T>[] {
  const sorted = [...posts].sort(
    (a, b) => b.pubDatetime.getTime() - a.pubDatetime.getTime(),
  );
  const years = new Map<string, Map<string, T[]>>();
  for (const post of sorted) {
    const { year, month } = getDateParts(
      post.pubDatetime,
      post.timezone ?? defaultTimezone,
    );
    const months = years.get(year) ?? new Map<string, T[]>();
    const monthPosts = months.get(month) ?? [];
    monthPosts.push(post);
    months.set(month, monthPosts);
    years.set(year, months);
  }
  return [...years.entries()]
    .sort(([a], [b]) => Number(b) - Number(a))
    .map(([year, months]) => {
      const monthGroups = [...months.entries()]
        .sort(([a], [b]) => Number(b) - Number(a))
        .map(([month, monthPosts]) => ({ month, posts: monthPosts }));
      return {
        year,
        months: monthGroups,
        count: monthGroups.reduce(
          (total, group) => total + group.posts.length,
          0,
        ),
      };
    });
}
