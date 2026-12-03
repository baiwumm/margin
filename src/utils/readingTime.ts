/**
 * Strips markdown/MDX syntax before counting words for a more accurate result.
 * Supports both CJK (Chinese/Japanese/Korean) and Latin text.
 *
 * @param body - Raw markdown/MDX string content
 * @returns Plain text with link labels preserved
 */
export function stripMarkdown(body: string): string {
  const withoutFrontmatter = body.replace(/^---[\s\S]*?---\n?/, "");

  return withoutFrontmatter
    .replace(/```[\s\S]*?```/g, "") // fenced code blocks
    .replace(/`[^`]*`/g, "") // inline code
    .replace(/!\[.*?\]\(.*?\)/g, "") // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links -> keep link text
    .replace(/^#{1,6}\s+/gm, "") // headings
    .replace(/[*_~]{1,3}([^*_~]+)[*_~]{1,3}/g, "$1") // bold/italic
    .replace(/^\s*[-*+>|]\s*/gm, "") // lists, blockquotes, tables
    .replace(/\s+/g, " ") // collapse whitespace
    .trim();
}

export interface WordCounts {
  cjk: number;
  latin: number;
}

export function countWords(body: string): WordCounts {
  const plainText = stripMarkdown(body);
  return {
    cjk: (plainText.match(/[\u4e00-\u9fff]/g) ?? []).length,
    latin: (plainText.match(/[A-Za-z0-9]+(?:[-'][A-Za-z0-9]+)*/g) ?? []).length,
  };
}

function readingMinutesFromCounts({ cjk, latin }: WordCounts): number {
  // CJK: ~400 chars/min, Latin: ~200 words/min
  return Math.ceil(cjk / 400 + latin / 200);
}

export function getReadingMinutes(body: string): number {
  return Math.max(1, readingMinutesFromCounts(countWords(body)));
}

export function getReadingTime(body: string): string {
  const minutes = readingMinutesFromCounts(countWords(body));
  return minutes < 1 ? "不到 1 分钟" : `约 ${minutes} 分钟`;
}

/**
 * Counts the total "words" of an article for display (e.g. "1,234 字").
 * Chinese characters are counted individually; Latin/digit runs count as one word each.
 *
 * @param body - Raw markdown/MDX string content
 * @returns Total character/word count
 */
export function getWordCount(body: string): number {
  const { cjk, latin } = countWords(body);
  return cjk + latin;
}
