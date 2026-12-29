# Project Overview

Margin（原 Devosfera）：基于 AstroPaper 深度二次开发的个人博客（纯静态站点，作者：白雾茫茫丶，域名：https://baiwumm.com）。项目定位是「个人技术博客 + 图片画廊」，当前主要目标是在保持静态生成、页面性能与既有视觉体系（终端/赛博朋克风格、玻璃拟态、Aurora 光效）的前提下，持续扩展和维护博客内容、画廊、全局搜索、SEO 与 OG 图等既有能力，不做架构性重写。微信小程序阅读端（`apps/weapp/`）随本仓维护（2026-12-21 并入）。

关键事实：提交历史较短（版本 tag 自 `v1.1.0` 起，可回退）、站点侧无自动化测试（小程序侧 `apps/weapp` 有 vitest）；CI 有四个——手动触发的发版 workflow（`.github/workflows/release.yml`：站点 + 小程序双预检，release-it 自动完成版本号（v2.2.0 起两端统一）、CHANGELOG、tag 与 GitHub Release 发布，不负责部署）、push/PR 触发的 lint + build 校验 workflow（`.github/workflows/ci.yml`；push 时额外构建带密钥生产产物并直传 EdgeOne Makers 发布，平台侧零构建）、图片压缩校验 workflow（`.github/workflows/image-check.yml`，兜底 pre-commit 钩子）与小程序校验 workflow（`.github/workflows/weapp-ci.yml`，仅 apps/weapp/** 变更触发）；改动质量依赖 `astro check` + 构建与人工验证。本项目处于「先理解、后修改」的长期 AI 协作模式。

# 修改原则

1. **先理解再动手**：读目标文件及其调用方，用 `rg` 确认调用关系与数据流，再修改。
2. **优先复用**：查找项目中是否已存在类似实现；优先复用现有组件、工具和设计模式。
3. **最小改动**：优先局部补丁，不重构无关代码，不顺便「优化」，不整仓格式化；发现无关可改进点只记录不修改。
4. **地基与总架构**：`astro.config.ts`、`content.config.ts`、`Layout.astro`、`src/config.ts` 与整体架构不随意修改；确需改动时必须先说明理由并验证全站。
5. **向前兼容**：不删除现有功能与配置开关；新行为默认关闭，或默认值保持不变。
6. **依赖**：确有必要再新增 / 升级，且必须先在交付说明中列明、由用户决定。已批例外：`pinyin-pro`（devDependency，仅 `src/utils/export/` 导出管线构建期使用）。
7. **关联子项目**：`apps/weapp/`（微信小程序阅读端）随本仓维护（2026-12-21 以 git subtree 全历史并入，原独立仓库已删除）；改动若触碰被其消费的数据形态或接口（`src/utils/export/` 导出产物、`src/pages/api/v1/site.json.ts`、与导出层共用的 Markdown 插件等），必须先评估小程序端是否需要同步改动，并把评估结论写进交付说明。契约以 `apps/weapp/docs/api-contract.md` 为准（触点清单见 docs/development.md「关联项目」）。评论链路（Discussions + `giscus.json` + 通知 Action）已并入本仓库（2026-12-11 自 margin-comments 迁移），不涉及跨仓契约，但须保持 `Comments.astro` / `comment-titles.json.ts` / `send-email.js` / `giscus.json` 四处口径一致。

# AI Workflow

1. **理解需求**：明确要改什么、影响哪些页面与内容。
2. **检查与复用**：读目标文件及其调用方并寻找现有实现，按修改原则 1–3 执行。
3. **制定最小修改方案**：列出改动点、影响面与验证方式后再动手。
4. **修改**：只改必要文件，遵循本文件与 `docs/` 相关文档的全部约定。
5. **检查（本步骤完成判据）**：`pnpm run build`（含 `astro check`）退出码为 0；需要密钥的构建用 `pnpm run build:secrets`（本机不保留 `.env`，见「密钥」节）；`pnpm run lint` 与 `pnpm run format:check` 也必须退出码 0（CI 三项全跑，本地漏跑 format:check 会让 CI 红，2026-12-29 实际踩过），全部通过才算完成。**改动 `apps/weapp/**` 时另跑其五道检查**（在该目录内：`pnpm lint` / `pnpm typecheck` / `pnpm test` / `pnpm build:weapp` / `pnpm test:dist`）。
6. **总结**：说明改了什么、依赖项、验证结果与遗留事项。

# 提交规范

- 提交信息使用 Conventional Commits 格式，描述中文优先；其余规则见 [docs/release.md](docs/release.md)。
- **AI 参与的提交必须带 trailer**：正文后空一行，追加连续的 trailer 块。`Co-authored-by` 只写产品名与 registry 邮箱（GitHub 只解析这一行），模型名只进 `Assisted-by` 的 `host:model`；纯人工改动不加 trailer。
- trailer 的身份、写法与校验流程一律以 `ai-commit-trailer` skill 为唯一规范：按实际运行本次会话的 Agent 匹配 `references/agents.json`，不得照抄其它产品。
- 提交前把信息存成文件（建议 `.git/COMMIT_TRAILER_MSG`），运行该 skill 的 `node "$SKILL_DIR/scripts/normalize.mjs" check --message <文件>`（`SKILL_DIR` 为该 skill 目录），exit 0 才算通过；`fix --message <文件> --write` 可自动归位。不要改写已推送的历史。

# 密钥

环境变量真源是 Infisical 项目 `margin`（环境 `prod`），本机不保留 `.env`。

每台新机器（`.infisical.yaml` 已 gitignore，绑定不随仓库同步）：

```bash
npm i -g @infisical/cli
infisical login                                        # 交互式，必须本人执行
infisical init --project-id e4fc7f27-9bcc-4e48-b0a2-bcc236c40ab3
pnpm secrets:check                                     # 自检：必需键全部 set
```

构建要读 `GITHUB_TOKEN` / `TOKEN_USAGE_*`，所以一律 `pnpm dev:secrets` / `pnpm build:secrets`；其余命令前置 `infisical run --env prod --`（`--env` 默认是 `dev`，漏写会静默取错环境）。`pnpm lint` / `test` 不读 env，照旧直接跑。密钥不得进仓库、聊天、日志。CI（ci.yml）用 Infisical 服务令牌注入同一组密钥：GitHub Secret `INFISICAL_SERVICE_TOKEN` 在 workflow 里映射为 CLI 实际识别的 `INFISICAL_TOKEN`（CLI 不认 `INFISICAL_SERVICE_TOKEN` 这个名字，2026-12-29 实测）；轮换密钥只动 Infisical，CI 侧无需改。

# 文档索引（docs/）

本文件只保留总纲与最高频规则；专题规范按需阅读，**做对应类型的任务前必须先读对应文档**：

| 文档 | 内容 | 什么时候读 |
| --- | --- | --- |
| [docs/development.md](docs/development.md) | 技术栈、架构、目录结构、开发命令 | 改代码、动构建/依赖、排查构建问题前 |
| [docs/content.md](docs/content.md) | 内容系统、创作规范、文章 Metadata 规则、成文后去 AI 味 | 创建或修改文章 / 画廊、生成 title / description / tags、文章成文后 |
| [docs/ui-guidelines.md](docs/ui-guidelines.md) | 组件、样式、性能、代码规范 | 改 UI、写组件或客户端脚本前 |
| [docs/release.md](docs/release.md) | 提交规则、AI trailer、推送纪律、一键发版（`RELEASE_TOKEN` 前置条件 / 四段预检 / 发版后核对 / 本地应急） | 提交代码、执行发版前 |
| [docs/pitfalls.md](docs/pitfalls.md) | 已知陷阱与隐式约定 | **任何修改前扫一遍**，避免重复踩坑 |
| [docs/galleries.md](docs/galleries.md) | 画廊功能完整技术文档 | 深入定制或排查画廊功能时 |
| [apps/weapp/AGENTS.md](apps/weapp/AGENTS.md) | 小程序子项目规则（命令 / 冻结面 / WXSS 硬约束；配套文档在 apps/weapp/docs/） | 改 apps/weapp 前必读 |

# 核心红线速览

以下规则违反代价最高，始终生效（细节见对应专题文档）：

- 全站只用中文：内容、元信息、日期一律中文；提交信息也是中文优先。**例外**：导航等界面术语保留英文（Posts / About / Projects / Friends / Archives / Galleries / Moments / Search），属双语视觉语言，勿将其「中文化」；新增界面文案仍优先中文（→ docs/content.md、docs/release.md）。
- 不硬编码个人数据：社交链接、编辑 URL 一律走 `PUBLIC_*` 环境变量（→ docs/content.md）。
- 新增依赖前先按修改原则 6 征得同意；不引入 React / Vue 等框架组件、不引入新 UI / 图标库，全部组件保持 Astro Component（→ docs/development.md、docs/ui-guidelines.md）。**作用域 = 站点（仓库根 `src/`）**：`apps/weapp/` 小程序子项目是 Taro + React 工程，不受本条约束。
- 调试用的 `console.log` 交付前删除干净（ESLint `no-console` 为 error）（→ docs/ui-guidelines.md）。
- 新页面必须经过 `Layout.astro`；客户端脚本默认遵循「`astro:page-load` 初始化 + `AbortController` 清理 + 幂等防重复」，已知例外见 `docs/pitfalls.md`（→ docs/development.md）。
- 创作内容时 AI 负责生成 title / description / tags、按规范命名文章与图片文件，且新增 / 替换图片必须先压缩（`pnpm images`；pre-commit 自动执行、CI 兜底）（→ docs/content.md）。
- 搜索索引只在 build 后存在：改动正文结构或 Pagefind 标记后必须跑 `pnpm run build` 验证（→ docs/pitfalls.md）。
- 涉及样式 / 交互的改动，人工验证 light / dark 双主题与移动端表现（→ docs/ui-guidelines.md）。
- **`git push` 必须先得到用户明确指令**：push main 会经 GitHub Actions 构建并直传 EdgeOne Makers，直接发布线上（2026-12-29 迁移后平台侧零构建、不再消耗构建额度）。本地 commit 可自由做，但不得自行推送、也不得为「验证一下」排空提交或试发版（→ docs/release.md 推送纪律）。
