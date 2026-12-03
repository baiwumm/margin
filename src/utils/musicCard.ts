import { platformLabel, type MusicTrack } from "./music";

const NETEASE_ICON =
  '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3.2a6.8 6.8 0 0 1 6.8 6.8c0 1.2-.3 2.3-.9 3.3l-2.1-1.2c.3-.7.5-1.5.5-2.1a4.2 4.2 0 1 0-4.2 4.2c.6 0 1.2-.1 1.7-.4L12 18a6.8 6.8 0 0 1-6.8-6.8A6.8 6.8 0 0 1 12 5.2z"/></svg>';

const NOTE_ICON =
  '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';

const ICON_PLAY =
  '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M3 2.5a.5.5 0 0 1 .765-.424l10 5.5a.5.5 0 0 1 0 .848l-10 5.5A.5.5 0 0 1 3 13.5v-11z"/></svg>';

const ICON_PAUSE =
  '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M5.5 3.5A1.5 1.5 0 0 1 7 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5zm5 0A1.5 1.5 0 0 1 12 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5z"/></svg>';

const ICON_LINK =
  '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>';

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getMusicPlatformIcon(platform: MusicTrack["platform"]): string {
  return platform === "netease" ? NETEASE_ICON : NOTE_ICON;
}

export function buildMusicCardHtml(
  track: MusicTrack,
  {
    compact = false,
    className = "",
  }: { compact?: boolean; className?: string } = {}
): string {
  const label = platformLabel(track.platform);
  const hasCover = Boolean(track.cover);
  const hasAudio = Boolean(track.audioUrl);
  const rootClass = compact ? "music-mini" : "music-card";
  const classAttr = `music-player not-prose ${rootClass}${className ? ` ${escapeHtml(className)}` : ""}`;
  const dataAttrs =
    `data-audio="${escapeHtml(track.audioUrl)}" ` +
    `data-label="${escapeHtml(track.name)}" ` +
    `data-href="${escapeHtml(track.url)}"`;

  if (compact) {
    return (
      `<div class="${classAttr}" ${dataAttrs}>` +
      (hasCover
        ? `<img class="music-mini-cover" src="${escapeHtml(track.cover)}" alt="" loading="lazy" decoding="async" />`
        : `<span class="music-mini-cover music-mini-cover-placeholder"></span>`) +
      `<span class="music-mini-info"><span class="music-mini-name">${escapeHtml(track.name)}</span>` +
      `<span class="music-mini-artist">${escapeHtml(track.artist)}</span></span>` +
      `<button class="music-mini-toggle" type="button" data-music-toggle aria-label="${hasAudio ? "播放" : "在平台打开"}" data-playing="false">` +
      `<span class="music-icon-play">${ICON_PLAY}</span><span class="music-icon-pause">${ICON_PAUSE}</span></button>` +
      `</div>`
    );
  }

  const coverHtml = hasCover
    ? `<img class="music-cover" src="${escapeHtml(track.cover)}" alt="" loading="lazy" decoding="async" />`
    : `<span class="music-cover-placeholder"></span>`;
  const progressHtml = hasAudio
    ? `<div class="music-progress" data-music-progress role="slider" tabindex="0" aria-label="播放进度" aria-valuenow="0" aria-valuemin="0" aria-valuemax="0"><div class="music-progress-bar" data-music-bar></div></div>`
    : "";
  const timeHtml = hasAudio
    ? `<span class="music-time"><span data-music-current>0:00</span><span class="opacity-40"> / </span><span data-music-total>0:00</span></span>`
    : "";
  const toggleLabel = hasAudio ? "播放" : "在平台打开";

  return (
    `<div class="${classAttr}" ${dataAttrs}><div class="music-inner">` +
    `<div class="music-vinyl" aria-hidden="true"><div class="music-disc">${coverHtml}<span class="music-spindle"></span></div></div>` +
    `<div class="music-body"><div class="music-title-row"><div class="music-titles">` +
    `<span class="music-platform font-firacode"><span class="music-platform-icon">${getMusicPlatformIcon(track.platform)}</span>${escapeHtml(label.toUpperCase())}</span>` +
    `<span class="music-name">${escapeHtml(track.name)}</span><span class="music-artist">${escapeHtml(track.artist)}</span></div>` +
    `<button class="music-toggle" type="button" data-music-toggle aria-label="${toggleLabel}" data-playing="false">` +
    `<span class="music-icon-play">${ICON_PLAY}</span><span class="music-icon-pause">${ICON_PAUSE}</span></button></div>` +
    progressHtml +
    `<div class="music-meta-row">${timeHtml}<a class="music-open" href="${escapeHtml(track.url)}" target="_blank" rel="noopener noreferrer" aria-label="在${escapeHtml(label)}打开">${ICON_LINK}<span>打开</span></a></div>` +
    `</div></div></div>`
  );
}
