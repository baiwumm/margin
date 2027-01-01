import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { tagSlug } from "../../src/lib/content/slug.ts";
import {
  ARCHIVES_PATH,
  POSTS_LIST_PATH,
  TAGS_LIST_PATH,
  tagPath,
} from "../../src/lib/content/paths.ts";

describe("标签 slug", () => {
  it("纯英文转小写", () => {
    assert.equal(tagSlug("Vibecoding"), "vibecoding");
    assert.equal(tagSlug("JavaScript"), "javascript");
  });

  it("带点号的名字丢弃标点：Next.js → nextjs", () => {
    assert.equal(tagSlug("Next.js"), "nextjs");
  });

  it("空白与斜杠转连字符，首尾空白被去掉", () => {
    assert.equal(tagSlug("DeepSeek Harness"), "deepseek-harness");
    assert.equal(tagSlug("  AI  "), "ai");
    assert.equal(tagSlug("前端 / 后端"), "前端-后端");
  });

  it("中英混排保留中文原字", () => {
    assert.equal(tagSlug("AI 编程"), "ai-编程");
  });

  it("纯中文保留原字", () => {
    assert.equal(tagSlug("前端"), "前端");
  });

  it("仅大小写不同的标签名得到同一个 slug", () => {
    assert.equal(tagSlug("Next.js"), tagSlug("next.js"));
    assert.equal(tagSlug("NEXTJS"), tagSlug("Next.js"));
    assert.equal(tagSlug("AI"), tagSlug("ai"));
  });

  it("语义符号 + 与 # 编成可区分片段：C++ → cplusplus、C# → csharp", () => {
    assert.equal(tagSlug("C++"), "cplusplus");
    assert.equal(tagSlug("c++"), "cplusplus");
    assert.equal(tagSlug("C#"), "csharp");
    assert.equal(tagSlug("F#"), "fsharp");
  });

  it("C++ / C# / C 三门语言互不碰撞，且与空格写法区分", () => {
    const slugs = [tagSlug("C++"), tagSlug("C#"), tagSlug("C")];
    assert.deepEqual(slugs, ["cplusplus", "csharp", "c"]);
    assert.equal(new Set(slugs).size, slugs.length);
    assert.notEqual(tagSlug("C++"), tagSlug("C plus plus"));
    assert.notEqual(tagSlug("C#"), tagSlug("C Sharp"));
    assert.equal(tagSlug("C plus plus"), "c-plus-plus");
  });

  it("不同标签名不碰撞", () => {
    const names = [
      "Next.js",
      "Vibecoding",
      "AI 编程",
      "前端",
      "DeepSeek Harness",
      "C++",
      "C#",
      "C",
    ];
    assert.equal(new Set(names.map(tagSlug)).size, names.length);
  });

  it("只有标点的标签名也有稳定且互不碰撞的 slug", () => {
    const first = tagSlug("!!!");
    assert.ok(first.length > 0);
    assert.equal(tagSlug(" !!! "), first);
    assert.notEqual(first, tagSlug("???"));
  });
});

describe("标签路径", () => {
  it("列表路径一律带尾斜杠", () => {
    assert.equal(POSTS_LIST_PATH, "/posts/");
    assert.equal(TAGS_LIST_PATH, "/tags/");
    assert.equal(ARCHIVES_PATH, "/archives/");
  });

  it("tagPath 带前导与末尾斜杠，非 ASCII 按 URL 编码", () => {
    assert.equal(tagPath("nestjs"), "/tags/nestjs/");
    assert.equal(tagPath("ai-编程"), "/tags/ai-%E7%BC%96%E7%A8%8B/");
  });
});
