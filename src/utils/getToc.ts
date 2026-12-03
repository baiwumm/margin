export type TocItem = {
  id: string;
  text: string;
  level: number;
};

/**
 * Extract a heading-based table of contents from the raw markdown/MDX body.
 *
 * The generated ids must match the heading ids Astro adds at render time
 * (github-slugger algorithm): lowercase, keep unicode letters/numbers/marks,
 * spaces, "-" and "_", drop other punctuation, replace every space with "-",
 * and dedupe repeated ids with a "-n" suffix.
 */
export function getTocFromMarkdown(body: string): TocItem[] {
  const items: TocItem[] = [];
  const slugCounts = new Map<string, number>();
  const lines = body.split(/\r?\n/);
  let fence: { char: string; length: number } | null = null;

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!fence) {
        fence = { char: marker[0], length: marker.length };
      } else if (
        marker[0] === fence.char &&
        marker.length >= fence.length &&
        fenceMatch[2].trim() === ""
      ) {
        fence = null;
      }
      continue;
    }
    if (fence) continue;

    const headingMatch = line.match(/^(#{1,6})[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/);
    if (!headingMatch) continue;

    const level = headingMatch[1].length;
    const text = headingMatch[2]
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1") // images -> alt
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // links -> label
      .replace(/\[([^\]]+)\]\[[^\]]*\]/g, "$1") // reference links -> label
      .replace(/<((?:https?|mailto):[^>]+)>/gi, "$1") // autolinks -> URL
      .replace(/<[^>]*>/g, "") // html tags
      .replace(/`+([^`]+)`+/g, "$1") // inline code
      .replace(/(\*\*|__|~~|\*|_)(.*?)\1/g, "$2") // emphasis markers
      .replace(/\\([\\`*{}\[\]()#+\-.!_>~|])/g, "$1") // escapes
      .replace(/\{#[\w-]+\}/g, "") // custom anchor suffix
      .trim();

    if (!text || /^table of contents$/i.test(text)) continue;

    const baseId = text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, "")
      .replace(/ /g, "-");

    if (!baseId) continue;

    const count = slugCounts.get(baseId) ?? 0;
    slugCounts.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count}`;

    items.push({ id, text, level });
  }

  return items;
}
