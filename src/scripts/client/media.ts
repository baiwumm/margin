import { getWindowState, onPageLoad } from "./lifecycle";

/** 一个可被互斥暂停的媒体源（音乐卡、本地视频或已激活的 B 站 iframe）。 */
export interface MediaSource {
  pause: () => void;
}

interface MediaCoordinator {
  sources: Set<MediaSource>;
}

const COORDINATOR_KEY = Symbol.for("margin:media-coordinator");

function coordinator(): MediaCoordinator {
  return getWindowState(COORDINATOR_KEY, () => ({
    sources: new Set<MediaSource>(),
  }));
}

/**
 * 注册媒体卡引导：页面里真的出现 `[data-music-player]` / `[data-video-player]` 才动态加载播放器模块，
 * 没有媒体卡的页面不拉取播放器代码（architecture.md §5.4）。
 * 卡片组件与文章页共用同一个 onPageLoad key，重复调用只保留一份注册。
 */
export function registerMediaCards(): void {
  onPageLoad("media-cards", (ctx) => {
    if (ctx.root.querySelector("[data-music-player]")) {
      void import("./music-player").then(({ initMusicPlayers }) => {
        if (ctx.signal.aborted) return;
        initMusicPlayers(ctx);
      });
    }
    if (ctx.root.querySelector("[data-video-player]")) {
      void import("./video-player").then(({ initVideoPlayers }) => {
        if (ctx.signal.aborted) return;
        initVideoPlayers(ctx);
      });
    }
  });
}

/** 注册媒体源并返回注销函数；注册表挂在 window 上，跨动态模块与跨页面切换共享同一份。 */
export function registerMedia(source: MediaSource): () => void {
  const { sources } = coordinator();
  sources.add(source);
  return () => {
    sources.delete(source);
  };
}

/** 任一媒体开始播放时调用：暂停其余全部媒体源（全站音乐卡 / 视频互斥）。 */
export function requestPlayback(source: MediaSource): void {
  for (const other of coordinator().sources) {
    if (other !== source) other.pause();
  }
}

/** 换页前统一暂停全部媒体源（由 lifecycle 的 signal 清理触发）。 */
export function pauseAllMedia(): void {
  for (const source of coordinator().sources) source.pause();
}
