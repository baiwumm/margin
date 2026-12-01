/**
 * 构建期拉取 token-usage 的公开聚合快照（GET /api/badge/data?token=…），
 * 供 /ai-usage 页面渲染「常用 Agent / 常用模型 / 近一年热力图」等数据。
 *
 * 口径与 githubContributions.ts、music.ts 一致：外部数据一律构建期取，失败降级、构建不中断。
 * - 数据源是自托管 token-usage 的公开快照端点（token-usage 仓 docs/badge.md §2.4），
 *   只含聚合数字，不含会话明细、提示词、email、user_id 与令牌本身；
 * - 环境变量 `TOKEN_USAGE_ORIGIN` / `TOKEN_USAGE_PAGE_TOKEN` 为**私有变量**，
 *   不要加 `PUBLIC_` 前缀（否则会被打进客户端产物）；`TOKEN_USAGE_SYNC=off` 跳过联网；
 * - 成功时把快照写回 `src/data/ai-usage.json`（入 git）：实例故障或离线构建时
 *   页面仍展示上一次的数据；两者都没有则返回 null，页面隐藏数据区块。
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { getEnv } from "@/utils/github";

/** [日期, tokens, 强度等级 0-4]，按周排列（每周 7 天） */
export type AiUsageCell = [day: string, tokens: number, level: number];

export type AiUsageSnapshot = {
  schemaVersion: number;
  /** 热力图右边界，即数据所有者的「今天」（YYYY-MM-DD） */
  fetchedAt: string;
  updatedAt: string | null;
  totals: { tokens: number; costUsd: number; activeDays: number };
  meta: {
    firstDay: string | null;
    lastDay: string | null;
    sourceCount: number;
    modelCount: number;
    longestStreakDays: number;
    peakDay: { day: string; tokens: number } | null;
  };
  heatmap: {
    from: string;
    to: string;
    activeDays: number;
    cells: AiUsageCell[];
  };
  /** 常用 Agent（工具来源），tokens 降序，最多 5 条 */
  sources: Array<{ label: string; tokens: number; share: number }>;
  /** 常用模型，tokens 降序，最多 5 条 */
  models: Array<{ label: string; tokens: number }>;
  /** 最近 30 个自然日的日用量，升序 */
  series: number[];
};

type CacheFile = { syncedAt: string; snapshot: AiUsageSnapshot };

/**
 * 缓存落在 src/data/ai-usage.json。用 process.cwd()（astro build / dev 的工作目录
 * 恒为项目根）而不是 import.meta.url：构建产物里本模块会被打进 Vite 的中间 chunk，
 * 相对模块 URL 解析出来的路径写不进去。
 */
const CACHE_PATH = join(process.cwd(), "src", "data", "ai-usage.json");
const REQUEST_TIMEOUT_MS = 10_000;
/** 同一进程内（dev 重复渲染）的复用窗口，避免每次请求都回源。 */
const SYNC_TTL_MS = 6 * 60 * 60 * 1000;
const SCHEMA_VERSION = 1;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

/** 只接受完整合法的快照：坏数据不得覆盖已有缓存。 */
const isValidSnapshot = (value: unknown): value is AiUsageSnapshot => {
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
  if (!Array.isArray(value.heatmap.cells) || !Array.isArray(value.sources)) {
    return false;
  }
  if (!Array.isArray(value.models) || !Array.isArray(value.series)) {
    return false;
  }
  return true;
};

const readCache = (): CacheFile | null => {
  try {
    if (!existsSync(CACHE_PATH)) return null;
    const parsed: unknown = JSON.parse(readFileSync(CACHE_PATH, "utf-8"));
    if (!isRecord(parsed) || !isValidSnapshot(parsed.snapshot)) return null;
    return {
      syncedAt: String(parsed.syncedAt ?? ""),
      snapshot: parsed.snapshot,
    };
  } catch {
    // 缓存损坏视为没有，不阻塞构建
    return null;
  }
};

const writeCache = (snapshot: AiUsageSnapshot): void => {
  try {
    const payload: CacheFile = {
      syncedAt: new Date().toISOString(),
      snapshot,
    };
    writeFileSync(CACHE_PATH, `${JSON.stringify(payload, null, 2)}\n`, "utf-8");
  } catch {
    // 只读文件系统（如某些 CI 缓存目录）下放弃写回，页面照常渲染
  }
};

/** 未配置或拉取失败时返回 null。 */
const fetchSnapshot = async (
  origin: string,
  token: string
): Promise<AiUsageSnapshot | null> => {
  try {
    const response = await fetch(
      `${origin}/api/badge/data?token=${encodeURIComponent(token)}`,
      {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      }
    );
    if (!response.ok) return null;

    const payload: unknown = await response.json();
    return isValidSnapshot(payload) ? payload : null;
  } catch {
    return null; // 网络异常 / 超时 / 实例不可达
  }
};

const loadSnapshot = async (): Promise<AiUsageSnapshot | null> => {
  const cached = readCache();
  const origin = getAiUsageOrigin();
  const token = getEnv("TOKEN_USAGE_PAGE_TOKEN").trim();
  const syncDisabled = getEnv("TOKEN_USAGE_SYNC").trim().toLowerCase() === "off";

  if (syncDisabled || !origin || !token) return cached?.snapshot ?? null;

  const syncedAt = cached ? Date.parse(cached.syncedAt) : Number.NaN;
  if (cached && Number.isFinite(syncedAt) && Date.now() - syncedAt < SYNC_TTL_MS) {
    return cached.snapshot;
  }

  const fresh = await fetchSnapshot(origin, token);
  if (!fresh) return cached?.snapshot ?? null;

  writeCache(fresh);
  return fresh;
};

let pending: Promise<AiUsageSnapshot | null> | null = null;

/** 取快照（构建期 / dev 均可用）；永远不会抛错。 */
export const getAiUsage = (): Promise<AiUsageSnapshot | null> => {
  pending ??= loadSnapshot();
  return pending;
};

/** 实例 origin（用于页面上的「查看完整看板」链接），未配置时返回空串。 */
export const getAiUsageOrigin = (): string =>
  getEnv("TOKEN_USAGE_ORIGIN").trim().replace(/\/+$/, "");
