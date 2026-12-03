type MouseGlowOptions = {
  signal?: AbortSignal;
  xVar?: string;
  yVar?: string;
  relative?: boolean;
  showOpacity?: boolean;
  hideOnLeave?: boolean;
  activeClass?: string;
};

export function bindMouseGlow(
  host: EventTarget,
  targets: HTMLElement | HTMLElement[],
  {
    signal,
    xVar = "--mx",
    yVar = "--my",
    relative = true,
    showOpacity = true,
    hideOnLeave = true,
    activeClass,
  }: MouseGlowOptions = {}
): void {
  const elements = Array.isArray(targets) ? targets : [targets];
  if (elements.length === 0 || signal?.aborted) return;
  if (
    window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)")
      .matches
  ) {
    return;
  }

  let ticking = false;
  let frameId = 0;

  const update = (event: MouseEvent) => {
    frameId = 0;
    const rect =
      relative && host instanceof HTMLElement
        ? host.getBoundingClientRect()
        : { left: 0, top: 0 };
    const x = `${event.clientX - rect.left}px`;
    const y = `${event.clientY - rect.top}px`;
    for (const element of elements) {
      element.style.setProperty(xVar, x);
      element.style.setProperty(yVar, y);
      if (showOpacity) element.style.opacity = "1";
      if (activeClass) element.classList.add(activeClass);
    }
    ticking = false;
  };

  const onMouseMove = (event: Event) => {
    if (ticking) return;
    ticking = true;
    frameId = window.requestAnimationFrame(() => update(event as MouseEvent));
  };

  const onMouseLeave = () => {
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
    ticking = false;
    for (const element of elements) {
      if (hideOnLeave) element.style.opacity = "0";
      if (activeClass) element.classList.remove(activeClass);
    }
  };

  host.addEventListener("mousemove", onMouseMove, { passive: true, signal });
  if (hideOnLeave || activeClass) {
    host.addEventListener("mouseleave", onMouseLeave, { signal });
  }
  signal?.addEventListener(
    "abort",
    () => {
      if (frameId) window.cancelAnimationFrame(frameId);
    },
    { once: true }
  );
}
