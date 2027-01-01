import { getCollection, type CollectionEntry } from "astro:content";
import { SITE } from "../../config/site.ts";
import { filterPosts } from "./filterPosts.ts";
import { sortPostsBySiteOrder, type BlogPostLike } from "./posts.ts";

export type BlogEntry = CollectionEntry<"blog">;

export function toBlogPostLike(entry: BlogEntry): BlogPostLike {
  return {
    slug: entry.id,
    title: entry.data.title,
    description: entry.data.description,
    pubDatetime: entry.data.pubDatetime,
    modDatetime: entry.data.modDatetime ?? undefined,
    tags: [...entry.data.tags],
    body: entry.body ?? "",
    featured: entry.data.featured,
    draft: entry.data.draft,
    series: entry.data.series,
    timezone: entry.data.timezone,
  };
}

export interface VisibleBlogPosts {
  entries: BlogEntry[];
  entryBySlug: Map<string, BlogEntry>;
  posts: BlogPostLike[];
  /** 站点口径（modDatetime ?? pubDatetime 降序）排序后的可见文章。 */
  sortedPosts: BlogPostLike[];
}

/** 统一供首页、列表页与详情页读取可见文章：过滤草稿与定时稿，并按站点顺序排序。 */
export async function getVisibleBlogPosts(): Promise<VisibleBlogPosts> {
  const entries = await getCollection("blog");
  const posts = entries.map(toBlogPostLike);
  const visiblePosts = filterPosts(posts, {
    now: new Date(),
    dev: import.meta.env.DEV,
    scheduledMarginMinutes: SITE.scheduledPostMargin,
  });
  const sortedPosts = sortPostsBySiteOrder(visiblePosts);
  const entryBySlug = new Map(entries.map((entry) => [entry.id, entry]));
  return { entries, entryBySlug, posts: visiblePosts, sortedPosts };
}

export {
  effectivePostDate,
  selectHomeLatest,
  type BlogPostLike,
} from "./posts.ts";
