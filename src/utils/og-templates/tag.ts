import satori from "satori";
import { SITE } from "@/config";
import loadGoogleFonts from "../loadGoogleFont";
import {
  COVER,
  coverRoot,
  coverTopBar,
  coverKicker,
  coverSatoriOptions,
  coverYear,
  toSatori,
  type CoverNode,
} from "./frame";

/**
 * Generates an OG image for a tag page.
 * @param tagName - The display name of the tag (e.g. "javascript")
 */
export default async (tagName: string): Promise<string> => {
  const hostname = new URL(SITE.website).hostname;

  const card: CoverNode = {
    type: "div",
    props: {
      style: coverRoot(),
      children: [
        coverTopBar(hostname, coverYear()),
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              flexDirection: "column",
              marginTop: 80,
            },
            children: [
              coverKicker(tagName),
              {
                type: "div",
                props: {
                  style: {
                    fontFamily: COVER.font,
                    fontSize: 152,
                    lineHeight: 1.18,
                    color: COVER.fg,
                    marginTop: 40,
                    overflow: "hidden",
                  },
                  children: `#${tagName}`,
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
  };

  return satori(toSatori(card), coverSatoriOptions(await loadGoogleFonts()));
};
