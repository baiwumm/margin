/**
 * 纯函数单测（node:test + node:assert/strict，零新增依赖）。
 * 运行：`pnpm test`（会通过 tests/register.mjs 解析 `@/` 别名与 .ts 扩展名）。
 */
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

import {
  getReadingMinutes,
  getReadingTime,
  stripMarkdown,
} from "../src/utils/readingTime";
import { getTocFromMarkdown } from "../src/utils/getToc";
import { slugifyStr } from "../src/utils/slugify";
import postFilter from "../src/utils/postFilter";
import { parseLinkCard } from "../src/utils/remarkLinkCard";
import { parseMusicCard } from "../src/utils/remarkMusic";
import { parseVideoCard } from "../src/utils/remarkVideo";
import { bigramTokens, buildTerms, pinyinKey } from "../src/utils/export/search";
import { absolutize, isInternalUrl } from "../src/utils/export/base";
import { buildTags } from "../src/utils/export/tags";
import { buildStats } from "../src/utils/export/stats";

const paragraph = (value: string) => ({
  type: "paragraph",
  children: [{ type: "text", value }],
});

test("readingTime：链接文本保留，不出现 $1 字面量", () => {
  const plain = stripMarkdown("[站内](https://a.com) 与 [外链](https://b.com)");
  assert.ok(!plain.includes("$1"), plain);
  assert.equal(plain, "站内 与 外链");
});

test("readingTime：分钟数口径（CJK 400 字/分钟，最少 1 分钟）", () => {
  assert.equal(getReadingMinutes(""), 1);
  assert.equal(getReadingMinutes("汉".repeat(400)), 1);
  assert.equal(getReadingMinutes("汉".repeat(1000)), 3);
  assert.equal(getReadingTime(""), "不到 1 分钟");
  assert.equal(getReadingTime("短文本"), "约 1 分钟");
});

test("getToc：跳过围栏代码块并剥离行内 Markdown", () => {
  const body = [
    "## 一、`code` 与 **粗体**",
    "```sh",
    "## 不是标题",
    "```",
    "### 子标题",
    "#### 重复",
    "#### 重复",
  ].join("\n");
  const toc = getTocFromMarkdown(body);
  assert.deepEqual(
    toc.map(item => item.text),
    ["一、code 与 粗体", "子标题", "重复", "重复"]
  );
  assert.deepEqual(
    toc.map(item => item.level),
    [2, 3, 4, 4]
  );
  assert.deepEqual(
    toc.map(item => item.id),
    ["一code-与-粗体", "子标题", "重复", "重复-1"]
  );
});

test("slugify：拉丁转小写连字符，CJK 保留字形", () => {
  assert.equal(slugifyStr("Hello World"), "hello-world");
  const cjk = slugifyStr("微信小程序");
  assert.ok(cjk.length > 0 && !cjk.includes(" "), cjk);
});

test("postFilter：草稿被过滤", () => {
  assert.equal(postFilter({ data: { draft: true } } as never), false);
});

test("指令解析：link-card / music / video", () => {
  const link = parseLinkCard(paragraph("::link-card[https://astro.build]"));
  assert.ok(link);
  assert.equal(link.url, "https://astro.build");
  assert.equal(parseLinkCard(paragraph("普通段落")), null);

  const music = parseMusicCard(
    paragraph("::music{id=212233 platform=qq audio=/audio/212233.mp3}")
  );
  assert.ok(music);
  assert.equal(music.id, "212233");
  assert.equal(music.platform, "qq");
  assert.equal(music.audio, "/audio/212233.mp3");

  const video = parseVideoCard(
    paragraph(
      "::video{src=/videos/route-transition.mp4 poster=/videos/route-transition-poster.jpg}"
    )
  );
  assert.ok(video);
  assert.equal(video.src, "/videos/route-transition.mp4");
  assert.equal(
    video.poster,
    "/videos/route-transition-poster.jpg",
    "poster 字段应完整保留"
  );
});

test("search：bigram 切词、拼音键、倒排去重", () => {
  assert.deepEqual(bigramTokens("微信小程序"), ["微信", "信小", "小程", "程序"]);

  // 全拼 + 首字母（微信=wx，小程序=xcx），标点与空白已剔除
  assert.equal(pinyinKey("微信小程序"), "weixinxiaochengxu wxxcx");

  const terms = buildTerms([
    {
      slug: "a",
      title: "微信小程序",
      tags: [],
      description: "",
      headings: [],
      bodyText: "",
    },
  ]);
  assert.equal(terms.terms["微信"], "0:5");
  assert.deepEqual(terms.fields, [
    "title",
    "tags",
    "description",
    "headings",
    "body",
  ]);
});

test("base：站内 URL 判定与绝对化", () => {
  assert.equal(isInternalUrl("/posts/x"), true);
  assert.equal(isInternalUrl("https://www.baiwumm.com/x"), true);
  assert.equal(isInternalUrl("//evil.com/x"), false);
  assert.equal(isInternalUrl("https://evil.com/x"), false);
  assert.equal(absolutize("/_astro/a.webp"), "https://www.baiwumm.com/_astro/a.webp");
  assert.equal(absolutize("//_astro/a.webp"), "https://www.baiwumm.com/_astro/a.webp");
});

test("tags：大小写变体按 slug 合并，count 累加", () => {
  const tags = buildTags(
    [{ tags: ["Astro", "astro"] }, { tags: ["astro", "CSS"] }],
    []
  );
  assert.equal(tags.length, 2);
  const astro = tags.find(tag => tag.slug === "astro");
  assert.ok(astro);
  assert.equal(astro.count, 3);
  assert.equal(astro.name, "Astro");
});

test("compress-images --check：仓库内图片全部达标", () => {
  const result = spawnSync(
    process.execPath,
    ["scripts/compress-images.mjs", "--check"],
    { encoding: "utf8" }
  );
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
});

test("stats：热力图按站点时区聚合，连续写作月正确", () => {
  const makePost = (iso: string) => ({
    slug: iso,
    title: iso,
    pubDatetime: new Date(iso),
    wordCount: 100,
    readingMinutes: 1,
  });
  const stats = buildStats(
    [
      makePost("2026-11-30T16:30:00.000Z"), // 东八区 = 12-01
      makePost("2026-11-10T02:00:00.000Z"),
    ] as never,
    1,
    2,
    3
  );
  assert.deepEqual(Object.keys(stats.heatmap).length > 0, true);
  assert.equal(stats.heatmap.find(day => day.date === "2026-12-01")?.count, 1);
  assert.equal(stats.heatmap.find(day => day.date === "2026-11-10")?.count, 1);
  assert.equal(stats.streakMonths, 2);
  assert.equal(stats.postCount, 2);
  assert.equal(stats.galleryCount, 1);
  assert.equal(stats.momentCount, 2);
  assert.equal(stats.tagCount, 3);
});
