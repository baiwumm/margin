import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { SITE } from "../../config/site.ts";
import { postSlugFromPath } from "../content/paths.ts";
import { getLinkTdkEntry, writeLinkTdkEntry } from "./cache/mediaCache.ts";
import {
  findClosing,
  isMdxFile,
  mdxComponentNode,
  paragraphText,
  parseAttrs,
  type MdNode,
} from "./directiveSyntax.ts";
import {
  isInternalHref,
  renderLinkCardHtml,
  type LinkCardView,
} from "./mediaHtml.ts";

/** `::link-card[url]` 指令解析结果（纯数据，不联网）。 */
export interface LinkCardDirective {
  url: string;
  /** `::link-card[URL 说明文字]` 里的说明文字，TDK 缺失时作标题兜底 */
  note?: string;
  /** 显式 `title="..."` 覆盖缓存标题 */
  title?: string;
  /** 显式 `description="..."` 覆盖缓存描述 */
  description?: string;
}

interface LinkTdk {
  title?: string;
  description?: string;
}

type TreeLike = { children?: MdNode[] };

const PREFIX = "::link-card";
const FETCH_TIMEOUT_MS = 5000;
const HTML_LIMIT = 512 * 1024;
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const SITE_HOST = new URL(SITE.domain).hostname.replace(/^www\./, "");
const CONTENT_DIR = path.resolve(process.cwd(), "src/content/blog");
const LOGO_DIR = path.resolve(process.cwd(), "public/brand-logos");

const pendingTdk = new Map<string, Promise<LinkTdk | undefined>>();
let brandLogos: Set<string> | undefined;

function isUsableUrl(url: string): boolean {
  return /^https?:\/\//i.test(url) || url.startsWith("/");
}

/** 解析独占一段的 `::link-card[url 说明] title="..." description="..."`；不合法返回 null。 */
export function parseLinkCard(node: MdNode): LinkCardDirective | null {
  const text = paragraphText(node);
  if (!text || !text.startsWith(PREFIX)) return null;
  const rest = text.slice(PREFIX.length);
  const openOffset = rest.indexOf("[");
  if (openOffset === -1 || rest.slice(0, openOffset).trim() !== "") return null;
  const openIndex = PREFIX.length + openOffset;
  const closeIndex = findClosing(text, openIndex, "[", "]");
  if (closeIndex === -1) return null;

  const inner = text.slice(openIndex + 1, closeIndex).trim();
  if (inner === "") return null;
  const gap = inner.search(/\s/);
  const url = gap === -1 ? inner : inner.slice(0, gap);
  const note =
    gap === -1 ? undefined : inner.slice(gap + 1).trim() || undefined;
  if (!isUsableUrl(url)) return null;

  const attrs = parseAttrs(text.slice(closeIndex + 1));
  return {
    url,
    note,
    title: attrs.title?.trim() || undefined,
    description: attrs.description?.trim() || undefined,
  };
}

/** 站内路径补齐尾斜杠（trailingSlash: "always"），带扩展名的静态文件与 hash / query 保持原样。 */
function normalizeHref(raw: string): string {
  if (!isInternalHref(raw)) return raw;
  let pathname = raw;
  let suffix = "";
  if (/^https?:\/\//i.test(raw)) {
    const url = new URL(raw);
    pathname = url.pathname;
    suffix = `${url.search}${url.hash}`;
  } else {
    const match = /^([^?#]*)([?#].*)?$/.exec(raw);
    pathname = match?.[1] ?? raw;
    suffix = match?.[2] ?? "";
  }
  if (pathname === "") pathname = "/";
  if (pathname !== "/" && !pathname.endsWith("/")) {
    const lastSegment = pathname.slice(pathname.lastIndexOf("/") + 1);
    if (!lastSegment.includes(".")) pathname = `${pathname}/`;
  }
  return `${pathname}${suffix}`;
}

function hostOf(href: string): string {
  if (href.startsWith("/")) return SITE_HOST;
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** TDK 缺失时的标题兜底：站内用路径，外链用「去协议的主机名 + 路径」。 */
function fallbackTitle(href: string, internal: boolean): string {
  if (internal) return href;
  try {
    const url = new URL(href);
    const host = url.hostname.replace(/^www\./, "");
    return url.pathname === "/" ? host : `${host}${url.pathname}`;
  } catch {
    return href;
  }
}

function readFrontmatterScalar(block: string, key: string): string | undefined {
  const match = new RegExp(`^${key}:[ \\t]*(.*)$`, "m").exec(block);
  if (!match) return undefined;
  let value = match[1].trim();
  // 块标量（`>-` / `|` 等）与多行写法交给正文自身，卡片不猜。
  if (value === "" || /^[>|][+-]?$/.test(value)) return undefined;
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }
  return value || undefined;
}

/** 站内 `/p/<slug>/` 链接直接读目标文章的 frontmatter，不联网。 */
function readInternalPostTdk(href: string): LinkTdk | undefined {
  const slug = postSlugFromPath(href);
  if (!slug) return undefined;
  const candidates = [
    `${slug}.md`,
    `${slug}.mdx`,
    path.join(slug, "index.md"),
    path.join(slug, "index.mdx"),
  ];
  for (const candidate of candidates) {
    try {
      const raw = readFileSync(path.join(CONTENT_DIR, candidate), "utf8");
      const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)?.[1];
      if (!block) continue;
      return {
        title: readFrontmatterScalar(block, "title"),
        description: readFrontmatterScalar(block, "description"),
      };
    } catch {
      // 文件不存在就换下一种目录形态；站内死链由调用方降级为路径标题。
    }
  }
  return undefined;
}

function decodeEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(Number.parseInt(dec, 10)),
    )
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function metaContent(html: string, key: string): string | undefined {
  const tagRe = /<meta\b[^>]*>/gi;
  let tag: RegExpExecArray | null;
  while ((tag = tagRe.exec(html))) {
    const attrs: Record<string, string> = {};
    const attrRe = /([a-zA-Z:_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
    let attr: RegExpExecArray | null;
    while ((attr = attrRe.exec(tag[0]))) {
      attrs[attr[1].toLowerCase()] = attr[2] ?? attr[3] ?? attr[4] ?? "";
    }
    if (attrs.property === key || attrs.name === key) {
      const content = attrs.content?.trim();
      if (content) return content;
    }
  }
  return undefined;
}

function parseTdkHtml(html: string): LinkTdk {
  const head = html.slice(0, HTML_LIMIT);
  const title =
    metaContent(head, "og:title") ??
    /<title[^>]*>([\s\S]*?)<\/title>/i.exec(head)?.[1]?.trim();
  const description =
    metaContent(head, "og:description") ?? metaContent(head, "description");
  return {
    title: title ? decodeEntities(title) : undefined,
    description: description ? decodeEntities(description) : undefined,
  };
}

async function fetchTdk(url: string): Promise<LinkTdk | undefined> {
  try {
    const response = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        "user-agent": USER_AGENT,
        accept: "text/html,application/xhtml+xml",
      },
    });
    if (!response.ok) return undefined;
    return parseTdkHtml(await response.text());
  } catch {
    // 超时 / 离线 / 证书错误：降级为主机名标题，不阻断构建。
    return undefined;
  }
}

async function fetchAndCacheTdk(href: string): Promise<LinkTdk | undefined> {
  const pending = pendingTdk.get(href);
  if (pending) return pending;
  const task = fetchTdk(href).then((tdk) => {
    if (tdk?.title || tdk?.description) {
      writeLinkTdkEntry(href, {
        title: tdk.title ?? "",
        description: tdk.description ?? "",
        fetchedAt: new Date().toISOString(),
      });
    }
    return tdk;
  });
  pendingTdk.set(href, task);
  return task;
}

function brandLogoFor(href: string): string | undefined {
  if (brandLogos === undefined) {
    try {
      brandLogos = new Set(readdirSync(LOGO_DIR));
    } catch {
      brandLogos = new Set();
    }
  }
  const host = hostOf(href);
  if (host === "") return undefined;
  const file = `${host}.svg`;
  return brandLogos.has(file) ? `/brand-logos/${file}` : undefined;
}

/** 解析链接卡最终数据：显式参数 > 缓存 / 站内文章 frontmatter / 外链抓取 > 兜底标题。 */
export async function resolveLinkCardView(
  directive: LinkCardDirective,
): Promise<LinkCardView> {
  const href = normalizeHref(directive.url);
  const internal = isInternalHref(href);
  const cached = getLinkTdkEntry(href);
  let tdk: LinkTdk | undefined =
    cached && (cached.title || cached.description)
      ? {
          title: cached.title || undefined,
          description: cached.description || undefined,
        }
      : undefined;
  if (!tdk && internal) tdk = readInternalPostTdk(href);
  if (!tdk && !internal) tdk = await fetchAndCacheTdk(href);

  const title =
    directive.title ??
    tdk?.title ??
    directive.note ??
    fallbackTitle(href, internal);
  const description = directive.description ?? tdk?.description;
  return {
    href,
    title,
    description: description || undefined,
    brandLogo: brandLogoFor(href),
  };
}

/**
 * 把 `::link-card[...]` 段落渲染为链接卡：`.md` 输出 HTML 字符串（remark 无法渲染 .astro 组件），
 * `.mdx` 输出 JSX 组件节点，由文章页的 MDX 组件映射渲染同一个卡片组件。
 */
export function remarkLinkCard() {
  return async (tree: unknown, file: unknown): Promise<void> => {
    const children = (tree as TreeLike).children;
    if (!Array.isArray(children)) return;
    const mdx = isMdxFile(file);
    for (let index = 0; index < children.length; index += 1) {
      const directive = parseLinkCard(children[index]);
      if (!directive) continue;
      const view = await resolveLinkCardView(directive);
      children[index] = mdx
        ? mdxComponentNode("LinkCard", {
            href: view.href,
            title: view.title,
            description: view.description,
            brandLogo: view.brandLogo,
          })
        : { type: "html", value: renderLinkCardHtml(view) };
    }
  };
}
