import { onPageLoad } from "./lifecycle";

/**
 * 列表条目首次进入视口时播放一次入场动画（ui-spec §7.2.6）：
 * 只在首次进入时触发，退出视口不重播；不支持 IntersectionObserver 时直接显示。
 */
onPageLoad("post-row-reveal", (ctx) => {
  const targets = Array.from(
    ctx.root.querySelectorAll<HTMLElement>("[data-reveal]"),
  );
  if (targets.length === 0) return;

  const show = (element: HTMLElement): void => {
    element.classList.add("is-inview");
  };

  if (!("IntersectionObserver" in window)) {
    targets.forEach(show);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        show(entry.target as HTMLElement);
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
  );

  targets.forEach((element) => observer.observe(element));

  return () => {
    observer.disconnect();
  };
});
