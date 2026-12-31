export interface PageLoadContext {
  signal: AbortSignal;
  root: Document | HTMLElement;
}

type PageInitializer = (ctx: PageLoadContext) => void | (() => void);

interface MountedEntry {
  controller: AbortController;
  cleanup: () => void;
  detachParent: () => void;
}

interface LifecycleRegistry {
  factories: Map<string, PageInitializer>;
  mounted: Map<string, MountedEntry>;
  initialized: boolean;
  pageActive: boolean;
}

const REGISTRY_KEY = Symbol.for("margin:lifecycle-registry");

export function getWindowState<T>(key: symbol, create: () => T): T {
  const holder = window as unknown as Record<symbol, T | undefined>;
  const existing = holder[key];
  if (existing !== undefined) return existing;
  const created = create();
  holder[key] = created;
  return created;
}

function getRegistry(): LifecycleRegistry {
  return getWindowState(REGISTRY_KEY, () => ({
    factories: new Map(),
    mounted: new Map(),
    initialized: false,
    pageActive: false,
  }));
}

function unmountEntry(registry: LifecycleRegistry, key: string): void {
  const entry = registry.mounted.get(key);
  if (!entry) return;
  registry.mounted.delete(key);
  // 先执行用户清理，再中止 signal：close/abort 监听器在清理期间仍需要可用。
  entry.cleanup();
  entry.detachParent();
  entry.controller.abort();
}

function unmountAll(registry: LifecycleRegistry): void {
  for (const key of [...registry.mounted.keys()]) {
    unmountEntry(registry, key);
  }
}

function mountEntry(
  registry: LifecycleRegistry,
  key: string,
  initializer: PageInitializer,
  root: Document | HTMLElement,
): void {
  unmountEntry(registry, key);
  const controller = new AbortController();
  let cleanupFn: () => void = () => {};

  const runCleanup = (): void => {
    const fn = cleanupFn;
    cleanupFn = () => {};
    fn();
  };

  registry.mounted.set(key, {
    controller,
    cleanup: runCleanup,
    detachParent: () => {},
  });

  const result = initializer({ signal: controller.signal, root });
  if (typeof result === "function") cleanupFn = result;

  if (controller.signal.aborted) {
    // 初始化过程中触发了清理/换页，立即执行刚拿到的清理函数防泄漏。
    runCleanup();
  }
}

function mountAll(
  registry: LifecycleRegistry,
  root: Document | HTMLElement,
): void {
  unmountAll(registry);
  for (const [key, initializer] of registry.factories) {
    mountEntry(registry, key, initializer, root);
  }
}

function ensureGlobalListeners(registry: LifecycleRegistry): void {
  if (registry.initialized) return;
  registry.initialized = true;

  document.addEventListener("astro:page-load", () => {
    registry.pageActive = true;
    mountAll(registry, document);
  });

  document.addEventListener("astro:before-swap", () => {
    registry.pageActive = false;
    unmountAll(registry);
  });
}

/**
 * 同 key 重复注册覆盖旧定义并立即替换旧实例（不叠加监听）；换页时执行 cleanup 并 abort signal。
 */
export function onPageLoad(key: string, initializer: PageInitializer): void {
  const registry = getRegistry();
  ensureGlobalListeners(registry);
  registry.factories.set(key, initializer);

  if (registry.pageActive) {
    mountEntry(registry, key, initializer, document);
  }
}
