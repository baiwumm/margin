import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { rehypeFigure } from "../../src/lib/markdown/rehypeFigure.ts";
import { rehypeTableWrap } from "../../src/lib/markdown/rehypeTableWrap.ts";

type Node = {
  type?: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

function element(tagName: string, children: Node[] = []): Node {
  return { type: "element", tagName, properties: {}, children };
}

function find(node: Node, tagName: string): Node | undefined {
  if (node.tagName === tagName) return node;
  for (const child of node.children ?? []) {
    const hit = find(child, tagName);
    if (hit) return hit;
  }
  return undefined;
}

describe("rehypeTableWrap", () => {
  it("把顶层表格包进 .table-wrap", () => {
    const tree = element("root", [element("p"), element("table")]);
    rehypeTableWrap()(tree);

    const wrap = tree.children?.[1];
    assert.equal(wrap?.tagName, "div");
    assert.deepEqual(wrap?.properties?.className, ["table-wrap"]);
    assert.equal(wrap?.children?.[0]?.tagName, "table");
  });

  it("包裹列表项里的表格，且不重复包裹", () => {
    const tree = element("root", [
      element("ul", [element("li", [element("table")])]),
    ]);
    rehypeTableWrap()(tree);
    rehypeTableWrap()(tree);

    const li = tree.children?.[0]?.children?.[0];
    assert.equal(li?.children?.[0]?.tagName, "div");
    assert.deepEqual(li?.children?.[0]?.properties?.className, ["table-wrap"]);
    assert.equal(li?.children?.length, 1);
    assert.equal(find(tree, "table")?.tagName, "table");
  });

  it("非表格节点原样保留", () => {
    const tree = element("root", [element("p"), element("pre")]);
    rehypeTableWrap()(tree);

    assert.deepEqual(
      tree.children?.map((child) => child.tagName),
      ["p", "pre"],
    );
  });

  it("没有 children 的节点不抛错", () => {
    const tree: Node = { type: "root" };
    assert.doesNotThrow(() => rehypeTableWrap()(tree));
  });
});

describe("rehypeFigure", () => {
  const image = (alt?: string): Node => ({
    type: "element",
    tagName: "img",
    properties: alt === undefined ? {} : { alt },
    children: [],
  });

  it("独占一行的图片包成 figure + 画板 + 图注", () => {
    const tree = element("root", [element("p", [image("统一格式的成功响应")])]);
    rehypeFigure()(tree);

    const figure = tree.children?.[0];
    assert.equal(figure?.tagName, "figure");
    assert.deepEqual(figure?.properties?.className, ["prose-figure"]);
    assert.equal(figure?.children?.[0]?.tagName, "div");
    assert.deepEqual(figure?.children?.[0]?.properties?.className, [
      "figure-plate",
    ]);
    assert.equal(figure?.children?.[0]?.children?.[0]?.tagName, "img");
    assert.equal(figure?.children?.[1]?.tagName, "figcaption");
    assert.equal(
      figure?.children?.[1]?.children?.[0]?.value,
      "统一格式的成功响应",
    );
  });

  it("alt 为空时不渲染图注", () => {
    const tree = element("root", [element("p", [image("")])]);
    rehypeFigure()(tree);

    const figure = tree.children?.[0];
    assert.equal(figure?.children?.length, 1);
  });

  it("正文图片补键盘触发语义与中文 aria-label", () => {
    const tree = element("root", [element("p", [image("统一格式的成功响应")])]);
    rehypeFigure()(tree);

    const img = tree.children?.[0]?.children?.[0]?.children?.[0];
    assert.equal(img?.tagName, "img");
    assert.equal(img?.properties?.role, "button");
    assert.equal(img?.properties?.tabindex, 0);
    assert.equal(
      img?.properties?.["aria-label"],
      "查看大图：统一格式的成功响应",
    );

    const emptyAltTree = element("root", [element("p", [image("")])]);
    rehypeFigure()(emptyAltTree);
    assert.equal(
      emptyAltTree.children?.[0]?.children?.[0]?.children?.[0]?.properties?.[
        "aria-label"
      ],
      "查看大图",
    );
  });

  it("与文字混排的图片保持原样，不在段落内嵌 figure", () => {
    const tree = element("root", [
      element("p", [{ type: "text", value: "看图：" }, image("说明")]),
    ]);
    rehypeFigure()(tree);

    const paragraph = tree.children?.[0];
    assert.equal(paragraph?.tagName, "p");
    assert.equal(paragraph?.children?.[1]?.tagName, "img");
    assert.equal(find(tree, "figure"), undefined);
  });

  it("列表项里独立成行的图片同样包裹", () => {
    const tree = element("root", [
      element("ul", [element("li", [image("图")])]),
    ]);
    rehypeFigure()(tree);

    const li = tree.children?.[0]?.children?.[0];
    assert.equal(li?.children?.[0]?.tagName, "figure");
  });

  it("跳过图集容器内的图片（版式与键盘语义由 remarkGallery 负责）", () => {
    const galleryImage: Node = {
      type: "element",
      tagName: "img",
      properties: {
        alt: "图集图片",
        className: ["gallery-img"],
        role: "button",
        tabindex: 0,
      },
      children: [],
    };
    const tree = element("root", [galleryImage]);
    rehypeFigure()(tree);

    assert.equal(tree.children?.[0]?.tagName, "img");
    assert.deepEqual(tree.children?.[0]?.properties?.className, [
      "gallery-img",
    ]);
    assert.equal(find(tree, "figure"), undefined);
  });
});
