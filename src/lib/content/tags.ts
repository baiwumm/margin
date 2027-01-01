import { tagSlug } from "./slug.ts";

export interface TaggedPostLike {
  tags: readonly string[];
}

export interface TagSummary {
  /** 首次出现的写法（只去首尾空白）。 */
  name: string;
  /** 归一后的去重键，同时是 URL slug。 */
  slug: string;
  count: number;
}

const tagCollator = new Intl.Collator("zh-Hans-CN");

export function normalizeTagName(name: string): string {
  return name.trim();
}

function slugOf(name: string): string {
  return tagSlug(normalizeTagName(name));
}

/**
 * 聚合标签并计数：大小写 / 空白 / 标点归一后按 slug 去重，保留首次出现的写法；
 * 同一篇文章内重复的标签只计一次。传入的必须是 filterPosts 过滤后的可见文章。
 */
export function collectTags(posts: readonly TaggedPostLike[]): TagSummary[] {
  const bySlug = new Map<string, TagSummary>();
  for (const post of posts) {
    const seen = new Set<string>();
    for (const name of tagNamesOf(post)) {
      const slug = slugOf(name);
      if (seen.has(slug)) continue;
      seen.add(slug);
      const existing = bySlug.get(slug);
      if (existing) existing.count += 1;
      else bySlug.set(slug, { name: normalizeTagName(name), slug, count: 1 });
    }
  }
  return sortTags([...bySlug.values()]);
}

/** 文章数降序，同数按 zh-Hans-CN 排序器升序；不修改传入数组。 */
export function sortTags(tags: readonly TagSummary[]): TagSummary[] {
  return [...tags].sort(
    (a, b) => b.count - a.count || tagCollator.compare(a.name, b.name),
  );
}

/** 取出命中某标签 slug 的文章，保持传入顺序（调用方传站点顺序）。 */
export function selectPostsByTag<T extends TaggedPostLike>(
  posts: readonly T[],
  slug: string,
): T[] {
  return posts.filter((post) =>
    tagNamesOf(post).some((name) => slugOf(name) === slug),
  );
}

/** 内容集合 schema 已把缺省 tags 落成 `["others"]`；空数组时再兜一次，保证纯函数口径一致。 */
function tagNamesOf(post: TaggedPostLike): readonly string[] {
  return post.tags.length > 0 ? post.tags : ["others"];
}
