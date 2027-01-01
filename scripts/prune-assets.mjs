#!/usr/bin/env node
/**
 * 构建后资源清理（development.md §3 / architecture.md §8）：
 * 1. 在 dist/_astro 内把字节完全相同的图片变体合并为一个文件，并改写产物里的引用；
 * 2. 删除没有任何引用的图片（回收 import.meta.glob 为取宽高而落盘的无引用原图）；
 * 3. 断言产物里引用的 /_astro 资源都存在——断链直接以退出码 1 失败，不放宽成 warning。
 */
import { createHash } from "node:crypto";
import { readdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { IMAGE_EXTENSIONS } from "../src/lib/content/images.ts";

const DIST_DIR = path.resolve("dist");
const ASSETS_DIR = path.join(DIST_DIR, "_astro");
const IMAGE_EXT_SET = new Set(
  IMAGE_EXTENSIONS.map((ext) => `.${ext.toLowerCase()}`),
);
const TEXT_EXT_SET = new Set([".html", ".css", ".js", ".json", ".xml", ".txt"]);
const ASSET_REF_PATTERN = /\/_astro\/([A-Za-z0-9._~%/+-]+)/g;

function out(line) {
  process.stdout.write(`${line}\n`);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function collectFiles(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(full)));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

function isImage(file) {
  return IMAGE_EXT_SET.has(path.extname(file).toLowerCase());
}

function isText(file) {
  return TEXT_EXT_SET.has(path.extname(file).toLowerCase());
}

function replaceAssetName(text, from, to) {
  // 文件名自带内容哈希，只在完整词边界内替换，避免误伤更长的相邻文件名。
  const pattern = new RegExp(
    `(?<![A-Za-z0-9._-])${escapeRegExp(from)}(?![A-Za-z0-9._-])`,
    "g",
  );
  return text.replace(pattern, to);
}

async function main() {
  let assetsStat;
  try {
    assetsStat = await stat(ASSETS_DIR);
  } catch {
    out("未找到 dist/_astro，跳过资源清理。");
    return;
  }
  if (!assetsStat.isDirectory()) {
    out("未找到 dist/_astro，跳过资源清理。");
    return;
  }

  const distFiles = await collectFiles(DIST_DIR);
  const textFiles = distFiles.filter(isText);
  const assetFiles = distFiles.filter(
    (file) => path.dirname(file) === ASSETS_DIR && isImage(file),
  );

  // 1. 按字节哈希分组，字节完全相同的图片变体只保留字典序第一个文件名。
  const groups = new Map();
  for (const file of assetFiles) {
    const buffer = await readFile(file);
    const hash = createHash("sha256").update(buffer).digest("hex");
    const group = groups.get(hash) ?? [];
    group.push(file);
    groups.set(hash, group);
  }

  const rewrites = new Map();
  let deduped = 0;
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const names = group
      .map((file) => path.basename(file))
      .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    const canonical = names[0];
    for (const duplicate of names.slice(1)) {
      rewrites.set(duplicate, canonical);
      deduped += 1;
    }
  }

  if (rewrites.size > 0) {
    for (const file of textFiles) {
      const original = await readFile(file, "utf8");
      let next = original;
      for (const [from, to] of rewrites) {
        if (next.includes(from)) next = replaceAssetName(next, from, to);
      }
      if (next !== original) await writeFile(file, next, "utf8");
    }
    for (const duplicate of rewrites.keys()) {
      await unlink(path.join(ASSETS_DIR, duplicate));
    }
  }

  // 2. 重新扫描引用（改写后），删除没有任何文本产物引用的图片。
  const corpus = (
    await Promise.all(textFiles.map((file) => readFile(file, "utf8")))
  ).join("\n");

  let removed = 0;
  for (const file of assetFiles) {
    const name = path.basename(file);
    if (rewrites.has(name)) continue;
    if (corpus.includes(name)) continue;
    await unlink(file);
    removed += 1;
  }

  // 3. 断链断言：产物引用的 /_astro 资源必须存在，缺失即退出码 1。
  const missing = new Set();
  for (const file of textFiles) {
    const text = await readFile(file, "utf8");
    for (const match of text.matchAll(ASSET_REF_PATTERN)) {
      const relative = match[1].replace(/\/+$/, "");
      const target = path.join(ASSETS_DIR, relative);
      const insideAssets =
        target === ASSETS_DIR || target.startsWith(`${ASSETS_DIR}${path.sep}`);
      let exists = false;
      if (insideAssets) {
        try {
          exists = (await stat(target)).isFile();
        } catch {
          exists = false;
        }
      }
      if (!exists) {
        missing.add(
          `${path.relative(DIST_DIR, file).split(path.sep).join("/")} -> /_astro/${relative}`,
        );
      }
    }
  }

  out(
    `资源清理完成：图片变体去重 ${deduped} 个，删除零引用图片 ${removed} 个，断链 ${missing.size} 处。`,
  );

  if (missing.size > 0) {
    for (const line of [...missing].sort()) {
      out(`断链：${line}`);
    }
    out("存在被引用但缺失的 /_astro 资源，构建中止。");
    process.exitCode = 1;
  }
}

await main();
