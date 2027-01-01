import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  collectTags,
  normalizeTagName,
  selectPostsByTag,
  sortTags,
} from "../../src/lib/content/tags.ts";
import { filterPosts } from "../../src/lib/content/filterPosts.ts";
import type { BlogPostLike } from "../../src/lib/content/posts.ts";

function makePost(overrides: Partial<BlogPostLike> = {}): BlogPostLike {
  return {
    slug: "sample",
    title: "示例标题",
    description: "这篇文章用于测试标签聚合。",
    pubDatetime: new Date("2026-12-20T10:00:00+08:00"),
    tags: ["测试"],
    body: "示例正文",
    ...overrides,
  };
}

describe("标签名归一", () => {
  it("去掉首尾空白但保留原写法", () => {
    assert.equal(normalizeTagName("  Nest.js  "), "Nest.js");
  });
});

describe("collectTags", () => {
  it("大小写不敏感去重，保留首次出现的写法", () => {
    const tags = collectTags([
      makePost({ slug: "a", tags: ["Next.js"] }),
      makePost({ slug: "b", tags: ["next.js"] }),
    ]);
    assert.deepEqual(tags, [{ name: "Next.js", slug: "nextjs", count: 2 }]);
  });

  it("空白归一到同一个标签，计数与名字取首次出现", () => {
    const tags = collectTags([
      makePost({ slug: "a", tags: [" Nest.js "] }),
      makePost({ slug: "b", tags: ["Nest.js"] }),
    ]);
    assert.deepEqual(tags, [{ name: "Nest.js", slug: "nestjs", count: 2 }]);
  });

  it("同一篇文章内重复的标签只计一次", () => {
    const tags = collectTags([makePost({ slug: "a", tags: ["AI", "ai"] })]);
    assert.deepEqual(tags, [{ name: "AI", slug: "ai", count: 1 }]);
  });

  it("缺省 tags 按 schema 口径计入 others", () => {
    const tags = collectTags([
      makePost({ slug: "a", tags: [] }),
      makePost({ slug: "b", tags: ["others"] }),
    ]);
    assert.deepEqual(tags, [{ name: "others", slug: "others", count: 2 }]);
  });

  it("按文章数降序，同数按 zh-Hans-CN 排序器升序", () => {
    const tags = collectTags([
      makePost({ slug: "a", tags: ["Vibecoding", "AI"] }),
      makePost({ slug: "b", tags: ["AI"] }),
      makePost({ slug: "c", tags: ["AI 编程"] }),
    ]);
    assert.deepEqual(
      tags.map((tag) => [tag.name, tag.count]),
      [
        ["AI", 2],
        ["AI 编程", 1],
        ["Vibecoding", 1],
      ],
    );
  });

  it("draft 与定时稿不进入计数", () => {
    const now = new Date("2026-12-30T12:00:00+08:00");
    const visible = filterPosts(
      [
        makePost({ slug: "visible", tags: ["AI"] }),
        makePost({ slug: "draft", tags: ["AI"], draft: true }),
        makePost({
          slug: "scheduled",
          tags: ["AI"],
          pubDatetime: new Date(now.getTime() + 20 * 60_000),
        }),
      ],
      { now, dev: false, scheduledMarginMinutes: 15 },
    );
    assert.deepEqual(collectTags(visible), [
      { name: "AI", slug: "ai", count: 1 },
    ]);
  });
});

describe("sortTags 与 selectPostsByTag", () => {
  it("sortTags 不改动传入数组", () => {
    const input = [
      { name: "B", slug: "b", count: 1 },
      { name: "A", slug: "a", count: 3 },
    ];
    const sorted = sortTags(input);
    assert.deepEqual(
      sorted.map((tag) => tag.slug),
      ["a", "b"],
    );
    assert.deepEqual(
      input.map((tag) => tag.slug),
      ["b", "a"],
    );
  });

  it("selectPostsByTag 按 slug 命中并保持传入顺序", () => {
    const posts = [
      makePost({ slug: "newest", tags: ["Next.js"] }),
      makePost({ slug: "other", tags: ["Vue"] }),
      makePost({ slug: "older", tags: ["next.js"] }),
    ];
    assert.deepEqual(
      selectPostsByTag(posts, "nextjs").map((post) => post.slug),
      ["newest", "older"],
    );
  });
});
