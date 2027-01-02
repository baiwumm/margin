import {
  PUBLIC_GISCUS_CATEGORY,
  PUBLIC_GISCUS_CATEGORY_ID,
  PUBLIC_GISCUS_REPO,
  PUBLIC_GISCUS_REPO_ID,
  PUBLIC_GOOGLE_SITE_VERIFICATION,
  PUBLIC_SOCIAL_GITHUB,
  PUBLIC_SOCIAL_LINKEDIN,
  PUBLIC_SOCIAL_EMAIL,
  PUBLIC_SOCIAL_X,
} from "astro:env/client";

function cleanUrl(value: string | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function toEmailHref(value: string | null): string | null {
  if (!value) return null;
  if (value.startsWith("mailto:") || value.includes("://")) return value;
  return `mailto:${value}`;
}

export interface SocialLinkItem {
  key: "github" | "x" | "linkedin" | "email";
  label: string;
  href: string;
}

export const SOCIAL_LINKS: readonly SocialLinkItem[] = [
  {
    key: "github",
    label: "访问 GitHub 主页",
    href: cleanUrl(PUBLIC_SOCIAL_GITHUB),
  },
  { key: "x", label: "访问 X 主页", href: cleanUrl(PUBLIC_SOCIAL_X) },
  {
    key: "linkedin",
    label: "访问 LinkedIn 主页",
    href: cleanUrl(PUBLIC_SOCIAL_LINKEDIN),
  },
  {
    key: "email",
    label: "发送邮件",
    href: toEmailHref(cleanUrl(PUBLIC_SOCIAL_EMAIL)),
  },
].filter((item): item is SocialLinkItem => item.href !== null);

export const GOOGLE_SITE_VERIFICATION = cleanUrl(
  PUBLIC_GOOGLE_SITE_VERIFICATION,
);

export interface GiscusConfig {
  repo: string;
  repoId: string;
  category: string;
  categoryId: string;
}

function readGiscusConfig(): GiscusConfig | null {
  const repo = cleanUrl(PUBLIC_GISCUS_REPO);
  const repoId = cleanUrl(PUBLIC_GISCUS_REPO_ID);
  const category = cleanUrl(PUBLIC_GISCUS_CATEGORY);
  const categoryId = cleanUrl(PUBLIC_GISCUS_CATEGORY_ID);
  if (!repo || !repoId || !category || !categoryId) return null;
  return { repo, repoId, category, categoryId };
}

/** 四项全部非空才渲染评论区；组件只读这里，不直接读 import.meta.env。 */
export const GISCUS: GiscusConfig | null = readGiscusConfig();
