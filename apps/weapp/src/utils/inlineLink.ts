/**
 * 行内链接解析（D80，审计 H3 / P0-3）：站内文章与标签进对应详情页，其余复制。
 * 站内判定：相对路径，或 host 与当前 base 同域（忽略 www 前缀）；子域视为外链。
 * 不用 `new URL`（小程序运行时无此全局），用正则拆 host / path。
 * decodeURIComponent 遇畸形百分号会抛 URIError，一律 try/catch 回落原串（L7）。
 */
import { currentBase } from "@/services/api/manifest";

export type InlineLinkTarget =
  | { kind: "post"; slug: string }
  | { kind: "tag"; name: string }
  | { kind: "copy"; url: string };

const ABS_RE = /^https?:\/\/([^/?#]+)(\/[^?#]*)?/i;
const POST_RE = /^\/posts\/([^/?#]+)\/?$/;
const TAG_RE = /^\/tags\/([^/?#]+)\/?$/;

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/** 当前 base 的 host（去 www 前缀归一；currentBase 由 manifest 注入，无硬编码域名） */
function siteHost(): string {
  const m = /^https?:\/\/([^/]+)/.exec(currentBase());
  return (m ? m[1] : "").toLowerCase().replace(/^www\./, "");
}

export function resolveInlineLink(href: string): InlineLinkTarget {
  const trimmed = href.trim();
  if (!trimmed) return { kind: "copy", url: "" };
  const abs = ABS_RE.exec(trimmed);
  if (abs) {
    const host = abs[1].toLowerCase().replace(/^www\./, "");
    const base = siteHost();
    const inSite = Boolean(base) && (host === base || host.endsWith(`.${base}`));
    // 子域与外链同走复制；只有同域 host 的 /posts/、/tags/ 路径才导航
    if (!inSite) return { kind: "copy", url: trimmed };
    return resolvePath(abs[2] ?? "/", trimmed);
  }
  // 相对路径：站内；复制时补成绝对地址
  return resolvePath(trimmed, currentBase() + trimmed);
}

function resolvePath(path: string, copyUrl: string): InlineLinkTarget {
  const post = POST_RE.exec(path);
  if (post) return { kind: "post", slug: safeDecode(post[1]) };
  const tag = TAG_RE.exec(path);
  if (tag) return { kind: "tag", name: safeDecode(tag[1]) };
  return { kind: "copy", url: copyUrl };
}
