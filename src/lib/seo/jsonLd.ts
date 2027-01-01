import { SITE } from "../../config/site.ts";
import { ABOUT_PATH, POSTS_LIST_PATH, SEARCH_PATH } from "../content/paths.ts";

function publisherOrganization(): Record<string, unknown> {
  return {
    "@type": "Organization",
    name: SITE.name,
    logo: {
      "@type": "ImageObject",
      url: `${SITE.domain}/logo.png`,
    },
  };
}

export function websiteJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    alternateName: SITE.subtitle,
    url: `${SITE.domain}/`,
    description: SITE.desc,
    inLanguage: "zh-CN",
    publisher: publisherOrganization(),
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE.domain}${SEARCH_PATH}?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export interface BlogPostingJsonLdInput {
  title: string;
  description: string;
  pubDatetime: Date;
  dateModified: Date;
  tags: readonly string[];
  canonical: string;
}

export function postJsonLd(
  input: BlogPostingJsonLdInput,
): Record<string, unknown>[] {
  const { title, description, pubDatetime, dateModified, tags, canonical } =
    input;
  return [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: title,
      description,
      datePublished: pubDatetime.toISOString(),
      dateModified: dateModified.toISOString(),
      author: {
        "@type": "Person",
        name: SITE.author,
        url: `${SITE.domain}/`,
      },
      publisher: publisherOrganization(),
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": canonical,
      },
      inLanguage: "zh-CN",
      keywords: tags.join(", "),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "首页",
          item: `${SITE.domain}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "文章",
          item: `${SITE.domain}${POSTS_LIST_PATH}`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: title,
          item: canonical,
        },
      ],
    },
  ];
}

export interface ProfilePageJsonLdInput {
  description: string;
  sameAs: readonly string[];
}

export function profilePageJsonLd(
  input: ProfilePageJsonLdInput,
): Record<string, unknown> {
  const { description, sameAs } = input;
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: SITE.author,
    url: `${SITE.domain}${ABOUT_PATH}`,
    description,
    mainEntity: {
      "@type": "Person",
      name: SITE.author,
      url: `${SITE.domain}/`,
      ...(sameAs.length > 0 ? { sameAs } : {}),
    },
  };
}
