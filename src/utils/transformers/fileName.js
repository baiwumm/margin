/**
 * CustomShiki transformer that adds file name labels to code blocks.
 *
 * This transformer looks for the `file="filename"` meta attribute in code blocks
 * and creates a styled label showing the filename. It supports two different
 * styling options; in v2 the label sits in the title bar next to the traffic
 * lights, and `hideDot` only controls the left padding (no dot is rendered).
 *
 * @param {Object} options - Configuration options for the transformer
 * @param {string} [options.style="v2"] - The styling variant to use
 *   - `"v1"`: Tab-style with rounded top corners, positioned at top-left
 *   - `"v2"`: Mac 窗口风格——文件名收进代码块标题栏（Traffic lights 右侧），超长截断
 * @param {boolean} [options.hideDot=false] - v2 标题栏文件名是否预留左侧圆点间距
 */
export const transformerFileName = ({
  style = "v2",
  hideDot = false,
} = {}) => ({
  pre(node) {
    // v1 徽章骑跨顶边，需要偏移量；v2 并入标题栏后无需偏移
    if (style === "v1") {
      node.properties.style =
        (node.properties.style || "") + `--file-name-offset: 0.75rem;`;
    }

    const raw = this.options.meta?.__raw;

    if (!raw) return;

    const fileMatch = raw.match(
      /(?:^|\s)file\s*=\s*(?:"([^"]*)"|'([^']*)'|`([^`]*)`|“([^”]*)”|‘([^’]*)’|(\S+))/
    );
    const file = fileMatch
      ?.slice(1)
      .find(value => value !== undefined)
      ?.trim();

    if (!file) return;

    // v1 徽章悬于块外需要额外上边距；v2 标题栏在块内，无需让位
    if (style === "v1") {
      this.addClassToHast(node, "mt-8 rounded-tl-none");
    }

    // Add file name to code block
    node.children.push({
      type: "element",
      tagName: "span",
      properties: {
        class: [
          "file-name-label absolute py-0.5 text-xs font-medium leading-5 text-foreground/80",
          style === "v1"
            ? "left-0 -top-6 rounded-t-md border border-b-0 bg-muted/50 px-2"
            : `left-[76px] top-[7px] max-w-[calc(100%-180px)] truncate ${
                hideDot ? "px-2" : "pr-2"
              }`,
        ],
      },
      children: [
        {
          type: "text",
          value: file,
        },
      ],
    });
  },
});
