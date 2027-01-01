import type { RSSFeedItem, RSSOptions } from "@astrojs/rss";
import { SITE } from "../../config/site.ts";
import { postPath } from "../content/paths.ts";
import { canonicalUrl } from "./canonical.ts";

export const RSS_PATH = "/rss.xml";
export const RSS_STYLESHEET = "/rss.xsl";

export interface RssPostLike {
  slug: string;
  title: string;
  description: string;
  pubDatetime: Date;
  tags: readonly string[];
}

/** 条目链接直接用带尾斜杠与 www 域的绝对 URL，@astrojs/rss 不会改写已合法的 URL。 */
export function buildRssItems(posts: readonly RssPostLike[]): RSSFeedItem[] {
  return posts.map((post) => ({
    title: post.title,
    description: post.description,
    pubDate: post.pubDatetime,
    link: canonicalUrl(postPath(post.slug)),
    categories: [...post.tags],
  }));
}

export function buildRssOptions(posts: readonly RssPostLike[]): RSSOptions {
  return {
    title: `${SITE.name}（${SITE.subtitle}）`,
    description: SITE.desc,
    site: SITE.domain,
    stylesheet: RSS_STYLESHEET,
    trailingSlash: true,
    items: buildRssItems(posts),
  };
}
