import {
  collectText,
  findClosing,
  isMdxFile,
  parseAttrs,
  type MdNode,
} from "./directiveSyntax.ts";
import {
  buildGalleryParts,
  galleryImageA11y,
  normalizeGalleryOptions,
  type GalleryCols,
  type GalleryLayout,
} from "./mediaHtml.ts";

/** `::gallery{layout, cols}` 指令解析结果（纯数据）。 */
export interface GalleryDirective {
  layout: GalleryLayout;
  cols: GalleryCols;
  images: Array<{ url: string; alt: string }>;
}

/** 图集容器内的一行：纯文本行或独占一行的图片。 */
export type GalleryLine =
  { kind: "text"; value: string } | { kind: "image"; url: string; alt: string };

export type GalleryParseResult =
  | { ok: true; directive: GalleryDirective; endIndex: number }
  | { ok: false; message: string };

type TreeLike = { children?: MdNode[] };

const PREFIX = "::gallery";
const CLOSING = ":::";

function closeLine(
  lines: Array<{ text: string; display: string; images: RawImage[] }>,
  current: { text: string; display: string; images: RawImage[] },
): { text: string; display: string; images: RawImage[] } {
  lines.push(current);
  return { text: "", display: "", images: [] };
}

interface RawImage {
  url: string;
  alt: string;
  node: MdNode;
}

interface RawLine {
  text: string;
  display: string;
  images: RawImage[];
}

/** 把段落内联节点拆成行：`\n` 与 `break` 结束当前行，图片作为行内元素记录。 */
function paragraphLines(node: MdNode): RawLine[] {
  const lines: RawLine[] = [];
  let current: RawLine = { text: "", display: "", images: [] };
  for (const child of node.children ?? []) {
    if (child.type === "text") {
      const segments = (child.value ?? "").split("\n");
      segments.forEach((segment, index) => {
        if (index > 0) current = closeLine(lines, current);
        current.text += segment;
        current.display += segment;
      });
      continue;
    }
    if (child.type === "break") {
      current = closeLine(lines, current);
      continue;
    }
    if (child.type === "image") {
      const url = typeof child.url === "string" ? child.url : "";
      const alt = typeof child.alt === "string" ? child.alt : "";
      current.images.push({ url, alt, node: child });
      current.display += `![${alt}](${url})`;
      continue;
    }
    const value = collectText(child);
    current.text += value;
    current.display += value;
  }
  lines.push(current);
  return lines;
}

function firstParagraphLine(node: MdNode): string {
  const first = node.children?.[0];
  if (!first || first.type !== "text") return "";
  return (first.value ?? "").split("\n")[0] ?? "";
}

/**
 * 解析 `::gallery{layout, cols}` 到闭合 `:::` 之间的行（纯函数）。
 * layout 缺省 grid、只接受 grid / carousel / compare；cols 只对 grid 生效且限 2 或 3；
 * 闭合 `:::` 缺失、容器内出现非图片行、没有图片时返回可读的报错信息。
 */
export function parseGallery(
  lines: readonly GalleryLine[],
): GalleryParseResult {
  const first = lines[0];
  if (!first || first.kind !== "text") {
    return { ok: false, message: "::gallery 指令必须以 ::gallery 开头" };
  }
  const header = first.value.trim();
  if (!header.startsWith(PREFIX)) {
    return { ok: false, message: "::gallery 指令必须以 ::gallery 开头" };
  }
  const rest = header.slice(PREFIX.length);
  let rawLayout: string | undefined;
  let rawCols: string | undefined;
  if (rest.trim() !== "") {
    if (!rest.startsWith("{")) {
      return { ok: false, message: `::gallery 指令写法不合法：「${header}」` };
    }
    const close = findClosing(rest, 0, "{", "}");
    if (close === -1) {
      return {
        ok: false,
        message: `::gallery 指令缺少闭合的 }：「${header}」`,
      };
    }
    if (rest.slice(close + 1).trim() !== "") {
      return { ok: false, message: `::gallery 指令写法不合法：「${header}」` };
    }
    const attrs = parseAttrs(rest.slice(1, close));
    rawLayout = attrs.layout;
    rawCols = attrs.cols;
  }
  const options = normalizeGalleryOptions(rawLayout, rawCols);
  if (!options.ok) return options;

  const images: Array<{ url: string; alt: string }> = [];
  let endIndex = -1;
  for (let index = 1; index < lines.length; index += 1) {
    const line = lines[index];
    if (line.kind === "image") {
      images.push({ url: line.url, alt: line.alt });
      continue;
    }
    const trimmed = line.value.trim();
    if (trimmed === "") continue;
    if (trimmed === CLOSING) {
      endIndex = index;
      break;
    }
    return {
      ok: false,
      message: `::gallery 容器内只能放独占一行的图片，发现非图片内容：「${trimmed.slice(0, 40)}」`,
    };
  }
  if (endIndex === -1) {
    return { ok: false, message: "::gallery 缺少闭合的 :::" };
  }
  if (images.length === 0) {
    return { ok: false, message: "::gallery 容器内至少需要一张图片" };
  }
  return {
    ok: true,
    directive: { layout: options.layout, cols: options.cols, images },
    endIndex,
  };
}

interface GalleryBlock {
  lines: GalleryLine[];
  imageNodes: MdNode[];
  endNodeIndex: number;
}

function collectGalleryBlock(
  children: MdNode[],
  startIndex: number,
): GalleryBlock | null {
  const startNode = children[startIndex];
  if (!startNode || startNode.type !== "paragraph") return null;
  if (!/^::gallery(?:\{|$|\s)/.test(firstParagraphLine(startNode).trim())) {
    return null;
  }

  const lines: GalleryLine[] = [];
  const imageNodes: MdNode[] = [];
  let endNodeIndex = startIndex;
  let closed = false;

  for (
    let nodeIndex = startIndex;
    nodeIndex < children.length && !closed;
    nodeIndex += 1
  ) {
    const node = children[nodeIndex];
    if (node.type !== "paragraph") {
      throw new Error("::gallery 容器内只能放独占一行的图片");
    }
    const rawLines = paragraphLines(node);
    for (let lineIndex = 0; lineIndex < rawLines.length; lineIndex += 1) {
      const raw = rawLines[lineIndex];
      if (raw.images.length === 0 && raw.text.trim() === CLOSING) {
        lines.push({ kind: "text", value: CLOSING });
        endNodeIndex = nodeIndex;
        const rest = rawLines.slice(lineIndex + 1);
        if (
          rest.some((line) => line.text.trim() !== "" || line.images.length > 0)
        ) {
          throw new Error("::gallery 闭合 ::: 后不能紧跟其它内容，请另起一段");
        }
        closed = true;
        break;
      }
      if (raw.images.length === 1 && raw.text.trim() === "") {
        const image = raw.images[0];
        lines.push({ kind: "image", url: image.url, alt: image.alt });
        imageNodes.push(image.node);
        continue;
      }
      lines.push({ kind: "text", value: raw.display });
    }
  }

  return { lines, imageNodes, endNodeIndex };
}

/**
 * 把 `::gallery{layout, cols}` … `:::` 容器渲染为 `.prose-gallery` 三版式。
 * 只处理 `.md`（与 `::music` / `::video` 同理，花括号会被 MDX 当表达式解析），`.mdx` 写 `<Gallery>` 组件标签。
 * 容器内的图片保留为 mdast image 节点（`class="gallery-img"`）以交给 astro:assets 优化；
 * 版式外壳与 `Gallery.astro` 共用 mediaHtml.ts 的 buildGalleryParts。
 */
export function remarkGallery() {
  return (tree: unknown, file: unknown): void => {
    if (isMdxFile(file)) return;
    const children = (tree as TreeLike).children;
    if (!Array.isArray(children)) return;

    let index = 0;
    while (index < children.length) {
      const block = collectGalleryBlock(children, index);
      if (!block) {
        index += 1;
        continue;
      }
      const parsed = parseGallery(block.lines);
      if (!parsed.ok) throw new Error(parsed.message);
      const { directive } = parsed;
      const parts = buildGalleryParts({
        layout: directive.layout,
        cols: directive.cols,
        images: directive.images.map((image) => ({
          src: image.url,
          alt: image.alt,
        })),
      });

      const outputNodes: MdNode[] = [];
      let imageIndex = 0;
      for (const part of parts) {
        if (part.kind === "html") {
          outputNodes.push({ type: "html", value: part.value });
          continue;
        }
        const original = block.imageNodes[imageIndex] ?? {};
        imageIndex += 1;
        const alt = typeof original.alt === "string" ? original.alt : "";
        const a11y = galleryImageA11y(alt, directive.layout);
        outputNodes.push({
          ...original,
          data: {
            ...(original.data ?? {}),
            hProperties: {
              ...(original.data?.hProperties ?? {}),
              className: ["gallery-img"],
              role: a11y.role,
              tabindex: a11y.tabindex,
              "aria-label": a11y["aria-label"],
              ...(a11y.title ? { title: a11y.title } : {}),
            },
          },
        });
      }

      children.splice(index, block.endNodeIndex - index + 1, ...outputNodes);
      index += outputNodes.length;
    }
  };
}
