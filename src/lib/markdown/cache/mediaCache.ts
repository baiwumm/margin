import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

/** 音乐卡缓存：键为 `<platform>:<id>`。 */
export interface MusicCacheEntry {
  name: string;
  artist: string;
  cover: string;
  audio?: string;
}

/** 视频卡缓存：键为 `bvid:<BV...>` 或 `aid:<数字>`。 */
export interface VideoCacheEntry {
  title: string;
  poster: string;
}

/** 链接卡 TDK 缓存：键为原始 URL。 */
export interface LinkTdkCacheEntry {
  title: string;
  description: string;
  fetchedAt: string;
}

type CacheTable = Record<string, unknown>;

// 构建与脚本都在仓库根目录执行；用 cwd 而不是 import.meta.url，避免配置打包后相对路径失效。
const CACHE_DIR = path.resolve(process.cwd(), "src/lib/markdown/cache");

const tables = new Map<string, CacheTable>();

function loadTable(fileName: string): CacheTable {
  const cached = tables.get(fileName);
  if (cached) return cached;
  let table: CacheTable = {};
  try {
    const parsed: unknown = JSON.parse(
      readFileSync(path.join(CACHE_DIR, fileName), "utf8"),
    );
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      table = parsed as CacheTable;
    }
  } catch {
    // 缓存文件缺失或损坏时按空表降级：卡片回落到「缓存未命中」形态，不阻断构建。
  }
  tables.set(fileName, table);
  return table;
}

function readEntry<T>(fileName: string, key: string): T | undefined {
  const value = loadTable(fileName)[key];
  return value && typeof value === "object" ? (value as T) : undefined;
}

/** 只读：网页构建期取音乐卡元数据，未命中返回 undefined。 */
export function getMusicCacheEntry(
  platform: string,
  id: string,
): MusicCacheEntry | undefined {
  return readEntry<MusicCacheEntry>("music-cache.json", `${platform}:${id}`);
}

/** 只读：网页构建期取 B 站视频标题与海报，未命中返回 undefined。 */
export function getVideoCacheEntry(
  cacheKey: string,
): VideoCacheEntry | undefined {
  return readEntry<VideoCacheEntry>("video-cache.json", cacheKey);
}

/** 只读：链接卡 TDK，未命中返回 undefined（由调用方决定是否联网补全）。 */
export function getLinkTdkEntry(url: string): LinkTdkCacheEntry | undefined {
  return readEntry<LinkTdkCacheEntry>("link-tdk-cache.json", url);
}

/** 构建期把新抓到的外链 TDK 写回缓存；写失败只丢缓存，不影响构建。 */
export function writeLinkTdkEntry(url: string, entry: LinkTdkCacheEntry): void {
  const fileName = "link-tdk-cache.json";
  const table = loadTable(fileName);
  table[url] = entry;
  const sorted: Record<string, unknown> = {};
  for (const key of Object.keys(table).sort()) sorted[key] = table[key];
  try {
    writeFileSync(
      path.join(CACHE_DIR, fileName),
      `${JSON.stringify(sorted, null, 2)}\n`,
      "utf8",
    );
  } catch {
    // 只读文件系统 / 权限不足时放弃回写，本次构建仍用内存里的条目。
  }
}
