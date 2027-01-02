import type { APIRoute } from "astro";
import { toTitleKey } from "../lib/comments/giscus.ts";
import { getVisibleBlogPosts } from "../lib/content/blog.ts";
import { postPath } from "../lib/content/paths.ts";

// 构建期生成「路径键 → 文章中文标题」映射，供评论邮件通知脚本查真实标题
// （giscus 的 discussion.title 只是 pathname，不含中文标题）。
export const GET: APIRoute = async () => {
  const { posts } = await getVisibleBlogPosts();
  const entries = posts
    .map((post) => [toTitleKey(postPath(post.slug)), post.title] as const)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const map: Record<string, string> = {};
  for (const [key, title] of entries) map[key] = title;
  return new Response(`${JSON.stringify(map, null, 2)}\n`, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
