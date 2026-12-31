export interface ReadingStats {
  wordCount: number;
  readingTime: number;
}

const CJK_RATE_PER_MINUTE = 400;
const LATIN_RATE_PER_MINUTE = 200;

/**
 * 网页展示与导出契约共用同一计数口径：链接只计锚文本，代码、指令、图片与 URL 不计入阅读量。
 * 空文本仍按 max(1, ...) 约定返回 1 分钟，避免出现「0 分钟阅读」的元信息。
 */
export function getReadingStats(markdown: string): ReadingStats {
  let text = markdown.replace(/\r\n?/g, "\n");
  text = text.replace(/<!--[\s\S]*?-->/g, " ");
  text = text.replace(
    /^[ \t]*`{3,}[^\n]*\n[\s\S]*?^[ \t]*`{3,}[ \t]*$/gm,
    "\n",
  );
  text = text.replace(
    /^[ \t]*~{3,}[^\n]*\n[\s\S]*?^[ \t]*~{3,}[ \t]*$/gm,
    "\n",
  );
  text = text.replace(/^[ \t]*:::[^\n]*\n[\s\S]*?^[ \t]*:::[ \t]*$/gm, "\n");

  text = text.replace(/^[ \t]{0,3}\[[^\]]+\]:\s*\S+[^\n]*$/gm, "");
  text = text.replace(/!\[[^\]]*\]\([^)\n]*\)/g, " ");
  text = text.replace(/!\[[^\]]*\]\[[^\]]*\]/g, " ");
  text = text.replace(
    /\[([^\]]+)\]\[[^\]]*\]/g,
    (_match, label: string) => label,
  );
  text = text.replace(
    /\[([^\]]+)\]\([^)\n]*\)/g,
    (_match, label: string) => label,
  );

  text = text.replace(/^[ \t]*::[A-Za-z][\w-]*[^\n]*$/gm, "\n");
  text = text.replace(/::[A-Za-z][\w-]*(?:\{[^}\n]*\}|\[[^\]\n]*\])/g, " ");
  text = text.replace(/<https?:\/\/[^>\s]+>/g, " ");
  text = text.replace(/https?:\/\/[^\s<>()]+/g, " ");
  text = text.replace(/`[^`\n]*`/g, " ");
  text = text.replace(/<[^>\n]+>/g, " ");
  text = text.replace(/[*_~>#|]/g, " ");

  const cjkCount = (text.match(/\p{Script=Han}/gu) ?? []).length;
  const latinCount = (text.match(/[A-Za-z0-9]+(?:[.'’-][A-Za-z0-9]+)*/g) ?? [])
    .length;
  const wordCount = cjkCount + latinCount;
  const readingTime = Math.max(
    1,
    Math.ceil(
      cjkCount / CJK_RATE_PER_MINUTE + latinCount / LATIN_RATE_PER_MINUTE,
    ),
  );

  return { wordCount, readingTime };
}
