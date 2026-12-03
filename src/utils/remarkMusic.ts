/**
 * remarkMusic — 将 Markdown 中的 `::music{id=...}` 指令渲染为黑胶音乐播放器卡片。
 *
 * 与 MDX 的 <Music /> 标签共用 src/utils/musicCard.ts 的 HTML 渲染函数，
 * 避免平台图标、按钮与进度条结构漂移。
 */
import { resolveTrack, isMusicPlatform, type MusicPlatform } from "./music";
import { buildMusicCardHtml } from "./musicCard";

export type MdNode = {
  type?: string;
  value?: string;
  children?: MdNode[];
};

type MdRoot = {
  children?: MdNode[];
};

const DIRECTIVE_RE = /^::music\s*\{([^}]*)\}\s*$/;

export type MusicCardAttrs = {
  id: string;
  platform: MusicPlatform;
  audio?: string;
};

function collectText(node: MdNode): string {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(collectText).join("");
}

function parseAttrs(raw: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /(\w+)\s*=\s*(?:"([^"]*)"|'([^']*)'|“([^”]*)”|‘([^’]*)’|(\S+))/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(raw))) {
    attrs[match[1]] = (
      match[2] ??
      match[3] ??
      match[4] ??
      match[5] ??
      match[6] ??
      ""
    ).trim();
  }
  return attrs;
}

/** 判定一个段落节点是否为 `::music{...}` 指令。 */
export function parseMusicCard(node: MdNode): MusicCardAttrs | null {
  if (node.type !== "paragraph" || !node.children) return null;
  const text = node.children
    .map(child => collectText(child))
    .join("")
    .trim();
  const match = DIRECTIVE_RE.exec(text);
  if (!match) return null;
  const attrs = parseAttrs(match[1]);
  if (!attrs.id) return null;
  const rawPlatform = attrs.platform;
  const platform =
    rawPlatform && isMusicPlatform(rawPlatform) ? rawPlatform : "netease";
  return { id: attrs.id, platform, audio: attrs.audio };
}

export function remarkMusic() {
  return async (tree: MdRoot) => {
    const requests: Array<{ node: MdNode } & MusicCardAttrs> = [];

    const walk = (node: MdNode) => {
      const attrs = parseMusicCard(node);
      if (attrs) requests.push({ node, ...attrs });
      for (const child of node.children ?? []) walk(child);
    };
    for (const child of tree.children ?? []) walk(child);
    if (requests.length === 0) return;

    await Promise.all(
      requests.map(async request => {
        const track = await resolveTrack(
          request.id,
          request.platform,
          request.audio
        );
        request.node.type = "html";
        request.node.value = buildMusicCardHtml(track);
        delete request.node.children;
      })
    );
  };
}
