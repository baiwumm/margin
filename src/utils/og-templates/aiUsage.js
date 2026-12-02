import satori from "satori";
import { SITE } from "@/config";
import loadGoogleFonts from "../loadGoogleFont";
import {
  COVER,
  coverRoot,
  coverTopBar,
  coverKicker,
  coverSatoriOptions,
} from "./frame";

/** 与 /ai-usage 页面同一套量级换算，保证分享卡与页面数字读法一致。 */
const formatTokens = value => {
  if (value >= 1e8) return `${(value / 1e8).toFixed(2)} 亿`;
  if (value >= 1e4) return `${(value / 1e4).toFixed(1)} 万`;
  return value.toLocaleString("zh-CN");
};

/**
 * Generates an OG image for the AI usage page.
 * @param {object} snapshot - token-usage 公开聚合快照（见 src/utils/aiUsage.ts）
 */
export default async snapshot => {
  const hostname = new URL(SITE.website).hostname;
  const { totals, meta } = snapshot;

  const stats = [
    `$${totals.costUsd.toFixed(2)}`,
    `${totals.activeDays} 天有记录`,
    `${meta.sourceCount} 个 Agent`,
    `${meta.modelCount} 个模型`,
  ].join("  ·  ");

  return satori(
    {
      type: "div",
      props: {
        style: coverRoot(),
        children: [
          coverTopBar(hostname, new Date().getFullYear()),
          {
            type: "div",
            props: {
              style: {
                display: "flex",
                flexDirection: "column",
                marginTop: 80,
              },
              children: [
                coverKicker("ai --usage"),
                {
                  type: "div",
                  props: {
                    style: {
                      display: "flex",
                      alignItems: "baseline",
                      gap: 28,
                      marginTop: 40,
                    },
                    children: [
                      {
                        type: "span",
                        props: {
                          style: {
                            fontFamily: COVER.font,
                            fontSize: 200,
                            lineHeight: 1.05,
                            color: COVER.fg,
                          },
                          children: formatTokens(totals.tokens),
                        },
                      },
                      {
                        type: "span",
                        props: {
                          style: {
                            fontFamily: COVER.font,
                            fontSize: 44,
                            letterSpacing: 6,
                            color: COVER.faint,
                          },
                          children: "TOKENS",
                        },
                      },
                    ],
                  },
                },
                {
                  type: "div",
                  props: {
                    style: {
                      fontFamily: COVER.font,
                      fontSize: 40,
                      color: COVER.desc,
                      marginTop: 34,
                    },
                    children: stats,
                  },
                },
              ],
            },
          },
          {
            type: "div",
            props: {
              style: {
                fontFamily: COVER.font,
                fontSize: 26,
                letterSpacing: 4,
                color: COVER.muted,
              },
              children: `${SITE.title} · ${SITE.author}`,
            },
          },
        ],
      },
    },
    coverSatoriOptions(await loadGoogleFonts())
  );
};
