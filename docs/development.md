# 开发与技术架构

> 本文是 Margin 项目 AI 协作文档之一，总纲与核心原则见根目录 [AGENTS.md](../AGENTS.md)。
> 涉及技术栈、架构、目录结构与开发命令；改代码、动构建或依赖前先读本文。

# Tech Stack

- Astro 7（SSG 静态生成），使用 `astro:content`、`astro:transitions`（View Transitions + hover 预取）、`astro:env`、本地字体 API；Markdown 插件通过 `markdown.processor: unified({...})`（来自 `@astrojs/markdown-remark`）接入，不再使用已废弃的 `markdown.remarkPlugins` / `rehypePlugins`
- TypeScript 6，配置为 `astro/tsconfigs/strict`
- Tailwind CSS 4（CSS-first 模式）：`@import "tailwindcss"` + `@theme inline`，通过 `@tailwindcss/vite` 插件接入
- `@tailwindcss/typography`（`app-prose` 文章排版）
- `@astrojs/mdx`：MDX 内容支持，`extendMarkdownConfig: true`
- 内容集合：`astro:content` + glob loader（`blog`、`galleries`、`moments` 三个集合，schema 在 `src/content.config.ts`）
- 代码高亮：Shiki（Astro 内置，双主题） + `@shikijs/transformers` + 自定义 `transformerFileName`
- 搜索：Pagefind 1.6（构建期生成索引） + `@pagefind/default-ui`（弹窗 / 搜索页 / 文章列表三处）
- 动态 OG 图：Satori + `@resvg/resvg-js`（帖子 / 站点 / 标签 / AI 用量四类模板）
- SEO：`@astrojs/sitemap`、`@astrojs/rss`、Layout 内 JSON-LD / OpenGraph / Twitter meta
- 工具库：dayjs（utc/timezone 插件）、slugify、lodash.kebabcase；Markdown 插件 `remarkRemoveTocMarker` / `remarkLinkCard` / `remarkMusic` / `remarkVideo` 与 `rehypeExternalLinks`（全部在 `astro.config.ts` 的 `markdown.processor` 注册，项目未使用 `remark-toc` / `remark-collapse`）
- 包管理 pnpm；ESLint（`no-console` 为 error）+ Prettier（astro / tailwind 插件）
- 站点 `src/` 无 React / Vue 等框架组件，全部组件为 Astro Component（`apps/weapp/` 小程序子项目为 Taro + React 工程，见其 `apps/weapp/AGENTS.md`）

# Architecture

- 布局三层：`Layout.astro`（唯一根布局：head / SEO / 主题初始化 / 全局 backdrop / 全局 SearchModal）→ `Main` / `PostDetails` / `AboutLayout` → 各页面。新页面必须经过 `Layout`。
- 页面全部在 `src/pages` 静态生成：文章 `/posts/<slug>/`、画廊 `/galleries/<slug>/`、标签 `/tags/<tag>/`、分页 `/posts/2/`、友链 `/friends`、朋友圈 `/moments`、AI 用量 `/ai-usage` 等；端点另有 `rss.xml`、`robots.txt`、`og.png`、`version.json`、`comment-titles.json` 与 `api/`。
- 内容与代码分离：文章/画廊在 `src/data`，schema 在 `src/content.config.ts`，路由不感知具体内容文件。
- 工具函数集中在 `src/utils`（排序 / 过滤 / slug / 路径 / OG / 阅读时间 / 音频 store）。
- 客户端脚本默认写在 Astro 组件 `<script>` 内，统一模式：`astro:page-load` 初始化 + `AbortController` 清理 + 防重复绑定（View Transitions 兼容）。**已知例外**：`src/pages/galleries/[gallery].astro`、`src/components/GalleryEmbed.astro`、`PostLightbox`、`MomentLightbox`、`Header.astro` 与 `src/scripts/theme.ts` 挂在 `astro:after-swap` 上（画廊灯箱沿用该事件，其余需在新 DOM 上重算状态），见 `docs/pitfalls.md`。
- 全局配置在 `src/config.ts` 的 `SITE`（含所有功能开关）；社交链接与「编辑本文」URL 来自环境变量 `PUBLIC_*`，禁止硬编码。
- 搜索链路：`pnpm build` 时 `pagefind --site dist` → 拷贝到 `public/pagefind` → 浏览器端 PagefindUI 消费。
- 灯箱：`src/components/Lightbox.astro` 是四处（文章正文 / 瞬间 / 画廊详情 / 画廊内嵌）共用的 dialog 外壳与样式，元素 id 统一为 `<id>-{counter,img,stage,caption,zoom-in,zoom-out,reset,rotate,close,prev,next}`，画廊内嵌另用 `data-lb-*` 区分同页多实例；开合、换图、键盘与滚动锁仍在各调用方的脚本里，新增灯箱不要再复制一份 dialog。
- 图片变体档位：`astro.config.ts` 的 `image.breakpoints = [640, 800, 1200, 1600]` 决定正文内联图的 srcset（卡片 / 画廊 / 瞬间各自用 `widths` 指定）。导出层 `src/utils/export/images.ts` 的 `TIERS` 必须 ⊆ 这些档位，否则每张图会多出一批变体；新增档位时两侧同步改。
- 排序口径：站点列表（`getSortedPosts`）按 `modDatetime ?? pubDatetime` 降序（最近更新优先）；导出层按 `pubDatetime` 降序，这是 api-contract D40 给小程序的列表契约。文章页「上一篇 / 下一篇」沿用站点顺序，因此相邻关系可能与小程序不一致——改任一侧都要按「关联项目」规则先评估。
- 加性可选字段（导出层 → 小程序端）：`PostMeta.series`（文章系列名），**未写 `series` 的文章不带该键**，老客户端忽略未知键、不涉 `schemaVersion` 变更；画廊单图元数据 `photos[].alt / name` 已在「P2-04」那一轮下发（`asset`/`alt`/`name` 三键）。新增此类字段一律走「有值才写」的加性口径，并在 `apps/weapp/docs/api-contract.md` 同步登记。
- 构建后资源整理：`scripts/prune-assets.mjs` 先把 `dist/_astro` 中字节完全相同的图片变体合并成一份并改写 dist 内的引用，再删除仍然没有任何引用的图片（eager glob 为取宽高而落盘的原图等）。两段合计可回收约 114MB（产物 358MB → 194MB）；只碰「字节相同」与「无引用」的文件，若发现引用了不存在的图片会直接报错退出。

# 关联项目（Ecosystem）

小程序阅读端（微信小程序，Taro + React）随本仓维护于 `apps/weapp/`（2026-12-21 以 git subtree 全历史并入，原独立仓库已删除）。它通过线上静态 JSON 消费本站内容，两端构建互不依赖；契约文件为 `apps/weapp/docs/api-contract.md`（本仓代码注释中的 api-contract §N 均指向它）。依赖隔离：apps/weapp 有自己的 `pnpm-workspace.yaml` / lockfile（`trustPolicy: off`，决策 D76），根 workspace 不收编；版本统一走根 release-it（v2.2.0 起两端同版本，D100）。

评论链路已并入本仓库（原独立评论仓 margin-comments 已于 2026-12-11 迁移并废弃）：评论数据存放在本仓库 Discussions 的 **Announcements** 分类（giscus `mapping: pathname`，Discussion 标题即页面 canonical 路径），嵌入域名白名单在根目录 `giscus.json`，评论邮件通知在 `.github/workflows/giscus-comment-notification.yml` + `scripts/giscus-notify/`。

| 触点 | margin 侧 | 对方 |
| --- | --- | --- |
| 导出管线（构建期） | `src/utils/export/`（9 个模块；类型定义 `export/types.ts` 与 api-contract 一一对应） | apps/weapp 拉取导出产物展示全量内容 |
| 站点配置端点 | `src/pages/api/v1/site.json.ts`（api-contract §2，构建期落盘静态 JSON） | apps/weapp |
| 评论标题映射 | `src/pages/comment-titles.json.ts` → 部署后 `https://www.baiwumm.com/comment-titles.json`（仅博客、与列表/详情同口径过滤草稿与定时文） | 本仓 `scripts/giscus-notify/send-email.js`（邮件通知 Action）查真实标题（discussion.title 只有 path） |
| Markdown 插件 | `remarkVideo.ts` / `remarkMusic.ts` / `remarkLinkCard.ts` / `music.ts` | 插件本体与小程序导出层共用同一解析实现 |
| 免责声明文案 | `src/pages/disclaimer.astro` | 与小程序端 pagesB/disclaimer 同文案逐句对齐（端上自指词除外） |

**同步规则**：凡改动上述触点的数据形态（schema、字段、排序口径、图片格式清单、URL 形态），必须先评估小程序端（apps/weapp）是否需要同步改动，评估结论写进交付说明；对齐锚点是 api-contract 的分节号（§2 / §6 等）与 `export/builders.ts` 顶部注释。评论链路相关的改动则须同步检查 `giscus.json` / `Comments.astro` / `comment-titles.json.ts` / `send-email.js` 四处的口径一致性（见 docs/pitfalls.md）。

# Directory Structure

只列出重要目录：

```
src/
  config.ts            # SITE 全局配置与功能开关（改站点行为先看这里）
  content.config.ts    # blog / galleries / moments 集合的 Zod schema
  constants.ts         # 社交链接、分享链接（URL 来自 env）
  assets/              # 字体（woff2/ttf，由 astro.config.ts 注册）、SVG 图标、logo
  data/blog/           # 文章 .md / .mdx（扁平文件或 <slug>/index.md 目录均可）
  data/galleries/      # 每个画廊一个文件夹：index.md + 图片
  layouts/             # Layout / Main / PostDetails / AboutLayout
  pages/               # 路由页面与端点（含 moments/、friends、ai-usage、api/）
  components/          # 可复用 Astro 组件
  styles/              # global.css（tokens / 搜索样式）、typography.css（app-prose）、hero-aurora.css（Aurora hero）
  utils/               # 内容处理、OG 生成、音频 store、小程序导出管线（export/）、工具
  scripts/theme.ts     # 主题切换逻辑
public/                # 静态资源（favicon / og / audio）；pagefind 生成物不入库
apps/weapp/            # 微信小程序阅读端（Taro + React；嵌套 workspace 独立依赖，AGENTS.md 见该目录）
astro.config.ts        # 站点 / 集成 / Markdown / Shiki / 字体 / env schema
edgeone.json           # EdgeOne Makers 边缘规则（重定向 / CORS；部署时复制进 dist 并剥离 outputDirectory）
```

# 部署与边缘规则

- 托管：EdgeOne Makers（GitHub Actions 构建后经 `@edgeone/makers` CLI 直接上传发布，平台侧零构建，见 `.github/workflows/ci.yml` 的 deploy-edgeone job）；构建产物 `dist/`，纯静态无服务端渲染。
- `edgeone.json` 放在**项目根目录**（不是 `public/`），JSON 不支持注释，规则动机在此记录：
  - 根目录这份的 `outputDirectory` 是 Git 集成时代的语义，仅作保留；ci.yml 复制进 `dist/` 时**必须剥掉该字段**——Upload 类型项目平台侧会按它 lstat 内层目录，产物根目录没有内层 `dist/` 会直接部署失败（ENOENT，2026-12-29 实际踩过）。
  - `/giscus/*` → `Access-Control-Allow-Origin: *`：giscus 自定义主题 CSS 需被 giscus.com 跨域加载。**这条必须显式配**——Makers 不读旧的 `public/_headers`，缺这个头评论主题会直接失效。
  - `/_astro/*` 的长缓存**不用自己写**：Makers 对内容哈希资源默认给 `Cache-Control: public,max-age=31536000,immutable`。HTML / JSON 则维持 `public,max-age=0,must-revalidate` + ETag，符合 api-contract §7，不要给它们加长缓存。
- 规范域名是 **www**：`SITE.website = https://www.baiwumm.com/`，canonical / sitemap / RSS / 动态 OG 全部由它生成。裸域 `baiwumm.com` 只做 301 入口，不承载内容 URL。
- 裸域重定向：`redirects` 用 `$host` → `$wwwhost`（301，仅对自定义域名生效）。生效前提是 Makers 域名管理里 `baiwumm.com` 与 `www.baiwumm.com` **都**已添加并配好证书。
- 导出层的 D19「裸域改写为 www」（`export/builders.ts` 的 `finalizeData` + `base.ts` 的 `assertUrls` 断言）继续保留，作为历史正文里手写裸链的兜底。
- AI 用量数据与 `/projects` 同一模式：构建期回源（`src/utils/aiUsage.ts`），没有定时任务；构建环境需配 `TOKEN_USAGE_ORIGIN` 与 `TOKEN_USAGE_PAGE_TOKEN`，未配置或拉取失败时回退到仓库里的 `src/data/ai-usage.json`。

# Development Commands

- 安装依赖：`pnpm install`
- 环境变量：真源是 Infisical 项目 `margin`（环境 `prod`），本机不保留 `.env`；新机器三步与 project id 见根 `AGENTS.md` 的「密钥」节
- 开发：`pnpm run dev` 或 `pnpm run dev:secrets`（注入密钥；localhost:4321，搜索索引需先 build 一次）
- 构建：`pnpm run build`（= `astro check` + `astro build` + `node scripts/prune-assets.mjs` + `pagefind --site dist` + 拷贝索引到 `public/pagefind`）；本机用 `pnpm run build:secrets`（注入密钥后跑同一条），自检 `pnpm secrets:check`
- 预览：`pnpm run preview`
- 类型同步：`pnpm run sync`（`astro sync`）
- Lint：`pnpm run lint`
- 单测：`pnpm test`（`node:test`，无需构建；覆盖纯函数与指令解析）
- 产物巡检：`pnpm run build && pnpm run test:dist`（校验 manifest / buildId / 裸域 / ogImage / 体积预算）
- Format 检查 / 格式化：`pnpm run format:check` / `pnpm run format`
- 直接调用 Astro CLI：`pnpm run astro`
- 图片压缩：`pnpm images`（全量幂等，有收益才回写；pre-commit 对暂存图片自动执行，`--check` 干跑用于 CI）
- 启用 git 钩子：`pnpm hooks`（`core.hooksPath` → `scripts/githooks`，克隆后执行一次）

注意：`format` 会格式化整个项目，日常改动不要整仓执行，只格式化改动的文件。

- 换行符约定：全仓 LF。根目录 `.gitattributes`（`* text=auto eol=lf`）覆盖 Windows 的 `core.autocrlf`，保证检出后 `format:check` 可通过；不要删除或放宽该文件，也不要把行尾改回 CRLF。
- JSX 表达式块内不要写 HTML 注释 `<!-- -->`（babel 无法解析，会导致 prettier 报错并污染同进程后续文件的解析），使用 `{/* */}`。
