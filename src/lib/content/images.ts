/** 文章图片支持的扩展名（小写基准，大小写后缀都算）。 */
export const IMAGE_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "webp",
  "avif",
  "gif",
] as const;

/**
 * 文章图片扩展名清单（glob pattern，大小写都列出）：新增格式只改这一处。
 * `content.config.ts`、各保留页面的 glob 与压缩脚本都引用它，不要复制字符串。
 */
export const IMAGE_GLOB_EXT = `{${[
  ...IMAGE_EXTENSIONS,
  ...IMAGE_EXTENSIONS.map((ext) => ext.toUpperCase()),
].join(",")}}`;
