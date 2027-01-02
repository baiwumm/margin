import type { Font } from "satori";
import type { OgNode } from "./render.ts";

/**
 * OG 图构建期缺字检查：字体子集（src/assets/fonts/og/）只覆盖常用字，
 * 标题或标签出现子集外字符时 Satori 会静默画成豆腐块，这里在渲染前直接让构建失败。
 */

const cmapCache = new WeakMap<Buffer, Set<number>>();

function pushText(value: unknown, out: string[]): void {
  if (typeof value === "string") {
    out.push(value);
    return;
  }
  if (typeof value === "number") {
    out.push(String(value));
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) pushText(item, out);
    return;
  }
  if (value && typeof value === "object" && "props" in value) {
    pushText((value as OgNode).props.children, out);
  }
}

/** 递归收集 OgNode 树里 props.children 的全部字符串（含嵌套节点与数组）。 */
export function collectText(node: OgNode): string[] {
  const out: string[] = [];
  pushText(node.props.children, out);
  return out;
}

function readTableOffset(buffer: Buffer, tag: string): number {
  if (buffer.length < 12) {
    throw new Error("字体文件过小，缺少 sfnt 表目录");
  }
  const numTables = buffer.readUInt16BE(4);
  for (let i = 0; i < numTables; i += 1) {
    const record = 12 + i * 16;
    if (record + 16 > buffer.length) break;
    if (buffer.toString("latin1", record, record + 4) === tag) {
      return buffer.readUInt32BE(record + 8);
    }
  }
  throw new Error(`字体缺少 ${tag} 表`);
}

function collectFormat4(
  buffer: Buffer,
  offset: number,
  codePoints: Set<number>,
): void {
  const segCount = buffer.readUInt16BE(offset + 6) / 2;
  const endCodes = offset + 14;
  const startCodes = endCodes + segCount * 2 + 2;
  const idDeltas = startCodes + segCount * 2;
  const idRangeOffsets = idDeltas + segCount * 2;
  for (let i = 0; i < segCount; i += 1) {
    const end = buffer.readUInt16BE(endCodes + i * 2);
    const start = buffer.readUInt16BE(startCodes + i * 2);
    const delta = buffer.readInt16BE(idDeltas + i * 2);
    const rangeOffset = buffer.readUInt16BE(idRangeOffsets + i * 2);
    for (let code = start; code <= end; code += 1) {
      if (code === 0xffff) continue;
      let glyph: number;
      if (rangeOffset === 0) {
        glyph = (code + delta) & 0xffff;
      } else {
        const glyphIndex =
          idRangeOffsets + i * 2 + rangeOffset + (code - start) * 2;
        glyph = buffer.readUInt16BE(glyphIndex);
        if (glyph !== 0) glyph = (glyph + delta) & 0xffff;
      }
      if (glyph !== 0) codePoints.add(code);
    }
  }
}

function collectFormat12(
  buffer: Buffer,
  offset: number,
  codePoints: Set<number>,
): void {
  const numGroups = buffer.readUInt32BE(offset + 12);
  const groups = offset + 16;
  for (let i = 0; i < numGroups; i += 1) {
    const pos = groups + i * 12;
    const start = buffer.readUInt32BE(pos);
    const end = buffer.readUInt32BE(pos + 4);
    const startGlyph = buffer.readUInt32BE(pos + 8);
    for (let code = start; code <= end; code += 1) {
      if (startGlyph + (code - start) !== 0) codePoints.add(code);
    }
  }
}

function parseCmap(buffer: Buffer): Set<number> {
  const cmapOffset = readTableOffset(buffer, "cmap");
  const numTables = buffer.readUInt16BE(cmapOffset + 2);
  const codePoints = new Set<number>();
  for (let i = 0; i < numTables; i += 1) {
    const record = cmapOffset + 4 + i * 8;
    const subtable = cmapOffset + buffer.readUInt32BE(record + 4);
    const format = buffer.readUInt16BE(subtable);
    if (format === 4) {
      collectFormat4(buffer, subtable, codePoints);
    } else if (format === 12) {
      collectFormat12(buffer, subtable, codePoints);
    } else {
      throw new Error(`不支持的 cmap 子表格式：${format}`);
    }
  }
  if (numTables === 0) {
    throw new Error("字体 cmap 表没有编码记录");
  }
  return codePoints;
}

/** 读取 TTF cmap（format 4 / 12）得到字体覆盖的码点集合；按字体 Buffer 缓存。 */
export function readCmap(buffer: Buffer): Set<number> {
  const cached = cmapCache.get(buffer);
  if (cached) return cached;
  const codePoints = parseCmap(buffer);
  cmapCache.set(buffer, codePoints);
  return codePoints;
}

function formatCodePoint(codePoint: number): string {
  return `U+${codePoint.toString(16).toUpperCase().padStart(4, "0")}`;
}

/** 任一非空白字符在所有字体里都找不到字形就抛错，错误信息列出码点与字符。 */
export function assertGlyphsCovered(
  element: OgNode,
  fonts: readonly Font[],
): void {
  const cmaps = fonts.map((font) =>
    readCmap(Buffer.isBuffer(font.data) ? font.data : Buffer.from(font.data)),
  );
  const missing = new Map<number, string>();
  for (const text of collectText(element)) {
    for (const char of text) {
      if (/\s/u.test(char)) continue;
      const codePoint = char.codePointAt(0);
      if (codePoint === undefined) continue;
      if (cmaps.some((cmap) => cmap.has(codePoint))) continue;
      if (!missing.has(codePoint)) missing.set(codePoint, char);
    }
  }
  if (missing.size > 0) {
    const list = [...missing.entries()]
      .map(([codePoint, char]) => `${formatCodePoint(codePoint)}（${char}）`)
      .join("、");
    throw new Error(
      `OG 图文字缺少字形：${list}；请重跑 pnpm og:fonts 后重新构建`,
    );
  }
}
