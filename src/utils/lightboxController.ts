/**
 * 灯箱共享控制器（P2-01）：把「开合 / 切图 / 缩放 / 旋转 / 键盘 / 滚动锁 /
 * View Transitions 清理」四处重复实现收口到一处。
 *
 * 只负责 dialog 内的交互，不关心图片来源：
 * - 文章正文、画廊详情页、画廊内嵌：调用方把 `<img>` 列表映射成 `LightboxItem`；
 * - Moments：每张卡片打开时用 `setItems` 换一组图片（含隐藏图）。
 *
 * 依赖 `Lightbox.astro` 的固定 id 约定：`<dialog.id>-{img,caption,counter,prev,next,stage}`，
 * 控制按钮通过 dialog 内的 `data-lb-*` 属性查找。
 */
import { attachLightboxGestures } from "./lightboxGestures";

export interface LightboxItem {
  src: string;
  alt: string;
}

export interface LightboxControllerOptions {
  dialog: HTMLDialogElement;
  /** 页面级 AbortSignal：View Transitions 重新初始化时统一解绑 */
  signal: AbortSignal;
  /** 初始图片序列；按卡片切换的场景可只传空数组，稍后 setItems */
  items?: LightboxItem[];
  /** 切图时先隐旧帧、解码后再淡入（Moments 用，避免旧帧残留） */
  fade?: boolean;
  /** 不论方向都等 decode（Moments 首帧也不闪 alt） */
  alwaysDecode?: boolean;
  /** 首/尾隐藏「上一张 / 下一张」（默认开启，与画廊灯箱一致） */
  hideEdgeButtons?: boolean;
  onClose?: () => void;
}

export interface LightboxController {
  open(index: number): Promise<void>;
  close(): void;
  /** 替换当前序列（Moments 每张卡片一组）；preloadAll 会预热整组图片 */
  setItems(
    items: LightboxItem[],
    options?: { preloadAll?: boolean; startIndex?: number }
  ): void;
  current(): number;
}

const DECODE_TIMEOUT_MS = 600;
const SLIDE_CLASSES = ["slide-in-left", "slide-in-right"];
const HANDLED_KEYS = [
  "escape",
  "arrowleft",
  "arrowright",
  "+",
  "=",
  "-",
  "_",
  "0",
  "r",
];

/** 从 srcset 中取最大尺寸的版本，保证灯箱放大后清晰 */
export function largestSrc(img: HTMLImageElement): string {
  const srcset = img.srcset;
  if (!srcset) return img.src;
  let best = "";
  let bestW = 0;
  for (const part of srcset.split(",")) {
    const pieces = part.trim().split(/\s+/);
    const width = pieces[1]?.endsWith("w") ? parseInt(pieces[1], 10) : 0;
    if (width > bestW) {
      bestW = width;
      best = pieces[0];
    }
  }
  return best || img.src;
}

export function createLightboxController(
  options: LightboxControllerOptions
): LightboxController {
  const { dialog, signal, hideEdgeButtons = true } = options;
  const byId = (suffix: string) =>
    document.getElementById(`${dialog.id}-${suffix}`);
  const image = byId("img") as HTMLImageElement | null;
  const caption = byId("caption");
  const counter = byId("counter");
  const prevBtn = byId("prev");
  const nextBtn = byId("next");
  const stage = byId("stage");

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const preloaded = new Set<string>();
  let items: LightboxItem[] = options.items ?? [];
  let index = 0;
  let openSeq = 0;

  function setScrollLock(locked: boolean) {
    const docEl = document.documentElement;
    const body = document.body;
    if (locked) {
      docEl.style.overflow = "hidden";
      body.style.overflow = "hidden";
      body.style.overscrollBehavior = "none";
    } else {
      docEl.style.overflow = "";
      body.style.overflow = "";
      body.style.overscrollBehavior = "";
    }
  }

  function preload(url: string) {
    if (!url || preloaded.has(url)) return;
    preloaded.add(url);
    const pre = new Image();
    pre.src = url;
  }

  function preloadNeighbors() {
    for (const neighbor of [index - 1, index + 1]) {
      const item = items[neighbor];
      if (item) preload(item.src);
    }
  }

  stage?.addEventListener(
    "animationend",
    () => stage.classList.remove(...SLIDE_CLASSES),
    { signal }
  );

  // 手势引擎：滚轮/双指缩放、平移、双击、旋转、单指滑动切换
  const gestures = image
    ? attachLightboxGestures({
        img: image,
        viewport: dialog,
        signal,
        onSwipe: direction => {
          const next = index + direction;
          if (next >= 0 && next < items.length) void open(next);
        },
      })
    : null;

  async function open(next: number): Promise<void> {
    if (!image) return;
    const clamped = Math.max(0, Math.min(next, items.length - 1));
    const item = items[clamped];
    if (!item || !item.src) return;

    const seq = ++openSeq;
    const direction = clamped > index ? 1 : clamped < index ? -1 : 0;
    index = clamped;

    if (options.fade) image.style.opacity = "0";
    image.src = item.src;
    image.alt = item.alt;
    preloadNeighbors();

    // 等新图解码完成再更新文案并播放动画，避免「先显示 Alt」；
    // 带超时兜底（dialog 未打开时图片不可见，decode 可能迟迟不兑现）
    if (options.alwaysDecode || (!reduceMotion && direction !== 0)) {
      try {
        await Promise.race([
          image.decode(),
          new Promise(resolve => setTimeout(resolve, DECODE_TIMEOUT_MS)),
        ]);
      } catch {
        // 解码失败时直接显示
      }
    }
    if (seq !== openSeq) return;
    if (options.fade) image.style.opacity = "1";

    if (caption) caption.textContent = item.alt;
    if (counter) counter.textContent = `${index + 1} / ${items.length}`;
    gestures?.resetTransform();

    if (!reduceMotion && stage && direction !== 0) {
      stage.classList.remove(...SLIDE_CLASSES);
      void stage.offsetWidth; // 强制回流，保证动画可重复触发
      stage.classList.add(direction > 0 ? "slide-in-right" : "slide-in-left");
    }

    if (hideEdgeButtons) {
      if (prevBtn)
        prevBtn.style.visibility = index === 0 ? "hidden" : "visible";
      if (nextBtn)
        nextBtn.style.visibility =
          index === items.length - 1 ? "hidden" : "visible";
    }

    if (!dialog.open) dialog.showModal();
    setScrollLock(true);
  }

  function close() {
    // 作废还在等 decode 的 open()：否则它会在关闭后再次 showModal，
    // 表现为「解码期间按 Esc 关不掉」
    openSeq++;
    // 重置为隐藏态，下次打开时从透明度 0 开始，杜绝旧帧残留
    if (options.fade && image) image.style.opacity = "0";
    dialog.close();
    setScrollLock(false);
    options.onClose?.();
  }

  dialog.addEventListener("close", () => setScrollLock(false), { signal });
  document.addEventListener("astro:before-swap", () => setScrollLock(false), {
    signal,
  });

  // 控制按钮（Lightbox.astro 用 data-lb-* 标注，可多实例共存）
  const control = (name: string) =>
    dialog.querySelector<HTMLElement>(`[data-lb-${name}]`);
  control("close")?.addEventListener("click", close, { signal });
  control("prev")?.addEventListener("click", () => void open(index - 1), {
    signal,
  });
  control("next")?.addEventListener("click", () => void open(index + 1), {
    signal,
  });
  control("zoom-in")?.addEventListener("click", () => gestures?.zoomBy(1.5), {
    signal,
  });
  control("zoom-out")?.addEventListener(
    "click",
    () => gestures?.zoomBy(1 / 1.5),
    { signal }
  );
  control("reset")?.addEventListener(
    "click",
    () => gestures?.resetTransform(),
    {
      signal,
    }
  );
  control("rotate")?.addEventListener("click", () => gestures?.rotate(), {
    signal,
  });

  // 点击背景关闭
  dialog.addEventListener(
    "click",
    event => {
      const target = event.target;
      if (
        target === dialog ||
        (target instanceof HTMLElement &&
          (target.classList.contains("lightbox-main") ||
            target.classList.contains("lightbox-figure") ||
            target.classList.contains("lightbox-stage")))
      ) {
        close();
      }
    },
    { signal }
  );

  // 键盘控制——仅在灯箱打开时生效
  document.addEventListener(
    "keydown",
    event => {
      if (!dialog.open) return;
      const key = event.key.toLowerCase();
      if (!HANDLED_KEYS.includes(key)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (key === "escape") close();
      if (key === "arrowleft") void open(index - 1);
      if (key === "arrowright") void open(index + 1);
      if (key === "+" || key === "=") gestures?.zoomBy(1.25);
      if (key === "-" || key === "_") gestures?.zoomBy(1 / 1.25);
      if (key === "0") gestures?.resetTransform();
      if (key === "r") gestures?.rotate();
    },
    { signal }
  );

  return {
    open,
    close,
    setItems(next, setOptions) {
      items = next;
      // startIndex 保持「换组首帧不播切图动画」，与按卡片打开的历史行为一致
      const target = setOptions?.startIndex ?? index;
      index = Math.max(0, Math.min(target, items.length - 1));
      if (setOptions?.preloadAll) items.forEach(item => preload(item.src));
    },
    current: () => index,
  };
}
