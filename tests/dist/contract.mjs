#!/usr/bin/env node
/**
 * 构建产物契约测试（roadmap M5 / M6，testing.md §3）：
 * 直接读取 dist/，断言保留路由存在、被删路由不存在、站内链接无死链、canonical、
 * sitemap 与页面一致、Pagefind 索引存在、首页首屏 JS gzip 预算与 /search noindex；
 * M6 追加 RSS、robots / sitemap、OG 产物与体积、version、404 与内容声明、og:image 断言。
 * M7 追加 comment-titles、Giscus 引用一致性与主题 CSS 产物断言。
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

function contentPostFiles() {
  const blogDir = path.join(ROOT, "src", "content", "blog");
  const posts = [];
  for (const entry of readdirSync(blogDir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      for (const name of ["index.md", "index.mdx"]) {
        const file = path.join(blogDir, entry.name, name);
        if (existsSync(file)) {
          posts.push({ slug: entry.name, file });
          break;
        }
      }
    } else if (
      entry.isFile() &&
      !entry.name.startsWith("_") &&
      /\.(md|mdx)$/.test(entry.name)
    ) {
      posts.push({
        slug: entry.name.replace(/\.(md|mdx)$/, ""),
        file: path.join(blogDir, entry.name),
      });
    }
  }
  return posts;
}

function frontmatterOf(file) {
  const source = readFileSync(file, "utf8");
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? match[1] : "";
}

function frontmatterTitle(frontmatter) {
  const match = frontmatter.match(/^title:\s*(.+)$/m);
  if (!match) return "";
  return match[1].trim().replace(/^(['"])(.*)\1$/, "$2");
}

function hasCustomOgImage(frontmatter) {
  return /^ogImage:\s*\S/m.test(frontmatter);
}

function extractOgImage(html) {
  const match =
    html.match(
      /<meta[^>]*property="og:image"[^>]*content="([^"]*)"[^>]*>/i,
    ) ??
    html.match(
      /<meta[^>]*content="([^"]*)"[^>]*property="og:image"[^>]*>/i,
    );
  return match ? decodeHtmlEntities(match[1]) : null;
}

function extractCanonical(html) {
  const match = html.match(
    /<link[^>]*rel="canonical"[^>]*href="([^"]*)"[^>]*>/i,
  );
  return match ? decodeHtmlEntities(match[1]) : null;
}

function sitemapLocs() {
  const locs = new Set();
  for (const file of allFiles.filter((f) => /^sitemap-\d+\.xml$/.test(f))) {
    for (const match of read(file).matchAll(/<loc>([^<]+)<\/loc>/g)) {
      locs.add(decodeHtmlEntities(match[1]));
    }
  }
  return locs;
}

function pngInfo(rel) {
  const buffer = readFileSync(path.join(DIST_DIR, rel));
  assert(
    buffer.length >= 24 && buffer.toString("ascii", 1, 4) === "PNG",
    `${rel} 不是有效 PNG`,
  );
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
    bytes: buffer.length,
  };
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
const postMetas = new Map(
  contentPostFiles().map(({ slug, file }) => {
    const frontmatter = frontmatterOf(file);
    return [
      slug,
      {
        title: frontmatterTitle(frontmatter),
        customOgImage: hasCustomOgImage(frontmatter),
      },
    ];
  }),
);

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

// 9. RSS
check(
  "/rss.xml 引用 /rss.xsl，条目数等于可见文章数且链接带尾斜杠与 www 域",
  () => {
    assert(fileSet.has("rss.xml"), "缺少 rss.xml");
    assert(fileSet.has("rss.xsl"), "缺少 rss.xsl");
    const xml = read("rss.xml");
    assert(
      /<\?xml-stylesheet[^>]*href="\/rss\.xsl"[^>]*type="text\/xsl"/i.test(xml),
      "rss.xml 缺少 /rss.xsl 的 xml-stylesheet 引用",
    );
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(
      (match) => match[1],
    );
    const visiblePosts = htmlFiles.filter((file) =>
      /^p\/[^/]+\/index\.html$/.test(file),
    );
    assert(
      items.length === visiblePosts.length,
      `RSS 条目数 ${items.length} ≠ 可见文章数 ${visiblePosts.length}`,
    );
    const badLinks = [];
    for (const item of items) {
      const link = item.match(/<link>([^<]+)<\/link>/)?.[1];
      if (
        !link ||
        !link.startsWith(`${SITE_ORIGIN}/p/`) ||
        !link.endsWith("/") ||
        new URL(link).hostname !== "www.baiwumm.com"
      ) {
        badLinks.push(link ?? "(无 link)");
      }
    }
    assert(
      badLinks.length === 0,
      `RSS 链接不合规：${badLinks.slice(0, 5).join("、")}`,
    );
    return `${items.length} 条`;
  },
);

// 10. robots 与 sitemap
check("/robots.txt 与 /sitemap-index.xml 存在且 robots 含 Sitemap 行", () => {
  assert(fileSet.has("robots.txt"), "缺少 robots.txt");
  assert(fileSet.has("sitemap-index.xml"), "缺少 sitemap-index.xml");
  const robots = read("robots.txt");
  assert(
    /^Sitemap:\s*https:\/\/www\.baiwumm\.com\/sitemap-index\.xml$/m.test(
      robots,
    ),
    "robots.txt 缺少指向 sitemap-index.xml 的 Sitemap 行",
  );
  assert(/^Disallow:\s*\/search$/m.test(robots), "robots.txt 未 Disallow /search");
  assert(
    /^Disallow:\s*\/pagefind\/$/m.test(robots),
    "robots.txt 未 Disallow /pagefind/",
  );
});

// 11. version.json
check("/version.json 的 version 等于 package.json 的 version", () => {
  assert(fileSet.has("version.json"), "缺少 version.json");
  const pkg = JSON.parse(
    readFileSync(path.join(ROOT, "package.json"), "utf8"),
  );
  const data = JSON.parse(read("version.json"));
  assert(
    data && typeof data === "object" && !Array.isArray(data),
    "version.json 不是对象",
  );
  assert(
    data.version === pkg.version,
    `version.json 为 ${data.version}，package.json 为 ${pkg.version}`,
  );
  return data.version;
});

// 12. 404 与内容声明页
check(
  "/404.html noindex 且不入 sitemap；/disclaimer/ canonical 正确且在 sitemap",
  () => {
    assert(fileSet.has("404.html"), "缺少 404.html");
    const robots = extractRobots(read("404.html"));
    assert(robots !== null, "404.html 缺少 meta robots");
    assert(robots.includes("noindex"), `404.html robots 为「${robots}」`);
    assert(fileSet.has("disclaimer/index.html"), "缺少 disclaimer/index.html");
    const disclaimerHtml = read("disclaimer/index.html");
    assert(
      extractCanonical(disclaimerHtml) === `${SITE_ORIGIN}/disclaimer/`,
      `/disclaimer/ canonical 为 ${extractCanonical(disclaimerHtml)}`,
    );
    assert(
      /<h1[^>]*>\s*内容声明\s*<\/h1>/.test(disclaimerHtml),
      "/disclaimer/ 缺少 h1「内容声明」",
    );
    const locs = sitemapLocs();
    const paths = [...locs].map((loc) =>
      new URL(loc).pathname.replace(/\/+$/, ""),
    );
    assert(
      !paths.includes("/404") && !paths.includes("/404.html"),
      "sitemap 不应包含 /404",
    );
    assert(
      locs.has(`${SITE_ORIGIN}/disclaimer/`),
      "sitemap 缺少 /disclaimer/",
    );
  },
);

// 13. OG 产物与体积
check("OG 产物齐全（站点 / 可见文章 / 标签）且 1200×630、单张 ≤ 300KB", () => {
  assert(fileSet.has("og.png"), "缺少 /og.png");
  const ogFiles = new Set(["og.png"]);
  const postPages = htmlFiles.filter((file) =>
    /^p\/[^/]+\/index\.html$/.test(file),
  );
  for (const page of postPages) {
    const slug = page.slice("p/".length, -"/index.html".length);
    const meta = postMetas.get(slug);
    const og = extractOgImage(read(page));
    assert(og !== null, `${page} 缺少 og:image`);
    if (meta?.customOgImage) {
      assert(
        !fileSet.has(`p/${slug}/index.png`),
        `${slug} 自定义 ogImage 时不应生成 index.png`,
      );
      const rel = decodeURIComponent(new URL(og).pathname).replace(
        /^\/+/,
        "",
      );
      assert(fileSet.has(rel), `${slug} 自定义 og:image 指向不存在的 ${rel}`);
    } else {
      assert(
        og === `${SITE_ORIGIN}/p/${slug}/index.png`,
        `${slug} 的 og:image 应为自己的 index.png，实际 ${og}`,
      );
      assert(fileSet.has(`p/${slug}/index.png`), `缺少 p/${slug}/index.png`);
      ogFiles.add(`p/${slug}/index.png`);
    }
  }
  const tagPages = htmlFiles.filter((file) =>
    /^tags\/[^/]+\/index\.html$/.test(file),
  );
  for (const page of tagPages) {
    const tag = page.slice("tags/".length, -"/index.html".length);
    assert(fileSet.has(`tags/${tag}/og.png`), `缺少 tags/${tag}/og.png`);
    ogFiles.add(`tags/${tag}/og.png`);
  }
  const tooBig = [];
  for (const rel of ogFiles) {
    const info = pngInfo(rel);
    if (info.width !== 1200 || info.height !== 630) {
      assert(false, `${rel} 尺寸为 ${info.width}×${info.height}`);
    }
    if (info.bytes > 300 * 1024) {
      tooBig.push(`${rel} ${(info.bytes / 1024).toFixed(1)}KB`);
    }
  }
  assert(tooBig.length === 0, `OG 超过 300KB：${tooBig.slice(0, 5).join("、")}`);

  const longestPost = [...postMetas.entries()]
    .filter(([slug, meta]) => !meta.customOgImage && ogFiles.has(`p/${slug}/index.png`))
    .sort((a, b) => [...b[1].title].length - [...a[1].title].length)[0];
  const longestTag = tagPages
    .map((page) => page.slice("tags/".length, -"/index.html".length))
    .sort((a, b) => [...b].length - [...a].length)[0];
  const samples = [
    "og.png",
    `p/${longestPost[0]}/index.png`,
    `tags/${longestTag}/og.png`,
  ];
  const sampleText = samples
    .map((rel) => `${rel} ${(pngInfo(rel).bytes / 1024).toFixed(1)}KB`)
    .join("、");
  return `${ogFiles.size} 张；抽查 ${sampleText}`;
});

// 14. 非 noindex 页面 og:image 指向真实存在的文件
check("非 noindex 页面 og:image 指向真实存在的文件且尺寸 meta 为 1200×630", () => {
  const problems = [];
  for (const file of htmlFiles) {
    const html = read(file);
    const robots = extractRobots(html);
    if (robots && robots.includes("noindex")) continue;
    const og = extractOgImage(html);
    if (!og) {
      problems.push(`${file}: 缺少 og:image`);
      continue;
    }
    let url;
    try {
      url = new URL(og);
    } catch {
      problems.push(`${file}: og:image 不是合法 URL`);
      continue;
    }
    if (url.protocol !== "https:" || url.hostname !== "www.baiwumm.com") {
      problems.push(`${file}: og:image 域名错误 ${og}`);
      continue;
    }
    const rel = decodeURIComponent(url.pathname).replace(/^\/+/, "");
    if (!fileSet.has(rel)) {
      problems.push(`${file}: og:image 指向不存在的文件 ${rel}`);
      continue;
    }
    const postMatch = file.match(/^p\/([^/]+)\/index\.html$/);
    if (postMatch) {
      const slug = postMatch[1];
      const meta = postMetas.get(slug);
      if (
        !meta?.customOgImage &&
        og !== `${SITE_ORIGIN}/p/${slug}/index.png`
      ) {
        problems.push(`${file}: 文章页 og:image 应指向自己的 index.png，实际 ${og}`);
      }
    }
    if (
      !/<meta[^>]*property="og:image:width"[^>]*content="1200"[^>]*>/i.test(
        html,
      ) ||
      !/<meta[^>]*property="og:image:height"[^>]*content="630"[^>]*>/i.test(
        html,
      ) ||
      !/<meta[^>]*name="twitter:card"[^>]*content="summary_large_image"[^>]*>/i.test(
        html,
      )
    ) {
      problems.push(`${file}: OG 尺寸 meta 或 twitter:card 不符合 1200×630 口径`);
    }
  }
  assert(problems.length === 0, problems.slice(0, 10).join("；"));
});

// 17. comment-titles.json 键集合与标题
check(
  "/comment-titles.json 键集合等于 28 个 p/<slug>（无首尾斜杠）且值等于文章标题",
  () => {
    assert(fileSet.has("comment-titles.json"), "缺少 comment-titles.json");
    const data = JSON.parse(read("comment-titles.json"));
    assert(
      data && typeof data === "object" && !Array.isArray(data),
      "comment-titles.json 不是对象",
    );
    const slugs = expectedPostSlugs();
    const expectedKeys = slugs.map((slug) => `p/${slug}`).sort();
    const actualKeys = Object.keys(data).sort();
    assert(
      actualKeys.length === expectedKeys.length,
      `键数 ${actualKeys.length} ≠ ${expectedKeys.length}`,
    );
    const missing = expectedKeys.filter((key) => !(key in data));
    const extra = actualKeys.filter((key) => !expectedKeys.includes(key));
    assert(
      missing.length === 0 && extra.length === 0,
      `键集合不一致；缺少：${missing.slice(0, 5).join("、") || "无"}；多出：${extra.slice(0, 5).join("、") || "无"}`,
    );
    const slashKeys = actualKeys.filter(
      (key) => key.startsWith("/") || key.endsWith("/"),
    );
    assert(
      slashKeys.length === 0,
      `键不应带首尾斜杠：${slashKeys.slice(0, 5).join("、")}`,
    );
    const badTitles = [];
    for (const slug of slugs) {
      const meta = postMetas.get(slug);
      if (data[`p/${slug}`] !== meta?.title) {
        badTitles.push(`${slug}: ${data[`p/${slug}`]} ≠ ${meta?.title}`);
      }
    }
    assert(badTitles.length === 0, badTitles.slice(0, 5).join("；"));
    return `${actualKeys.length} 个键`;
  },
);

// 18. Giscus 引用全有或全无
check(
  "Giscus 引用全有或全无：28 篇全部带一致 repo 或所有 HTML 都不带，且无「待接入」",
  () => {
    const marker = 'data-giscus-repo="';
    const postPages = expectedPostSlugs().map(
      (slug) => `p/${slug}/index.html`,
    );
    const withMarker = [];
    const repoValues = new Set();
    const legacy = [];
    for (const file of htmlFiles) {
      const html = read(file);
      if (html.includes("待接入")) legacy.push(file);
      const index = html.indexOf(marker);
      if (index === -1) continue;
      withMarker.push(file);
      const start = index + marker.length;
      const end = html.indexOf('"', start);
      repoValues.add(html.slice(start, end));
    }
    assert(
      legacy.length === 0,
      `HTML 含「待接入」：${legacy.slice(0, 5).join("、")}`,
    );
    assert(
      withMarker.length === 0 || withMarker.length === postPages.length,
      `带 Giscus 标记的 HTML ${withMarker.length} 个，应为 0 或 ${postPages.length}`,
    );
    if (withMarker.length > 0) {
      const missing = postPages.filter((file) => !withMarker.includes(file));
      assert(
        missing.length === 0,
        `部分文章页缺少 Giscus 标记：${missing.slice(0, 5).join("、")}`,
      );
      const others = withMarker.filter((file) => !postPages.includes(file));
      assert(
        others.length === 0,
        `非文章页带 Giscus 标记：${others.slice(0, 5).join("、")}`,
      );
      assert(
        repoValues.size === 1,
        `data-giscus-repo 值不一致：${[...repoValues].join("、")}`,
      );
      const [repo] = repoValues;
      assert(repo.trim().length > 0, "data-giscus-repo 为空");
      return `带密钥模式：${withMarker.length} 篇文章页带 Giscus 标记`;
    }
    return "无密钥模式：所有 HTML 均无 Giscus 标记";
  },
);

// 19. Giscus 主题 CSS 产物
check(
  "dist/giscus 两份主题 CSS 存在、声明 color-scheme 且不含旧调色板 hex",
  () => {
    const oldHex = [
      "#f5f5f3",
      "#353538",
      "#0b0b0b",
      "#24272c",
      "#2a2d33",
      "#1158d1",
      "#008fec",
      "#7cadff",
      "#2264e3",
    ];
    for (const [file, scheme] of [
      ["giscus/giscus-light.css", "light"],
      ["giscus/giscus-dark.css", "dark"],
    ]) {
      assert(fileSet.has(file), `缺少 ${file}`);
      const css = read(file).toLowerCase();
      assert(
        new RegExp(`color-scheme:\\s*${scheme}`).test(css),
        `${file} 缺少 color-scheme: ${scheme}`,
      );
      const leftovers = oldHex.filter((hex) => css.includes(hex));
      assert(
        leftovers.length === 0,
        `${file} 含旧调色板：${leftovers.join("、")}`,
      );
    }
  },
);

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
