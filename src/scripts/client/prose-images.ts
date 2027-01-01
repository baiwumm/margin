import { onPageLoad } from "./lifecycle";

/** 正文图片：加载完成后加 `.is-loaded` 触发淡入，失败加 `.is-error` 隐藏破图。 */
onPageLoad("prose-images", (ctx) => {
  const images = Array.from(
    ctx.root.querySelectorAll<HTMLImageElement>(
      ".app-prose img:not(.link-card-logo):not(.music-cover-img):not(.video-poster)",
    ),
  );
  if (images.length === 0) return;

  images.forEach((image) => {
    const settle = (): void => {
      image.classList.add(image.naturalWidth > 0 ? "is-loaded" : "is-error");
    };

    if (image.complete) {
      settle();
      return;
    }

    image.addEventListener("load", settle, { once: true, signal: ctx.signal });
    image.addEventListener("error", () => image.classList.add("is-error"), {
      once: true,
      signal: ctx.signal,
    });
  });
});
