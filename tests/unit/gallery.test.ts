import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { MdNode } from "../../src/lib/markdown/directiveSyntax.ts";
import {
  parseGallery,
  remarkGallery,
  type GalleryLine,
} from "../../src/lib/markdown/remarkGallery.ts";
import { renderGalleryHtml } from "../../src/lib/markdown/mediaHtml.ts";

function textLine(value: string): GalleryLine {
  return { kind: "text", value };
}

function imageLine(url: string, alt = ""): GalleryLine {
  return { kind: "image", url, alt };
}

function paragraph(children: MdNode[]): MdNode {
  return { type: "paragraph", children };
}

function textNode(value: string): MdNode {
  return { type: "text", value };
}

function imageNode(url: string, alt: string): MdNode {
  return { type: "image", url, alt };
}

describe("parseGallery", () => {
  it("缺省 layout=grid、cols=3，支持无属性与空花括号", () => {
    const bare = parseGallery([
      textLine("::gallery"),
      imageLine("./01-a.jpg", "图一"),
      textLine(":::"),
    ]);
    assert.equal(bare.ok, true);
    if (!bare.ok) return;
    assert.equal(bare.directive.layout, "grid");
    assert.equal(bare.directive.cols, 3);
    assert.deepEqual(bare.directive.images, [
      { url: "./01-a.jpg", alt: "图一" },
    ]);
    assert.equal(bare.endIndex, 2);

    const emptyBraces = parseGallery([
      textLine("::gallery{}"),
      imageLine("./01-a.jpg", "图一"),
      textLine(":::"),
    ]);
    assert.equal(emptyBraces.ok && emptyBraces.directive.cols, 3);

    const layoutOnly = parseGallery([
      textLine('::gallery{layout="grid"}'),
      imageLine("./01-a.jpg", ""),
      textLine(":::"),
    ]);
    assert.equal(layoutOnly.ok && layoutOnly.directive.cols, 3);
  });

  it("layout 只接受 grid / carousel / compare", () => {
    for (const layout of ["grid", "carousel", "compare"]) {
      const result = parseGallery([
        textLine(`::gallery{layout="${layout}"}`),
        imageLine("./a.jpg", ""),
        textLine(":::"),
      ]);
      assert.equal(result.ok, true);
      assert.equal(result.ok && result.directive.layout, layout);
    }
    const bad = parseGallery([
      textLine('::gallery{layout="masonry"}'),
      imageLine("./a.jpg", ""),
      textLine(":::"),
    ]);
    assert.equal(bad.ok, false);
    assert.match(!bad.ok ? bad.message : "", /不支持的图集版式/);
  });

  it("cols 只对 grid 生效且限 2 或 3", () => {
    const two = parseGallery([
      textLine("::gallery{cols=2}"),
      imageLine("./a.jpg", ""),
      textLine(":::"),
    ]);
    assert.equal(two.ok && two.directive.cols, 2);

    const three = parseGallery([
      textLine("::gallery{layout=grid cols=3}"),
      imageLine("./a.jpg", ""),
      textLine(":::"),
    ]);
    assert.equal(three.ok && three.directive.cols, 3);

    const badCols = parseGallery([
      textLine("::gallery{layout=grid cols=4}"),
      imageLine("./a.jpg", ""),
      textLine(":::"),
    ]);
    assert.equal(badCols.ok, false);
    assert.match(!badCols.ok ? badCols.message : "", /cols 只支持 2 或 3/);

    // carousel / compare 忽略 cols（写了非法值也不报错，按缺省 3 归一）
    const carousel = parseGallery([
      textLine('::gallery{layout="carousel" cols=4}'),
      imageLine("./a.jpg", ""),
      textLine(":::"),
    ]);
    assert.equal(carousel.ok, true);
    assert.equal(carousel.ok && carousel.directive.layout, "carousel");
    assert.equal(carousel.ok && carousel.directive.cols, 3);

    const compare = parseGallery([
      textLine('::gallery{layout="compare" cols=2}'),
      imageLine("./a.jpg", ""),
      textLine(":::"),
    ]);
    assert.equal(compare.ok && compare.directive.cols, 3);
  });

  it("闭合 ::: 缺失时返回报错信息", () => {
    const result = parseGallery([
      textLine("::gallery"),
      imageLine("./a.jpg", ""),
    ]);
    assert.equal(result.ok, false);
    assert.match(!result.ok ? result.message : "", /缺少闭合的 :::/);
  });

  it("容器内非图片行报错、空行忽略、一行多图报错", () => {
    const withBlank = parseGallery([
      textLine("::gallery"),
      textLine(""),
      imageLine("./a.jpg", ""),
      textLine("   "),
      textLine(":::"),
    ]);
    assert.equal(withBlank.ok, true);

    const textLineResult = parseGallery([
      textLine("::gallery"),
      textLine("这里不是图片"),
      textLine(":::"),
    ]);
    assert.equal(textLineResult.ok, false);
    assert.match(
      !textLineResult.ok ? textLineResult.message : "",
      /非图片内容/,
    );

    const mixed = parseGallery([
      textLine("::gallery"),
      textLine("![](./a.jpg) 说明文字"),
      textLine(":::"),
    ]);
    assert.equal(mixed.ok, false);
  });

  it("指令头写法不合法或没有图片时报错", () => {
    const badHeader = parseGallery([
      textLine("::gallery 后面多话"),
      imageLine("./a.jpg", ""),
      textLine(":::"),
    ]);
    assert.equal(badHeader.ok, false);

    const empty = parseGallery([textLine("::gallery"), textLine(":::")]);
    assert.equal(empty.ok, false);
    assert.match(!empty.ok ? empty.message : "", /至少需要一张图片/);
  });
});

describe("remarkGallery", () => {
  it(".md：grid 输出容器片段与保留 mdast image 节点（供 astro:assets 优化）", () => {
    const tree: { children: MdNode[] } = {
      children: [
        paragraph([
          textNode('::gallery{layout="grid" cols=3}\n'),
          imageNode("./01-a.jpg", "第一张"),
          textNode("\n"),
          imageNode("./02-b.jpg", "第二张"),
          textNode("\n:::"),
        ]),
      ],
    };
    remarkGallery()(tree, { path: "/content/blog/demo/index.md" });
    assert.equal(tree.children.length, 4);
    assert.equal(tree.children[0].type, "html");
    assert.match(
      tree.children[0].value ?? "",
      /^<div class="prose-gallery prose-gallery--grid" data-gallery data-gallery-layout="grid" data-gallery-cols="3" data-pagefind-ignore>$/,
    );
    const first = tree.children[1];
    assert.equal(first.type, "image");
    assert.equal(first.url, "./01-a.jpg");
    assert.deepEqual(first.data?.hProperties, {
      className: ["gallery-img"],
      role: "button",
      tabindex: 0,
      "aria-label": "查看大图：第一张",
      title: "第一张",
    });
    assert.equal(tree.children[2].type, "image");
    assert.equal(tree.children[3].type, "html");
    assert.equal(tree.children[3].value, "</div>");
  });

  it(".md：carousel 输出轨道、左右圆钮与计数，容器可聚焦", () => {
    const tree: { children: MdNode[] } = {
      children: [
        paragraph([
          textNode('::gallery{layout="carousel"}\n'),
          imageNode("./01-a.jpg", "一"),
          textNode("\n"),
          imageNode("./02-b.jpg", "二"),
          textNode("\n:::"),
        ]),
      ],
    };
    remarkGallery()(tree, { path: "/content/blog/demo/index.md" });
    const html = tree.children
      .filter((node) => node.type === "html")
      .map((node) => node.value ?? "")
      .join("");
    assert.match(html, /class="prose-gallery prose-gallery--carousel"/);
    assert.match(html, /tabindex="0"/);
    assert.match(html, /data-gallery-track/);
    assert.match(html, /data-gallery-prev/);
    assert.match(html, /data-gallery-next/);
    assert.match(html, />1 \/ 2</);
    assert.equal(
      tree.children.filter((node) => node.type === "image").length,
      2,
    );
  });

  it(".md：compare 每图包 figure 并保留 figcaption", () => {
    const tree: { children: MdNode[] } = {
      children: [
        paragraph([
          textNode('::gallery{layout="compare"}\n'),
          imageNode("./01-a.jpg", "改前"),
          textNode("\n"),
          imageNode("./02-b.jpg", "改后"),
          textNode("\n:::"),
        ]),
      ],
    };
    remarkGallery()(tree, { path: "/content/blog/demo/index.md" });
    const htmlNodes = tree.children
      .filter((node) => node.type === "html")
      .map((node) => node.value ?? "");
    assert.match(htmlNodes[0], /prose-gallery--compare/);
    assert.ok(
      htmlNodes.some((value) => value === '<figure class="gallery-figure">'),
    );
    assert.ok(
      htmlNodes.some((value) => value === "<figcaption>改前</figcaption>"),
    );
    assert.equal(
      tree.children.filter((node) => node.type === "image").length,
      2,
    );
  });

  it(".md：支持空行分隔的多段落写法，后续正文保留", () => {
    const tree: { children: MdNode[] } = {
      children: [
        paragraph([textNode("::gallery\n"), imageNode("./01-a.jpg", "一")]),
        paragraph([imageNode("./02-b.jpg", "二")]),
        paragraph([textNode(":::")]),
        paragraph([textNode("后文")]),
      ],
    };
    remarkGallery()(tree, { path: "/content/blog/demo/index.md" });
    assert.equal(
      tree.children.filter((node) => node.type === "image").length,
      2,
    );
    const last = tree.children[tree.children.length - 1];
    assert.equal(last.type, "paragraph");
    assert.equal(last.children?.[0]?.value, "后文");
  });

  it(".mdx 不处理（由 <Gallery> 组件标签承载）", () => {
    const tree: { children: MdNode[] } = {
      children: [paragraph([textNode('::gallery{layout="grid"}')])],
    };
    remarkGallery()(tree, { path: "/content/blog/demo/index.mdx" });
    assert.equal(tree.children.length, 1);
    assert.equal(tree.children[0].type, "paragraph");
  });

  it("缺少闭合 ::: 或容器内出现块级非图片节点时抛错", () => {
    const missing: { children: MdNode[] } = {
      children: [
        paragraph([textNode("::gallery\n"), imageNode("./01-a.jpg", "一")]),
      ],
    };
    assert.throws(
      () => remarkGallery()(missing, { path: "/content/blog/demo/index.md" }),
      /缺少闭合的 :::/,
    );

    const headingInside: { children: MdNode[] } = {
      children: [
        paragraph([textNode("::gallery")]),
        { type: "heading", children: [textNode("标题")] },
        paragraph([textNode(":::")]),
      ],
    };
    assert.throws(
      () =>
        remarkGallery()(headingInside, { path: "/content/blog/demo/index.md" }),
      /只能放独占一行的图片/,
    );
  });
});

describe("renderGalleryHtml", () => {
  it("grid 输出容器、列数与无障碍属性", () => {
    const html = renderGalleryHtml({
      layout: "grid",
      cols: 2,
      images: [
        { src: "/_astro/a.webp", alt: "第一张", width: 800, height: 600 },
        { src: "/_astro/b.webp", alt: "第二张", width: 800, height: 600 },
      ],
    });
    assert.match(
      html,
      /^<div class="prose-gallery prose-gallery--grid" data-gallery data-gallery-layout="grid" data-gallery-cols="2" data-pagefind-ignore>/,
    );
    assert.match(
      html,
      /<img class="gallery-img" src="\/_astro\/a\.webp" alt="第一张" role="button" tabindex="0" aria-label="查看大图：第一张" title="第一张" width="800" height="600">/,
    );
    assert.match(html, /<\/div>$/);
  });

  it("carousel 输出轨道、左右圆钮与计数", () => {
    const html = renderGalleryHtml({
      layout: "carousel",
      cols: 3,
      images: [
        { src: "/_astro/a.webp", alt: "一" },
        { src: "/_astro/b.webp", alt: "二" },
        { src: "/_astro/c.webp", alt: "三" },
      ],
    });
    assert.match(html, /prose-gallery--carousel/);
    assert.match(html, /data-gallery-layout="carousel"/);
    assert.match(html, /tabindex="0"/);
    assert.match(html, /class="gallery-track" data-gallery-track/);
    assert.match(html, /data-gallery-prev/);
    assert.match(html, /data-gallery-next/);
    assert.match(
      html,
      /class="gallery-count" data-gallery-count aria-live="polite">1 \/ 3</,
    );
    assert.doesNotMatch(html, /title="/);
  });

  it("compare 每图保留 figcaption，alt 为空时不渲染图注", () => {
    const html = renderGalleryHtml({
      layout: "compare",
      cols: 3,
      images: [
        { src: "/_astro/a.webp", alt: "改前", width: 800, height: 600 },
        { src: "/_astro/b.webp", alt: "", width: 800, height: 600 },
      ],
    });
    assert.match(html, /<figure class="gallery-figure">/);
    assert.match(html, /<figcaption>改前<\/figcaption><\/figure>/);
    assert.match(html, /aria-label="查看大图"/);
    assert.doesNotMatch(html, /<figcaption><\/figcaption>/);
  });
});
