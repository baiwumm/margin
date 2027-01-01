import type { PageLoadContext } from "./lifecycle";
import { registerMedia, requestPlayback } from "./media";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

/** 正文音乐卡播放器：按需动态加载（页面没有 `[data-music-player]` 时不加载本模块）。 */
export function initMusicPlayers(ctx: PageLoadContext): void {
  const cards = ctx.root.querySelectorAll<HTMLElement>("[data-music-player]");
  cards.forEach((card) => initMusicCard(card, ctx.signal));
}

function initMusicCard(card: HTMLElement, signal: AbortSignal): void {
  const audio = card.querySelector<HTMLAudioElement>("audio");
  const toggle = card.querySelector<HTMLButtonElement>("[data-music-toggle]");
  if (!audio || !toggle) return;

  const progress = card.querySelector<HTMLElement>("[data-music-progress]");
  const fill = card.querySelector<HTMLElement>("[data-music-fill]");
  const current = card.querySelector<HTMLElement>("[data-music-current]");
  const duration = card.querySelector<HTMLElement>("[data-music-duration]");

  const source = { pause: (): void => audio.pause() };
  const unregister = registerMedia(source);

  const setPlaying = (playing: boolean): void => {
    card.classList.toggle("is-playing", playing);
    toggle.setAttribute("aria-label", playing ? "暂停" : "播放");
  };

  toggle.addEventListener(
    "click",
    () => {
      if (audio.paused) {
        requestPlayback(source);
        void audio.play().catch(() => setPlaying(false));
      } else {
        audio.pause();
      }
    },
    { signal },
  );

  audio.addEventListener(
    "play",
    () => {
      // 原生控件或外部触发播放时同样要让其它媒体让位。
      requestPlayback(source);
      setPlaying(true);
      if (progress) progress.hidden = false;
    },
    { signal },
  );

  audio.addEventListener("pause", () => setPlaying(false), { signal });
  audio.addEventListener("ended", () => setPlaying(false), { signal });

  audio.addEventListener(
    "loadedmetadata",
    () => {
      if (duration) duration.textContent = formatTime(audio.duration);
    },
    { signal },
  );

  audio.addEventListener(
    "timeupdate",
    () => {
      const ratio =
        audio.duration > 0
          ? Math.min(1, Math.max(0, audio.currentTime / audio.duration))
          : 0;
      fill?.style.setProperty("--progress", String(ratio));
      if (current) current.textContent = formatTime(audio.currentTime);
    },
    { signal },
  );

  signal.addEventListener("abort", () => {
    audio.pause();
    setPlaying(false);
    unregister();
  });
}
