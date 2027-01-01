import {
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
