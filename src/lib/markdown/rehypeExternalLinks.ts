type HastNode = {
  type?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

/** 外链统一新标签打开；站内相对路径与锚点保持原样。 */
export function rehypeExternalLinks() {
  return (tree: unknown): void => {
    const walk = (node: HastNode): void => {
      if (node.type === "element" && node.tagName === "a") {
        const href = node.properties?.href;
        if (typeof href === "string" && /^https?:\/\//i.test(href)) {
          node.properties = {
            ...node.properties,
            target: "_blank",
            rel: "noopener noreferrer",
          };
        }
      }
      for (const child of node.children ?? []) walk(child);
    };
    walk(tree as HastNode);
  };
}
