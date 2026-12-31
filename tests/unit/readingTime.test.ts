import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getReadingStats } from "../../src/lib/content/readingTime.ts";

describe("getReadingStats", () => {
  it("Markdown 链接只保留锚文本，不统计 URL 或替换出 $1 字面量", () => {
    const withLinks = getReadingStats(
      "正文 [官方文档](https://example.com/docs/getting-started) 继续",
    );
    const plain = getReadingStats("正文 官方文档 继续");
    assert.equal(withLinks.wordCount, plain.wordCount);
    assert.equal(withLinks.wordCount, 8);
  });

  it("剔除围栏代码块、行内代码、HTML 注释与独立指令行", () => {
    const markdown = [
      "`const inlineIgnore = 123` 保留两个汉字",
      "```ts",
      "const fakeWords = 100; // 假注释汉字",
      "```",
      "::music{id=123 platform=netease}",
      "保留中文",
      "<!-- 隐藏备注 -->",
    ].join("\n");
    const stats = getReadingStats(markdown);
    assert.equal(stats.wordCount, 10);
    assert.equal(stats.readingTime, 1);
  });

  it("图片与链接定义行不计入字数，链接锚文本正常计入", () => {
    const markdown =
      "![替代文字](./01-demo.webp)\n[指南][guide]\n\n[guide]: https://example.com/guide";
    assert.deepEqual(getReadingStats(markdown), {
      wordCount: 2,
      readingTime: 1,
    });
  });

  it("严格按汉字 400/分、拉丁词 200/分折算并向上取整且最少 1 分钟", () => {
    assert.deepEqual(getReadingStats("汉".repeat(800)), {
      wordCount: 800,
      readingTime: 2,
    });
    assert.deepEqual(getReadingStats("汉".repeat(801)), {
      wordCount: 801,
      readingTime: 3,
    });
    const latinWords = Array.from({ length: 400 }, () => "word").join(" ");
    assert.deepEqual(getReadingStats(latinWords), {
      wordCount: 400,
      readingTime: 2,
    });
    const mixed = `${"汉".repeat(400)} ${Array.from({ length: 100 }, () => "word").join(" ")}`;
    assert.deepEqual(getReadingStats(mixed), {
      wordCount: 500,
      readingTime: 2,
    });
    assert.deepEqual(getReadingStats(""), { wordCount: 0, readingTime: 1 });
  });

  it("中英文混排时词内点号不拆词", () => {
    const stats = getReadingStats("中文A测试B Next.js");
    assert.equal(stats.wordCount, 4 + 3);
    assert.equal(stats.readingTime, 1);
  });
});
