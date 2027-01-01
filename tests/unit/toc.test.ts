import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  POSTS_LIST_PATH,
  postPath,
  postSlugFromPath,
} from "../../src/lib/content/paths.ts";
import { selectTocHeadings } from "../../src/lib/content/toc.ts";

describe("postPath", () => {
  it("文章详情路径挂在 /p/<slug>/，始终带前导与末尾斜杠", () => {
    assert.equal(postPath("r7x2m9qk"), "/p/r7x2m9qk/");
    assert.equal(
      postPath("migrate-blog-to-astro"),
      "/p/migrate-blog-to-astro/",
    );
  });

  it("postSlugFromPath 只识别 /p/<slug>/ 形态", () => {
    assert.equal(postSlugFromPath("/p/nestjs-filter/"), "nestjs-filter");
    assert.equal(postSlugFromPath("/p/nestjs-filter"), "nestjs-filter");
    assert.equal(postSlugFromPath("/p/nestjs-filter/?a=1"), "nestjs-filter");
    assert.equal(postSlugFromPath("/posts/nestjs-filter/"), undefined);
    assert.equal(postSlugFromPath("/p/"), undefined);
    assert.equal(postSlugFromPath("/tags/nestjs/"), undefined);
  });

  it("文章列表路径常量与 trailingSlash: always 对齐", () => {
    assert.equal(POSTS_LIST_PATH, "/posts/");
  });
});

describe("selectTocHeadings", () => {
  const headings = [
    { depth: 1, slug: "标题", text: "标题" },
    { depth: 2, slug: "前言", text: "前言" },
    { depth: 3, slug: "定义响应体-dto", text: "定义响应体 DTO" },
    { depth: 4, slug: "细节", text: "细节" },
    { depth: 5, slug: "过深", text: "过深" },
  ];

  it("只收录 h2–h4，剔除 h1 与 h5 及更深层级", () => {
    assert.deepEqual(
      selectTocHeadings(headings).map((heading) => heading.slug),
      ["前言", "定义响应体-dto", "细节"],
    );
  });

  it("保持原有顺序且不修改入参", () => {
    const input = [...headings];
    const result = selectTocHeadings(input);
    assert.notEqual(result, input);
    assert.equal(input.length, headings.length);
  });

  it("空数组返回空数组", () => {
    assert.deepEqual(selectTocHeadings([]), []);
  });
});
