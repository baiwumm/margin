# Margin · 边白

> 页边的白，留给代码与思考。

白雾茫茫丶的个人博客（`https://www.baiwumm.com`）。以长文阅读为中心的个人技术博客，当前功能范围包含文章、标签、归档、项目、关于页、站内搜索与内容声明（图片画廊、瞬间与友链模块已按需求删减），采用「暖纸」视觉体系（纸底、Maple Mono CN 全局字体、朱红朱批强调色、版心 + 页边栏）。

## 当前阶段与分支约定

- 本仓库当前处于**完整代码阶段**（roadmap M5 起）：首页、`/posts/` 文章列表与 `/p/<slug>/` 文章详情（含 Markdown/Shiki、页边栏目录、代码复制、阅读模式、图片灯箱、上下篇与相关阅读）、`/tags/` 标签云、`/tags/<tag>/` 单标签分页页、`/archives/` 归档时间线、`/projects/` 项目页（构建期 GitHub 数据）、`/about/` 关于页、`/search/` 搜索页、`/disclaimer/` 内容声明页与 404 页已落地，`⌘K` 搜索弹窗与 `/search/` 共用构建期 Pagefind 索引；动态 OG（`/og.png`、文章与标签 OG）、`/rss.xml`、`/robots.txt`、`/version.json` 已生成；`pnpm build` 为完整串联链，`pnpm test:dist` 与 `pnpm verify` 为强制门禁；评论已接入（Giscus，`/p/<slug>/` 评论区），导出契约待后续里程碑。开发顺序、各里程碑的范围边界、验收点与待拍板事项见 [docs/roadmap.md](docs/roadmap.md)，阶段边界见 [docs/requirements.md](docs/requirements.md) §3.1。
- 当前分支为 **`refactor/design`**，是从零开始的独立孤儿分支（无父提交、与 `main` 无共同提交历史，完全不基于 `main`）。
- 模块范围：图片画廊、瞬间与友链已去掉；`weappApi` 小程序静态 JSON 契约保留，导出层是否接入由用户在 Web 端全部完成并上线后再讨论（roadmap M9）。
- `refactor/design` 允许本地提交并推送到远端同名分支（`git push origin refactor/design`），用于远端备份与后续开发；推送该分支**不触发生产部署**。
- 未经全部功能开发完成、验收通过和用户明确指令，**禁止合并或推送到 `main`**。合并或切换到 `main` 只在全部开发验收完成并由用户拍板后进行。

## 特性（目标默认功能基线）

以下特性为完整首版的目标基线；**当前已落地文章闭环、标签与归档、正文扩展与媒体卡、项目、关于、站内搜索、对外可见性（动态 OG / RSS / robots / 内容声明 / 404）与评论（Giscus）**，其余特性按后续里程碑实现。作者后续可按需删减部分功能模块，删减范围与联动清理规则见 [docs/requirements.md](docs/requirements.md) §6.2，删减时直接移除对应代码与文档条目，不在仓库里留关闭态死代码。

- **暖纸视觉与版心页边布局**：全局自托管 Maple Mono CN 字体（按 unicode-range 分片加载）+ 朱红强调；固定朱红强调色，浅色暖纸 / 深色暖咖啡双主题。
- **状态统一动效体系**：时长与曲线统一 token，只动 `transform` / `opacity`，跟手可打断，完整支持系统「减少动态效果」与触屏无粘滞悬停。
- **Astro 纯静态构建**：Content Layer 内容集合、MDX、Shiki 双主题代码高亮、链接卡 / 音乐卡 / 视频卡指令、系列与相关阅读。
- **搜索与 SEO**：构建期 Pagefind 索引 + 全局 `⌘K` 弹窗与 `/search` 页；canonical、Open Graph、JSON-LD、Sitemap、动态 OG（Satori + resvg）、RSS（含 XSL 美化）。
- **正文图片与灯箱**：构建期图片优化，原生 `<dialog>` 统一灯箱（缩放 / 旋转 / 手势 / 键盘）。
- **Giscus 评论**：基于 GitHub Discussions 的零后端评论，深浅主题自动同步与评论邮件通知。
- **静态 JSON 内容契约**：13 个 `/api/v1/*` 构建期静态 JSON 端点，供小程序阅读端按冻结契约消费（若后续确认废弃小程序阅读端契约，按 [docs/requirements.md](docs/requirements.md) §6.2 整组清理）。

## 技术栈（目标基线）

Astro 7（SSG）· TypeScript（strict）· Tailwind CSS 4（CSS-first）· pnpm · Node 24；MDX、Pagefind、Satori + resvg 与 @astrojs/rss 已接入，Giscus 评论与 release-it 发版链均已接入，不预装未用依赖。

## 快速开始（完整代码阶段）

需要 Node `24` LTS（`>=24`）与 pnpm（`package.json` 的 `packageManager` 固定精确版本）。首页与文章页读取 `src/content/blog/` 的真实 Markdown 内容；社交圆钮读取 Infisical `prod` 环境的 `PUBLIC_SOCIAL_*`（未配置时按规范隐藏），本机已登录 Infisical 可运行 `pnpm dev:secrets`（脚本显式带 `--env prod` 与非密钥项目 ID，不创建本地 `.env`）。

```bash
pnpm install
pnpm dev            # 本地开发预览（localhost:4321）
pnpm dev:secrets    # 注入 Infisical prod 公开环境变量预览
```

## 检查与构建（完整代码阶段）

```bash
pnpm check          # astro check 类型检查
pnpm lint           # ESLint（含 no-console）
pnpm format:check   # Prettier 检查
pnpm test           # 阅读时长、选文、文章排序等纯函数单测
pnpm build          # clean-search → astro check → astro build → prune-assets → pagefind → 拷回 public/pagefind
pnpm og:fonts       # 重裁 OG 字体子集到 src/assets/fonts/og/（需本机 fonttools；产物入库）
pnpm test:dist      # 构建产物契约测试（先 pnpm build）
pnpm verify         # lint → format:check → test → build → test:dist
pnpm preview        # 本地预览生产构建产物
```

当前完整代码阶段的门禁为 `pnpm verify`（`lint → format:check → test → build → test:dist`），细则见 [docs/testing.md](docs/testing.md) 与 [docs/release.md](docs/release.md) §1；当前阶段不合并、不推送 `main`。

## 文档导航

| 文档                                             | 内容                                                                          |
| ------------------------------------------------ | ----------------------------------------------------------------------------- |
| [AGENTS.md](AGENTS.md)                           | AI 协作者入口：优先级链、任务路由指针、命令与硬规则                           |
| [docs/requirements.md](docs/requirements.md)     | 需求与范围唯一真源：定位、决策清单、页面清单、模块删减清单、契约与验收标准    |
| [docs/roadmap.md](docs/roadmap.md)               | 开发顺序与里程碑：当前位置、各里程碑的范围边界、产出、验收点与待拍板事项      |
| [docs/ui-spec.md](docs/ui-spec.md)               | 编码级 UI 与动效规范：色彩、字体、间距、组件基准、状态变化曲线与减少动态      |
| [docs/architecture.md](docs/architecture.md)     | 技术栈、目录结构、布局与生命周期机制、契约与勿推翻设计                        |
| [docs/api-contract.md](docs/api-contract.md)     | 小程序 JSON 逐字段类型契约、Block AST、AssetRef、检索索引与破坏性变更并存流程 |
| [docs/development.md](docs/development.md)       | 本地环境、Infisical 密钥、构建管线、外部数据与 Markdown 扩展语法              |
| [docs/content.md](docs/content.md)               | 内容模型、文件与图片命名、图片压缩、Metadata 规则与去 AI 味                   |
| [docs/testing.md](docs/testing.md)               | 单元测试与产物契约测试、门禁、人工走查清单                                    |
| [docs/release.md](docs/release.md)               | 提交规范、AI trailer、分支与推送纪律、一键发版与本地应急发版                  |
| [docs/launch-runbook.md](docs/launch-runbook.md) | EdgeOne 部署、凭证清单、冒烟验证、回滚与评论数据连续性                        |

仓库还在 `.agents/skills/` 内置了 `ai-commit-trailer` 第三方技能（[SKILL.md](.agents/skills/ai-commit-trailer/SKILL.md)，含注册表与 `normalize.mjs` 校验脚本，随仓分发、零 npm 依赖，不依赖全局安装）与两个 Astro 技能：`astro-best-practices`（第三方 Astro 通用最佳实践，来源与哈希记录在 [skills-lock.json](skills-lock.json)）和 `astro-margin-conventions`（[SKILL.md](.agents/skills/astro-margin-conventions/SKILL.md)，本项目 Astro 代码规范）。所有 Astro 代码生成与修改都必须遵循这两个 Astro 技能，所有提交必须遵循 `ai-commit-trailer` 的 trailer 规则并通过其 `--strict` 校验，细则见 [AGENTS.md](AGENTS.md)「硬规则」与 [docs/release.md](docs/release.md) §1。

## License

MIT
