/**
 * classifyUnknown（D83 / P1-7）：用线上 49 处 unknown 全量夹具逐条断言归类。
 * 夹具 = test/golden/unknown-blocks.json（2026-12-08 从 83 篇正文全量抓取，
 * { slug, raw }），实测分布 35 skip / 3 video / 11 banner。
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { classifyUnknown } from "@/utils/unknownBlock";

type Fixture = { slug: string; raw: string };

const fixtures: Fixture[] = JSON.parse(
  readFileSync(resolve(__dirname, "golden/unknown-blocks.json"), "utf8")
);

describe("classifyUnknown（线上 49 处全量夹具，D83）", () => {
  it("分布 = 45 skip / 3 video / 1 banner（横幅 49 → 1）", () => {
    const tally = { skip: 0, video: 0, banner: 0 };
    for (const f of fixtures) tally[classifyUnknown(f.raw).kind]++;
    expect(tally).toEqual({ skip: 45, video: 3, banner: 1 });
  });

  it("skip：单个标签（含带属性的布局 div 与闭合标签），无文本", () => {
    expect(classifyUnknown("<u>")).toEqual({ kind: "skip" });
    expect(classifyUnknown("</div>")).toEqual({ kind: "skip" });
    // 属性值内含 >（Tailwind 任意变体）仍属纯标签
    expect(
      classifyUnknown('<div class="grid sm:grid-cols-3 gap-4 [&>p]:my-0 [&>p>img]:my-0">')
    ).toEqual({ kind: "skip" });
  });

  it("video：BV 号 id 保留；URL 型 id 转 src；title 透传", () => {
    expect(classifyUnknown('<Video id="BV1GJ411x7h7" />')).toEqual({
      kind: "video",
      data: { id: "BV1GJ411x7h7" },
    });
    expect(
      classifyUnknown(
        '<Video\nsrc="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"\ntitle="CC0 示例视频"\n/>'
      )
    ).toEqual({
      kind: "video",
      data: {
        src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
        title: "CC0 示例视频",
      },
    });
    // YouTube id ⇒ 转 src 复制，不得错拼成 B 站地址
    expect(
      classifyUnknown('<Video id="https://www.youtube.com/watch?v=dQw4w9WgXcQ" />')
    ).toEqual({
      kind: "video",
      data: { src: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    });
  });

  it("banner：Video 无 id / src 属性解析失败回落横幅；裸 URL 维持横幅", () => {
    expect(classifyUnknown("<Video />")).toEqual({ kind: "banner" });
    expect(
      classifyUnknown("https://images.unsplash.com/photo-1461749280684-dccba630e2f6")
    ).toEqual({ kind: "banner" });
    expect(classifyUnknown("<Video")).toEqual({ kind: "banner" });
  });

  it("空串 / 纯空白 → skip", () => {
    expect(classifyUnknown("")).toEqual({ kind: "skip" });
    expect(classifyUnknown("   \n  ")).toEqual({ kind: "skip" });
  });
});
