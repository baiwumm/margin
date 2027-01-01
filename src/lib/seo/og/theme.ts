/**
 * OG 图尺寸与暖纸镜像常量（ui-spec.md §5.5）：只有浅色暖纸一套，不随浏览者主题变化。
 * 色值镜像 src/styles/tokens.css 的浅色 token，改 §2 色彩表时同步这里。
 */
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export const OG_COLORS = {
  paper: "#f4f0e7",
  ink: "#241f19",
  inkSoft: "#5c5348",
  inkMuted: "#847a6c",
  accent: "#c64a30",
  accentSoft: "#f7e3da",
  hairline: "#e6dfd2",
} as const;

/** 英文与数字走 Inter，中文回落到 Noto Serif SC。 */
export const OG_FONT_STACK = "Inter, Noto Serif SC";
