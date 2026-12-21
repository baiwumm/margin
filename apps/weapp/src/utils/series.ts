/**
 * 系列成员挑选（P2-16 / D91）：从 posts index 取同 series 的文章，按发布时间
 * **升序**（与站点 SeriesNav 同口径：系列按章节顺序读）。
 * 未写 series、或提供的文章列表里该系列不足 2 篇时返回空数组（端上不渲染）。
 */
import type { PostMeta } from "@/types/api";

export function seriesMembers(
  posts: readonly PostMeta[] | null | undefined,
  series: string | null | undefined
): PostMeta[] {
  if (!posts || !series) return [];
  const members = posts
    .filter(p => p.series === series)
    .sort(
      (a, b) =>
        new Date(a.pubDatetime).getTime() - new Date(b.pubDatetime).getTime()
    );
  return members.length > 1 ? members : [];
}
