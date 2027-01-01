import { onPageLoad } from "./lifecycle";

const prefersReducedMotion = (): boolean =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * 图集 carousel：左右圆钮翻页、计数「当前 / 总数」、容器 ← → 键翻页。
 * 不做自动播放；滚动行为由 JS 按 prefers-reduced-motion 决定（禁全局 smooth）。
 */
onPageLoad("prose-gallery", (ctx) => {
  const galleries = Array.from(
    ctx.root.querySelectorAll<HTMLElement>(".prose-gallery--carousel"),
  );
  const pendingFrames = new Set<number>();

  for (const gallery of galleries) {
    const track = gallery.querySelector<HTMLElement>("[data-gallery-track]");
    const slides = track
      ? Array.from(track.querySelectorAll<HTMLImageElement>("img"))
      : [];
    const prevBtn = gallery.querySelector<HTMLButtonElement>(
      "[data-gallery-prev]",
    );
    const nextBtn = gallery.querySelector<HTMLButtonElement>(
      "[data-gallery-next]",
    );
    const countEl = gallery.querySelector<HTMLElement>("[data-gallery-count]");
    if (!track || slides.length === 0 || !prevBtn || !nextBtn || !countEl) {
      continue;
    }

    let current = 0;

    const render = (): void => {
      countEl.textContent = `${current + 1} / ${slides.length}`;
      prevBtn.disabled = current === 0;
      nextBtn.disabled = current === slides.length - 1;
    };

    const nearestIndex = (): number => {
      const trackLeft = track.getBoundingClientRect().left;
      let nearest = 0;
      let best = Number.POSITIVE_INFINITY;
      slides.forEach((slide, index) => {
        const delta = Math.abs(slide.getBoundingClientRect().left - trackLeft);
        if (delta < best) {
          best = delta;
          nearest = index;
        }
      });
      return nearest;
    };

    const syncFromScroll = (): void => {
      current = nearestIndex();
      render();
    };

    const goTo = (index: number): void => {
      const target = Math.min(slides.length - 1, Math.max(0, index));
      const slide = slides[target];
      if (!slide) return;
      const left =
        slide.getBoundingClientRect().left -
        track.getBoundingClientRect().left +
        track.scrollLeft;
      track.scrollTo({
        left,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
      current = target;
      render();
    };

    track.addEventListener(
      "scroll",
      () => {
        const frame = window.requestAnimationFrame(() => {
          pendingFrames.delete(frame);
          syncFromScroll();
        });
        pendingFrames.add(frame);
      },
      { passive: true, signal: ctx.signal },
    );
    prevBtn.addEventListener("click", () => goTo(current - 1), {
      signal: ctx.signal,
    });
    nextBtn.addEventListener("click", () => goTo(current + 1), {
      signal: ctx.signal,
    });
    gallery.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        goTo(event.key === "ArrowLeft" ? current - 1 : current + 1);
      },
      { signal: ctx.signal },
    );

    render();
  }

  return () => {
    for (const frame of pendingFrames) window.cancelAnimationFrame(frame);
    pendingFrames.clear();
  };
});
