/**
 * 构建期从 GitHub GraphQL API 拉取用户一整年的贡献日历（Projects 页面使用）。
 *
 * 策略（与 projectStats.ts 的 stars / forks 完全一致）：
 * - 复用私有环境变量 `GITHUB_TOKEN`，构建时向 GraphQL 端点请求一次
 *   `contributionsCollection.contributionCalendar`（REST API 不提供贡献日历）；
 * - 账号从 `PUBLIC_SOCIAL_GITHUB` 解析，缺失时返回 null（调用方隐藏整个区块）；
 * - 日期范围与 /ai-usage 热力图一致：从「今天 − 363 天」到今天（共 364 天），
 *   列为「周一起始」，首日不足一周时在前面补空位，尾部补空到整周；
 * - 无 Token / 请求失败 / 响应异常时返回 null，调用方隐藏整个区块，构建不中断；
 * - Token 为私有变量，绝不能带 `PUBLIC_` 前缀（否则会打进客户端产物）。
 */
import { getEnv, parseLogin } from "@/utils/github";

export type ContributionDay = {
  /** YYYY-MM-DD（UTC，与 GitHub 一致） */
  date: string;
  /** 当日贡献数 */
  count: number;
  /** 0-4 强度等级（NONE → 0，FIRST..FOURTH_QUARTILE → 1..4） */
  level: 0 | 1 | 2 | 3 | 4;
};

export type ContributionCalendarData = {
  /** GitHub 账号 */
  login: string;
  /** 过去一年贡献总数 */
  totalContributions: number;
  /** 每列一周（周一 → 周日）、每行一天，补位日期为 null */
  weeks: Array<Array<ContributionDay | null>>;
  /** 月份标签：{ 标签, 所在列索引 } */
  monthLabels: Array<{ label: string; column: number }>;
};

const LEVEL_MAP: Record<string, ContributionDay["level"]> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

type GraphQLResponse = {
  data?: {
    user?: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
          weeks: Array<{
            contributionDays: Array<{
              date: string;
              contributionCount: number;
              contributionLevel: string;
            }>;
          }>;
        };
      };
    };
  };
};

const addDays = (date: Date, days: number): Date => {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
};

const toISODate = (date: Date): string => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

/** 账号解析：从 `PUBLIC_SOCIAL_GITHUB` 提取，缺失或非法时返回 null。 */
const resolveLogin = (): string | null =>
  parseLogin(getEnv("PUBLIC_SOCIAL_GITHUB"));

/**
 * 构建日期范围：结束为今天，起始为「今天 − 363 天」（共 364 天），
 * 与 /ai-usage 热力图完全一致；列的对齐交给调用处的「周一起始补空位」。
 */
const buildDateRange = (): { from: Date; today: Date } => {
  const now = new Date();
  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  return { from: addDays(today, -363), today };
};

const fetchContributionCalendar = async (
  login: string
): Promise<GraphQLResponse["data"] | null> => {
  const token = getEnv("GITHUB_TOKEN");
  if (!token) return null;

  const now = new Date();
  const { from } = buildDateRange();
  const query = `query ($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
  }
}`;

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "margin-blog",
    },
    body: JSON.stringify({
      query,
      variables: {
        login,
        from: from.toISOString(),
        to: now.toISOString(),
      },
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) return null;

  const json = (await response.json()) as GraphQLResponse;
  if (!json.data?.user?.contributionsCollection?.contributionCalendar) {
    return null;
  }
  return json.data;
};

/** 返回用户一整年贡献日历；无 Token / 解析失败 / 网络异常时返回 null。 */
export const getContributionCalendar =
  async (): Promise<ContributionCalendarData | null> => {
    const login = resolveLogin();
    if (!login) return null;

    try {
      const data = await fetchContributionCalendar(login);
      if (!data) return null;

      const { from, today } = buildDateRange();
      const calendar = data.user?.contributionsCollection.contributionCalendar;
      if (!calendar) return null;

      // 先按日期拍平，避免依赖 GitHub 返回的周数组下标（与本地补位后的列不一定对应）
      const dayMap = new Map<
        string,
        { count: number; level: ContributionDay["level"] }
      >();
      for (const week of calendar.weeks) {
        for (const day of week.contributionDays) {
          dayMap.set(day.date, {
            count: day.contributionCount,
            level: LEVEL_MAP[day.contributionLevel] ?? 0,
          });
        }
      }

      // 周一起始：首日不足一周时在前面补空位（与 /ai-usage 热力图同款对齐）
      const leading = (from.getUTCDay() + 6) % 7;
      const cells: Array<ContributionDay | null> = Array.from(
        { length: leading },
        () => null
      );
      for (let offset = 0; ; offset++) {
        const date = addDays(from, offset);
        if (date.getTime() > today.getTime()) break;
        const iso = toISODate(date);
        const raw = dayMap.get(iso);
        cells.push(
          raw ? { date: iso, count: raw.count, level: raw.level } : null
        );
      }
      while (cells.length % 7 !== 0) cells.push(null);

      const weeks: Array<Array<ContributionDay | null>> = [];
      for (let index = 0; index < cells.length; index += 7) {
        weeks.push(cells.slice(index, index + 7));
      }

      // 月份标签：每列首个有效日期所在月份变化时打一个（与 /ai-usage 热力图一致）
      const monthLabels: Array<{ label: string; column: number }> = [];
      weeks.forEach((week, column) => {
        const day = week.find((cell): cell is ContributionDay => cell !== null);
        if (!day) return;
        const month = Number(day.date.slice(5, 7));
        const prevDay = weeks[column - 1]?.find(
          (cell): cell is ContributionDay => cell !== null
        );
        const prevMonth = prevDay ? Number(prevDay.date.slice(5, 7)) : null;
        if (column === 0 || month !== prevMonth) {
          monthLabels.push({ label: `${month}月`, column });
        }
      });

      return {
        login,
        totalContributions: calendar.totalContributions,
        weeks,
        monthLabels,
      };
    } catch {
      return null; // 网络异常回退，构建不中断
    }
  };
