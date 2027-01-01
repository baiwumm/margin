import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { groupPostsByArchive } from "../../src/lib/content/archives.ts";
import { filterPosts } from "../../src/lib/content/filterPosts.ts";
import type { BlogPostLike } from "../../src/lib/content/posts.ts";

function makePost(overrides: Partial<BlogPostLike> = {}): BlogPostLike {
  return {
    slug: "sample",
    title: "示例标题",
    description: "这篇文章用于测试归档分组。",
    pubDatetime: new Date("2026-12-20T10:00:00+08:00"),
    tags: ["测试"],
    body: "示例正文",
    ...overrides,
  };
}

describe("groupPostsByArchive", () => {
  const posts = [
    makePost({
      slug: "2024-07",
      pubDatetime: new Date("2024-07-14T10:06:00+08:00"),
    }),
    makePost({
      slug: "2026-08",
      pubDatetime: new Date("2026-08-19T00:00:00+08:00"),
    }),
    makePost({
      slug: "2026-10-01",
      pubDatetime: new Date("2026-10-01T08:00:00+08:00"),
    }),
    makePost({
      slug: "2026-10-16",
      pubDatetime: new Date("2026-10-16T12:30:00+08:00"),
    }),
  ];

  it("年、月、月内均降序，空月不出现", () => {
    const grouped = groupPostsByArchive(posts, "Asia/Shanghai");
    assert.deepEqual(
      grouped.map((year) => [year.year, year.count]),
      [
        ["2026", 3],
        ["2024", 1],
      ],
    );
    assert.deepEqual(
      grouped[0].months.map((month) => month.month),
      ["10", "08"],
    );
    assert.deepEqual(
      grouped[0].months[0].posts.map((post) => post.slug),
      ["2026-10-16", "2026-10-01"],
    );
    assert.deepEqual(
      grouped[1].months.map((month) => month.month),
      ["07"],
    );
  });

  it("按单篇 timezone 优先于默认时区判断年月", () => {
    const boundary = makePost({
      slug: "boundary",
      pubDatetime: new Date("2025-12-31T20:00:00.000Z"),
    });
    const inShanghai = groupPostsByArchive([boundary], "Asia/Shanghai");
    assert.deepEqual(
      inShanghai.map((year) => [year.year, year.months[0].month]),
      [["2026", "01"]],
    );

    const inUtc = groupPostsByArchive(
      [{ ...boundary, timezone: "UTC" }],
      "Asia/Shanghai",
    );
    assert.deepEqual(
      inUtc.map((year) => [year.year, year.months[0].month]),
      [["2025", "12"]],
    );
  });

  it("draft 与定时稿不进入归档", () => {
    const now = new Date("2026-12-30T12:00:00+08:00");
    const visible = filterPosts(
      [
        makePost({
          slug: "visible",
          pubDatetime: new Date("2026-10-16T12:30:00+08:00"),
        }),
        makePost({
          slug: "draft",
          draft: true,
          pubDatetime: new Date("2026-10-17T12:30:00+08:00"),
        }),
        makePost({
          slug: "scheduled",
          pubDatetime: new Date(now.getTime() + 20 * 60_000),
        }),
      ],
      { now, dev: false, scheduledMarginMinutes: 15 },
    );
    const grouped = groupPostsByArchive(visible, "Asia/Shanghai");
    assert.equal(grouped.length, 1);
    assert.equal(grouped[0].year, "2026");
    assert.equal(grouped[0].months.length, 1);
    assert.deepEqual(
      grouped[0].months[0].posts.map((post) => post.slug),
      ["visible"],
    );
  });

  it("没有文章时返回空数组", () => {
    assert.deepEqual(groupPostsByArchive([], "Asia/Shanghai"), []);
  });
});
