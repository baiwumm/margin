/** 轻量 mdast 节点视图（不引入 mdast 依赖，与现有 remark 插件保持同一写法）。 */
export type MdNode = {
  type?: string;
  name?: string;
  value?: string;
  url?: string;
  alt?: string | null;
  title?: string | null;
  attributes?: unknown[];
  data?: {
    hName?: string;
    hProperties?: Record<string, unknown>;
    hChildren?: unknown[];
  };
  children?: MdNode[];
};

/** `.mdx` 与 `.md` 的渲染路径不同：前者出 JSX 组件节点走组件映射，后者出 HTML 字符串。 */
export function isMdxFile(file: unknown): boolean {
  const filePath = (file as { path?: unknown } | undefined)?.path;
  return (
    typeof filePath === "string" && filePath.toLowerCase().endsWith(".mdx")
  );
}

/** 生成 MDX JSX 组件节点（空值属性直接省略，避免把 undefined 写成字符串）。 */
export function mdxComponentNode(
  name: string,
  props: Record<string, string | undefined>,
): MdNode {
  return {
    type: "mdxJsxFlowElement",
    name,
    attributes: Object.entries(props)
      .filter(([, value]) => value !== undefined && value !== "")
      .map(([key, value]) => ({
        type: "mdxJsxAttribute",
        name: key,
        value: value as string,
      })),
    children: [],
  };
}

/** 拼合段落内全部后代文本：GFM 会把裸 URL 包成 link 节点，smartypants 会把直引号换成弯引号。 */
export function collectText(node: MdNode): string {
  if (node.type === "text" || node.type === "inlineCode") {
    return node.value ?? "";
  }
  // MDX 在解析阶段就把 `::music{...}` 的花括号当成 JSX 表达式（mdxTextExpression），
  // 这里把花括号补回来还原指令原文，插件替换掉该节点后 acorn 也不会再解析这段非法表达式。
  if (node.type === "mdxTextExpression") {
    return `{${node.value ?? ""}}`;
  }
  return (node.children ?? []).map(collectText).join("");
}

/** 段落节点的纯文本（首尾去空白）；非段落或空段落返回 null。 */
export function paragraphText(node: MdNode): string | null {
  if (node.type !== "paragraph") return null;
  const text = collectText(node).trim();
  return text === "" ? null : text;
}

const QUOTE_PAIRS: Record<string, string> = {
  '"': '"',
  "'": "'",
  "“": "”",
  "‘": "’",
};

/**
 * 从 `openIndex` 处的开括号找到配对的闭括号下标，跳过引号内文本并支持嵌套；找不到返回 -1。
 * 指令值里允许出现括号（如 `title="a } b"` 或嵌套花括号），不能用「第一个闭括号」截断。
 */
export function findClosing(
  text: string,
  openIndex: number,
  open: string,
  close: string,
): number {
  let depth = 0;
  let quoteClose: string | null = null;
  for (let index = openIndex; index < text.length; index += 1) {
    const char = text[index];
    if (quoteClose !== null) {
      if (char === quoteClose) quoteClose = null;
      continue;
    }
    if (char in QUOTE_PAIRS) {
      quoteClose = QUOTE_PAIRS[char];
      continue;
    }
    if (char === open) depth += 1;
    else if (char === close) {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
}

function readValue(
  raw: string,
  start: number,
): { value: string; next: number } {
  const quoteClose = QUOTE_PAIRS[raw[start]];
  if (quoteClose !== undefined) {
    const end = raw.indexOf(quoteClose, start + 1);
    if (end === -1) return { value: raw.slice(start + 1), next: raw.length };
    return { value: raw.slice(start + 1, end), next: end + 1 };
  }
  let end = start;
  while (end < raw.length && !/\s/.test(raw[end])) end += 1;
  return { value: raw.slice(start, end), next: end };
}

/**
 * 解析 `key=value` 属性串：值可写直引号 / 弯引号（smartypants 改写后）或无引号单词；
 * 缺 `=` 的残片跳过而不抛错，保证正文里的畸形指令只降级不炸构建。
 */
export function parseAttrs(raw: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  let index = 0;
  while (index < raw.length) {
    while (index < raw.length && /\s/.test(raw[index])) index += 1;
    if (index >= raw.length) break;
    const keyStart = index;
    while (index < raw.length && /[A-Za-z0-9_-]/.test(raw[index])) index += 1;
    const key = raw.slice(keyStart, index);
    while (index < raw.length && /\s/.test(raw[index])) index += 1;
    if (raw[index] !== "=") {
      // 没有等号的残片：跳到下一个空白后继续，避免死循环。
      while (index < raw.length && !/\s/.test(raw[index])) index += 1;
      continue;
    }
    index += 1;
    while (index < raw.length && /\s/.test(raw[index])) index += 1;
    const { value, next } = readValue(raw, index);
    if (key !== "") attrs[key] = value.trim();
    index = next;
  }
  return attrs;
}
