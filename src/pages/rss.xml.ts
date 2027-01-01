import type { APIRoute } from "astro";
import rss from "@astrojs/rss";
import { getVisibleBlogPosts } from "../lib/content/blog.ts";
import { buildRssOptions } from "../lib/seo/rss.ts";

export const GET: APIRoute = async () => {
  const { sortedPosts } = await getVisibleBlogPosts();
  return rss(buildRssOptions(sortedPosts));
};
