import { getVideoCacheEntry } from "./cache/mediaCache.ts";
import {
  findClosing,
  isMdxFile,
  mdxComponentNode,
  paragraphText,
  parseAttrs,
  type MdNode,
} from "./directiveSyntax.ts";
import { renderVideoCardHtml, type VideoCardView } from "./mediaHtml.ts";

/** `::video{src, poster, title}` 或 `::video{id}` 指令解析结果（纯数据，不查缓存）。 */
export interface VideoDirective {
  /** 本地视频地址（有 src 即本地形态，忽略 id） */
  src?: string;
  poster?: string;
  title?: string;
  /** 规范化后的 B 站 id：`BV...` 或 `av<数字>` */
  id?: string;
}

type TreeLike = { children?: MdNode[] };

const PREFIX = "::video";

/** 把 B 站 id 或视频页 URL 归一成 `BV...` / `av<数字>`；无法识别返回 undefined。 */
export function normalizeBilibiliId(raw: string): string | undefined {
  const bv = /BV[0-9A-Za-z]+/.exec(raw);
  if (bv) return bv[0];
  const av = /(?:^|\/)av(\d+)/i.exec(raw);
  if (av) return `av${av[1]}`;
  if (/^\d+$/.test(raw)) return `av${raw}`;
  return undefined;
}

/** 视频缓存键：`bvid:<BV...>` 或 `aid:<数字>`（与 video-cache.json 键格式一致）。 */
export function videoCacheKey(id: string): string {
  return /^av\d+$/i.test(id) ? `aid:${id.slice(2)}` : `bvid:${id}`;
}

/** 解析独占一段的 `::video{src=... poster=...}` / `::video{id=...}`；两者都缺返回 null。 */
export function parseVideo(node: MdNode): VideoDirective | null {
  const text = paragraphText(node);
  if (!text || !text.startsWith(PREFIX)) return null;
  const rest = text.slice(PREFIX.length);
  const openOffset = rest.indexOf("{");
  if (openOffset === -1 || rest.slice(0, openOffset).trim() !== "") return null;
  const openIndex = PREFIX.length + openOffset;
  const closeIndex = findClosing(text, openIndex, "{", "}");
  if (closeIndex === -1) return null;
  if (text.slice(closeIndex + 1).trim() !== "") return null;

  const attrs = parseAttrs(text.slice(openIndex + 1, closeIndex));
  const src = attrs.src?.trim() || undefined;
  const poster = attrs.poster?.trim() || undefined;
  const title = attrs.title?.trim() || undefined;
  if (src) return { src, poster, title };

  const rawId = attrs.id?.trim();
  if (!rawId) return null;
  const id = normalizeBilibiliId(rawId);
  if (!id) return null;
  return { id, title };
}

/** B 站门面：标题与海报取缓存，未命中留空（海报用占位底、不渲染标题条）。 */
function resolveVideoCardView(directive: VideoDirective): VideoCardView {
  if (directive.src) {
    return {
      kind: "local",
      src: directive.src,
      poster: directive.poster,
      title: directive.title,
    };
  }
  const id = directive.id ?? "";
  const cached = id === "" ? undefined : getVideoCacheEntry(videoCacheKey(id));
  return {
    kind: "bilibili",
    id,
    poster: cached?.poster,
    title: directive.title ?? cached?.title,
  };
}

/** 把 `::video{...}` 段落渲染为视频卡：`.md` 出 HTML 字符串，`.mdx` 出 JSX 组件节点。 */
export function remarkVideo() {
  return (tree: unknown, file: unknown): void => {
    const children = (tree as TreeLike).children;
    if (!Array.isArray(children)) return;
    const mdx = isMdxFile(file);
    for (let index = 0; index < children.length; index += 1) {
      const directive = parseVideo(children[index]);
      if (!directive) continue;
      const view = resolveVideoCardView(directive);
      children[index] = mdx
        ? mdxComponentNode("VideoCard", { ...view })
        : { type: "html", value: renderVideoCardHtml(view) };
    }
  };
}
