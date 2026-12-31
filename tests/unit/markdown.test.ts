import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { rehypeTableWrap } from "../../src/lib/markdown/rehypeTableWrap.ts";

type Node = {
  type?: string;
  tagName?: string;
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
