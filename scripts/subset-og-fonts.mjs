#!/usr/bin/env node
/**
 * 重裁 OG 图字体子集（requirements.md §6.1 / architecture.md §2 / ui-spec.md §5.5）：
 * - Noto Serif SC：常用 3500 汉字 + ASCII + 常用中文标点 + 当前内容 frontmatter 用字；
 * - Inter：ASCII（含 Latin-1 / 常用标点区间）。
 *
 * 字表取《通用规范汉字表》同源的 GB2312 一级字（16–55 区，3755 字，按 GBK 解码生成），
 * 另补当前文章标题 / 摘要 / 标签 / 系列与站点文案里出现的字，保证现有卡片不缺字；
 * 内容新增生僻字时重跑本脚本即可。
 *
 * 产物（TTF + OFL 许可文本）入库到 src/assets/fonts/og/；构建期只读本地字体、不联网。
 * 依赖本机 Python 与 fonttools（pip install fonttools）；源字体下载缓存在 .cache/og-fonts-src/。
 * 幂等：同一源字体与字表重复运行输出字节一致。
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE } from "../src/config/site.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_DIR = path.join(ROOT, ".cache", "og-fonts-src");
const BUILD_DIR = path.join(ROOT, ".cache", "og-fonts-build");
const OUT_DIR = path.join(ROOT, "src", "assets", "fonts", "og");
const CONTENT_DIR = path.join(ROOT, "src", "content", "blog");

const SOURCES = [
  {
    key: "notoSerifSC",
    file: "NotoSerifSC-wght.ttf",
    url: "https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf",
    sha256: "050080d9255a86808f2945bffac582b31ef32bc36411ce29563b4961670c66f9",
    license: "OFL-NotoSerifSC.txt",
    licenseUrl:
      "https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifsc/OFL.txt",
    licenseSha256:
      "5e0da210fb04058a8c0087985d2d456b931c2579811a49655721d3cf0c36b6d6",
  },
  {
    key: "inter",
    file: "Inter-opsz-wght.ttf",
    url: "https://raw.githubusercontent.com/google/fonts/main/ofl/inter/Inter%5Bopsz%2Cwght%5D.ttf",
    sha256: "29160a80ff49ddcab2c97711247e08b1fab27a484a329ce8b813d820dc559031",
    license: "OFL-Inter.txt",
    licenseUrl:
      "https://raw.githubusercontent.com/google/fonts/main/ofl/inter/OFL.txt",
    licenseSha256:
      "5b9321a4298cfeb6b34354164a1c3afc3db114569984c502b9b35d988fd58c57",
  },
];

// 常用中文标点与符号：General Punctuation / CJK Symbols / 全角 ASCII / Latin-1。
const PUNCTUATION_RANGES = [
  [0x00a0, 0x00ff],
  [0x2000, 0x206f],
  [0x3000, 0x303f],
  [0xff01, 0xff5e],
];

function sha256(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

async function fetchBuffer(url, label) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(120_000),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      lastError = error;
      if (attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
      }
    }
  }
  throw new Error(
    `下载失败：${label}（${lastError instanceof Error ? lastError.message : String(lastError)}）`,
  );
}

async function ensureSource(entry) {
  await mkdir(SOURCE_DIR, { recursive: true });
  const target = path.join(SOURCE_DIR, entry.file);
  if (existsSync(target)) {
    const cached = await readFile(target);
    if (sha256(cached) === entry.sha256) return target;
  }
  const buffer = await fetchBuffer(entry.url, entry.url);
  const actual = sha256(buffer);
  if (actual !== entry.sha256) {
    throw new Error(
      `源字体哈希不匹配：${entry.file} 期望 ${entry.sha256}，实际 ${actual}（上游字体更新时需重新确认并更新脚本内的哈希）`,
    );
  }
  await writeFile(target, buffer);
  return target;
}

async function ensureLicense(entry) {
  const target = path.join(OUT_DIR, entry.license);
  const cached = path.join(SOURCE_DIR, entry.license);
  let buffer;
  if (existsSync(cached)) {
    buffer = await readFile(cached);
  } else {
    buffer = await fetchBuffer(entry.licenseUrl, entry.licenseUrl);
    await writeFile(cached, buffer);
  }
  if (sha256(buffer) !== entry.licenseSha256) {
    throw new Error(`OFL 文本哈希不匹配：${entry.license}`);
  }
  await writeFile(target, buffer);
}

/** GB2312 一级字（16–55 区，3755 字）：按 GBK 解码字节序列生成，避免在脚本里硬编码大字表。 */
function gb2312Level1Chars() {
  const decoder = new TextDecoder("gbk");
  const chars = [];
  for (let high = 0xb0; high <= 0xd7 && chars.length < 3755; high += 1) {
    for (let low = 0xa1; low <= 0xfe && chars.length < 3755; low += 1) {
      chars.push(decoder.decode(new Uint8Array([high, low])));
    }
  }
  return chars;
}

function frontmatterField(frontmatter, name) {
  const match = frontmatter.match(new RegExp(`^${name}:\\s*(.*)$`, "m"));
  return match ? match[1] : "";
}

/** 当前内容的标题 / 摘要 / 标签 / 系列用字：补进子集，避免现有卡片出现缺字方框。 */
function contentChars() {
  const chars = new Set();
  const collect = (text) => {
    for (const char of text) {
      if (char.trim() !== "") chars.add(char);
    }
  };
  const entries = readdirSync(CONTENT_DIR, { withFileTypes: true });
  for (const entry of entries) {
    let file = null;
    if (entry.isDirectory()) {
      for (const name of ["index.md", "index.mdx"]) {
        const candidate = path.join(CONTENT_DIR, entry.name, name);
        if (existsSync(candidate)) {
          file = candidate;
          break;
        }
      }
    } else if (
      entry.isFile() &&
      !entry.name.startsWith("_") &&
      /\.(md|mdx)$/.test(entry.name)
    ) {
      file = path.join(CONTENT_DIR, entry.name);
    }
    if (!file) continue;
    const source = readFileSync(file, "utf8");
    const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) continue;
    const frontmatter = match[1];
    for (const field of ["title", "description", "series"]) {
      collect(frontmatterField(frontmatter, field));
    }
    const blockTags = frontmatter.match(/tags:\s*\n((?:\s+-\s+.*\r?\n?)+)/);
    if (blockTags) collect(blockTags[1]);
    const inlineTags = frontmatter.match(/tags:\s*\[(.*)\]/);
    if (inlineTags) collect(inlineTags[1]);
  }
  return chars;
}

function buildCharset() {
  const chars = new Set();
  for (let code = 0x20; code <= 0x7e; code += 1) {
    chars.add(String.fromCharCode(code));
  }
  for (const [start, end] of PUNCTUATION_RANGES) {
    for (let code = start; code <= end; code += 1) {
      chars.add(String.fromCharCode(code));
    }
  }
  for (const char of gb2312Level1Chars()) chars.add(char);
  for (const char of contentChars()) chars.add(char);
  // 模板固定文案用字：即使内容清空也保证站点 OG / 标签 OG 文案完整。
  for (const text of [
    SITE.name,
    SITE.subtitle,
    SITE.author,
    SITE.desc,
    SITE.heroSlogan,
    "MARGIN · 边白",
    "www.baiwumm.com",
    "篇文章",
    "约",
    "分钟阅读",
  ]) {
    for (const char of text) chars.add(char);
  }
  return [...chars]
    .sort((a, b) => a.codePointAt(0) - b.codePointAt(0))
    .join("");
}

function resolvePython() {
  const candidates = process.env.PYTHON
    ? [process.env.PYTHON]
    : ["python", "python3", "py"];
  for (const candidate of candidates) {
    const probe = spawnSync(candidate, ["-c", "import fontTools"], {
      encoding: "utf8",
    });
    if (probe.status === 0) return candidate;
  }
  throw new Error(
    "未找到可用的 Python + fonttools：请先安装（pip install fonttools）或设置 PYTHON 环境变量。",
  );
}

function runFontTools(python, args) {
  const result = spawnSync(python, args, { encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(
      `fontTools 执行失败：${args.join(" ")}\n${result.stderr || result.stdout}`,
    );
  }
}

async function writeIfChanged(target, buffer) {
  if (existsSync(target)) {
    const existing = await readFile(target);
    if (existing.equals(buffer)) return false;
  }
  await writeFile(target, buffer);
  return true;
}

async function main() {
  const python = resolvePython();
  await mkdir(OUT_DIR, { recursive: true });
  await mkdir(BUILD_DIR, { recursive: true });

  const sources = [];
  for (const entry of SOURCES) {
    sources.push(await ensureSource(entry));
  }
  const [noto, inter] = sources;
  for (const entry of SOURCES) {
    await ensureLicense(entry);
  }

  const charset = buildCharset();
  const textFile = path.join(BUILD_DIR, "charset.txt");
  await writeFile(textFile, charset, "utf8");

  const targets = [
    {
      label: "NotoSerifSC-Regular.ttf",
      source: noto,
      subsetArgs: [`--text-file=${textFile}`],
      instanceAxes: ["wght=400"],
    },
    {
      label: "Inter-Regular.ttf",
      source: inter,
      subsetArgs: ["--unicodes=U+0020-007E,U+00A0-00FF,U+2000-206F"],
      instanceAxes: ["wght=400", "opsz=14"],
    },
  ];

  for (const target of targets) {
    const subsetted = path.join(BUILD_DIR, `${target.label}.subset.ttf`);
    const instanced = path.join(BUILD_DIR, `${target.label}.instance.ttf`);
    runFontTools(python, [
      "-m",
      "fontTools.subset",
      target.source,
      ...target.subsetArgs,
      `--output-file=${subsetted}`,
    ]);
    runFontTools(python, [
      "-m",
      "fontTools.varLib.instancer",
      subsetted,
      ...target.instanceAxes,
      "--no-recalc-timestamp",
      "-o",
      instanced,
    ]);
    const buffer = await readFile(instanced);
    const output = path.join(OUT_DIR, target.label);
    const changed = await writeIfChanged(output, buffer);
    process.stdout.write(
      `${changed ? "已写入" : "未变化"} src/assets/fonts/og/${target.label}（${(buffer.length / 1024).toFixed(1)}KB）\n`,
    );
  }

  process.stdout.write(
    `字符集 ${[...charset].length} 字；OFL 文本已同步到 src/assets/fonts/og/。\n`,
  );
}

await main();
