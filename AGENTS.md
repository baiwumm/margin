# Agent Instructions

## 优先级与冲突裁决

`用户当前明确指令 > docs/requirements.md > 本文件（AGENTS.md） > docs/ 其它专题文档 > 项目现有代码 > 框架官方文档`

需求、文档与代码冲突时，停下说明冲突点与可选方案，等用户拍板后再改，不静默替用户决定。

## 任务路由（动手前必读）

| 任务场景                                       | 必读文档                                                                                            |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 开工前确认当前里程碑、范围边界与验收点         | `docs/roadmap.md`（§1 当前位置 + §3 对应小节）                                                      |
| 代码、UI、配置改动                             | `docs/requirements.md` + `docs/architecture.md` 对应章节                                            |
| Astro 页面 / 组件 / 脚本 / 样式改动            | `.agents/skills/astro-margin-conventions/SKILL.md` + `.agents/skills/astro-best-practices/SKILL.md` |
| 删减功能、调整需求边界                         | `docs/requirements.md`（§4「明确不做」+ §6.2 删减清单）                                             |
| 颜色、字号、圆角、阴影、间距、外观、动效       | `docs/ui-spec.md`                                                                                   |
| 新建/修改内容、生成元数据、图片命名            | `docs/content.md`                                                                                   |
| 新建页面、改布局、客户端脚本                   | `docs/architecture.md` §3–§6                                                                        |
| 导出端点、`src/lib/export/`、`api-contract.md` | `docs/api-contract.md` + `docs/architecture.md` §8                                                  |
| 测试、构建门禁、排查 CI 失败                   | `docs/testing.md` + `docs/development.md`                                                           |
| 写提交信息                                     | `.agents/skills/ai-commit-trailer/SKILL.md` + `docs/release.md` §1                                  |
| 发版、部署、回滚、评论、`edgeone.json`         | `docs/release.md` + `docs/launch-runbook.md`                                                        |

## 命令

| 用途                              | 命令                                                                                                                                            |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 开发（注入 Infisical 密钥）       | `pnpm dev:secrets`（普通预览 `pnpm dev`）                                                                                                       |
| 本地构建                          | `pnpm build`（串联 `clean-search → astro check → astro build → prune-assets → pagefind → 拷回 public/pagefind`）；带密钥用 `pnpm build:secrets` |
| 类型检查                          | `pnpm check`                                                                                                                                    |
| Lint / 格式检查                   | `pnpm lint` / `pnpm format:check`                                                                                                               |
| 单元测试 / 产物巡检（先 build）   | `pnpm test` / `pnpm test:dist`                                                                                                                  |
| 全量门禁                          | `pnpm verify`（`lint → format:check → test → build → test:dist`）                                                                               |
| 图片压缩（增换 `src/content` 图） | `pnpm images`（`--check` 为干跑校验）                                                                                                           |
| 密钥自检                          | `pnpm secrets:check`（校验必需密钥已设置，不打印值）                                                                                            |
| 安装 Git 钩子                     | `pnpm hooks`（把 `core.hooksPath` 指向 `scripts/githooks`，`pnpm install` 自动执行）                                                            |

- 文件级检查：`pnpm exec eslint <path>`、`pnpm exec prettier --check <path>`；只格式化本次改动的文件。
- 阶段判定与门禁：
  - 完整代码阶段（当前，roadmap M5 起；当前里程碑见 `docs/roadmap.md` §1，规则见 `docs/requirements.md` §3.1）：提交前跑 `pnpm verify`；仅改文档跑 `pnpm lint && pnpm format:check` 与文档相对链接检查；新增 `src/content` 图片时按需运行 `pnpm images`；CI 部署 job 只允许 `github.event_name == 'push' && github.ref == 'refs/heads/main'`（见 `docs/testing.md`）。
  - 纯文档阶段（仓库无 `package.json`）：不执行 `pnpm` 命令、不装依赖，只做 Markdown 格式、文档相对链接与 `git diff --check` 门禁。
- 密钥：真源为 Infisical 项目 `margin`（环境 `prod`），CLI 带 `--env prod` 与非密钥 `--projectId`；不写进仓库、聊天或日志。

## 硬规则

- 所有 Astro 代码（页面、组件、布局、客户端脚本与样式）的生成与修改，必须遵循项目内技能 [astro-margin-conventions](.agents/skills/astro-margin-conventions/SKILL.md)（本项目规范）与 [astro-best-practices](.agents/skills/astro-best-practices/SKILL.md)（Astro 通用最佳实践）；与需求或文档冲突时，以 `docs/requirements.md`、本文件与 `docs/` 专题文档为准。
- 需求变更先回写 `docs/requirements.md` 再改代码，同步核对 §4「明确不做」。
- 按 `docs/roadmap.md` 的里程碑顺序推进：每个里程碑收到用户明确指令才开工，完成后停在验收点逐条汇报验收项，不跨里程碑预做；新依赖只在对应里程碑安装。
- 组件用 `.astro`；样式 token 用 CSS 变量 + `color-mix()`；图标统一用 `<Icon name>` 构建期内联渲染（Lucide 本地数据包 + `src/assets/icons/` 品牌自定义 SVG）；全局字体统一 Maple Mono CN（`public/fonts/maple-mono-cn/` 子集），不擅自改回宋体/无衬线。
- 过渡显式列属性并引用 `--dur-*` / `--ease-*`；悬停位移包在 `@media (hover: hover)` 内。
- 页面只用 `MainLayout` / `PostLayout` / `AboutLayout`（后两者包 `MainLayout`，根 `Layout` 仅由前者引用）。
- 客户端脚本统一用 `lifecycle.ts` 的 `onPageLoad` + `signal` 清理。
- 删减模块按 `docs/requirements.md` §6.2 删文件与引用并原地改文档；不留布尔开关死代码或死链（未建路由按 `requirements.md` §3.1 省略 `href`，路由在对应里程碑落地时直接绑回 `path` 并删除阶段脚手架）。
- 社交/编辑 URL 读 `env.ts` 的 `PUBLIC_*`，站名读 `site.ts`，导航读 `navigation.ts`，不硬编码。
- 禁留 `console` 调试；注释解释「为什么」，不复述代码。
- 框架 API 以 `node_modules` 内 `.d.ts` 和官方文档为准；Markdown 插件用 `markdown.processor: unified(...)`。
- 界面文案、日期时区与导航菜单文案用中文（主导航「文章 / 项目 / 关于」），主导航与移动菜单项在文字左侧配对应图标（读 `navigation.ts` 的 `icon` 字段）；全局不放快捷键说明面板或页脚快捷键按钮。
- 最小改动，不重构无关文件；只格式化改动文件（`pnpm exec prettier --write <文件>`）。
- 文档只写当下规则，不写日期或变更历史；改规则原地更新真源文档。

## 提交与分支红线

- **分支形态**：`refactor/design` 是孤儿分支（无父提交、与 `main` 无共同祖先）；禁止 merge / rebase `main` 或复制其代码。
- **提交信息**：中文 Conventional Commits（`类型(scope): 描述`）；先读项目内置 [ai-commit-trailer](.agents/skills/ai-commit-trailer/SKILL.md) 与 [docs/release.md](docs/release.md) §1。
- **trailer 校验**：消息文件用仓库内 `normalize.mjs` 跑 `fix --write` 和 `check --strict --require-assisted-by`，均退出码 `0` 才 `git commit -F`。
- **署名红线**：AI 提交必带 `Assisted-by: 宿主:模型`（纯人工不加，校验跑 `check --strict`）；无官方邮箱的宿主只写 `Assisted-by`，严禁编造邮箱或冒用同名个人号，模型名不猜测。
- **提交门禁**：完整代码阶段（当前）跑 `pnpm verify`（仅改文档跑 `pnpm lint && pnpm format:check`）；纯文档阶段跑 Markdown 格式、文档链接检查与 `git diff --cached --check`，细则见 `docs/release.md` §1。
- **推送本分支**：允许 `git push origin refactor/design`（用户限定只本地提交时除外）；不得触发线上部署（CI 部署仅限 `main`）。
- **`main` 红线**：全部开发完成、验收通过且用户明确指令后，才可合并或推送到 `main`；严禁擅自向 `main` 推送或提合入 PR。
- **发版**：合入 `main` 后按 `docs/release.md` 与 `docs/launch-runbook.md` 发版（初始 `0.1.0`，首次正式版 `v1.0.0`）。
