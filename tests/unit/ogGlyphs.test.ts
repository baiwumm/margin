import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import type { Font } from "satori";
import {
  assertGlyphsCovered,
  collectText,
  readCmap,
} from "../../src/lib/seo/og/glyphs.ts";
import type { OgNode } from "../../src/lib/seo/og/render.ts";

const FONT_DIR = path.resolve(process.cwd(), "src/assets/fonts/og");
const interData = readFileSync(path.join(FONT_DIR, "Inter-Regular.ttf"));
const notoData = readFileSync(path.join(FONT_DIR, "NotoSerifSC-Regular.ttf"));
const fonts: Font[] = [
  { name: "Inter", data: interData, weight: 400, style: "normal" },
  { name: "Noto Serif SC", data: notoData, weight: 400, style: "normal" },
];

function node(children: unknown): OgNode {
  return { type: "div", props: { children } };
}

/** 拼一个只有 cmap 表的极简 TTF 容器，用于验证 format 12 与未知格式分支。 */
function cmapOnlyFont(subtable: Buffer): Buffer {
  const header = Buffer.alloc(12);
  header.writeUInt32BE(0x00010000, 0);
  header.writeUInt16BE(1, 4);
  const record = Buffer.alloc(16);
  record.write("cmap", 0, "latin1");
  record.writeUInt32BE(28, 8);
  record.writeUInt32BE(12 + subtable.length, 12);
  const cmap = Buffer.alloc(12);
  cmap.writeUInt16BE(1, 2);
  cmap.writeUInt16BE(3, 4);
  cmap.writeUInt16BE(10, 6);
  cmap.writeUInt32BE(12, 8);
  return Buffer.concat([header, record, cmap, subtable]);
}

function format12Subtable(): Buffer {
  const subtable = Buffer.alloc(16 + 12);
  subtable.writeUInt16BE(12, 0);
  subtable.writeUInt32BE(subtable.length, 4);
  subtable.writeUInt32BE(1, 12);
  subtable.writeUInt32BE(0x30000, 16);
  subtable.writeUInt32BE(0x30001, 20);
  subtable.writeUInt32BE(1, 24);
  return subtable;
}

describe("collectText", () => {
  it("递归收集嵌套节点与数组 children 里的字符串", () => {
    const tree = node([
      "开头",
      {
        type: "span",
        props: {
          children: "嵌套",
        },
      },
      [node([node(["数组内"]), null, false, undefined]), ["再一层", 3]],
    ]);
    assert.deepEqual(collectText(tree), [
      "开头",
      "嵌套",
      "数组内",
      "再一层",
      "3",
    ]);
  });

  it("纯文本节点返回单元素数组", () => {
    assert.deepEqual(collectText(node("只有文字")), ["只有文字"]);
  });
});

describe("readCmap", () => {
  it("Inter 覆盖「A」，Noto Serif SC 覆盖「边」", () => {
    const inter = readCmap(interData);
    const noto = readCmap(notoData);
    assert.equal(inter.has("A".codePointAt(0) ?? -1), true);
    assert.equal(noto.has("边".codePointAt(0) ?? -1), true);
  });

  it("私用区 U+E000 与扩展区 U+30000 在两份子集里都未命中", () => {
    const inter = readCmap(interData);
    const noto = readCmap(notoData);
    for (const codePoint of [0xe000, 0x30000]) {
      assert.equal(inter.has(codePoint), false);
      assert.equal(noto.has(codePoint), false);
    }
  });

  it("同一 Buffer 命中缓存并返回同一个 Set", () => {
    assert.equal(readCmap(interData), readCmap(interData));
  });

  it("支持 cmap format 12 子表", () => {
    const codePoints = readCmap(cmapOnlyFont(format12Subtable()));
    assert.equal(codePoints.has(0x30000), true);
    assert.equal(codePoints.has(0x30001), true);
    assert.equal(codePoints.has(0x30002), false);
  });

  it("遇到其它 cmap 子表格式直接抛错", () => {
    const unsupported = Buffer.alloc(16);
    unsupported.writeUInt16BE(6, 0);
    assert.throws(
      () => readCmap(cmapOnlyFont(unsupported)),
      /不支持的 cmap 子表格式：6/,
    );
  });
});

describe("assertGlyphsCovered", () => {
  it("两份子集能覆盖的文字通过（忽略空白）", () => {
    assert.doesNotThrow(() =>
      assertGlyphsCovered(node(["Margin 边白", "\n\t", "A1"]), fonts),
    );
  });

  it("缺字码点抛错并列出 U+XXXX 与重跑字体子集提示", () => {
    assert.throws(
      () => assertGlyphsCovered(node(["正常文字", "坏\uE000字"]), fonts),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, /U\+E000/);
        assert.match(error.message, /pnpm og:fonts/);
        return true;
      },
    );
  });
});
