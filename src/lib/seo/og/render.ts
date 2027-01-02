import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import { getOgFonts } from "./fonts.ts";
import { assertGlyphsCovered } from "./glyphs.ts";
import { OG_HEIGHT, OG_WIDTH } from "./theme.ts";

/** Satori 接受 React 风格的纯对象节点；项目不引入 React，这里用最小节点工厂拼树。 */
export interface OgNode {
  type: string;
  props: Record<string, unknown>;
}

type OgChild = OgNode | string | number | null | undefined | false;

export function h(
  type: string,
  props: Record<string, unknown>,
  ...children: OgChild[]
): OgNode {
  const kids = children.filter(
    (child) => child !== null && child !== undefined && child !== false,
  );
  return {
    type,
    props: { ...props, children: kids.length === 1 ? kids[0] : kids },
  };
}

export async function renderOgImage(element: OgNode): Promise<Buffer> {
  const fonts = getOgFonts();
  assertGlyphsCovered(element, fonts);
  const svg = await satori(element as Parameters<typeof satori>[0], {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts,
  });
  // Satori 已把文字转成路径，resvg 不需要也不应该读取系统字体。
  const resvg = new Resvg(svg, {
    fitTo: { mode: "original" },
    font: { loadSystemFonts: false },
  });
  return resvg.render().asPng();
}
