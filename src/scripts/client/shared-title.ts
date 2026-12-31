import { onPageLoad } from "./lifecycle";

const NAME = "vt-post-title";

/**
 * 列表 → 详情的标题共享元素过渡（ui-spec §7.3）：
 * 详情页 h1 常驻同名，列表页只在点击那一刻给被点的标题挂名，
 * 避免整页所有标题都成为独立过渡组；换页时由生命周期清理旧节点上的名字。
 */
onPageLoad("post-title-shared-transition", (ctx) => {
  const links = Array.from(
    ctx.root.querySelectorAll<HTMLAnchorElement>("[data-post-title-link]"),
  );
  if (links.length === 0) return;

  let active: HTMLElement | null = null;

  const mark = (element: HTMLElement | null): void => {
    if (active) active.style.viewTransitionName = "";
    active = element;
    if (element) element.style.viewTransitionName = NAME;
  };

  links.forEach((link) => {
    link.addEventListener(
      "click",
      (event) => {
        // 新标签/新窗口等非当前页导航不参与共享元素。
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }
        mark(link);
      },
      { signal: ctx.signal },
    );
  });

  return () => {
    // before-swap 在旧快照拍完之后触发，此时清名不会破坏过渡。
    mark(null);
  };
});
