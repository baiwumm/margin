import { SITE } from "../../config/site.ts";
import { renderIcon } from "../icons.ts";

/** 链接卡视图：`::link-card[url]` 解析 + 缓存 / 抓取后的最终数据。 */
export interface LinkCardView {
  href: string;
  title: string;
  description?: string;
  /** `/brand-logos/<host>.svg` 存在时的品牌图标路径 */
  brandLogo?: string;
}

/** 音乐卡视图：缓存未命中时 title 为 `platform · id`、artist 为「未缓存歌曲信息」。 */
export interface MusicCardView {
  platform: string;
  id: string;
  title: string;
  artist: string;
  cover?: string;
  audio?: string;
}

/** 视频卡视图：本地 `<video>` 与 B 站门面共用画板。 */
export interface VideoCardView {
  kind: "local" | "bilibili";
  src?: string;
  poster?: string;
  title?: string;
  /** 规范化后的 B 站 id：`BV...` 或 `av<数字>` */
  id?: string;
}

const SITE_HOST = new URL(SITE.domain).hostname.replace(/^www\./, "");

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** 站内链接：以 `/` 开头，或与 `SITE.domain` 同域（忽略 www 前缀）。 */
export function isInternalHref(href: string): boolean {
  if (href.startsWith("/")) return true;
  try {
    const hostname = new URL(href).hostname.replace(/^www\./, "");
    return hostname === SITE_HOST;
  } catch {
    return false;
  }
}

/** 展示用主机：去掉协议与 www，站内链接显示本站域名。 */
function displayHost(href: string): string {
  if (href.startsWith("/")) return SITE_HOST;
  try {
    const url = new URL(href);
    return url.hostname.replace(/^www\./, "") + url.pathname;
  } catch {
    return href;
  }
}

export function renderLinkCardHtml(view: LinkCardView): string {
  const internal = isInternalHref(view.href);
  const chip = view.brandLogo
    ? `<img class="link-card-logo" src="${escapeHtml(view.brandLogo)}" alt="" width="20" height="20" loading="lazy" decoding="async">`
    : renderIcon("link", 18);
  const linkAttrs = internal
    ? ""
    : ' target="_blank" rel="noopener noreferrer"';
  const externalIcon = internal ? "" : renderIcon("external-link", 12);
  const description = view.description
    ? `<span class="link-card-desc">${escapeHtml(view.description)}</span>`
    : "";
  return [
    `<a class="link-card liftable" href="${escapeHtml(view.href)}"${linkAttrs}>`,
    `<span class="link-card-chip" aria-hidden="true">${chip}</span>`,
    `<span class="link-card-main">`,
    `<span class="link-card-title" data-pagefind-ignore>${escapeHtml(view.title)}</span>`,
    description,
    `<span class="link-card-host"><span class="link-card-host-text">${escapeHtml(displayHost(view.href))}</span>${externalIcon}</span>`,
    `</span>`,
    `</a>`,
  ].join("");
}

export function renderMusicCardHtml(view: MusicCardView): string {
  const hasAudio = Boolean(view.audio);
  const cover = view.cover
    ? `<img class="music-cover-img" src="${escapeHtml(view.cover)}" alt="" width="56" height="56" loading="lazy" decoding="async">`
    : "";
  const toggle = hasAudio
    ? `<button type="button" class="icon-circle music-toggle" data-music-toggle aria-label="播放">` +
      `<span class="music-icon music-icon--play">${renderIcon("play", 16)}</span>` +
      `<span class="music-icon music-icon--pause">${renderIcon("pause", 16)}</span>` +
      `</button>`
    : `<span class="music-static" aria-hidden="true">${renderIcon("music", 16)}</span>`;
  const progress = hasAudio
    ? `<span class="music-progress" data-music-progress hidden>` +
      `<span class="music-time" data-music-current>00:00</span>` +
      `<span class="music-track"><span class="music-track-fill" data-music-fill></span></span>` +
      `<span class="music-time" data-music-duration>00:00</span>` +
      `</span>`
    : "";
  const audio = hasAudio
    ? `<audio preload="none" src="${escapeHtml(view.audio ?? "")}" data-music-audio></audio>`
    : "";
  return [
    `<figure class="music-card" data-music-player data-platform="${escapeHtml(view.platform)}" data-id="${escapeHtml(view.id)}">`,
    `<span class="music-cover" aria-hidden="true">${cover}<span class="music-cover-hole"></span></span>`,
    `<span class="music-meta">`,
    `<span class="music-title" data-pagefind-ignore>${escapeHtml(view.title)}</span>`,
    `<span class="music-artist">${escapeHtml(view.artist)}</span>`,
    `<span class="music-platform">${escapeHtml(view.platform)}</span>`,
    `</span>`,
    toggle,
    progress,
    audio,
    `</figure>`,
  ].join("");
}

export function renderVideoCardHtml(view: VideoCardView): string {
  if (view.kind === "local") {
    const poster = view.poster ? ` poster="${escapeHtml(view.poster)}"` : "";
    const label = view.title ? ` aria-label="${escapeHtml(view.title)}"` : "";
    return [
      `<figure class="video-card" data-video-player data-video-kind="local">`,
      `<div class="video-plate">`,
      `<video class="video-el" controls preload="metadata" playsinline${poster}${label} src="${escapeHtml(view.src ?? "")}"></video>`,
      `</div>`,
      `</figure>`,
    ].join("");
  }
  const poster = view.poster
    ? `<img class="video-poster" src="${escapeHtml(view.poster)}" alt="" width="1280" height="720" loading="lazy" decoding="async">`
    : "";
  const title = view.title
    ? `<span class="video-title" data-pagefind-ignore>${escapeHtml(view.title)}</span>`
    : "";
  return [
    `<figure class="video-card" data-video-player data-video-kind="bilibili" data-video-id="${escapeHtml(view.id ?? "")}">`,
    `<div class="video-plate">`,
    `<button type="button" class="video-facade" data-video-facade aria-label="播放视频">`,
    poster,
    `<span class="video-play" aria-hidden="true">${renderIcon("play", 22)}</span>`,
    title,
    `</button>`,
    `</div>`,
    `</figure>`,
  ].join("");
}

/** 图集版式与列数（ui-spec §5.3 / development.md §6）。 */
export type GalleryLayout = "grid" | "carousel" | "compare";
export type GalleryCols = 2 | 3;

export interface GalleryImageView {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  srcset?: string;
  /** 透传属性（如 loading / decoding） */
  attributes?: Record<string, string | number | undefined>;
}

export interface GalleryView {
  layout: GalleryLayout;
  cols: GalleryCols;
  images: readonly GalleryImageView[];
}

/**
 * 图集版式片段：HTML 字符串片段与图片占位交替。
 * `.md` 路径把图片占位换成 mdast image 节点（保留给 astro:assets 的 rehypeImages 优化），
 * `Gallery.astro` 用 renderGalleryHtml 把占位换成已解析的 `<img>` 字符串；两条路径共用同一份版式结构。
 */
export type GalleryPart =
  { kind: "html"; value: string } | { kind: "image"; index: number };

const GALLERY_LAYOUTS: readonly GalleryLayout[] = [
  "grid",
  "carousel",
  "compare",
];
const GALLERY_DEFAULT_COLS: GalleryCols = 3;

/** 校验并归一图集参数：layout 缺省 grid；cols 只对 grid 生效且限 2 或 3，其余版式忽略。 */
export function normalizeGalleryOptions(
  layout?: string,
  cols?: string | number,
):
  | { ok: true; layout: GalleryLayout; cols: GalleryCols }
  | { ok: false; message: string } {
  const rawLayout = (layout ?? "").trim() || "grid";
  if (!GALLERY_LAYOUTS.includes(rawLayout as GalleryLayout)) {
    return {
      ok: false,
      message: `不支持的图集版式「${rawLayout}」，可选 grid / carousel / compare`,
    };
  }
  const resolved = rawLayout as GalleryLayout;
  if (resolved !== "grid") {
    return { ok: true, layout: resolved, cols: GALLERY_DEFAULT_COLS };
  }
  const rawCols = cols === undefined ? "" : String(cols).trim();
  if (rawCols === "") {
    return { ok: true, layout: "grid", cols: GALLERY_DEFAULT_COLS };
  }
  if (rawCols !== "2" && rawCols !== "3") {
    return {
      ok: false,
      message: `图集 cols 只支持 2 或 3（仅 grid 生效），收到「${rawCols}」`,
    };
  }
  return { ok: true, layout: "grid", cols: Number(rawCols) as GalleryCols };
}

/** 图集图片的可访问性属性（与 rehypeFigure 同口径）；grid 额外用 title 作悬停提示。 */
export function galleryImageA11y(
  alt: string,
  layout: GalleryLayout,
): { role: "button"; tabindex: 0; "aria-label": string; title?: string } {
  const altText = alt.trim();
  return {
    role: "button",
    tabindex: 0,
    "aria-label": altText ? `查看大图：${altText}` : "查看大图",
    ...(layout === "grid" && altText ? { title: altText } : {}),
  };
}

function renderGalleryImageHtml(
  image: GalleryImageView,
  layout: GalleryLayout,
): string {
  const a11y = galleryImageA11y(image.alt, layout);
  const attrs: Array<[string, string | number | undefined]> = [
    ["class", "gallery-img"],
    ["src", image.src],
    ["alt", image.alt],
    ["role", a11y.role],
    ["tabindex", a11y.tabindex],
    ["aria-label", a11y["aria-label"]],
  ];
  if (a11y.title) attrs.push(["title", a11y.title]);
  if (image.width !== undefined) attrs.push(["width", image.width]);
  if (image.height !== undefined) attrs.push(["height", image.height]);
  if (image.srcset) attrs.push(["srcset", image.srcset]);
  for (const [key, value] of Object.entries(image.attributes ?? {})) {
    if (value === undefined || value === "") continue;
    attrs.push([key, value]);
  }
  const rendered = attrs
    .map(([key, value]) => `${key}="${escapeHtml(String(value))}"`)
    .join(" ");
  return `<img ${rendered}>`;
}

/** 图集三版式的唯一 DOM 构建器（ui-spec §5.3）。 */
export function buildGalleryParts(view: GalleryView): GalleryPart[] {
  const parts: GalleryPart[] = [];
  const pushHtml = (value: string): void => {
    parts.push({ kind: "html", value });
  };
  const pushImage = (index: number): void => {
    parts.push({ kind: "image", index });
  };
  const { layout, cols, images } = view;

  if (layout === "grid") {
    pushHtml(
      `<div class="prose-gallery prose-gallery--grid" data-gallery data-gallery-layout="grid" data-gallery-cols="${cols}" data-pagefind-ignore>`,
    );
    images.forEach((_, index) => pushImage(index));
    pushHtml("</div>");
    return parts;
  }

  if (layout === "compare") {
    pushHtml(
      '<div class="prose-gallery prose-gallery--compare" data-gallery data-gallery-layout="compare" data-pagefind-ignore>',
    );
    images.forEach((image, index) => {
      pushHtml('<figure class="gallery-figure">');
      pushImage(index);
      const alt = image.alt.trim();
      if (alt) pushHtml(`<figcaption>${escapeHtml(alt)}</figcaption>`);
      pushHtml("</figure>");
    });
    pushHtml("</div>");
    return parts;
  }

  pushHtml(
    '<div class="prose-gallery prose-gallery--carousel" data-gallery data-gallery-layout="carousel" tabindex="0" role="group" aria-label="图集，使用左右方向键翻页" data-pagefind-ignore>',
  );
  pushHtml('<div class="gallery-viewport">');
  pushHtml('<div class="gallery-track" data-gallery-track>');
  images.forEach((_, index) => pushImage(index));
  pushHtml("</div>");
  pushHtml(
    `<button type="button" class="icon-circle gallery-nav is-prev" data-gallery-prev aria-label="上一张图片">${renderIcon("arrow-left", 18)}</button>`,
  );
  pushHtml(
    `<button type="button" class="icon-circle gallery-nav is-next" data-gallery-next aria-label="下一张图片">${renderIcon("arrow-right", 18)}</button>`,
  );
  pushHtml("</div>");
  pushHtml(
    `<span class="gallery-count" data-gallery-count aria-live="polite">1 / ${images.length}</span>`,
  );
  pushHtml("</div>");
  return parts;
}

/** 图集完整 HTML（Gallery.astro / MDX 路径；图片属性由调用方经 getImage 解析）。 */
export function renderGalleryHtml(view: GalleryView): string {
  return buildGalleryParts(view)
    .map((part) =>
      part.kind === "html"
        ? part.value
        : renderGalleryImageHtml(view.images[part.index], view.layout),
    )
    .join("");
}
