import { getIconData, iconToSVG } from "@iconify/utils";
import lucideJson from "@iconify-json/lucide/icons.json" with { type: "json" };

/**
 * 构建期内联 Lucide 图标 SVG：`Icon.astro` 与 Markdown 指令生成的媒体卡共用同一份渲染逻辑。
 * 后者运行在 remark 插件里（.md 正文无法渲染 .astro 组件），只能以字符串形态输出图标。
 */
export function renderLucideSvg(name: string, size: number): string {
  const iconData = getIconData(lucideJson, name);
  if (!iconData) {
    throw new Error(`未找到 Lucide 图标「${name}」，请检查图标键名`);
  }
  const rendered = iconToSVG(iconData, { width: size, height: size });
  const attrs = Object.entries(rendered.attributes)
    .map(([key, value]) => `${key}="${value}"`)
    .join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg" ${attrs} aria-hidden="true" focusable="false">${rendered.body}</svg>`;
}

/** 与 `<Icon>` 输出结构一致的图标容器（`.icon-inline` + 内联 SVG），供 HTML 字符串形态的卡片使用。 */
export function renderIcon(name: string, size: number): string {
  return `<span class="icon-inline" style="width: ${size}px; height: ${size}px;" aria-hidden="true">${renderLucideSvg(name, size)}</span>`;
}
