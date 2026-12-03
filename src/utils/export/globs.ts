import type { ImageMetadata } from "astro";

type ImageModule = { default: ImageMetadata };

/** 导出层唯一的内容原文 glob；站点与 remarkLinkCard 仍各自维护渲染侧 glob。 */
export const rawBlogFiles = import.meta.glob<string>(
  "/src/data/blog/**/[^_]*.{md,mdx}",
  {
    query: "?raw",
    import: "default",
    eager: true,
  }
);

export const rawGalleryFiles = import.meta.glob<string>(
  "/src/data/galleries/**/index.{md,mdx}",
  {
    query: "?raw",
    import: "default",
    eager: true,
  }
);

/** 导出层唯一的图片 metadata glob，供 images 与集合装配共同使用。 */
export const sourceImages = new Map<string, ImageMetadata>();
for (const map of [
  import.meta.glob<ImageModule>(
    "/src/data/blog/**/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP}",
    { eager: true }
  ),
  import.meta.glob<ImageModule>(
    "/src/data/galleries/**/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP}",
    { eager: true }
  ),
  import.meta.glob<ImageModule>(
    "/src/data/moments/**/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP}",
    { eager: true }
  ),
]) {
  for (const [key, mod] of Object.entries(map)) {
    sourceImages.set(key, mod.default);
  }
}

export function imageKeys(prefix: string): string[] {
  return [...sourceImages.keys()]
    .filter(key => key.startsWith(prefix) && !key.includes("index"))
    .sort((a, b) => a.localeCompare(b));
}
