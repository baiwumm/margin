# Agent Instructions

## 优先级与冲突裁决

`用户当前明确指令 > docs/requirements.md > 本文件（AGENTS.md） > docs/ 其它专题文档 > 项目现有代码 > 框架官方文档`

需求、文档与既有代码互相冲突时：停下，明确指出冲突点，给出可选方案，等用户拍板后再改；不静默替用户做决定。

## 任务路由（做对应任务前必读）

| 任务类型                                                                  | 动手前必读                                                      |
| ------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 任何代码、UI、配置改动                                                    | `docs/architecture.md` 对应章节 + `docs/requirements.md`        |
| 删减或调整功能模块、改需求边界                                            | `docs/requirements.md`（§4「明确不做」+ §6.2 模块删减清单）     |
| 改颜色、字号、圆角、阴影、间距、组件外观、交互、动画                      | `docs/ui-spec.md`（编码级 token 与状态对照表）                  |
| 新建或修改文章 / 画廊 / 瞬间、生成 title / description / tags、重命名图片 | `docs/content.md`                                               |
| 新建页面、改布局、改客户端脚本                                            | `docs/architecture.md` §3–§6                                    |
| 动导出端点、`src/lib/export/` 或 `docs/api-contract.md`                   | `docs/api-contract.md`（逐字段契约）+ `docs/architecture.md` §8 |
| 写测试、跑构建门禁、排查构建或 CI 失败                                    | `docs/testing.md`、`docs/development.md`                        |
| 提交代码、发版、部署、回滚、改评论或 `edgeone.json`                       | `docs/release.md`、`docs/launch-runbook.md`                     |

## 命令

| 用途                                                  | 命令                                                                                                                                                     |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 开发（注入 Infisical `prod` 密钥）                    | `pnpm dev:secrets`（普通预览可用 `pnpm dev`）                                                                                                            |
| 完整构建（`astro check` + SSG + 图片整理 + Pagefind） | 本地 `pnpm build:secrets`；CI 的非 `main` 构建裸跑 `pnpm build`、CI 生产构建用 `infisical run --env prod ... -- pnpm build` 包裹（见 `docs/testing.md`） |
| 类型检查（窄检查优先）                                | `pnpm check`                                                                                                                                             |
| Lint / 格式检查（文件级优先）                         | `pnpm exec eslint <path>` / `pnpm exec prettier --check <path>`                                                                                          |
| 全量 Lint / 格式检查                                  | `pnpm lint` / `pnpm format:check`                                                                                                                        |
| 单元测试                                              | `pnpm test`                                                                                                                                              |
| 产物契约巡检（需先 build）                            | `pnpm test:dist`                                                                                                                                         |
| 一条命令跑全部门禁（代码实现阶段）                    | `pnpm verify`                                                                                                                                            |
| 图片压缩（新增 / 替换图片后必跑）                     | `pnpm images`                                                                                                                                            |

当前处于**纯文档阶段**：仓库没有 `package.json` 与 `src/`，上表 `pnpm` 命令暂不适用，也不得为跑命令而提前创建 `package.json` 或安装依赖；文档提交前按下方「提交与分支红线」做格式与链接检查。

密钥：真源为 Infisical 项目 `margin`（环境 `prod`）。`infisical` CLI 调本地命令时带 `--env prod`（缺省是 `dev` 会取错环境）。密钥只从环境读取，不写进仓库、聊天或日志。

## 硬规则

- 需求与边界以 `docs/requirements.md` 为真源；需求变更先回写该文档再改代码，每轮变更同步核对「明确不做」清单。
- 所有组件用 Astro Component（`.astro`），样式 token 用 CSS 变量 + `color-mix()`；图标用 `src/assets/icons/` 下的内联 SVG。
- 过渡属性显式列出（`transform`、`opacity`、`clip-path` 与小面积颜色属性），曲线和时长引用 `--dur-*` / `--ease-*`；悬停位移包在 `@media (hover: hover)` 内。
- 页面一律使用 `MainLayout`、`PostLayout` 或 `AboutLayout`（根 `Layout` 只由 `MainLayout` 直接引用，`PostLayout` 与 `AboutLayout` 内部包 `MainLayout`）；客户端交互脚本统一用 `src/scripts/client/lifecycle.ts` 的 `onPageLoad` + `signal` 清理。
- 删减功能模块按 `docs/requirements.md` §6.2 删减清单同步删除路由、组件、配置、schema、导出与测试引用并原地更新文档；不靠常驻布尔开关囤积死代码，不留指向已删路由的链接。
- 社交链接、编辑 URL 从 `src/config/env.ts` 读 `PUBLIC_*` 环境变量；作者与站名常量来自 `src/config/site.ts`；导航项来自 `src/config/navigation.ts`。
- 调试输出走项目约定的 logger 或开发期显式 `console.info` 临时调试后删净（ESLint `no-console` 为 error）；代码注释解释「为什么」，不复述代码本身。
- 框架 API、配置键与集成选项以 `node_modules` 内随版本安装的 `.d.ts` 与官方文档为准；Markdown 插件注册用 `markdown.processor: unified(...)`。
- 内容与界面文案用中文（日期、时区同为中文）；主导航术语保留英文（`Posts` / `Projects` / `Galleries` / `About`）。
- 最小改动：只改任务需要的文件，不顺手重构无关模块；整仓格式化用 `pnpm exec prettier --write <改动文件列表>`，只对改动文件跑。
- 文档只写当下事实与规则，不写日期、变更历史或版本演进叙述；改规则时原地更新对应真源文档。

## 提交与分支红线

- 本重构分支固定为 `refactor/design`：独立孤儿分支（无父提交、与 `main` 无共同提交祖先），不从 `main` 继承或合并代码，也不把 `main` merge / rebase 进本分支。
- 提交信息用中文 Conventional Commits（`类型(scope): 描述`）。AI 参与的提交按 `ai-commit-trailer` skill 处理 trailer：注册表中有官方身份的写 `Co-authored-by` 与 `Assisted-by`；未注册且无可确认归属官方邮箱的宿主只写 `Assisted-by: 宿主:模型`（严禁编造邮箱或拿同名个人号凑数），并用 `node <SKILL_DIR>/scripts/normalize.mjs check --require-assisted-by` 校验退出码 `0`。
- **提交与推送权限**：
  - 本地 `commit`：纯文档阶段（仓库无 `package.json`）先做 Markdown 格式检查、文档相对链接检查与 `git diff --cached --check`；进入代码阶段后先跑 `pnpm verify`（仅改文档可跑 `pnpm lint && pnpm format:check`）。
  - 推送 `refactor/design`：允许 `git push origin refactor/design` 推送到远端同名分支用于备份与协作；若用户明确限定某次只本地提交，则以当次指令为准。推送该分支**不得**触发生产部署（CI 部署 job 必须限定 `github.event_name == 'push' && github.ref == 'refs/heads/main'`）。
  - **合并与上线红线**：禁止向 `main` 推送、禁止本地把 `refactor/design` 合入 `main`、禁止发起未经用户批准合入 `main` 的 PR。必须等**全部功能开发完成、全部验收标准通过**，并收到用户明确指令后，才可合并或切换到 `main`（合入 `main` 并 push 会触发 CI 直传 EdgeOne Makers 上线生产）。
- 发版走 `gh workflow run release.yml`（细则见 `docs/release.md`）；初始版本 `0.1.0`，首次正式发布指定 `v1.0.0`，发版前核对 `docs/launch-runbook.md`（发版只在变更已合入 `main` 后适用）。
