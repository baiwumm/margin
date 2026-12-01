/* eslint-disable no-console -- CI 刷新脚本需要在日志里输出结果 */
/**
 * 刷新 AI 用量快照（GitHub Actions 使用，见 .github/workflows/refresh-ai-usage.yml）。
 *
 * 与 `src/utils/aiUsage.ts` 写同一个缓存文件、同一份数据契约，但这里刻意不依赖
 * Astro / 项目依赖：workflow 只 checkout + setup-node 就能跑，不需要 pnpm install，
 * 也不会触发整站构建。构建期的拉取仍由 `src/utils/aiUsage.ts` 负责。
 *
 * 用法：TOKEN_USAGE_ORIGIN=https://… TOKEN_USAGE_PAGE_TOKEN=… node scripts/sync-ai-usage.mjs
 * - 环境变量缺失：退出码 1（提醒去配仓库变量 / 密钥）；
 * - 拉取失败或结构异常：退出码 1（保留仓库里的快照不动）；
 * - 快照内容未变化：不写文件、退出码 0（避免无意义的 auto-commit）。
 *
 * 退出码一律用 `process.exitCode` + 自然结束，不调 `process.exit()`：
 * Windows 上在 fetch 的 keep-alive socket 还没关干净时强退，会触发 libuv 断言
 * （`UV_HANDLE_CLOSING`）并把退出码变成 127。
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE_PATH = join(ROOT, "src", "data", "ai-usage.json");
const TIMEOUT_MS = 15_000;
const SCHEMA_VERSION = 1;

const isRecord = value =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isFiniteNumber = value =>
  typeof value === "number" && Number.isFinite(value);

/** 只接受完整合法的快照：坏数据不得覆盖仓库里的好数据。 */
const isValidSnapshot = value => {
  if (!isRecord(value) || value.schemaVersion !== SCHEMA_VERSION) return false;
  if (!isRecord(value.totals)) return false;
  if (
    !isFiniteNumber(value.totals.tokens) ||
    !isFiniteNumber(value.totals.costUsd) ||
    !isFiniteNumber(value.totals.activeDays)
  ) {
    return false;
  }
  if (!isRecord(value.meta) || !isRecord(value.heatmap)) return false;
  if (!Array.isArray(value.heatmap.cells)) return false;
  if (!Array.isArray(value.sources) || !Array.isArray(value.models)) {
    return false;
  }
  return Array.isArray(value.series);
};

const readCachedSnapshot = () => {
  try {
    if (!existsSync(CACHE_PATH)) return null;
    const parsed = JSON.parse(readFileSync(CACHE_PATH, "utf-8"));
    return isRecord(parsed) ? (parsed.snapshot ?? null) : null;
  } catch {
    return null;
  }
};

async function main() {
  const origin = (process.env.TOKEN_USAGE_ORIGIN ?? "")
    .trim()
    .replace(/\/+$/, "");
  const token = (process.env.TOKEN_USAGE_PAGE_TOKEN ?? "").trim();

  if (!origin || !token) {
    console.error(
      "缺少 TOKEN_USAGE_ORIGIN 或 TOKEN_USAGE_PAGE_TOKEN；请在仓库 Settings → Secrets and variables → Actions 配置后重试。"
    );
    process.exitCode = 1;
    return;
  }

  let response;
  try {
    response = await fetch(
      `${origin}/api/badge/data?token=${encodeURIComponent(token)}`,
      {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }
    );
  } catch (error) {
    console.error(`请求失败：${error?.message ?? error}`);
    process.exitCode = 1;
    return;
  }

  if (!response.ok) {
    console.error(`拉取失败：HTTP ${response.status}（${origin}）`);
    process.exitCode = 1;
    return;
  }

  let snapshot;
  try {
    snapshot = await response.json();
  } catch (error) {
    console.error(`响应不是合法 JSON：${error?.message ?? error}`);
    process.exitCode = 1;
    return;
  }

  if (!isValidSnapshot(snapshot)) {
    console.error(
      "响应结构不符合 PublicSnapshot（schemaVersion 1），保留现有快照。"
    );
    process.exitCode = 1;
    return;
  }

  const cached = readCachedSnapshot();

  if (cached && JSON.stringify(cached) === JSON.stringify(snapshot)) {
    console.log(
      `快照无变化（${snapshot.fetchedAt}，${snapshot.totals.tokens} tokens），不写入文件。`
    );
    return;
  }

  const payload = { syncedAt: new Date().toISOString(), snapshot };

  writeFileSync(CACHE_PATH, `${JSON.stringify(payload, null, 2)}\n`, "utf-8");

  console.log(
    `快照已更新：${snapshot.fetchedAt}，${snapshot.totals.tokens} tokens，${snapshot.meta.sourceCount} 个 Agent / ${snapshot.meta.modelCount} 个模型。`
  );
}

await main();
