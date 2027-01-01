import { readFileSync } from "node:fs";
import path from "node:path";
import type { Font } from "satori";

// 构建与脚本都在仓库根目录执行；用 cwd 而不是 import.meta.url，避免端点打包后相对路径失效。
const FONT_DIR = path.resolve(process.cwd(), "src/assets/fonts/og");

let fonts: Font[] | null = null;

/**
 * OG 图字体只读本地预裁子集（不联网、不读系统字体）。
 * 字体 Buffer 与 fonts 数组在进程内复用同一引用：Satori 以 Buffer 引用作 FontLoader 缓存键，
 * 同一个字体引擎按本张卡片用到的代码点缓存字形，避免每张图重复解析整份字体。
 */
export function getOgFonts(): Font[] {
  if (fonts) return fonts;
  const inter = readFileSync(path.join(FONT_DIR, "Inter-Regular.ttf"));
  const noto = readFileSync(path.join(FONT_DIR, "NotoSerifSC-Regular.ttf"));
  fonts = [
    { name: "Inter", data: inter, weight: 400, style: "normal" },
    { name: "Noto Serif SC", data: noto, weight: 400, style: "normal" },
  ];
  return fonts;
}
