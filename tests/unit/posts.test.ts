import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { filterPosts } from "../../src/lib/content/filterPosts.ts";
import {
  selectHomeLatest,
  type BlogPostLike,
} from "../../src/lib/content/posts.ts";

function makePost(overrides: Partial<BlogPostLike> = {}): BlogPostLike {
  return {
    slug: "sample",
    title: "示例标题",
    description: "这篇文章用于测试首页选文逻辑。",
    pubDatetime: new Date("2026-12-20T10:00:00+08:00"),
    tags: ["测试"],
    body: "示例正文",
    ...overrides,
  };
}

describe("filterPosts", () => {
  const now = new Date("2026-12-30T12:00:00+08:00");

  it("draft 在 dev 与生产都隐藏；定时稿只在 dev 豁免时间判断", () => {
    const draft = makePost({ slug: "draft", draft: true });
    const farFuture = makePost({
      slug: "future",
      pubDatetime: new Date(now.getTime() + 20 * 60_000),
    });
    const withinMargin = makePost({
      slug: "soon",
      pubDatetime: new Date(now.getTime() + 10 * 60_000),
    });
    const posts = [draft, farFuture, withinMargin];

    assert.deepEqual(
      filterPosts(posts, { now, dev: false, scheduledMarginMinutes: 15 }).map(
        (p) => p.slug,
      ),
      ["soon"],
    );
    assert.deepEqual(
      filterPosts(posts, { now, dev: true, scheduledMarginMinutes: 15 }).map(
        (p) => p.slug,
      ),
      ["future", "soon"],
    );
  });
});

describe("selectHomeLatest", () => {
  it("按 modDatetime ?? pubDatetime 取最新前 6 篇（包含 featured），排除 draft 且不修改原数组", () => {
    const posts: BlogPostLike[] = [
      makePost({
        slug: "feat",
        featured: true,
        pubDatetime: new Date("2026-12-29T09:00:00+08:00"),
      }),
      makePost({
        slug: "hidden-draft",
        draft: true,
        pubDatetime: new Date("2026-12-30T09:00:00+08:00"),
      }),
    ];
    const days = [21, 24, 20, 26, 23, 22, 25, 19];
    for (const day of days) {
      posts.push(
        makePost({
          slug: `normal-${day}`,
          pubDatetime: new Date(Date.UTC(2026, 11, day, 12, 0)),
        }),
      );
    }
    posts.push(
      makePost({
        slug: "bumped-by-mod",
        pubDatetime: new Date(Date.UTC(2026, 11, 1, 12, 0)),
        modDatetime: new Date(Date.UTC(2026, 11, 28, 12, 0)),
      }),
    );
    const originalOrder = posts.map((p) => p.slug);
    const latest = selectHomeLatest(posts, 6);

    assert.equal(latest.length, 6);
    assert.deepEqual(
      latest.map((p) => p.slug),
      [
        "feat",
        "bumped-by-mod",
        "normal-26",
        "normal-25",
        "normal-24",
        "normal-23",
      ],
    );
    assert.ok(latest.every((p) => !p.draft));
    assert.deepEqual(
      posts.map((p) => p.slug),
      originalOrder,
    );
  });

  it("limit 非正数返回空数组，默认取 6 篇", () => {
    const posts = Array.from({ length: 8 }, (_, i) =>
      makePost({
        slug: `p-${i}`,
        pubDatetime: new Date(Date.UTC(2026, 11, 1 + i, 0, 0)),
      }),
    );
    assert.deepEqual(selectHomeLatest(posts, 0), []);
    assert.deepEqual(selectHomeLatest(posts, -3), []);
    assert.equal(selectHomeLatest(posts).length, 6);
  });
});
