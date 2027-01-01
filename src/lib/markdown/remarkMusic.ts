import { getMusicCacheEntry } from "./cache/mediaCache.ts";
import {
  findClosing,
  isMdxFile,
  mdxComponentNode,
  paragraphText,
  parseAttrs,
  type MdNode,
} from "./directiveSyntax.ts";
import { renderMusicCardHtml, type MusicCardView } from "./mediaHtml.ts";

/** `::music{platform, id}` 指令解析结果（纯数据，不查缓存）。 */
export interface MusicDirective {
  id: string;
  platform: string;
  /** 显式音频地址，优先级高于缓存里的 audio */
  audio?: string;
}

type TreeLike = { children?: MdNode[] };

const PREFIX = "::music";
const DEFAULT_PLATFORM = "netease";

/** 解析独占一段的 `::music{platform="netease" id="..." audio="..."}`；缺 id 或写法不合法返回 null。 */
export function parseMusic(node: MdNode): MusicDirective | null {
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
  const id = attrs.id?.trim();
  if (!id) return null;
  const platform = attrs.platform?.trim() || DEFAULT_PLATFORM;
  const audio = attrs.audio?.trim() || undefined;
  return { id, platform, audio };
}

/** 缓存未命中时降级为只显示 `platform · id` 与「未缓存歌曲信息」，有显式 audio 仍可播放。 */
function resolveMusicCardView(directive: MusicDirective): MusicCardView {
  const cached = getMusicCacheEntry(directive.platform, directive.id);
  const audio = directive.audio ?? cached?.audio;
  return {
    platform: directive.platform,
    id: directive.id,
    title: cached?.name ?? `${directive.platform} · ${directive.id}`,
    artist: cached?.artist ?? "未缓存歌曲信息",
    cover: cached?.cover,
    audio,
  };
}

/** 把 `::music{...}` 段落渲染为音乐卡：`.md` 出 HTML 字符串，`.mdx` 出 JSX 组件节点。 */
export function remarkMusic() {
  return (tree: unknown, file: unknown): void => {
    const children = (tree as TreeLike).children;
    if (!Array.isArray(children)) return;
    const mdx = isMdxFile(file);
    for (let index = 0; index < children.length; index += 1) {
      const directive = parseMusic(children[index]);
      if (!directive) continue;
      const view = resolveMusicCardView(directive);
      children[index] = mdx
        ? mdxComponentNode("MusicCard", { ...view })
        : { type: "html", value: renderMusicCardHtml(view) };
    }
  };
}
