type MdNode = {
  type?: string;
  value?: string;
  children?: MdNode[];
};

/**
 * 移除旧文章里遗留的「## Table of contents」标题；目录已统一由页边栏生成，
 * 不应再出现在正文中。
 */
export function remarkRemoveTocMarker() {
  return (tree: unknown): void => {
    const root = tree as MdNode;
    const children = root.children ?? [];
    for (let index = children.length - 1; index >= 0; index -= 1) {
      const node = children[index];
      if (node?.type !== "heading") continue;
      const text = (node.children ?? [])
        .map((child) => (child.type === "text" ? (child.value ?? "") : ""))
        .join("")
        .trim();
      if (/^table of contents$/i.test(text)) {
        children.splice(index, 1);
      }
    }
  };
}
