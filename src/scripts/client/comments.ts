import { giscusThemeFor, normalizePathname } from "../../lib/comments/giscus";
import { onPageLoad } from "./lifecycle";

const GISCUS_ORIGIN = "https://giscus.app";

onPageLoad("comments", (ctx) => {
  const container = ctx.root.querySelector<HTMLElement>(".comments-box.giscus");
  if (!container) return;

  // Discussion 标题就是 location.pathname；先归一为带尾斜杠的规范形态，
  // 保留 history.state 以免破坏 ClientRouter 的导航栈。
  const normalized = normalizePathname(location.pathname);
  if (normalized !== location.pathname) {
    history.replaceState(
      history.state,
      "",
      `${normalized}${location.search}${location.hash}`,
    );
  }

  const { giscusRepo, giscusRepoId, giscusCategory, giscusCategoryId } =
    container.dataset;
  if (!giscusRepo || !giscusRepoId || !giscusCategory || !giscusCategoryId) {
    return;
  }

  const currentTheme = () =>
    giscusThemeFor(
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "dark"
        : "light",
      location,
    );

  // giscus 只从 script 的 data-* 读一次配置，参数口径见 architecture.md §7.1。
  const script = document.createElement("script");
  script.src = `${GISCUS_ORIGIN}/client.js`;
  script.async = true;
  script.crossOrigin = "anonymous";
  script.dataset.repo = giscusRepo;
  script.dataset.repoId = giscusRepoId;
  script.dataset.category = giscusCategory;
  script.dataset.categoryId = giscusCategoryId;
  script.dataset.mapping = "pathname";
  script.dataset.strict = "1";
  script.dataset.reactionsEnabled = "1";
  script.dataset.emitMetadata = "1";
  script.dataset.inputPosition = "top";
  script.dataset.lang = "zh-CN";
  script.dataset.loading = "lazy";
  script.dataset.theme = currentTheme();
  container.append(script);

  const syncTheme = () => {
    const theme = currentTheme();
    script.dataset.theme = theme;
    const iframe = container.querySelector<HTMLIFrameElement>(
      "iframe.giscus-frame",
    );
    iframe?.contentWindow?.postMessage(
      { giscus: { setConfig: { theme } } },
      GISCUS_ORIGIN,
    );
  };

  const themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  // client.js 异步执行且 iframe 懒加载：iframe 出现前的主题消息会丢，
  // 出现时立即同步一次，load 完成后再同步一次兜底。
  let syncedIframe: HTMLIFrameElement | null = null;
  const containerObserver = new MutationObserver(() => {
    const iframe = container.querySelector<HTMLIFrameElement>(
      "iframe.giscus-frame",
    );
    if (!iframe || iframe === syncedIframe) return;
    syncedIframe = iframe;
    syncTheme();
    iframe.addEventListener("load", syncTheme, {
      once: true,
      signal: ctx.signal,
    });
  });
  containerObserver.observe(container, { childList: true, subtree: true });

  return () => {
    themeObserver.disconnect();
    containerObserver.disconnect();
  };
});
