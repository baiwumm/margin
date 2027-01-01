import { GITHUB_TOKEN } from "astro:env/server";
import {
  GITHUB_OWNER,
  PROJECTS,
  projectRepoUrl,
  type ProjectConfig,
} from "../../config/projects.ts";

/** GitHub 官方语言色（github-linguist 的常见语言）；未收录时由卡片回退到主题弱化色。 */
const GITHUB_LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Vue: "#41b883",
  HTML: "#e34c26",
  CSS: "#663399",
  SCSS: "#c6538c",
  Less: "#1d365d",
  Astro: "#ff5a03",
  MDX: "#fcb32c",
  Markdown: "#083fa1",
  Shell: "#89e051",
  Bash: "#89e051",
  Python: "#3572a5",
  Go: "#00add8",
  Rust: "#dea584",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  PHP: "#4f5d95",
  Ruby: "#701516",
  Swift: "#f05138",
  Kotlin: "#a97bff",
  Dart: "#00b4ab",
  "Objective-C": "#438eff",
  Lua: "#000080",
  Zig: "#ec915c",
  Dockerfile: "#384d54",
  PowerShell: "#012456",
  Nix: "#7e7eff",
  Svelte: "#ff3e00",
  Pug: "#a86454",
  Handlebars: "#f7931e",
};

const GITHUB_API_TIMEOUT_MS = 8_000;

interface GithubRepoPayload {
  description?: string | null;
  language?: string | null;
  stargazers_count?: number;
  forks_count?: number;
  topics?: string[];
}

export interface ProjectView {
  name: string;
  repoUrl: string;
  npmUrl?: string;
  featured: boolean;
  description: string | null;
  language: string | null;
  languageColor: string | null;
  stars: number | null;
  forks: number | null;
  topics: string[];
}

function toProjectView(
  config: ProjectConfig,
  repo: GithubRepoPayload | null,
): ProjectView {
  const language =
    typeof repo?.language === "string" && repo.language.length > 0
      ? repo.language
      : null;
  const description =
    typeof repo?.description === "string" && repo.description.trim().length > 0
      ? repo.description.trim()
      : null;
  const topics = Array.isArray(repo?.topics)
    ? repo.topics.filter(
        (topic): topic is string =>
          typeof topic === "string" && topic.length > 0,
      )
    : [];

  return {
    name: config.name,
    repoUrl: projectRepoUrl(config.name),
    npmUrl: config.npmUrl,
    featured: Boolean(config.featured),
    description,
    language,
    languageColor: language ? (GITHUB_LANGUAGE_COLORS[language] ?? null) : null,
    stars:
      typeof repo?.stargazers_count === "number" ? repo.stargazers_count : null,
    forks: typeof repo?.forks_count === "number" ? repo.forks_count : null,
    topics,
  };
}

async function fetchRepo(
  name: string,
  token: string,
): Promise<GithubRepoPayload | null> {
  try {
    const response = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(GITHUB_OWNER)}/${encodeURIComponent(name)}`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${token}`,
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "margin-blog-build",
        },
        signal: AbortSignal.timeout(GITHUB_API_TIMEOUT_MS),
      },
    );
    if (!response.ok) return null;
    const payload = (await response.json()) as GithubRepoPayload;
    return payload && typeof payload === "object" ? payload : null;
  } catch {
    // 超时、网络异常与限流都按降级处理：不渲染该仓库的 GitHub 数据，不阻断构建。
    return null;
  }
}

function sortProjects(projects: ProjectView[]): ProjectView[] {
  return projects
    .map((project, index) => ({ project, index }))
    .sort(
      (a, b) =>
        Number(b.project.featured) - Number(a.project.featured) ||
        a.index - b.index,
    )
    .map(({ project }) => project);
}

async function loadProjects(): Promise<ProjectView[]> {
  const token = typeof GITHUB_TOKEN === "string" ? GITHUB_TOKEN.trim() : "";
  if (!token) {
    // 无 token 时不发请求，直接按配置顺序输出降级卡片。
    return sortProjects(PROJECTS.map((config) => toProjectView(config, null)));
  }

  const repos = await Promise.all(
    PROJECTS.map((config) => fetchRepo(config.name, token)),
  );
  return sortProjects(
    PROJECTS.map((config, index) =>
      toProjectView(config, repos[index] ?? null),
    ),
  );
}

let cachedProjects: Promise<ProjectView[]> | null = null;

/** 构建期组装项目卡数据：featured 优先，其余按配置书写顺序。 */
export function getProjects(): Promise<ProjectView[]> {
  if (!cachedProjects) cachedProjects = loadProjects();
  return cachedProjects;
}
