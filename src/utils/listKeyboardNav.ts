/**
 * 列表页键盘导航（P2-04）：`j` / `k` 在卡片之间移动焦点，`Enter` 打开当前项。
 *
 * 首页、文章列表、标签列表、画廊列表共用同一实现；输入框、弹窗、灯箱打开时
 * 一律不接管按键，避免和搜索、快捷键面板、图片预览冲突。
 */
export interface ListNavOptions {
  /** 列表容器选择器（容器内每个 `li` 的首个链接参与导航） */
  root: string;
  /** 解绑信号：随 View Transitions 重新初始化 */
  signal: AbortSignal;
  /** 额外禁用条件（默认已包含输入框 / 弹窗 / 灯箱判断） */
  disabled?: () => boolean;
}

export function bindListKeyboardNav({
  root,
  signal,
  disabled,
}: ListNavOptions): void {
  const isTyping = (el: Element | null) => {
    if (!el) return false;
    const tag = el.tagName;
    return (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      (el as HTMLElement).isContentEditable
    );
  };

  const overlayOpen = () =>
    Boolean(document.querySelector(".shortcuts-overlay.active")) ||
    Boolean(document.querySelector("#search-modal.active")) ||
    Boolean(document.querySelector("dialog.lightbox[open]"));

  // 只取顶层列表项（卡片内的标签列表也是 li，不能算成独立一项），
  // 并优先取卡片标题链接（Card 用 aria-labelledby 标注）
  const links = () =>
    Array.from(document.querySelectorAll(root))
      .flatMap(list =>
        Array.from(list.querySelectorAll("li"))
          .filter(li => li.parentElement?.closest("li") === null)
          .map(
            li =>
              li.querySelector<HTMLAnchorElement>("a[aria-labelledby]") ??
              li.querySelector<HTMLAnchorElement>("a[href]")
          )
      )
      .filter(
        (link): link is HTMLAnchorElement =>
          !!link && link.offsetParent !== null
      );

  document.addEventListener(
    "keydown",
    event => {
      if (isTyping(document.activeElement)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (overlayOpen()) return;
      if (disabled?.()) return;

      const items = links();
      if (items.length === 0) return;
      const active = document.activeElement as HTMLElement | null;
      const current = active ? items.indexOf(active as HTMLAnchorElement) : -1;

      if (event.key === "Enter" && current >= 0) {
        event.preventDefault();
        items[current].click();
        return;
      }
      if (event.key !== "j" && event.key !== "k") return;

      event.preventDefault();
      const next =
        event.key === "j"
          ? items[current < 0 ? 0 : Math.min(current + 1, items.length - 1)]
          : items[current < 0 ? items.length - 1 : Math.max(current - 1, 0)];
      next.focus();
      next.scrollIntoView({ block: "nearest" });
    },
    { signal }
  );
}
