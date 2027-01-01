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
    `<span class="link-card-title">${escapeHtml(view.title)}</span>`,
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
    `<span class="music-title">${escapeHtml(view.title)}</span>`,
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
    ? `<span class="video-title">${escapeHtml(view.title)}</span>`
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
