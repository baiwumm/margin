/**
 * GitHub 构建期共享工具（projectStats.ts / githubContributions.ts 使用）。
 */

export { getEnv } from "@/config";

/** 解析 GitHub 链接（个人主页或仓库 URL）中的账号。 */
export const parseLogin = (url: string): string | null => {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "github.com") return null;
    const parts = parsed.pathname.split("/").filter(Boolean);
    return parts[0] ? parts[0] : null;
  } catch {
    return null;
  }
};
