#!/usr/bin/env node
/**
 * 开发期补全音乐卡 / B 站视频卡缓存（构建期绝不运行，见 development.md §6）。
 * 用法：node scripts/fetch-media-cache.mjs <music|video>（即 pnpm fetch-music / pnpm fetch-video）。
 * - music：扫描 `::music{...}`，缺缓存的网易云条目查歌曲详情回写 music-cache.json；其它平台只提示。
 * - video：扫描 `::video{id=...}`，查 B 站 view 接口回写 video-cache.json（标题 + 海报）。
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  normalizeBilibiliId,
  videoCacheKey,
} from "../src/lib/markdown/remarkVideo.ts";

const CONTENT_DIR = path.resolve(process.cwd(), "src/content/blog");
const CACHE_DIR = path.resolve(process.cwd(), "src/lib/markdown/cache");
const TIMEOUT_MS = 8000;
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

function out(line) {
  process.stdout.write(`${line}\n`);
}

async function collectMarkdown(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await collectMarkdown(full)));
    else if (/\.mdx?$/.test(entry.name)) files.push(full);
  }
  return files;
}

function parseAttrs(raw) {
  const attrs = {};
  const re = /([A-Za-z0-9_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s]+))/g;
  let match;
  while ((match = re.exec(raw))) {
    attrs[match[1]] = (match[2] ?? match[3] ?? match[4] ?? "").trim();
  }
  return attrs;
}

async function readJson(file) {
  try {
    const parsed = JSON.parse(
      await readFile(path.join(CACHE_DIR, file), "utf8"),
    );
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
}

async function writeJson(file, table) {
  const sorted = {};
  for (const key of Object.keys(table).sort()) sorted[key] = table[key];
  await writeFile(
    path.join(CACHE_DIR, file),
    `${JSON.stringify(sorted, null, 2)}\n`,
    "utf8",
  );
}

async function fetchJson(url, headers) {
  const response = await fetch(url, {
    headers: { "user-agent": USER_AGENT, ...headers },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function fetchNetease(id) {
  const data = await fetchJson(
    `https://music.163.com/api/song/detail/?id=${id}&ids=[${id}]`,
    { referer: "https://music.163.com/" },
  );
  const song = data?.songs?.[0];
  if (!song) throw new Error("接口未返回歌曲");
  return {
    name: song.name,
    artist: (song.artists ?? [])
      .map((artist) => artist.name)
      .filter(Boolean)
      .join(" / "),
    cover: song.album?.picUrl ?? "",
    audio: `https://music.163.com/song/media/outer/url?id=${id}.mp3`,
  };
}

async function fetchBilibili(cacheKey) {
  const [kind, value] = cacheKey.split(":");
  const param = kind === "aid" ? `aid=${value}` : `bvid=${value}`;
  const data = await fetchJson(
    `https://api.bilibili.com/x/web-interface/view?${param}`,
    { referer: "https://www.bilibili.com/" },
  );
  if (data?.code !== 0) throw new Error(data?.message ?? `code ${data?.code}`);
  return { title: data.data.title, poster: data.data.pic };
}

async function collectDirectives() {
  const files = await collectMarkdown(CONTENT_DIR);
  const music = new Set();
  const videos = new Set();
  for (const file of files) {
    const raw = await readFile(file, "utf8");
    for (const match of raw.matchAll(/^::music\{(.+)\}\s*$/gm)) {
      const attrs = parseAttrs(match[1]);
      if (!attrs.id) continue;
      music.add(`${attrs.platform || "netease"}:${attrs.id}`);
    }
    for (const match of raw.matchAll(/^::video\{(.+)\}\s*$/gm)) {
      const attrs = parseAttrs(match[1]);
      if (attrs.src || !attrs.id) continue;
      const id = normalizeBilibiliId(attrs.id);
      if (id) videos.add(videoCacheKey(id));
    }
  }
  return { music: [...music], videos: [...videos] };
}

async function runMusic(keys) {
  const file = "music-cache.json";
  const cache = await readJson(file);
  let failed = 0;
  for (const key of keys) {
    if (cache[key]) continue;
    const [platform, id] = key.split(/:(.*)/s);
    if (platform !== "netease") {
      out(`跳过 ${key}：平台 ${platform} 无公开元数据接口，请手动补全 ${file}`);
      continue;
    }
    try {
      cache[key] = await fetchNetease(id);
      out(`已补全 ${key}：${cache[key].name} - ${cache[key].artist}`);
    } catch (error) {
      failed += 1;
      out(
        `失败 ${key}：${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
  await writeJson(file, cache);
  return failed;
}

async function runVideo(keys) {
  const file = "video-cache.json";
  const cache = await readJson(file);
  let failed = 0;
  for (const key of keys) {
    if (cache[key]) continue;
    try {
      cache[key] = await fetchBilibili(key);
      out(`已补全 ${key}：${cache[key].title}`);
    } catch (error) {
      failed += 1;
      out(
        `失败 ${key}：${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
  await writeJson(file, cache);
  return failed;
}

const mode = process.argv[2];
if (mode !== "music" && mode !== "video") {
  out("用法：node scripts/fetch-media-cache.mjs <music|video>");
  process.exit(2);
}

const directives = await collectDirectives();
const failed =
  mode === "music"
    ? await runMusic(directives.music)
    : await runVideo(directives.videos);
out(
  failed > 0
    ? `缓存补全结束：${failed} 个条目失败，稍后重试即可（已成功的条目已写入缓存）。`
    : "缓存补全结束：全部命中或已写入。",
);
if (failed > 0) process.exitCode = 1;
