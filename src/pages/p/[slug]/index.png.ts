import type { APIRoute } from "astro";
import { SITE } from "../../../config/site.ts";
import {
  getVisibleBlogPosts,
  type BlogPostLike,
} from "../../../lib/content/blog.ts";
import { formatDottedDate } from "../../../lib/content/datetime.ts";
import { getReadingStats } from "../../../lib/content/readingTime.ts";
import { hasCustomOgImage, renderPostOg } from "../../../lib/seo/og/index.ts";

export async function getStaticPaths() {
  const { sortedPosts, entryBySlug } = await getVisibleBlogPosts();
  return sortedPosts
    .filter(
      (post) => !hasCustomOgImage(entryBySlug.get(post.slug)?.data.ogImage),
    )
    .map((post) => ({ params: { slug: post.slug }, props: { post } }));
}

export const GET: APIRoute<{ post: BlogPostLike }> = async ({ props }) => {
  const { post } = props;
  const png = await renderPostOg({
    title: post.title,
    description: post.description,
    dateLabel: formatDottedDate(
      post.pubDatetime,
      post.timezone ?? SITE.timezone,
    ),
    readingTimeLabel: `约 ${getReadingStats(post.body).readingTime} 分钟阅读`,
    tags: post.tags.slice(0, 3),
  });
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
};
