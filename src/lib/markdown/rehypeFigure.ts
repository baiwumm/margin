type HastNode = {
  type?: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

function isImage(node: HastNode): boolean {
  return node.type === "element" && node.tagName === "img";
}

function isWhitespace(node: HastNode): boolean {
  return node.type === "text" && (node.value ?? "").trim() === "";
}

/** 图集容器内的图片由 remarkGallery 负责版式与键盘语义，这里不套正文画板。 */
function isGalleryImage(node: HastNode): boolean {
  const className = node.properties?.className;
  return Array.isArray(className) && className.includes("gallery-img");
}

/**
 * 独占一行的正文图片统一渲染为 `figure` + 暖纸画板 + 图注：
 * 画板负责圆角、边框与深色下的暖纸衬底，图注取图片 alt，
 * 加载淡入与灯箱仍按 `.app-prose img` 收集；图片补键盘触发语义；
 * 图集容器内的 `.gallery-img` 跳过（由 `remarkGallery` 统一装饰）。
 */
export function rehypeFigure() {
  return (tree: unknown): void => {
    const decorate = (image: HastNode): HastNode => {
      const alt = image.properties?.alt;
      const altText = typeof alt === "string" ? alt.trim() : "";
      image.properties = {
        ...image.properties,
        role: "button",
        tabindex: 0,
        "aria-label": altText ? `查看大图：${altText}` : "查看大图",
      };
      return image;
    };

    const wrap = (image: HastNode): HastNode => {
      if (isGalleryImage(image)) return image;
      decorate(image);
      const alt = image.properties?.alt;
      const caption =
        typeof alt === "string" && alt.trim() !== ""
          ? [
              {
                type: "element",
                tagName: "figcaption",
                properties: {},
                children: [{ type: "text", value: alt }],
              },
            ]
          : [];

      return {
        type: "element",
        tagName: "figure",
        properties: { className: ["prose-figure"] },
        children: [
          {
            type: "element",
            tagName: "div",
            properties: { className: ["figure-plate"] },
            children: [image],
          },
          ...caption,
        ],
      };
    };

    // inParagraph：段落内与文字混排的图片保持原样，避免 figure 嵌进 p 造成非法嵌套。
    const walk = (node: HastNode, inParagraph = false): void => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        if (child.type === "element" && child.tagName === "p") {
          const children = child.children ?? [];
          const images = children.filter(isImage);
          const standalone =
            images.length === 1 &&
            children.every((item) => isImage(item) || isWhitespace(item));
          if (standalone) return wrap(images[0]);
          walk(child, true);
          return child;
        }

        if (isImage(child)) {
          if (isGalleryImage(child)) return child;
          return inParagraph ? decorate(child) : wrap(child);
        }

        walk(child, inParagraph);
        return child;
      });
    };

    walk(tree as HastNode);
  };
}
