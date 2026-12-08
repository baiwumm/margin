/**
 * 集合装配层：把 margin 的三集合（blog / galleries / moments）整理成导出层
 * 中间结构，供 builders 使用。排序口径 D40（pubDatetime 降序）。
 */
import { getCollection } from "astro:content";
import postFilter from "../postFilter";
import { getEntryPath, getGallerySlug } from "../contentEntry";
import { getReadingMinutes, getWordCount } from "../readingTime";
import { galleryAltOverrides } from "../galleryImages";
import { buildTags } from "./tags";
import { imageKeys, rawGalleryFiles } from "./globs";
import type { Moment, Tag } from "./types";

export interface PostItem {
  slug: string;
  path: string;
  title: string;
  description: string;
  tags: string[];
  /** 文章系列名（可选，P2-03）；未写则不导出该字段 */
  series?: string;
  pubDatetime: Date;
  modDatetime: Date | null;
  featured: boolean;
  ogImage?: string;
  filePath: string;
  body: string;
  wordCount: number;
  readingMinutes: number;
}

/** frontmatter 中 coverImage 的相对路径（未写则 undefined） */
export function coverImageRef(raw: string): string | undefined {
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)?.[1] ?? "";
  const m = /^\s*coverImage:\s*["']?([^"'\n]+?)["']?\s*$/m.exec(fm);
  return m?.[1]?.trim() || undefined;
}

export async function collectPosts(): Promise<PostItem[]> {
  const entries = await getCollection("blog", postFilter);
  const items = entries.map(entry => {
    const body = entry.body ?? "";
    const path = getEntryPath(entry); // /posts/<slug>
    return {
      slug: path.replace(/^\/posts\//, ""),
      path,
      title: entry.data.title,
      description: entry.data.description,
      tags: entry.data.tags,
      ...(entry.data.series ? { series: entry.data.series } : {}),
      pubDatetime: new Date(entry.data.pubDatetime),
      modDatetime: entry.data.modDatetime
        ? new Date(entry.data.modDatetime)
        : null,
      featured: Boolean(entry.data.featured),
      ogImage:
        typeof entry.data.ogImage === "string"
          ? entry.data.ogImage
          : entry.data.ogImage?.src,
      filePath: entry.filePath ?? "",
      body,
      wordCount: getWordCount(body),
      readingMinutes: getReadingMinutes(body),
    };
  });
  items.sort((a, b) => b.pubDatetime.getTime() - a.pubDatetime.getTime());
  return items;
}

export interface GalleryItem {
  slug: string;
  path: string;
  title: string;
  description: string;
  tags: string[];
  pubDatetime: Date;
  filePath: string;
  raw: string;
  /** 画廊图片 glob 键（文件名字典序 = 站点顺序） */
  photoKeys: string[];
  /** frontmatter `images` 的 alt 覆盖表（文件名 → alt），未配置为空对象 */
  imageAlts: Record<string, string>;
}

export function galleryPhotoKeys(base: string): string[] {
  return imageKeys(`/src/data/${base}/`);
}

export async function collectGalleries(): Promise<GalleryItem[]> {
  const entries = await getCollection("galleries", e => !e.data.draft);
  return entries
    .map(entry => {
      const slug = getGallerySlug(entry.id);
      return {
        slug,
        path: getEntryPath(entry),
        title: entry.data.title,
        description: entry.data.description,
        tags: entry.data.tags,
        pubDatetime: new Date(entry.data.pubDatetime),
        filePath: entry.filePath ?? "",
        raw: rawGalleryFiles[`/${entry.filePath ?? ""}`] ?? "",
        photoKeys: galleryPhotoKeys(`galleries/${slug}`),
        imageAlts: Object.fromEntries(galleryAltOverrides(entry.data.images)),
      };
    })
    .sort((a, b) => b.pubDatetime.getTime() - a.pubDatetime.getTime());
}

export interface MomentItem {
  moment: Moment;
  /** 瞬间图片 glob 键（站点顺序） */
  imageKeys: string[];
}

export function momentImageKeys(slug: string): string[] {
  return imageKeys(`/src/data/moments/${slug}/`);
}

export async function collectMoments(): Promise<MomentItem[]> {
  const entries = await getCollection("moments", e => !e.data.draft);
  const items: MomentItem[] = entries.map(entry => {
    const slug = getGallerySlug(entry.id);
    const data: Moment = {
      id: slug,
      text: entry.data.text,
      pubDatetime: new Date(entry.data.pubDatetime).toISOString(),
      images: [],
      tags: entry.data.tags,
      ...(entry.data.music
        ? {
            music: {
              platform: entry.data.music.platform,
              id: entry.data.music.id,
              ...(entry.data.music.audio
                ? { audio: entry.data.music.audio }
                : {}),
            },
          }
        : {}),
      ...(entry.data.video
        ? {
            video: {
              ...(entry.data.video.id ? { id: entry.data.video.id } : {}),
              ...(entry.data.video.src ? { src: entry.data.video.src } : {}),
              ...(entry.data.video.poster
                ? { poster: entry.data.video.poster }
                : {}),
              ...(entry.data.video.title
                ? { title: entry.data.video.title }
                : {}),
              ...(entry.data.video.ratio
                ? { ratio: entry.data.video.ratio }
                : {}),
            },
          }
        : {}),
      likes: null,
    };
    return { moment: data, imageKeys: momentImageKeys(slug) };
  });
  items.sort(
    (a, b) =>
      new Date(b.moment.pubDatetime).getTime() -
      new Date(a.moment.pubDatetime).getTime()
  );
  return items;
}

export async function collectTags(
  posts: PostItem[],
  galleries: GalleryItem[]
): Promise<Tag[]> {
  return buildTags(posts, galleries);
}
