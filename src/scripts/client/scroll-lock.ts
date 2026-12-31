import { getWindowState } from "./lifecycle";

interface ScrollLockState {
  count: number;
  resetBound: boolean;
}

const LOCK_KEY = Symbol.for("margin:scroll-lock-state");

function getState(): ScrollLockState {
  return getWindowState(LOCK_KEY, () => ({ count: 0, resetBound: false }));
}

export function lockScroll(): void {
  const state = getState();
  state.count += 1;
  document.documentElement.classList.add("is-scroll-locked");
}

export function unlockScroll(): void {
  const state = getState();
  state.count = Math.max(0, state.count - 1);
  if (state.count === 0) {
    document.documentElement.classList.remove("is-scroll-locked");
  }
}

export function bindScrollLockSwapReset(): void {
  const state = getState();
  if (state.resetBound) return;
  state.resetBound = true;
  document.addEventListener("astro:before-swap", () => {
    state.count = 0;
    document.documentElement.classList.remove("is-scroll-locked");
  });
}
