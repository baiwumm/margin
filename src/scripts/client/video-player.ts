import type { PageLoadContext } from "./lifecycle";
import { registerMedia, requestPlayback } from "./media";

const FACADE_FADE_FALLBACK_MS = 200;

function bilibiliPlayerUrl(id: string): string {
  const param = /^av\d+$/i.test(id)
    ? `aid=${id.slice(2)}`
    : `bvid=${encodeURIComponent(id)}`;
  return `//player.bilibili.com/player.html?${param}&autoplay=1&danmaku=0`;
}

/** 正文视频卡：本地 `<video>` 只接互斥协调，B 站门面点击后才注入 iframe。 */
export function initVideoPlayers(ctx: PageLoadContext): void {
  const cards = ctx.root.querySelectorAll<HTMLElement>("[data-video-player]");
  cards.forEach((card) => {
    const kind = card.dataset.videoKind;
    if (kind === "local") initLocalVideo(card, ctx.signal);
    else if (kind === "bilibili") initBilibiliVideo(card, ctx.signal);
  });
}

function initLocalVideo(card: HTMLElement, signal: AbortSignal): void {
  const video = card.querySelector<HTMLVideoElement>("video");
  if (!video) return;
  const source = { pause: (): void => video.pause() };
  const unregister = registerMedia(source);
  video.addEventListener("play", () => requestPlayback(source), { signal });
  signal.addEventListener("abort", () => {
    video.pause();
    unregister();
  });
}

function initBilibiliVideo(card: HTMLElement, signal: AbortSignal): void {
  const facade = card.querySelector<HTMLButtonElement>("[data-video-facade]");
  const plate = card.querySelector<HTMLElement>(".video-plate");
  const id = card.dataset.videoId ?? "";
  if (!facade || !plate || id === "") return;

  let frame: HTMLIFrameElement | null = null;
  let fadeTimer: number | undefined;

  const teardown = (): void => {
    if (fadeTimer !== undefined) {
      window.clearTimeout(fadeTimer);
      fadeTimer = undefined;
    }
    frame?.remove();
    frame = null;
    facade.hidden = false;
    facade.classList.remove("is-leaving");
  };

  const source = { pause: teardown };
  const unregister = registerMedia(source);

  const mountFrame = (): void => {
    fadeTimer = undefined;
    if (signal.aborted || frame) return;
    frame = document.createElement("iframe");
    frame.className = "video-frame";
    frame.src = bilibiliPlayerUrl(id);
    frame.title = "视频播放器";
    frame.allow = "autoplay; fullscreen";
    frame.allowFullscreen = true;
    facade.hidden = true;
    plate.append(frame);
  };

  facade.addEventListener(
    "click",
    () => {
      // 激活前不加载任何第三方资源：先把其它媒体让位，门面淡出后再注入 iframe。
      requestPlayback(source);
      facade.classList.add("is-leaving");
      const onFadeEnd = (event: TransitionEvent): void => {
        if (event.propertyName !== "opacity") return;
        facade.removeEventListener("transitionend", onFadeEnd);
        mountFrame();
      };
      facade.addEventListener("transitionend", onFadeEnd, { signal });
      // 减少动态下过渡瞬时完成，用 transitionend + 兜底计时双保险。
      fadeTimer = window.setTimeout(mountFrame, FACADE_FADE_FALLBACK_MS);
    },
    { signal },
  );

  signal.addEventListener("abort", () => {
    teardown();
    unregister();
  });
}
