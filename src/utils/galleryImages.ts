/**
 * 画廊单图元数据（P2-04）：frontmatter `images: [{ file, alt }]` 按文件名覆盖
 * 从文件名推导的 alt，站点详情页、MDX 内嵌与小程序导出三处共用同一份口径。
 * 未配置的图片保持原有文件名推导，旧画廊无需改动。
 */
export type GalleryImageMeta = {
  /** 图片文件名（含扩展名，如 `01-harbor-night.webp`） */
  file: string;
  /** 显式 alt（同时作为灯箱说明） */
  alt?: string;
};

export function galleryAltOverrides(
  images: GalleryImageMeta[] | undefined
): Map<string, string> {
  const overrides = new Map<string, string>();
  for (const image of images ?? []) {
    if (image.alt) overrides.set(image.file, image.alt);
  }
  return overrides;
}
