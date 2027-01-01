import { SITE } from "../../../config/site.ts";
import { h, type OgNode } from "./render.ts";
import { OG_COLORS, OG_FONT_STACK, OG_HEIGHT, OG_WIDTH } from "./theme.ts";

const MARK_PATH = "M56 208V64l72 44 72-44v144";

const rootStyle = {
  width: OG_WIDTH,
  height: OG_HEIGHT,
  boxSizing: "border-box",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  padding: "72px 80px",
  backgroundColor: OG_COLORS.paper,
  color: OG_COLORS.ink,
  fontFamily: OG_FONT_STACK,
};

const headerStyle = {
  display: "flex",
  alignItems: "center",
  gap: 20,
};

const kickerStyle = {
  fontSize: 26,
  lineHeight: 1,
  letterSpacing: 4,
  color: OG_COLORS.accent,
};

const bodyStyle = {
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  flex: 1,
  width: "100%",
  minWidth: 0,
};

const footerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  borderTop: `1px solid ${OG_COLORS.hairline}`,
  paddingTop: 24,
};

const footerLeftStyle = {
  fontSize: 28,
  lineHeight: 1.2,
  color: OG_COLORS.inkMuted,
};

const footerRightStyle = {
  display: "flex",
  alignItems: "center",
  gap: 10,
};

const footerDotStyle = {
  width: 14,
  height: 14,
  borderRadius: 9999,
  backgroundColor: OG_COLORS.accent,
};

const footerDomainStyle = {
  fontSize: 26,
  lineHeight: 1.2,
  color: OG_COLORS.inkMuted,
};

function clampStyle(lines: number) {
  return {
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: lines,
    overflow: "hidden",
    textOverflow: "ellipsis",
    width: "100%",
    minWidth: 0,
    wordBreak: "break-word",
  };
}

function mark(): OgNode {
  return h(
    "svg",
    { width: 64, height: 64, viewBox: "0 0 256 256", fill: "none" },
    h("path", {
      d: MARK_PATH,
      fill: "none",
      stroke: OG_COLORS.ink,
      strokeWidth: 40,
      strokeLinejoin: "round",
    }),
    h("rect", {
      x: 106,
      y: 156,
      width: 44,
      height: 52,
      rx: 6,
      fill: OG_COLORS.accent,
    }),
  );
}

function ogFrame(body: OgNode[], footerLeft: string): OgNode {
  const domain = SITE.domain.replace(/^https?:\/\//, "");
  return h(
    "div",
    { style: rootStyle },
    h(
      "div",
      { style: headerStyle },
      mark(),
      h("div", { style: kickerStyle }, "MARGIN · 边白"),
    ),
    h("div", { style: bodyStyle }, ...body),
    h(
      "div",
      { style: footerStyle },
      h("div", { style: footerLeftStyle }, footerLeft),
      h(
        "div",
        { style: footerRightStyle },
        h("div", { style: footerDotStyle }),
        h("div", { style: footerDomainStyle }, domain),
      ),
    ),
  );
}

export interface SiteOgInput {
  slogan: string;
  subtitle: string;
}

/** 主标语按中文逗号分成两行（与首页 Hero 的固定两行断行一致），每行单行省略。 */
function splitSlogan(slogan: string): string[] {
  const parts = slogan.split("，");
  if (parts.length < 2) return [slogan];
  return parts
    .map((part, index) => (index < parts.length - 1 ? `${part}，` : part))
    .filter((line) => line.length > 0)
    .slice(0, 2);
}

export function siteOgElement(input: SiteOgInput): OgNode {
  return ogFrame(
    [
      h(
        "div",
        {
          style: {
            display: "flex",
            flexDirection: "column",
            width: "100%",
            minWidth: 0,
          },
        },
        ...splitSlogan(input.slogan).map((line) =>
          h(
            "div",
            {
              style: {
                width: "100%",
                minWidth: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                fontSize: 88,
                lineHeight: 1.25,
                color: OG_COLORS.ink,
              },
            },
            line,
          ),
        ),
      ),
      h(
        "div",
        {
          style: {
            ...clampStyle(1),
            marginTop: 28,
            fontSize: 40,
            lineHeight: 1.4,
            color: OG_COLORS.inkSoft,
          },
        },
        input.subtitle,
      ),
    ],
    "",
  );
}

/** 标题三档字号：≤ 16 字 80px、≤ 32 字 60px、其余 48px（ui-spec §5.5）。 */
export function postTitleFontSize(title: string): number {
  const length = [...title].length;
  if (length <= 16) return 80;
  if (length <= 32) return 60;
  return 48;
}

export interface PostOgInput {
  title: string;
  description: string;
  dateLabel: string;
  readingTimeLabel: string;
  tags: readonly string[];
}

const tagCapsuleStyle = {
  padding: "8px 18px",
  border: `1px solid ${OG_COLORS.hairline}`,
  borderRadius: 9999,
  backgroundColor: OG_COLORS.accentSoft,
  color: OG_COLORS.accent,
  fontSize: 26,
  lineHeight: 1.2,
};

export function postOgElement(input: PostOgInput): OgNode {
  const body: OgNode[] = [
    h(
      "div",
      {
        style: {
          ...clampStyle(3),
          fontSize: postTitleFontSize(input.title),
          lineHeight: 1.25,
          color: OG_COLORS.ink,
        },
      },
      input.title,
    ),
    h(
      "div",
      {
        style: {
          ...clampStyle(2),
          marginTop: 20,
          fontSize: 32,
          lineHeight: 1.45,
          color: OG_COLORS.inkSoft,
        },
      },
      input.description,
    ),
  ];
  const tags = input.tags.slice(0, 3);
  if (tags.length > 0) {
    body.push(
      h(
        "div",
        {
          style: {
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            marginTop: 24,
          },
        },
        ...tags.map((tag) => h("div", { style: tagCapsuleStyle }, tag)),
      ),
    );
  }
  return ogFrame(body, `${input.dateLabel} · ${input.readingTimeLabel}`);
}

export interface TagOgInput {
  name: string;
  countLabel: string;
}

export function tagOgElement(input: TagOgInput): OgNode {
  return ogFrame(
    [
      h(
        "div",
        {
          style: {
            ...clampStyle(2),
            fontSize: 112,
            lineHeight: 1.15,
            color: OG_COLORS.ink,
          },
        },
        input.name,
      ),
      h(
        "div",
        {
          style: {
            marginTop: 24,
            fontSize: 40,
            lineHeight: 1.4,
            color: OG_COLORS.inkSoft,
          },
        },
        input.countLabel,
      ),
    ],
    "",
  );
}
