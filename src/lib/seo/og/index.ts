import { SITE } from "../../../config/site.ts";
import { postPath, tagPath } from "../../content/paths.ts";
import { renderOgImage } from "./render.ts";
import {
  postOgElement,
  siteOgElement,
  tagOgElement,
  type PostOgInput,
  type TagOgInput,
} from "./templates.ts";

export const SITE_OG_PATH = "/og.png";

export function siteOgImageUrl(): string {
  return `${SITE.domain}${SITE_OG_PATH}`;
}

export function tagOgImageUrl(tagSlug: string): string {
  return `${SITE.domain}${tagPath(tagSlug)}og.png`;
}

/** 内容集合 image() 解析出的 ImageMetadata 或手写字符串；两者都按站内绝对 URL 输出。 */
export type PostOgImage = string | { src: string } | null | undefined;

export function hasCustomOgImage(image: PostOgImage): boolean {
  return image !== null && image !== undefined;
}

/** frontmatter 自定义 ogImage 时直接引用该图，否则指向构建期生成的 /p/<slug>/index.png。 */
export function postOgImageUrl(slug: string, image: PostOgImage): string {
  if (!image) return `${SITE.domain}${postPath(slug)}index.png`;
  const raw = typeof image === "string" ? image : image.src;
  if (/^https?:\/\//i.test(raw)) return raw;
  return new URL(raw, SITE.domain).href;
}

export async function renderSiteOg(): Promise<Buffer> {
  return renderOgImage(
    siteOgElement({ slogan: SITE.heroSlogan, subtitle: SITE.desc }),
  );
}

export async function renderPostOg(input: PostOgInput): Promise<Buffer> {
  return renderOgImage(postOgElement(input));
}

export async function renderTagOg(input: TagOgInput): Promise<Buffer> {
  return renderOgImage(tagOgElement(input));
}
