# Margin · 边白

> 页边的白，留给代码与思考。

白雾茫茫丶的个人博客（`https://www.baiwumm.com`）。以长文阅读为中心的个人技术博客，默认功能基线包含文章、标签、归档、画廊、项目、友链、瞬间与关于页，采用「暖纸」视觉体系（纸底、宋体标题、无衬线正文、朱红朱批强调色、版心 + 页边栏）。

## 当前阶段与分支约定

- 本仓库当前处于**纯文档阶段**：只维护需求、视觉与工程规范文档以及基础品牌资产（`public/avatar.png`）和仓库配置，**不含 `package.json`、`src/` 或构建产物，不进行代码开发**。
- 当前分支为 **`refactor/design`**，是从零开始的独立孤儿分支（无父提交、与 `main` 无共同提交历史，完全不基于 `main`）。
- `refactor/design` 允许本地提交并推送到远端同名分支（`git push origin refactor/design`），用于远端备份与后续开发；推送该分支**不触发生产部署**。
- 未经全部功能开发完成、验收通过和用户明确指令，**禁止合并或推送到 `main`**。合并或切换到 `main` 只在全部开发验收完成并由用户拍板后进行。

## 特性（默认功能基线）

以下特性为已对齐的默认基线；作者后续可按需删减部分功能模块，删减范围与联动清理规则见 [docs/requirements.md](docs/requirements.md) §6.2，删减时直接移除对应代码与文档条目，不在仓库里留关闭态死代码。

- **暖纸视觉与版心页边布局**：宋体标题 + 系统无衬线正文 + 等宽元信息注记；固定朱红强调色，浅色暖纸 / 深色暖咖啡双主题。
- **状态统一动效体系**：时长与曲线统一 token，只动 `transform` / `opacity`，跟手可打断，完整支持系统「减少动态效果」与触屏无粘滞悬停。
- **Astro 纯静态构建**：Content Layer 内容集合、MDX、Shiki 双主题代码高亮、链接卡 / 音乐卡 / 视频卡指令、系列与相关阅读。
- **搜索与 SEO**：构建期 Pagefind 索引 + 全局 `⌘K` 弹窗与 `/search` 页；canonical、Open Graph、JSON-LD、Sitemap、动态 OG（Satori + resvg）、RSS（含 XSL 美化）。
- **图片画廊与灯箱**：构建期图片优化，原生 `<dialog>` 统一灯箱（缩放 / 旋转 / 手势 / 键盘）。
- **Giscus 评论**：基于 GitHub Discussions 的零后端评论，深浅主题自动同步与评论邮件通知。
- **静态 JSON 内容契约**：13 个 `/api/v1/*` 构建期静态 JSON 端点，供小程序阅读端按冻结契约消费（若后续确认废弃小程序阅读端契约，按 [docs/requirements.md](docs/requirements.md) §6.2 整组清理）。

## 技术栈（规划基线）

Astro 7（SSG）· TypeScript（strict）· Tailwind CSS 4（CSS-first）· MDX · Shiki · Pagefind · Satori + resvg · Giscus · pnpm · Infisical · EdgeOne Makers。

## 快速开始（代码脚手架落地后执行）

当前纯文档阶段没有 `package.json`，**不要执行 `pnpm install` 或启动构建命令**。进入代码实现阶段后需要 Node `24` LTS（`>=24`）与 pnpm（版本以 `package.json` 的 `packageManager` 字段为准）。环境变量真源为 Infisical（项目 `margin`、环境 `prod`），本机不存放 `.env`（说明见 [docs/development.md](docs/development.md)）。

```bash
pnpm install
pnpm dev:secrets       # 注入 prod 密钥启动开发服务器（localhost:4321）
```

未配置 Infisical 也可直接 `pnpm dev` 启动预览（社交链接与 Giscus 因缺少环境变量自动隐藏）。

## 构建与检查（代码实现阶段）

```bash
pnpm build:secrets     # astro check + 静态构建 + 图片去重整理 + Pagefind 索引
pnpm preview           # 本地预览生产构建产物
pnpm verify            # 完整门禁：lint → format:check → test → build → test:dist
```

## 文档导航

| 文档                                             | 内容                                                                          |
| ------------------------------------------------ | ----------------------------------------------------------------------------- |
| [AGENTS.md](AGENTS.md)                           | AI 协作者入口：优先级链、任务路由指针、命令与硬规则                           |
| [docs/requirements.md](docs/requirements.md)     | 需求与范围唯一真源：定位、决策清单、页面清单、模块删减清单、契约与验收标准    |
| [docs/ui-spec.md](docs/ui-spec.md)               | 编码级 UI 与动效规范：色彩、字体、间距、组件基准、状态变化曲线与减少动态      |
| [docs/architecture.md](docs/architecture.md)     | 技术栈、目录结构、布局与生命周期机制、契约与勿推翻设计                        |
| [docs/api-contract.md](docs/api-contract.md)     | 小程序 JSON 逐字段类型契约、Block AST、AssetRef、检索索引与破坏性变更并存流程 |
| [docs/development.md](docs/development.md)       | 本地环境、Infisical 密钥、构建管线、外部数据与 Markdown 扩展语法              |
| [docs/content.md](docs/content.md)               | 内容模型、文件与图片命名、图片压缩、Metadata 规则与去 AI 味                   |
| [docs/testing.md](docs/testing.md)               | 单元测试与产物契约测试、门禁、人工走查清单                                    |
| [docs/release.md](docs/release.md)               | 提交规范、AI trailer、分支与推送纪律、一键发版与本地应急发版                  |
| [docs/launch-runbook.md](docs/launch-runbook.md) | EdgeOne 部署、凭证清单、冒烟验证、回滚与评论数据连续性                        |

仓库还在 `.agents/skills/ai-commit-trailer/` 内置了 `ai-commit-trailer` 第三方技能（[SKILL.md](.agents/skills/ai-commit-trailer/SKILL.md)，含注册表与 `normalize.mjs` 校验脚本，随仓分发、零 npm 依赖，不依赖全局安装）。所有提交必须遵循它的 trailer 规则并通过其 `--strict` 校验，细则见 [AGENTS.md](AGENTS.md)「提交与分支红线」与 [docs/release.md](docs/release.md) §1。

## License

MIT
