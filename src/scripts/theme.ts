import { getWindowState, onPageLoad } from "./client/lifecycle";
import { bindScrollLockSwapReset } from "./client/scroll-lock";

export type ThemePreference = "system" | "light" | "dark";
type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "theme";
const CONTROLLER_KEY = Symbol.for("margin:theme-controller");
const LIGHT_META_COLOR = "#f4f0e7";
const DARK_META_COLOR = "#1c1814";

const PREFERENCE_LABELS: Record<ThemePreference, string> = {
  system: "跟随系统",
  light: "浅色",
  dark: "深色",
};

const NEXT_LABELS: Record<ThemePreference, string> = {
  system: "当前跟随系统主题，点击切换为浅色主题",
  light: "当前为浅色主题，点击切换为深色主题",
  dark: "当前为深色主题，点击切换为跟随系统主题",
};

interface ThemeControllerState {
  initialized: boolean;
  transitionTimer: number | null;
}

/**
 * 主题圆形揭幕期间临时摘掉共享元素名：带 view-transition-name 的元素会成为独立过渡组，
 * 不参与 root 的 clip-path 揭幕，会出现标题单独 cross-fade 的割裂感。
 */
function suspendSharedNames(): () => void {
  const restore: Array<() => void> = [];
  document
    .querySelectorAll<HTMLElement>("[data-post-title-link], .post-title")
    .forEach((element) => {
      const name = element.style.viewTransitionName;
      if (!name) return;
      element.style.viewTransitionName = "";
      restore.push(() => {
        element.style.viewTransitionName = name;
      });
    });
  return () => restore.forEach((restoreName) => restoreName());
}

function getThemeState(): ThemeControllerState {
  return getWindowState(CONTROLLER_KEY, () => ({
    initialized: false,
    transitionTimer: null,
  }));
}

export function readThemePreference(): ThemePreference {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // 隐私模式或禁用存储时回退跟随系统。
  }
  return "system";
}

function persistThemePreference(preference: ThemePreference): void {
  try {
    // localStorage 的 theme 键只允许 light/dark；system 以缺失表示，绝不写入字面量 "system"。
    if (preference === "light" || preference === "dark") {
      localStorage.setItem(STORAGE_KEY, preference);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // 存储不可用时仅在当前页内生效。
  }
}

function resolveTheme(preference: ThemePreference): ResolvedTheme {
  if (preference !== "system") return preference;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function nextPreference(preference: ThemePreference): ThemePreference {
  if (preference === "system") return "light";
  if (preference === "light") return "dark";
  return "system";
}

function applyThemeToDocument(
  preference: ThemePreference,
  targetDocument: Document,
): void {
  const resolved = resolveTheme(preference);
  targetDocument.documentElement.setAttribute("data-theme", resolved);
  targetDocument.documentElement.setAttribute(
    "data-theme-preference",
    preference,
  );
  targetDocument
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute(
      "content",
      resolved === "dark" ? DARK_META_COLOR : LIGHT_META_COLOR,
    );
}

function updateToggleControls(
  preference: ThemePreference,
  root: ParentNode,
): void {
  root
    .querySelectorAll<HTMLButtonElement>("[data-theme-toggle]")
    .forEach((button) => {
      button.dataset.preference = preference;
      button.setAttribute("aria-label", NEXT_LABELS[preference]);
      button.title = NEXT_LABELS[preference];
      const label = button.querySelector<HTMLElement>("[data-theme-label]");
      if (label) label.textContent = `主题：${PREFERENCE_LABELS[preference]}`;
    });
}

function applyTheme(
  preference: ThemePreference,
  options: { withTransition: boolean; originEvent?: MouseEvent },
): void {
  const state = getThemeState();
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const previousResolved = document.documentElement.getAttribute("data-theme");
  const nextResolved = resolveTheme(preference);
  const changed = previousResolved !== nextResolved;

  if (state.transitionTimer !== null) {
    window.clearTimeout(state.transitionTimer);
    state.transitionTimer = null;
  }

  const canUseViewTransition =
    options.withTransition &&
    !reduceMotion &&
    changed &&
    typeof document.startViewTransition === "function";

  if (canUseViewTransition) {
    const target = options.originEvent?.currentTarget;
    const rect =
      target instanceof Element ? target.getBoundingClientRect() : null;
    const x =
      rect !== null
        ? rect.left + rect.width / 2
        : (options.originEvent?.clientX ?? window.innerWidth - 40);
    const y =
      rect !== null
        ? rect.top + rect.height / 2
        : (options.originEvent?.clientY ?? 36);
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    document.documentElement.classList.remove("theme-transitioning");
    document.documentElement.classList.add("theme-wipe-active");
    const restoreSharedNames = suspendSharedNames();

    const transition = document.startViewTransition(() => {
      applyThemeToDocument(preference, document);
      updateToggleControls(preference, document);
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 360,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {
        // View Transition 被中断时保持最终主题即可。
      });

    transition.finished.finally(() => {
      document.documentElement.classList.remove("theme-wipe-active");
      restoreSharedNames();
    });
    return;
  }

  if (options.withTransition && !reduceMotion) {
    document.documentElement.classList.add("theme-transitioning");
    state.transitionTimer = window.setTimeout(() => {
      document.documentElement.classList.remove("theme-transitioning");
      state.transitionTimer = null;
    }, 240);
  } else {
    document.documentElement.classList.remove("theme-transitioning");
  }

  applyThemeToDocument(preference, document);
  updateToggleControls(preference, document);
}

function ensureThemeController(): void {
  const state = getThemeState();
  if (state.initialized) return;
  state.initialized = true;

  bindScrollLockSwapReset();

  // 模块初始化即同步按钮文案与图标状态，不重复改 html 属性以免首屏抖动。
  updateToggleControls(readThemePreference(), document);

  document.addEventListener("astro:before-swap", (event) => {
    const newDocument = (event as Event & { newDocument?: Document })
      .newDocument;
    if (!newDocument) return;
    applyThemeToDocument(readThemePreference(), newDocument);
    updateToggleControls(readThemePreference(), newDocument);
  });

  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  darkQuery.addEventListener("change", () => {
    if (readThemePreference() === "system") {
      applyTheme("system", { withTransition: true });
    }
  });

  onPageLoad("theme-toggle", (ctx) => {
    updateToggleControls(readThemePreference(), ctx.root);
    ctx.root
      .querySelectorAll<HTMLButtonElement>("[data-theme-toggle]")
      .forEach((button) => {
        button.addEventListener(
          "click",
          (event) => {
            const next = nextPreference(readThemePreference());
            persistThemePreference(next);
            applyTheme(next, { withTransition: true, originEvent: event });
          },
          { signal: ctx.signal },
        );
      });
  });
}

ensureThemeController();
