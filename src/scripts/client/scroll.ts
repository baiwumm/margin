export function getScrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

export function scrollToElementRespectingMotion(element: Element | null): void {
  if (!element) return;
  element.scrollIntoView({ block: "start", behavior: getScrollBehavior() });
}
