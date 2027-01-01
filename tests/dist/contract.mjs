#!/usr/bin/env node
/**
 * 构建产物契约测试第一版（roadmap M5 / testing.md §3）：
 * 直接读取 dist/，断言保留路由存在、被删路由不存在、站内链接无死链、canonical、
 * sitemap 与页面一致、Pagefind 索引存在、首页首屏 JS gzip 预算与 /search noindex。
 * 任一断言失败以退出码 1 结束。
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIST_DIR = path.join(ROOT, "dist");
const SITE_ORIGIN = "https://www.baiwumm.com";
const JS_BUDGET_BYTES = 40 * 1024;
const REMOVED_ROUTES = ["galleries", "moments", "friends"];

function out(line) {
  process.stdout.write(`${line}\n`);
}

function fail(message) {
  throw new Error(message);
}

function assert(condition, message) {
  if (!condition) fail(message);
}

function walk(dir, base = dir) {
  if (!existsSync(dir)) return [];
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full, base));
    } else if (entry.isFile()) {
      files.push(path.relative(base, full).split(path.sep).join("/"));
    }
  }
  return files;
}

function read(rel) {
  return readFileSync(path.join(DIST_DIR, rel), "utf8");
}

/** HTML 相对路径 → 页面 pathname（目录式 index.html 映射到带尾斜杠路径）。 */
function pagePathnameFor(rel) {
  if (rel === "index.html") return "/";
  // Astro 的 404 页落成 404.html，页面 canonical 按 trailingSlash: "always" 为 /404/。
  if (rel === "404.html") return "/404/";
  if (rel.endsWith("/index.html")) return `/${rel.slice(0, -"/index.html".length)}/`;
  return `/${rel}`;
}

function decodeHtmlEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&#x26;/gi, "&")
    .replace(/&#38;/g, "&");
}

function extractRobots(html) {
  const match = html.match(
    /<meta[^>]*name="robots"[^>]*content="([^"]*)"[^>]*>/i,
  );
  return match ? match[1] : null;
}

function stripNonMarkup(html) {
  return html
    .replace(/(<script\b[^>]*>)[\s\S]*?(<\/script>)/gi, "$1$2")
    .replace(/(<style\b[^>]*>)[\s\S]*?(<\/style>)/gi, "$1$2")
    .replace(/<!--[\s\S]*?-->/g, "");
}

function expectedPostSlugs() {
  const blogDir = path.join(ROOT, "src", "content", "blog");
  const slugs = [];
  for (const entry of readdirSync(blogDir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      for (const name of ["index.md", "index.mdx"]) {
        if (existsSync(path.join(blogDir, entry.name, name))) {
          slugs.push(entry.name);
          break;
        }
      }
    } else if (
      entry.isFile() &&
      !entry.name.startsWith("_") &&
      /\.(md|mdx)$/.test(entry.name)
    ) {
      slugs.push(entry.name.replace(/\.(md|mdx)$/, ""));
    }
  }
  return slugs.sort();
}

const checks = [];

function check(name, fn) {
  try {
    const detail = fn();
    checks.push({ name, ok: true, detail: detail ?? "" });
  } catch (error) {
    checks.push({
      name,
      ok: false,
      detail: error instanceof Error ? error.message : String(error),
    });
  }
}

if (!existsSync(DIST_DIR) || !statSync(DIST_DIR).isDirectory()) {
  process.stderr.write("未找到 dist/：请先运行 pnpm build。\n");
  process.exit(1);
}

const allFiles = walk(DIST_DIR);
const fileSet = new Set(allFiles);
const htmlFiles = allFiles.filter((file) => file.endsWith(".html"));

// 1. 保留路由 HTML 存在
check("保留路由 HTML 存在（/、/posts/、/tags/、/archives/、/about/、/projects/）", () => {
  const required = [
    "index.html",
    "posts/index.html",
    "tags/index.html",
    "archives/index.html",
    "about/index.html",
    "projects/index.html",
  ];
  const missing = required.filter((file) => !fileSet.has(file));
  assert(missing.length === 0, `缺少：${missing.join("、")}`);
});

check("文章详情 /p/<slug>/ 全部 28 篇存在且无多余页面", () => {
  const slugs = expectedPostSlugs();
  assert(slugs.length === 28, `内容源应有 28 篇文章，实际 ${slugs.length}`);
  const missing = slugs.filter(
    (slug) => !fileSet.has(`p/${slug}/index.html`),
  );
  assert(missing.length === 0, `缺少文章页：${missing.join("、")}`);
  const builtSlugs = htmlFiles
    .filter((file) => /^p\/[^/]+\/index\.html$/.test(file))
    .map((file) => file.slice("p/".length, -"/index.html".length))
    .sort();
  const extra = builtSlugs.filter((slug) => !slugs.includes(slug));
  assert(extra.length === 0, `多出文章页：${extra.join("、")}`);
});

check("标签页 /tags/<slug>/ 存在", () => {
  const tagPages = htmlFiles.filter((file) =>
    /^tags\/[^/]+\/index\.html$/.test(file),
  );
  assert(tagPages.length > 0, "至少应生成一个标签页");
});

// 2. 被删路由 HTML 不存在
check("被删路由 galleries / moments / friends 无 HTML 产物", () => {
  const leftovers = htmlFiles.filter((file) =>
    REMOVED_ROUTES.some(
      (route) => file === `${route}/index.html` || file.startsWith(`${route}/`),
    ),
  );
  assert(leftovers.length === 0, `残留 HTML：${leftovers.join("、")}`);
});

// 3. 站内 href / src 无死链
check("站内 href / src 无死链", () => {
  const dead = [];
  const resolveInternal = (raw, fromPage) => {
    const value = decodeHtmlEntities(raw.trim());
    if (value === "" || value.startsWith("#")) return null;
    if (/^(mailto:|tel:|javascript:|data:|blob:)/i.test(value)) return null;
    if (value.startsWith("//")) return null;
    let url;
    if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
      if (!/^https?:/i.test(value)) return null;
      url = new URL(value);
      if (!["www.baiwumm.com", "baiwumm.com"].includes(url.hostname)) {
        return null;
      }
    } else if (value.startsWith("/")) {
      url = new URL(value, SITE_ORIGIN);
    } else {
      url = new URL(value, `${SITE_ORIGIN}${encodeURI(fromPage)}`);
      if (!["www.baiwumm.com", "baiwumm.com"].includes(url.hostname)) {
        return null;
      }
    }
    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return null;
    }
    if (pathname.includes("..")) return null;
    if (pathname === "/404/" || pathname === "/404") return ["404.html"];
    const relative = pathname.replace(/^\/+/, "");
    const candidates = [];
    if (pathname.endsWith("/")) {
      candidates.push(`${relative}index.html`);
    } else {
      candidates.push(relative);
      candidates.push(`${relative}/index.html`);
      candidates.push(`${relative}.html`);
    }
    return candidates;
  };

  for (const file of htmlFiles) {
    const html = stripNonMarkup(read(file));
    const page = pagePathnameFor(file);
    const pattern = /\b(?:href|src)="([^"]*)"/g;
    let match = pattern.exec(html);
    while (match) {
      const candidates = resolveInternal(match[1], page);
      if (candidates && !candidates.some((candidate) => fileSet.has(candidate))) {
        dead.push(`${file}: ${match[1]}`);
      }
      match = pattern.exec(html);
    }
  }
  assert(dead.length === 0, `死链 ${dead.length} 处：${dead.slice(0, 10).join("；")}`);
});

// 4. canonical 指向 www 域并带尾斜杠
check("每页 canonical 指向 https://www.baiwumm.com/… 且带尾斜杠", () => {
  const problems = [];
  for (const file of htmlFiles) {
    const html = read(file);
    const links = Array.from(
      html.matchAll(/<link\b[^>]*\brel="canonical"[^>]*>/gi),
    ).map((match) => match[0]);
    if (links.length !== 1) {
      problems.push(`${file}: canonical 数量 ${links.length}`);
      continue;
    }
    const hrefMatch = links[0].match(/\bhref="([^"]*)"/);
    if (!hrefMatch) {
      problems.push(`${file}: canonical 缺少 href`);
      continue;
    }
    let url;
    try {
      url = new URL(decodeHtmlEntities(hrefMatch[1]));
    } catch {
      problems.push(`${file}: canonical 不是合法 URL`);
      continue;
    }
    const expected = `${SITE_ORIGIN}${encodeURI(pagePathnameFor(file))}`;
    if (url.protocol !== "https:" || url.hostname !== "www.baiwumm.com") {
      problems.push(`${file}: canonical 域名错误 ${url.href}`);
    } else if (!url.pathname.endsWith("/")) {
      problems.push(`${file}: canonical 缺少尾斜杠 ${url.href}`);
    } else if (url.href !== expected) {
      problems.push(`${file}: canonical 应为 ${expected}，实际 ${url.href}`);
    }
  }
  assert(problems.length === 0, problems.slice(0, 10).join("；"));
});

// 5. sitemap 条目与 dist 内页面一致且不含 /search
check("sitemap 条目与 dist 内页面一致且不含 /search", () => {
  assert(fileSet.has("sitemap-index.xml"), "缺少 sitemap-index.xml");
  const sitemapFiles = allFiles.filter((file) =>
    /^sitemap-\d+\.xml$/.test(file),
  );
  assert(sitemapFiles.length > 0, "缺少 sitemap-<n>.xml");
  const locs = new Set();
  for (const file of sitemapFiles) {
    const xml = read(file);
    for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      locs.add(decodeHtmlEntities(match[1]));
    }
  }

  const searchEntries = [...locs].filter((loc) => {
    try {
      return new URL(loc).pathname.replace(/\/+$/, "") === "/search";
    } catch {
      return false;
    }
  });
  assert(searchEntries.length === 0, `sitemap 不应包含 /search：${searchEntries.join("、")}`);

  const expected = new Set();
  for (const file of htmlFiles) {
    const robots = extractRobots(read(file));
    if (robots && robots.includes("noindex")) continue;
    expected.add(`${SITE_ORIGIN}${encodeURI(pagePathnameFor(file))}`);
  }
  const missing = [...expected].filter((url) => !locs.has(url));
  const extra = [...locs].filter((url) => !expected.has(url));
  assert(
    missing.length === 0 && extra.length === 0,
    `sitemap 不一致；缺少：${missing.slice(0, 5).join("、") || "无"}；多出：${extra.slice(0, 5).join("、") || "无"}`,
  );
});

// 6. Pagefind 索引存在
check("dist/pagefind/pagefind.js 与至少一个 index 分片存在", () => {
  assert(fileSet.has("pagefind/pagefind.js"), "缺少 pagefind/pagefind.js");
  const shards = allFiles.filter((file) =>
    /^pagefind\/index\/.+/.test(file),
  );
  assert(shards.length > 0, "缺少 pagefind/index/ 分片");
});

// 7. 首页首屏 JS gzip ≤ 40KB（含静态 import 链，不含按需动态 import 的 Pagefind）
check("首页首屏 JS gzip ≤ 40KB", () => {
  const html = read("index.html");
  const entries = new Set();
  for (const match of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)) {
    const src = decodeHtmlEntities(match[1]);
    if (src.startsWith("/")) entries.add(src);
  }
  const seen = new Set();
  const visit = (url) => {
    if (seen.has(url)) return;
    seen.add(url);
    const rel = url.replace(/^\/+/, "");
    const target = path.join(DIST_DIR, rel);
    if (!existsSync(target) || !statSync(target).isFile()) return;
    const source = readFileSync(target, "utf8");
    for (const pattern of [
      /\bfrom\s*["'](\.\/[^"']+\.js)["']/g,
      /\bimport\s*["'](\.\/[^"']+\.js)["']/g,
    ]) {
      for (const match of source.matchAll(pattern)) {
        const imported = match[1].replace(/^\.\//, "");
        visit(`/_astro/${imported}`);
      }
    }
  };
  for (const url of entries) visit(url);

  let bytes = 0;
  for (const url of seen) {
    const rel = url.replace(/^\/+/, "");
    if (!fileSet.has(rel)) continue;
    bytes += gzipSync(readFileSync(path.join(DIST_DIR, rel))).length;
  }
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = match[1];
    const content = match[2];
    if (/\bsrc=/i.test(attrs)) continue;
    if (/type\s*=\s*"application\/(?:ld\+)?json"/i.test(attrs)) continue;
    if (content.trim() === "") continue;
    bytes += gzipSync(content).length;
  }
  assert(
    bytes <= JS_BUDGET_BYTES,
    `首页首屏 JS gzip ${(bytes / 1024).toFixed(2)}KB 超过 40KB`,
  );
  return `${(bytes / 1024).toFixed(2)}KB / 40KB`;
});

// 8. /search noindex
check("/search 的 <meta name=\"robots\"> 含 noindex", () => {
  assert(fileSet.has("search/index.html"), "缺少 /search 页面");
  const robots = extractRobots(read("search/index.html"));
  assert(robots !== null, "/search 缺少 meta robots");
  assert(robots.includes("noindex"), `/search robots 为「${robots}」`);
});

for (const result of checks) {
  out(
    `${result.ok ? "✓" : "✗"} ${result.name}${result.detail ? `：${result.detail}` : ""}`,
  );
}

const failed = checks.filter((result) => !result.ok);
out(
  failed.length === 0
    ? `test:dist 通过：${checks.length} 项检查`
    : `test:dist 失败：${failed.length} / ${checks.length} 项检查未通过`,
);

if (failed.length > 0) {
  process.exitCode = 1;
}
