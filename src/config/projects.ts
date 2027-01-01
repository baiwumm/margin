/** 项目仓库所属的 GitHub 账号；仓库链接与构建期 GitHub REST 请求都由它拼出。 */
export const GITHUB_OWNER = "baiwumm";

export interface ProjectConfig {
  /** GitHub 仓库名（与仓库严格同名、区分大小写）。 */
  name: string;
  /** npm 包链接（API 拿不到，手动配置）。 */
  npmUrl?: string;
  /** 是否置顶（featured 排在网格最前）。 */
  featured?: boolean;
}

export const PROJECTS: readonly ProjectConfig[] = [
  {
    name: "token-usage",
    npmUrl: "https://www.npmjs.com/package/tokenusage-cli",
    featured: true,
  },
  { name: "better-admin", featured: true },
  {
    name: "theme-switch-animation",
    npmUrl: "https://www.npmjs.com/package/theme-switch-animation",
    featured: true,
  },
  { name: "daily-trending" },
  { name: "EasyAPI" },
  { name: "better-nav" },
  {
    name: "vue3-okr-tree",
    npmUrl: "https://www.npmjs.com/package/vue3-okr-tree",
  },
  {
    name: "react-okr-tree",
    npmUrl: "https://www.npmjs.com/package/react-okr-tree",
  },
  { name: "free-for-dev-zh" },
];

export function projectRepoUrl(name: string): string {
  return `https://github.com/${GITHUB_OWNER}/${name}`;
}
