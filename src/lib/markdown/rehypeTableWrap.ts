type HastNode = {
  type?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

/**
 * 正文表格统一包一层可横向滚动的 `.table-wrap`：
 * 窄屏下表格保持最小可读宽度并在容器内滚动，而不是把单元格挤成单字换行。
 */
export function rehypeTableWrap() {
  return (tree: unknown): void => {
    const walk = (node: HastNode): void => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        if (child.type === "element" && child.tagName === "table") {
          return {
            type: "element",
            tagName: "div",
            properties: { className: ["table-wrap"] },
            children: [child],
          };
        }
        walk(child);
        return child;
      });
    };
    walk(tree as HastNode);
  };
}
