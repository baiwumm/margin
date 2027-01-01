/**
 * 浏览器端 Pagefind 加载器（requirements.md §6.1 / architecture.md §1）。
 * 只用 Pagefind JavaScript API：动态加载构建产物 /pagefind/pagefind.js，返回原始结果，
 * 由搜索弹窗与 /search 页各自自绘卡片；不使用 @pagefind/default-ui 的 PagefindUI。
 */

export interface SearchResult {
  url: string;
  title: string;
  excerpt: string;
}

export type SearchOutcome =
  | { status: "unavailable" }
  | { status: "ok"; results: SearchResult[]; total: number };

export interface ExcerptSegment {
  text: string;
  mark: boolean;
}

interface PagefindRawData {
  url?: string;
  excerpt?: string;
  meta?: Record<string, string>;
}

interface PagefindRawResult {
  id?: string;
  data: () => Promise<PagefindRawData>;
}

interface PagefindSearchResponse {
  results?: PagefindRawResult[];
  total?: number;
}

interface PagefindModule {
  init?: () => Promise<void>;
  search: (term: string) => Promise<PagefindSearchResponse>;
}

let loader: Promise<PagefindModule | null> | null = null;

async function loadPagefind(): Promise<PagefindModule | null> {
  if (loader) return loader;
  loader = (async () => {
    if (typeof window === "undefined" || typeof location === "undefined") {
      return null;
    }
    try {
      const url = new URL("/pagefind/pagefind.js", location.origin).href;
      const imported = (await import(/* @vite-ignore */ url)) as Partial<
        PagefindModule & { default: Partial<PagefindModule> }
      >;
      const pagefind = imported.default ?? imported;
      if (typeof pagefind.search !== "function") return null;
      await pagefind.init?.();
      return pagefind as PagefindModule;
    } catch {
      // 开发模式尚未运行 pnpm build 时 /pagefind/pagefind.js 不存在，按未建索引处理。
      return null;
    }
  })();
  return loader;
}

export async function searchSite(query: string): Promise<SearchOutcome> {
  const term = query.trim();
  if (!term) return { status: "ok", results: [], total: 0 };

  const pagefind = await loadPagefind();
  if (!pagefind) return { status: "unavailable" };

  try {
    const response = await pagefind.search(term);
    const rawResults = response.results ?? [];
    const dataList = await Promise.all(
      rawResults.map((result) => result.data().catch(() => null)),
    );
    const results: SearchResult[] = [];
    for (const data of dataList) {
      if (!data?.url) continue;
      results.push({
        url: data.url,
        title: data.meta?.title?.trim() || data.url,
        excerpt: data.excerpt ?? "",
      });
    }
    return {
      status: "ok",
      results,
      total:
        typeof response.total === "number" ? response.total : results.length,
    };
  } catch {
    return { status: "unavailable" };
  }
}

function decodeEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 10)),
    )
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

/** 把 Pagefind 摘要拆成纯文本与 <mark> 片段，渲染端只创建文本节点与 mark 元素，避免注入 HTML。 */
export function parseExcerpt(excerpt: string): ExcerptSegment[] {
  const segments: ExcerptSegment[] = [];
  const pattern = /<\/?mark>/gi;
  let lastIndex = 0;
  let marked = false;
  let match: RegExpExecArray | null = pattern.exec(excerpt);
  while (match) {
    if (match.index > lastIndex) {
      segments.push({
        text: decodeEntities(excerpt.slice(lastIndex, match.index)),
        mark: marked,
      });
    }
    marked = match[0][1] !== "/";
    lastIndex = pattern.lastIndex;
    match = pattern.exec(excerpt);
  }
  if (lastIndex < excerpt.length) {
    segments.push({
      text: decodeEntities(excerpt.slice(lastIndex)),
      mark: marked,
    });
  }
  return segments;
}
