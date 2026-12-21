/**
 * resolveInlineLink（D80 / P0-3）：行内链接三类去向 + 畸形输入不抛异常。
 * currentBase() 在无 manifest 缓存时回落 DEFAULT_BASE（www.baiwumm.com），
 * 模块状态天然干净，无需注入。
 */
import { describe, expect, it } from "vitest";

import { resolveInlineLink } from "@/utils/inlineLink";

describe("resolveInlineLink（D80 行内链接口径）", () => {
  it("相对 /posts/<slug>/ → post（含无尾斜杠）", () => {
    expect(resolveInlineLink("/posts/f9k2m8xq/")).toEqual({ kind: "post", slug: "f9k2m8xq" });
    expect(resolveInlineLink("/posts/rsebseyx")).toEqual({ kind: "post", slug: "rsebseyx" });
  });

  it("同域绝对文章地址（含 www 归一）→ post", () => {
    expect(resolveInlineLink("https://www.baiwumm.com/posts/r4aca87s/")).toEqual({
      kind: "post",
      slug: "r4aca87s",
    });
    expect(resolveInlineLink("https://baiwumm.com/posts/t79ehwpb")).toEqual({
      kind: "post",
      slug: "t79ehwpb",
    });
    expect(resolveInlineLink("HTTPS://WWW.BAIWUMM.COM/posts/x/")).toEqual({ kind: "post", slug: "x" });
  });

  it("相对 /tags/<slug>/ → tag（URL 编码 slug 解码）", () => {
    expect(resolveInlineLink("/tags/markdown/")).toEqual({ kind: "tag", name: "markdown" });
    expect(resolveInlineLink("/tags/ai-%E7%BC%96%E7%A8%8B/")).toEqual({ kind: "tag", name: "ai-编程" });
  });

  it("同域非文章页（/categories/next）→ 复制绝对地址", () => {
    expect(resolveInlineLink("https://www.baiwumm.com/categories/next")).toEqual({
      kind: "copy",
      url: "https://www.baiwumm.com/categories/next",
    });
    expect(resolveInlineLink("/categories/next")).toEqual({
      kind: "copy",
      url: "https://www.baiwumm.com/categories/next",
    });
  });

  it("子域视为外链 → 复制原样", () => {
    expect(resolveInlineLink("https://nav.baiwumm.com/")).toEqual({
      kind: "copy",
      url: "https://nav.baiwumm.com/",
    });
    expect(resolveInlineLink("https://ffd.baiwumm.com")).toEqual({
      kind: "copy",
      url: "https://ffd.baiwumm.com",
    });
  });

  it("外链 → 复制原样；查询串不参与导航", () => {
    expect(resolveInlineLink("https://github.com/baiwumm/token-usage")).toEqual({
      kind: "copy",
      url: "https://github.com/baiwumm/token-usage",
    });
    expect(resolveInlineLink("/posts/x?utm=1")).toEqual({
      kind: "copy",
      url: "https://www.baiwumm.com/posts/x?utm=1",
    });
  });

  it("畸形输入不抛异常：畸形百分号回落原串，空串复制空", () => {
    expect(resolveInlineLink("/posts/100%off/")).toEqual({ kind: "post", slug: "100%off" });
    expect(resolveInlineLink("/tags/%E0%A4%A/")).toEqual({ kind: "tag", name: "%E0%A4%A" });
    expect(resolveInlineLink("")).toEqual({ kind: "copy", url: "" });
  });
});
