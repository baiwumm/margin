/**
 * seriesMembers（P2-16 / D91）：同系列成员按发布时间升序；不足 2 篇不渲染。
 * 契约 PostMeta.series 是加性可选字段，未写的文章不带该键。
 */
import { describe, expect, it } from "vitest";

import { seriesMembers } from "@/utils/series";
import type { PostMeta } from "@/types/api";

const post = (slug: string, pubDatetime: string, series?: string): PostMeta => ({
  slug,
  path: `/posts/${slug}/`,
  title: slug,
  description: "",
  tags: [],
  ...(series ? { series } : {}),
  pubDatetime,
  modDatetime: null,
  featured: false,
  draft: false,
  ogImage: null,
  readingTime: 1,
  wordCount: 10,
});

describe("seriesMembers", () => {
  const posts = [
    post("c", "2026-03-01T00:00:00Z", "全栈"),
    post("a", "2026-01-01T00:00:00Z", "全栈"),
    post("b", "2026-02-01T00:00:00Z", "全栈"),
    post("x", "2026-01-15T00:00:00Z", "其他"),
    post("y", "2026-01-20T00:00:00Z"),
  ];

  it("按发布时间升序（系列按章节顺序读）", () => {
    expect(seriesMembers(posts, "全栈").map(p => p.slug)).toEqual(["a", "b", "c"]);
  });

  it("只挑同系列：其他系列与无 series 的文章排除", () => {
    expect(seriesMembers(posts, "其他").map(p => p.slug)).toEqual([]);
    expect(seriesMembers(posts, "全栈").every(p => p.series === "全栈")).toBe(true);
  });

  it("不足 2 篇返回空（端上不渲染）", () => {
    expect(seriesMembers([post("a", "2026-01-01T00:00:00Z", "只有一篇")], "只有一篇")).toEqual([]);
  });

  it("空/缺省输入安全", () => {
    expect(seriesMembers(null, "全栈")).toEqual([]);
    expect(seriesMembers(posts, "")).toEqual([]);
    expect(seriesMembers(posts, undefined)).toEqual([]);
  });
});
