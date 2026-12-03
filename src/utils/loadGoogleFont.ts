import fs from "fs";
import path from "path";
import type { SatoriOptions } from "satori";

/** 直接复用 satori 的字体声明类型，避免 OG 模板再做一次强转 */
type FontData = NonNullable<SatoriOptions["fonts"]>[number];

let fontsPromise: Promise<FontData[]> | null = null;

async function readFonts(): Promise<FontData[]> {
  // CJK-capable subset of Maple Mono CN (the site's page font), used so
  // Chinese text renders correctly in OG images. Generated via fonttools
  // pyftsubset from MapleMono-CN-Regular.ttf (v7.0-beta36, SIL OFL 1.1):
  // GB2312 full charset + ASCII/punctuation + all chars used by current
  // site content (titles / tags / descriptions / author).
  const maplePath = path.resolve("./src/assets/fonts/maple-mono-cn-og.ttf");
  const mapleData = fs.readFileSync(maplePath);
  const data = mapleData.buffer.slice(
    mapleData.byteOffset,
    mapleData.byteOffset + mapleData.byteLength
  ) as ArrayBuffer;

  // Satori needs explicit weight entries; both weights share the same subset.
  return [
    { name: "Maple Mono CN", data, weight: 400, style: "normal" },
    { name: "Maple Mono CN", data, weight: 700, style: "normal" },
  ];
}

async function loadGoogleFonts(): Promise<FontData[]> {
  if (!fontsPromise) {
    fontsPromise = readFonts().catch(error => {
      fontsPromise = null;
      throw error;
    });
  }
  return fontsPromise;
}

export default loadGoogleFonts;
