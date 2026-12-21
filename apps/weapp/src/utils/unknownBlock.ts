/**
 * unknown 块归类（D83 / P1-7）：横幅降噪收口为纯函数。
 * 实测 49 处（金标准夹具 test/golden/unknown-blocks.json）分三类：
 *  · skip   — 去首尾空白后只是单个标签、无文本（布局 div / u sub sup kbd 等 35 处）
 *  · video  — `<Video … />` 解析出 id / src / title（3 处）；解析失败回落横幅
 *  · banner — 其余维持「暂不支持」横幅（grid div 10、裸外域图 URL 1）
 * URL 型 id（如 YouTube）转为 src 复制——不得错拼成 B 站地址。
 */
import type { VideoLike } from "@/components/block/LinkCardBlock";

export type UnknownClassification =
  | { kind: "skip" }
  | { kind: "video"; data: VideoLike }
  | { kind: "banner" };

/** 单个标签（可带属性、可闭合），标签外无文本；属性值内的 > 合法（Tailwind 任意变体 `[&>p]`） */
const PURE_TAG_RE = /^<\/?[a-zA-Z](?:[^>"]|"[^"]*")*>$/;
const VIDEO_RE = /^<Video\b([\s\S]*)\/>\s*$/i;
const ATTR_RE = /(\bid|\bsrc|\btitle)\s*=\s*"([^"]*)"/gi;

export function classifyUnknown(raw: string): UnknownClassification {
  const s = raw.trim();
  if (!s) return { kind: "skip" };
  // Video 先于纯标签判定：<Video … /> 本身也是单个自闭合标签，会被 PURE_TAG_RE 吃掉
  const video = VIDEO_RE.exec(s);
  if (video) {
    const attrs: Record<string, string> = {};
    for (const m of s.matchAll(ATTR_RE)) attrs[m[1].toLowerCase()] = m[2];
    const data: VideoLike = {};
    const id = attrs.id ?? "";
    if (attrs.src) data.src = attrs.src;
    // id 为 URL ⇒ 当 src 复制（YouTube 等）；BV 号形态才保留 id
    else if (/^https?:\/\//i.test(id)) data.src = id;
    else if (id) data.id = id;
    if (attrs.title) data.title = attrs.title;
    if (!data.src && !data.id) return { kind: "banner" };
    return { kind: "video", data };
  }
  if (PURE_TAG_RE.test(s)) return { kind: "skip" };
  return { kind: "banner" };
}
