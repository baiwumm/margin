import { COPIED_DURATION, copyText } from "./copy";
import { onPageLoad } from "./lifecycle";

// 代码块：构建期只输出 Shiki 的 pre，客户端包裹标题栏并挂复制按钮。
onPageLoad("post-code-copy", (ctx) => {
  const prose = document.querySelector<HTMLElement>(".app-prose");
  const template = document.querySelector<HTMLTemplateElement>(
    "[data-code-copy-template]",
  );
  if (!prose || !template) return;

  const timers = new Map<HTMLElement, number>();

  prose.querySelectorAll<HTMLPreElement>("pre.astro-code").forEach((pre) => {
    if (pre.parentElement?.classList.contains("code-frame")) return;
    const file = pre.dataset.file;
    const lang = pre.dataset.lang ?? "code";

    const frame = document.createElement("div");
    frame.className = "code-frame";
    const head = document.createElement("div");
    head.className = "code-head";
    const label = document.createElement("span");
    label.className = "code-head-label";
    if (file) {
      label.textContent = file;
    } else {
      const langLabel = document.createElement("span");
      langLabel.className = "code-lang";
      langLabel.textContent = lang;
      label.append(langLabel);
    }
    head.append(label);

    const button = template.content.firstElementChild?.cloneNode(
      true,
    ) as HTMLButtonElement | null;
    if (button) {
      head.append(button);
      button.addEventListener(
        "click",
        () => {
          const label = button.querySelector<HTMLElement>("[data-copy-label]");
          if (!label) return;
          const code = pre.querySelector("code")?.textContent ?? "";
          void copyText(code).then((copied) => {
            if (!copied) return;
            button.classList.add("is-copied");
            label.textContent = "已复制";
            const previous = timers.get(button);
            if (previous !== undefined) window.clearTimeout(previous);
            timers.set(
              button,
              window.setTimeout(() => {
                button.classList.remove("is-copied");
                label.textContent = "复制";
                timers.delete(button);
              }, COPIED_DURATION),
            );
          });
        },
        { signal: ctx.signal },
      );
    }

    pre.before(frame);
    frame.append(head);
    frame.append(pre);
  });

  return () => {
    timers.forEach((timer) => window.clearTimeout(timer));
    timers.clear();
  };
});
