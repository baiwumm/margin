import {
  bindScrollLockSwapReset,
  lockScroll,
  unlockScroll,
} from "./scroll-lock";

bindScrollLockSwapReset();

interface DialogState {
  bound: boolean;
  trigger: HTMLElement | null;
  locked: boolean;
  closeTimer: number | null;
  transitionHandler: ((event: TransitionEvent) => void) | null;
}

const states = new WeakMap<HTMLDialogElement, DialogState>();

// CSS 中退出时长为 var(--dur-base) * 0.8 = 192ms；兜底为时长 + 50ms 余量。
const EXIT_DURATION_MS = 192;
const CLOSE_FALLBACK_MS = EXIT_DURATION_MS + 50;

function getState(dialog: HTMLDialogElement): DialogState {
  const existing = states.get(dialog);
  if (existing) return existing;
  const created: DialogState = {
    bound: false,
    trigger: null,
    locked: false,
    closeTimer: null,
    transitionHandler: null,
  };
  states.set(dialog, created);
  return created;
}

function clearPendingClose(
  dialog: HTMLDialogElement,
  state: DialogState,
): void {
  if (state.closeTimer !== null) {
    window.clearTimeout(state.closeTimer);
    state.closeTimer = null;
  }
  if (state.transitionHandler) {
    dialog.removeEventListener("transitionend", state.transitionHandler);
    state.transitionHandler = null;
  }
}

export function openDialog(
  dialog: HTMLDialogElement,
  trigger?: HTMLElement | null,
  signal?: AbortSignal,
): void {
  const state = getState(dialog);

  // 尚未真正 close 的退出态可直接打断并恢复打开态，避免重开后再次触发旧计时器。
  if (dialog.open) {
    clearPendingClose(dialog, state);
    dialog.classList.remove("is-closing");
    if (!state.locked) {
      lockScroll();
      state.locked = true;
    }
    return;
  }

  if (!state.bound) {
    state.bound = true;
    dialog.addEventListener(
      "cancel",
      (event) => {
        event.preventDefault();
        closeDialog(dialog);
      },
      { signal },
    );
    dialog.addEventListener(
      "close",
      () => {
        clearPendingClose(dialog, state);
        dialog.classList.remove("is-closing");
        if (state.locked) {
          unlockScroll();
          state.locked = false;
        }
        const returnTarget = state.trigger;
        state.trigger = null;
        if (returnTarget && returnTarget.isConnected) {
          returnTarget.focus({ preventScroll: true });
        }
      },
      { signal },
    );
  }

  state.trigger =
    trigger ??
    (document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null);
  dialog.showModal();
  lockScroll();
  state.locked = true;
}

export function closeDialog(dialog: HTMLDialogElement): void {
  if (!dialog.open) return;
  const state = getState(dialog);
  if (dialog.classList.contains("is-closing")) return;

  clearPendingClose(dialog, state);
  dialog.classList.add("is-closing");

  let finished = false;
  const finish = (): void => {
    if (finished) return;
    finished = true;
    clearPendingClose(dialog, state);
    dialog.classList.remove("is-closing");
    if (dialog.open) dialog.close();
  };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finish();
    return;
  }

  const handler = (event: TransitionEvent): void => {
    if (event.target !== dialog) return;
    if (event.propertyName !== "opacity" && event.propertyName !== "transform")
      return;
    finish();
  };
  state.transitionHandler = handler;
  dialog.addEventListener("transitionend", handler);
  state.closeTimer = window.setTimeout(finish, CLOSE_FALLBACK_MS);
}
