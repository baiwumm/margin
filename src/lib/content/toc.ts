export interface HeadingLike {
  depth: number;
  slug: string;
  text: string;
}

/** 目录只收录 h2–h4，避免 h1 标题与深层小标题把页边栏撑满。 */
export function selectTocHeadings<T extends HeadingLike>(
  headings: readonly T[],
): T[] {
  return headings.filter((heading) => heading.depth >= 2 && heading.depth <= 4);
}
