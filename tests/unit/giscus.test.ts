import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  giscusThemeFor,
  normalizePathname,
  toTitleKey,
} from "../../src/lib/comments/giscus.ts";

describe("normalizePathname", () => {
  const cases: Array<[string, string]> = [
    ["", "/"],
    ["/", "/"],
    ["p/a", "/p/a/"],
    ["/p/a", "/p/a/"],
    ["/p/a/", "/p/a/"],
    ["/p/a//", "/p/a/"],
    ["/p/a/b/", "/p/a/b/"],
    ["/about/", "/about/"],
  ];

  for (const [input, expected] of cases) {
    it(`${JSON.stringify(input)} → ${expected}`, () => {
      assert.equal(normalizePathname(input), expected);
    });
  }
});

describe("toTitleKey", () => {
  const cases: Array<[string, string]> = [
    ["", ""],
    ["/", ""],
    ["p/a", "p/a"],
    ["/p/a", "p/a"],
    ["/p/a/", "p/a"],
    ["/p/a//", "p/a"],
    ["/p/a/b/", "p/a/b"],
    ["/about/", "about"],
  ];

  for (const [input, expected] of cases) {
    it(`${JSON.stringify(input)} → ${JSON.stringify(expected)}`, () => {
      assert.equal(toTitleKey(input), expected);
    });
  }

  it("归一后的 pathname 去斜杠即评论标题键", () => {
    assert.equal(toTitleKey(normalizePathname("p/a//")), "p/a");
    assert.equal(toTitleKey(normalizePathname("/about")), "about");
    assert.equal(toTitleKey(normalizePathname("/")), "");
  });
});

describe("giscusThemeFor", () => {
  const https = { protocol: "https:", origin: "https://www.baiwumm.com" };
  const http = { protocol: "http:", origin: "http://localhost:4321" };

  it("https + light 返回站点主题 CSS", () => {
    assert.equal(
      giscusThemeFor("light", https),
      "https://www.baiwumm.com/giscus/giscus-light.css",
    );
  });

  it("https + dark 返回站点主题 CSS", () => {
    assert.equal(
      giscusThemeFor("dark", https),
      "https://www.baiwumm.com/giscus/giscus-dark.css",
    );
  });

  it("http + light 退回内置 noborder_light", () => {
    assert.equal(giscusThemeFor("light", http), "noborder_light");
  });

  it("http + dark 退回内置 transparent_dark", () => {
    assert.equal(giscusThemeFor("dark", http), "transparent_dark");
  });
});
