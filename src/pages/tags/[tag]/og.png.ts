import type { APIRoute } from "astro";
import { getVisibleBlogPosts } from "../../../lib/content/blog.ts";
import { collectTags, type TagSummary } from "../../../lib/content/tags.ts";
import { renderTagOg } from "../../../lib/seo/og/index.ts";

export async function getStaticPaths() {
  const { sortedPosts } = await getVisibleBlogPosts();
  return collectTags(sortedPosts).map((tag) => ({
    params: { tag: tag.slug },
    props: { tag },
  }));
}

export const GET: APIRoute<{ tag: TagSummary }> = async ({ props }) => {
  const png = await renderTagOg({
    name: props.tag.name,
    countLabel: `${props.tag.count} 篇文章`,
  });
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
};
