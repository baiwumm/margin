/**
 * 图片工具（D25 / D23 / 探针 A）：ImageMetadata → AssetRef。
 *
 * 「只选择、不生成」（D25）：按集合用站点已产出的档位（research.md F7 实测）
 * 请求变体，请求宽度 ⊆ 站点已渲染的 srcset → 变体零新增（D46 定档）：
 * - blog 正文图   [640, 800, 1200, 1600]（astro.config.ts image.breakpoints）
 *                 → thumb 640 / md 800 / src 1200
 * - 画廊照片      [400, 800, 1600]                  → thumb 400 / md 800 / src 1600
 * - 画廊封面      [800, 1200, 1600]                 → thumb 800 / md 800 / src 1600
 * - 瞬间图        [400, 800]                        → thumb 400 / md 800 / src 800
 * 请求宽 > 原图宽时 Astro 不放大（实际宽 = 原图宽，即站点的小图原始档）。
 * thumb 目标 ≤400 而 blog 无该档 → 按「≤目标宽度的最大可用档」回落到最小档，
 * 如实写实际宽度（api-contract §1）。
 *
 * getImage 在 Endpoint 内调用会把变体随构建落盘 dist/_astro/（探针 A 实证）；
 * avgColor：sharp 1×1 flatten 白底取平均色（探针 A 实证 CF 镜像可跑）；
 * bytes：源文件字节数。
 */
import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";
import sharp from "sharp";
import { join } from "node:path";
import { statSync } from "node:fs";
import { absolutize } from "./base";
import type { AssetRef } from "./types";
import { sourceImages } from "./globs";

type LoadedMeta = {
  src: string;
  width: number;
  height: number;
  format: string;
};

/** 图片在导出层的角色（决定档位集合，D46） */
export type AssetKind = "blog" | "galleryPhoto" | "galleryCover" | "moment";

/* ── 档位定档（D46，依据 research.md F7 的站点实测 srcset）────────── */

const TIERS: Record<AssetKind, { thumb: number; md: number; src: number }> = {
  blog: { thumb: 640, md: 800, src: 1200 },
  galleryPhoto: { thumb: 400, md: 800, src: 1600 },
  galleryCover: { thumb: 800, md: 800, src: 1600 },
  moment: { thumb: 400, md: 800, src: 800 },
};

export function hasImage(globKey: string): boolean {
  return sourceImages.has(globKey);
}

/* ── avgColor（按源图缓存，一图一次）──────────────────────────────── */

const avgColorCache = new Map<string, Promise<string>>();

function averageColor(fsPath: string): Promise<string> {
  const cached = avgColorCache.get(fsPath);
  if (cached) return cached;
  const job = sharp(fsPath)
    .flatten({ background: "#ffffff" })
    .resize(1, 1)
    .raw()
    .toBuffer()
    .then(
      data =>
        `#${[data[0], data[1], data[2]]
          .map(v => v.toString(16).padStart(2, "0"))
          .join("")}`
    )
    .catch(error => {
      avgColorCache.delete(fsPath);
      throw error;
    });
  avgColorCache.set(fsPath, job);
  return job;
}

/* ── 档位变体（按 图+角色 缓存，三档一次生成）─────────────────────── */

interface Variant {
  src: string;
  width: number;
}

const variantCache = new Map<string, Promise<Variant>>();

function variant(
  globKey: string,
  meta: LoadedMeta,
  width: number
): Promise<Variant> {
  const actualWidth = Math.min(width, meta.width);
  const cacheKey = `${globKey}|${actualWidth}`;
  const cached = variantCache.get(cacheKey);
  if (cached) return cached;
  const job = getImage({ src: meta as ImageMetadata, width: actualWidth }).then(
    result => ({ src: result.src, width: actualWidth })
  );
  variantCache.set(cacheKey, job);
  return job;
}

/**
 * 实际下发文件的格式：Astro 会把变体统一转成 webp（源图可能是 png/jpg/gif），
 * 契约里的 `format` 指的是端上真正拿到的文件类型，所以从变体 URL 反推，
 * 而不是照抄源图格式。
 */
function servedFormat(url: string): AssetRef["format"] {
  const ext = url.split("?")[0].split(".").pop()?.toLowerCase() ?? "";
  if (ext === "jpeg") return "jpg";
  if (ext === "webp" || ext === "avif" || ext === "png" || ext === "jpg") {
    return ext;
  }
  return "webp";
}

const assetRefCache = new Map<string, Promise<AssetRef>>();

/**
 * @param globKey import.meta.glob 键，形如 /src/data/blog/<slug>/01-x.webp
 * @param kind 图片角色（决定档位集合，缺省按目录推断）
 */
export function toAssetRef(
  globKey: string,
  kind: AssetKind = inferKind(globKey)
): Promise<AssetRef> {
  const cacheKey = `${kind}|${globKey}`;
  const cached = assetRefCache.get(cacheKey);
  if (cached) return cached;
  const job = buildAssetRef(globKey, kind);
  assetRefCache.set(cacheKey, job);
  return job;
}

function inferKind(globKey: string): AssetKind {
  if (globKey.includes("/blog/")) return "blog";
  if (globKey.includes("/moments/")) return "moment";
  return "galleryPhoto";
}

async function buildAssetRef(
  globKey: string,
  kind: AssetKind
): Promise<AssetRef> {
  const meta = sourceImages.get(globKey);
  if (!meta) {
    throw new Error(`[mp-export] 图片未在集合 glob 中找到：${globKey}`);
  }
  const fsPath = join(process.cwd(), globKey.replace(/^\//, ""));
  const tiers = TIERS[kind];
  const [thumb, md, src] = await Promise.all([
    variant(globKey, meta, tiers.thumb),
    variant(globKey, meta, tiers.md),
    variant(globKey, meta, tiers.src),
  ]);
  const avgColor = await averageColor(fsPath);
  let bytes = 0;
  try {
    bytes = statSync(fsPath).size;
  } catch {
    bytes = 0;
  }
  return {
    src: absolutize(src.src),
    md: absolutize(md.src),
    thumb: absolutize(thumb.src),
    srcWidth: src.width,
    mdWidth: md.width,
    thumbWidth: thumb.width,
    width: meta.width,
    height: meta.height,
    format: servedFormat(src.src),
    bytes,
    avgColor,
  };
}
