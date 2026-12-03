// OG 封面统一风格：黑底终端风（与手作封面 00-cover-og.png 同一设计语言）。
// 设计基准 1200×630，全部按 2 倍尺寸渲染（2400×1260）以保证平台压缩后的清晰度。
// 字体为站内同款 Maple Mono CN（本地子集，加载见 src/utils/loadGoogleFont.ts）。
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import satori from "satori";
import type { SatoriOptions } from "satori";
import { SITE } from "@/config";

dayjs.extend(utc);
dayjs.extend(timezone);

/** satori 的入参是 ReactNode，但模板按 vdom 字面量书写，这里给出可复用的结构类型 */
export type CoverStyle = Record<string, string | number>;

export interface CoverNode {
  type: string;
  props: {
    style?: CoverStyle;
    children?: unknown;
  };
}

export const coverYear = (date: Date | string = new Date()): string =>
  dayjs(date).tz(SITE.timezone).format("YYYY");

export const coverMonth = (date: Date | string): string =>
  dayjs(date).tz(SITE.timezone).format("YYYY.MM");

export const COVER = {
  bg: "#0b0b0b",
  fg: "#f2f2f2",
  desc: "#a8a8a8",
  muted: "#8c8c8c",
  faint: "#7d7d7d",
  hairline: "#3a3a3a",
  accent: "#ff6a2b",
  font: "Maple Mono CN",
  width: 2400, // 1200 × 2
  height: 1260, // 630 × 2
};

export function coverRoot(): CoverStyle {
  return {
    height: "100%",
    width: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    backgroundColor: COVER.bg,
    color: COVER.fg,
    padding: "90px",
  };
}

export function coverTopBar(left: string, right: string): CoverNode {
  return {
    type: "div",
    props: {
      style: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        fontFamily: COVER.font,
        fontSize: 26,
        letterSpacing: 5,
        color: COVER.faint,
        paddingBottom: 22,
        borderBottom: `1px solid ${COVER.hairline}`,
      },
      children: [
        { type: "span", props: { style: {}, children: left } },
        { type: "span", props: { style: {}, children: right } },
      ],
    },
  };
}

export function coverKicker(text: string): CoverNode {
  return {
    type: "div",
    props: {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 14,
        fontFamily: COVER.font,
        fontSize: 58,
        color: COVER.accent,
      },
      children: [
        { type: "span", props: { style: {}, children: `$ ${text}` } },
        {
          type: "div",
          props: {
            style: { width: 30, height: 56, backgroundColor: COVER.accent },
          },
        },
      ],
    },
  };
}

/** vdom 字面量 → satori 入参：运行时同构，只在类型边界转换一次 */
export const toSatori = (node: CoverNode): Parameters<typeof satori>[0] =>
  node as unknown as Parameters<typeof satori>[0];

export function coverSatoriOptions(
  fonts: SatoriOptions["fonts"]
): SatoriOptions {
  return {
    width: COVER.width,
    height: COVER.height,
    embedFont: true,
    fonts,
  };
}
