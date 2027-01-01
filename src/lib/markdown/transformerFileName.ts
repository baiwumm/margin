import type { ShikiConfig } from "@astrojs/markdown-remark";

type ShikiTransformer = NonNullable<ShikiConfig["transformers"]>[number];

/**
 * 把围栏 meta 里的 `file=src/demo.ts` 与语言写到 `<pre>` 的 data 属性上，
 * 供客户端脚本构建代码块标题栏与复制按钮，不在构建期额外包裹 HTML。
 */
export function transformerFileName(): ShikiTransformer {
  return {
    pre(node) {
      // 代码块不进入 Pagefind 索引（与 --exclude-selectors 中的 pre 双保险）。
      node.properties["data-pagefind-ignore"] = "";
      const lang = this.options.lang;
      if (lang) {
        node.properties["data-lang"] = lang;
      }
      const raw = this.options.meta?.__raw;
      if (!raw) return;
      const match = raw.match(
        /(?:^|\s)file\s*=\s*(?:"([^"]*)"|'([^']*)'|`([^`]*)`|(\S+))/,
      );
      const file = match
        ?.slice(1)
        .find((value) => value !== undefined)
        ?.trim();
      if (file) {
        node.properties["data-file"] = file;
      }
    },
  };
}
