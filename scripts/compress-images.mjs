#!/usr/bin/env node
/**
 * 图片压缩管线（content.md §3）：`pnpm images` 全量幂等压缩，`pnpm images --check` 干跑只校验不写入。
 * - 策略：JPEG mozjpeg 80、WebP 80、PNG 无损 / 调色板择优；文章图最大宽 2400；剥离 EXIF。
 * - 幂等：压缩收益 < 5% 不回写。
 * - GIF 动图与 AVIF 跳过重编码，但仍受单文件 600KB 上限约束；`public/videos/` 海报图同范围。
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { IMAGE_EXTENSIONS } from "../src/lib/content/images.ts";

const MAX_WIDTH = 2400;
const MAX_BYTES = 600 * 1024;
const MIN_GAIN = 0.05;
const PALETTE_EXTRA_SAVING = 0.2;
const SKIP_ENCODE_EXT = new Set(["gif", "avif"]);
const SCAN_DIRS = ["src/content", "public/videos"];
const EXT_SET = new Set(IMAGE_EXTENSIONS.map((ext) => ext.toLowerCase()));

const checkOnly = process.argv.includes("--check");

function out(line) {
  process.stdout.write(`${line}\n`);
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
      const ext = path.extname(entry.name).slice(1).toLowerCase();
      if (EXT_SET.has(ext)) files.push(full);
    }
  }
  return files;
}

async function encode(buffer, ext) {
  const base = sharp(buffer, { failOn: "error" }).rotate();
  const meta = await base.metadata();
  const resized = (meta.width ?? 0) > MAX_WIDTH;
  const pipeline = resized
    ? base.resize({ width: MAX_WIDTH, withoutEnlargement: true })
    : base;

  if (ext === "jpg" || ext === "jpeg") {
    return {
      resized,
      output: await pipeline.jpeg({ quality: 80, mozjpeg: true }).toBuffer(),
    };
  }
  if (ext === "webp") {
    return { resized, output: await pipeline.webp({ quality: 80 }).toBuffer() };
  }
  // PNG：无损重编码与调色板量化各出一份择优。调色板是有损量化，只有比无损再小 20%
  // 才采用——否则为几个百分点的体积牺牲截图色准不划算。
  const lossless = await pipeline
    .clone()
    .png({ compressionLevel: 9, effort: 10 })
    .toBuffer();
  const palette = await pipeline
    .clone()
    .png({ compressionLevel: 9, effort: 10, palette: true, quality: 85 })
    .toBuffer();
  return {
    resized,
    output:
      palette.length < lossless.length * (1 - PALETTE_EXTRA_SAVING)
        ? palette
        : lossless,
  };
}

function kb(bytes) {
  return `${(bytes / 1024).toFixed(1)}KB`;
}

async function main() {
  const files = [];
  for (const dir of SCAN_DIRS) files.push(...(await collectFiles(dir)));
  files.sort();

  const problems = [];
  let pending = 0;
  let skipped = 0;

  for (const file of files) {
    const rel = path.relative(process.cwd(), file).split(path.sep).join("/");
    const ext = path.extname(file).slice(1).toLowerCase();
    const original = await readFile(file);
    let size = original.length;

    if (SKIP_ENCODE_EXT.has(ext)) {
      skipped += 1;
    } else {
      let result;
      try {
        result = await encode(original, ext);
      } catch (error) {
        problems.push(
          `${rel} 无法解码：${error instanceof Error ? error.message : String(error)}`,
        );
        continue;
      }
      const gain = 1 - result.output.length / original.length;
      const shouldWrite =
        (result.resized || gain >= MIN_GAIN) &&
        result.output.length < original.length;
      if (shouldWrite) {
        size = result.output.length;
        pending += 1;
        if (!checkOnly) await writeFile(file, result.output);
        out(
          `${checkOnly ? "待压缩" : "已压缩"} ${rel}：${kb(original.length)} → ${kb(size)}（-${(gain * 100).toFixed(1)}%${result.resized ? "，宽度收进 2400" : ""}）`,
        );
      } else {
        skipped += 1;
        if (result.resized) problems.push(`${rel} 宽度超过 ${MAX_WIDTH}px`);
      }
    }

    if (size > MAX_BYTES) {
      problems.push(
        `${rel} 超过 600KB 上限（当前 ${kb(size)}）：请缩放或按 content.md §3 转成视频卡`,
      );
    }
  }

  for (const problem of problems) out(`拦截：${problem}`);

  out(
    `图片${checkOnly ? "干跑校验" : "压缩"}完成：扫描 ${files.length} 个文件，${
      checkOnly ? `待压缩 ${pending} 个` : `写入 ${pending} 个`
    }，跳过 ${skipped} 个，拦截 ${problems.length} 项。`,
  );

  if ((checkOnly && pending > 0) || problems.length > 0) {
    if (checkOnly && pending > 0) {
      out("存在未压缩的图片：运行 pnpm images 后再提交。");
    }
    process.exitCode = 1;
  }
}

await main();
