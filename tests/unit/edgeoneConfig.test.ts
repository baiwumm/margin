import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

interface EdgeHeader {
  key: string;
  value: string;
}

interface EdgeRule {
  source: string;
  destination?: string;
  statusCode?: number;
  headers?: EdgeHeader[];
}

interface EdgeoneConfig {
  outputDirectory?: string;
  redirects: EdgeRule[];
  headers: EdgeRule[];
}

const ROOT = process.cwd();
const config = JSON.parse(
  readFileSync(path.join(ROOT, "edgeone.json"), "utf8"),
) as EdgeoneConfig;

describe("edgeone.json 边缘规则", () => {
  it("outputDirectory 为 dist", () => {
    assert.equal(config.outputDirectory, "dist");
  });

  it("redirects 恰好一条：裸域 $host 301 到 $wwwhost", () => {
    assert.equal(config.redirects.length, 1);
    assert.deepEqual(config.redirects[0], {
      source: "$host",
      destination: "$wwwhost",
      statusCode: 301,
    });
  });

  it("headers 只给 /giscus/* 与 /fonts/maple-mono-cn/* 加 CORS 通配", () => {
    assert.deepEqual(config.headers.map((rule) => rule.source).sort(), [
      "/fonts/maple-mono-cn/*",
      "/giscus/*",
    ]);
    for (const rule of config.headers) {
      assert.deepEqual(rule.headers, [
        { key: "Access-Control-Allow-Origin", value: "*" },
      ]);
    }
  });

  it("不含被删路由或文章级重定向等其它 source", () => {
    const sources = [
      ...config.redirects.map((rule) => rule.source),
      ...config.headers.map((rule) => rule.source),
    ].sort();
    assert.deepEqual(sources, ["$host", "/fonts/maple-mono-cn/*", "/giscus/*"]);
  });
});
