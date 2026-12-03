/**
 * 数据看板（D34）：热力图按文章 pubDatetime 聚合（本月发布几篇），零 git 依赖。
 */
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { SITE } from "@/config";
import type { PostItem } from "./collections";
import type { Stats } from "./types";

dayjs.extend(utc);
dayjs.extend(timezone);

const monthKey = (d: Date) => dayjs(d).tz(SITE.timezone).format("YYYY-MM");
const dateKey = (d: Date) => dayjs(d).tz(SITE.timezone).format("YYYY-MM-DD");

export function buildStats(
  posts: PostItem[],
  galleryCount: number,
  momentCount: number,
  tagCount: number
): Stats {
  const heatmapMap = new Map<string, number>();
  const buckets = new Map<string, { words: number; posts: number }>();
  for (const post of posts) {
    const dk = dateKey(post.pubDatetime);
    heatmapMap.set(dk, (heatmapMap.get(dk) ?? 0) + 1);
    const mk = monthKey(post.pubDatetime);
    const bucket = buckets.get(mk) ?? { words: 0, posts: 0 };
    bucket.words += post.wordCount;
    bucket.posts += 1;
    buckets.set(mk, bucket);
  }

  // 连续写作月数：从最近发文的月份向前数连续非空月
  const months = new Set(posts.map(p => monthKey(p.pubDatetime)));
  let streak = 0;
  if (months.size > 0) {
    const latest = [...months].sort().pop()!;
    let [year, month] = latest.split("-").map(Number);
    while (months.has(`${year}-${String(month).padStart(2, "0")}`)) {
      streak++;
      month--;
      if (month === 0) {
        month = 12;
        year--;
      }
    }
  }

  const heatmap = [...heatmapMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, count]) => ({ date, count }));
  const monthBuckets = [...buckets.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([month, v]) => ({ month, ...v }));

  return {
    postCount: posts.length,
    galleryCount,
    momentCount,
    tagCount,
    totalWords: posts.reduce((acc, p) => acc + p.wordCount, 0),
    readingMinutes: posts.reduce((acc, p) => acc + p.readingMinutes, 0),
    streakMonths: streak,
    heatmap,
    monthBuckets,
  };
}
