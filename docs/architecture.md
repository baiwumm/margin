# 工程架构与目录结构（architecture.md）

> 本文定义技术栈、目录划分、模块边界、客户端生命周期机制与「勿推翻」的承重设计。
> 修改目录职责、内容模型字段或导出契约前，必须先读本文与 [requirements.md](requirements.md)。

## 1. 技术栈与版本基线

| 层            | 选型                                                                                                                                  | 版本基线                                                                      | 说明                                                                                                                               |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 框架          | **Astro**（纯 SSG 静态构建）                                                                                                          | `^7.5.5`                                                                      | 使用 Content Layer API（`glob` loader）、`astro:transitions` 的 `ClientRouter`、`astro:assets` 本地 `<Image>`                      |
| UI 组件       | **Astro Component**（`.astro`）                                                                                                       | —                                                                             | 站点 `src/` 下只有 `.astro` 与纯 TS DOM 脚本；不使用 React / Vue / Svelte 组件，不引入 UI 库与图标库                               |
| 样式          | **Tailwind CSS 4**（CSS-first）                                                                                                       | `^4.3.5`（配 `@tailwindcss/vite` 与 `@tailwindcss/typography`）               | 设计 token 集中在 `src/styles/tokens.css`，Tailwind 通过 `@theme inline` 映射；组件不写裸 hex                                      |
| 内容          | `astro:content` + `zod`                                                                                                               | 随 Astro                                                                      | 默认三个集合：`blog`、`galleries`、`moments`（删减集合时按 `requirements.md` §6.2 同步清理）；MDX 用 `@astrojs/mdx`（`^8.2`）      |
| Markdown 处理 | `markdown.processor: unified({...})`（来自 `@astrojs/markdown-remark`）                                                               | `^7.4`                                                                        | 插件注册统一通过 `markdown.processor: unified(...)`，插件文件放 `src/lib/markdown/`                                                |
| 代码高亮      | Shiki（Astro 内置双主题）+ `@shikijs/transformers`                                                                                    | `^4.8`                                                                        | `defaultColor: false`，深浅色由 CSS 变量控制，底色对齐暖纸                                                                         |
| 搜索          | **Pagefind**（仅 JS API，不用 `@pagefind/default-ui`）                                                                                | `1.6`                                                                         | 构建后生成索引（`dist/pagefind`）；浏览器端经 `src/lib/search/pagefind.ts` 按需 `import(/* @vite-ignore */ ...)` 加载，不进首屏 JS |
| 动态 OG       | `satori` + `@resvg/resvg-js`                                                                                                          | `^0.67` / `^2.6`                                                              | 构建期静态生成站点 / 文章 / 标签 OG                                                                                                |
| SEO / 订阅    | `@astrojs/sitemap`、`@astrojs/rss`                                                                                                    | `^3.7` / `^4.0`                                                               | 自动过滤草稿与 `noindex` 页面；路由文件删减后自动不再生成对应 sitemap 项                                                           |
| 图片处理      | `sharp`                                                                                                                               | `^0.35`                                                                       | Astro 图片服务与导出层平均色 / 压缩脚本使用                                                                                        |
| 检索拼音      | `pinyin-pro`（仅构建期导出层使用）                                                                                                    | 实现期 lockfile 锁定                                                          | 只用于生成小程序 `search/titles.json` 的拼音检索串，不进浏览器包（无 `weappApi` 契约时随导出层移除）                               |
| 语言与类型    | TypeScript strict（`astro/tsconfigs/strict`）+ `@astrojs/check`                                                                       | TypeScript `^6.0.3`（满足 `@astrojs/check` peer 声明 `^5.0.0 \|\| ^6.0.0`）   | 框架 API 一律以 `node_modules` 内随安装版本的 `.d.ts` 与官方文档为准，禁止凭训练记忆猜 API                                         |
| 代码质量      | ESLint（flat config，`eslint-plugin-astro`，`no-console: error`）+ Prettier（`prettier-plugin-astro`、`prettier-plugin-tailwindcss`） | 与 `package.json` 锁定版本一致                                                | 提交前钩子 + CI 全量检查                                                                                                           |
| 包管理        | **pnpm**（`packageManager` 字段固定精确版本）                                                                                         | `pnpm@12`                                                                     | `allowBuilds` / `onlyBuiltDependencies` 只放行 `esbuild`、`sharp` 等确有原生构建的包                                               |
| 测试          | 内置 `node:test`（纯函数单测，命令 `node --test --experimental-strip-types`）+ 构建产物契约测试脚本                                   | Node `24` LTS（`engines.node >= 24`，原生 type stripping 无需额外 TS 加载器） | 零额外测试框架依赖；产物契约测试对 `dist/` 直接断言                                                                                |

## 2. 目录结构

所有文件各归其位，按「领域 / 职责」分层，不按「文件类型大杂烩」堆放。

```text
margin/
├─ public/                        # 原样拷贝到 dist 根目录的静态资源
│  ├─ avatar.png                  # 作者头像（固定路径 /avatar.png）
│  ├─ favicon.svg                 # 静态 favicon（SVG 内 prefers-color-scheme 双主题烤色）
│  ├─ apple-touch-icon.png        # iOS 主屏图标（不透明深底）
│  ├─ logo.png                    # 仅 JSON-LD publisher.logo 使用
│  ├─ icp.png / gongan.png        # 页脚备案图标
│  ├─ rss.xsl                     # RSS 美化样式（色值镜像 tokens.css）
│  ├─ giscus/                     # Giscus 自定义主题 CSS（giscus-light.css / giscus-dark.css）
│  ├─ audio/ / videos/            # 正文音乐卡 / ::video 引用的本地媒体（视频按 <语义短名>/out.mp4 + .jpg 放子目录）
│  └─ brand-logos/                # 正文中引用到的第三方品牌小图标（本地 SVG）
│
├─ scripts/                       # Node 构建与维护脚本（不进浏览器包）
│  ├─ clean-search.mjs            # 构建第 0 步：删除旧 public/pagefind，防止旧分片残留（搜索模块专属）
│  ├─ compress-images.mjs         # 图片压缩管线（无参处理图片；--check 干跑只校验不写入）
│  ├─ prune-assets.mjs            # 构建后图片去重与无引用变体清理（断链断言）
│  ├─ fetch-media-cache.mjs       # 开发期联网补全音乐 / B 站元数据缓存（构建期绝不运行；媒体指令模块专属）
│  ├─ check-env.mjs               # Infisical 必需密钥自检（只打印 set/unset，绝不打印值）
│  ├─ giscus-notify/              # 评论邮件通知（独立 package.json：send-email.js、email-template.sample.html；评论模块专属）
│  └─ githooks/pre-commit         # 暂存图片自动压缩 + 格式与 lint 预检
│
├─ src/
│  ├─ content.config.ts           # 内容集合的 glob loader（指向 src/content/）+ zod schema（默认 blog / galleries / moments 三个集合）
│  ├─ content/                    # 纯内容数据
│  │  ├─ blog/                    # 文章：平铺 <slug>.md(x) 或目录式 <slug>/index.md(x) + 正文配图
│  │  ├─ galleries/<slug>/        # 画廊：index.md + 图片（画廊模块专属）
│  │  └─ moments/                 # 瞬间：<id>.md 或 <id>/index.md + 本地图片（瞬间模块专属）
│  │
│  ├─ config/                     # 站点配置唯一真源
│  │  ├─ site.ts                  # SITE 对象：站名、描述、域名、局部展示开关（如 showCoverImages / copyNotice）、时区、备案、分页数、定时提前量
│  │  ├─ env.ts                   # PUBLIC_* 环境变量读取封装
│  │  ├─ navigation.ts            # PRIMARY_NAV、SECONDARY_NAV、FOOTER_NAV、HOME_PORTALS 唯一数据表（只列实际存在的路由）
│  │  ├─ friends.ts               # 友链分组数据（友链模块专属）
│  │  └─ projects.ts              # 开源项目配置（GitHub 仓库名、featured、手动 npmUrl；项目模块专属）
│  │
│  ├─ layouts/                    # 布局分层（只有 MainLayout.astro 直接引用根 Layout.astro，见 §3）
│  │  ├─ Layout.astro             # 唯一根布局：<html>/<head>/<body>、SEO、JSON-LD、FOUC 脚本、ClientRouter、<slot />
│  │  ├─ MainLayout.astro         # 普通页面外壳：Header + 可选 Breadcrumb + Footer + SearchModal + BackToTopButton
│  │  ├─ PostLayout.astro         # 包 MainLayout(wrapMain=false)：页边栏 + 版心（输出唯一 <main id="main-content">）
│  │  └─ AboutLayout.astro        # 包 MainLayout（默认 wrapMain=true）的 About 样式薄封装
│  │
│  ├─ components/                 # 全部按领域分目录，Astro Component
│  │  ├─ layout/                  # Header.astro、Footer.astro、MobileMenu.astro、BackToTopButton.astro、ShortcutsPanel.astro
│  │  ├─ ui/                      # LinkButton.astro、IconButton.astro、Badge.astro、EmptyState.astro、ThemeToggle.astro
│  │  ├─ post/                    # Card.astro（文章通用卡，ui-spec §5 基准）、PostRow.astro、Pagination.astro、Breadcrumb.astro、TableOfContents.astro、RelatedPosts.astro、SeriesNav.astro、ShareLinks.astro、Datetime.astro、ReadMode.astro
│  │  ├─ search/                  # SearchModal.astro（网页 Pagefind 搜索模块专属）
│  │  ├─ media/                   # Lightbox.astro（共用）、GalleryCard.astro、GalleryEmbed.astro、MusicCard.astro、VideoCard.astro
│  │  └─ comments/                # Comments.astro（Giscus 懒加载与主题同步；评论模块专属）
│  │
│  ├─ pages/                      # 路由薄壳：只做数据组装 + 选布局 + 传 props（删减模块时删除对应页面文件，不留空壳）
│  │  ├─ index.astro / about.mdx / projects.astro / friends.astro / search.astro / disclaimer.astro / 404.astro
│  │  ├─ posts/[...page].astro    # 文章分页列表
│  │  ├─ posts/[...slug]/index.astro 与 index.png.ts
│  │  ├─ tags/index.astro、tags/[tag]/[...page].astro、tags/[tag]/og.png.ts
│  │  ├─ archives/index.astro
│  │  ├─ galleries/index.astro、galleries/[gallery].astro
│  │  ├─ moments/index.astro
│  │  ├─ og.png.ts / rss.xml.ts / robots.txt.ts / version.json.ts / comment-titles.json.ts
│  │  └─ api/v1/                  # 13 个静态 JSON 端点薄壳（整体调用 src/lib/export/；整组保留或整体废弃）
│  │
│  ├─ styles/                     # 样式分层（禁止一个大 global.css 塞所有组件样式）
│  │  ├─ tokens.css               # 色彩 / 字体 / 圆角 / 阴影 token（含 light / dark 两套值）
│  │  ├─ motion.css               # --dur-* / --ease-*、View Transitions 规则、减少动态兜底
│  │  ├─ global.css               # Tailwind 入口、@import 上述文件、@theme inline 映射表、base 元素、纸面静态暖色晕
│  │  ├─ prose.css                # .app-prose 正文排版、Shiki 双主题变量映射、代码窗口与复制按钮、details、表格
│  │  └─ media.css                # 音乐卡 / 视频卡样式（由媒体组件按需 import，不进全站首屏 CSS；媒体指令模块专属）
│  │
│  ├─ lib/                        # 纯逻辑与构建期代码（不直接操作 DOM，可在 Node 下单测）
│  │  ├─ content/                 # posts.ts、filterPosts.ts、tags.ts、archives.ts、slug.ts、paths.ts、readingTime.ts、toc.ts、series.ts、related.ts、images.ts（IMAGE_GLOB_EXT）、github.ts
│  │  ├─ seo/                     # canonical.ts、jsonLd.ts、og/（Satori 模板与字体缓存）、rss.ts
│  │  ├─ comments/                # giscus.ts（normalizePathname / toTitleKey；评论模块专属）
│  │  ├─ search/                  # pagefind.ts（客户端 Pagefind 加载器与类型封装；网页搜索模块专属）
│  │  ├─ markdown/                # remarkMusic.ts、remarkVideo.ts、remarkLinkCard.ts、remarkRemoveTocMarker.ts、rehypeExternalLinks.ts、transformerFileName.ts
│  │  │  └─ cache/                # link-tdk-cache.json、music-cache.json、video-cache.json 及 mediaCache.ts 读取器（网页与导出共用，入 git）
│  │  └─ export/                  # 小程序导出层（整组归属 weappApi 契约）：builders.ts、blocks.ts、assets.ts、search.ts、tags.ts、stats.ts、theme.ts、assert.ts、types.ts
│  │
│  ├─ scripts/                    # 浏览器端脚本（纯 TS，无框架）
│  │  ├─ theme.ts                 # 主题读写 / 跟随系统 / meta theme-color / 广播主题变更事件
│  │  └─ client/                  # 浏览器工具模块（见 §5）
│  │     ├─ lifecycle.ts          # onPageLoad(key, init) 单例生命周期与 signal 清理
│  │     ├─ dialog.ts             # 原生 <dialog> 可打断开合、Esc 幂等、transitionend+计时兜底、焦点归还
│  │     ├─ scroll-lock.ts        # lockScroll() / unlockScroll() 引用计数滚动锁
│  │     ├─ copy.ts               # 复制与 COPIED_DURATION=1600 工具
│  │     ├─ scroll.ts             # 尊重减少动态效果的滚动定位
│  │     └─ media.ts              # 全站音乐卡与视频卡互斥播放协调器
│  │
│  └─ assets/
│     ├─ icons/                   # 全部界面 SVG 图标（线性 stroke 1.5–1.8，24×24 viewBox）
│     ├─ logo/                    # 品牌符号与字标 SVG（内联 import 以支持 currentColor）
│     └─ fonts/og/                # OG 图专用字体（Noto Serif SC TTF + Inter TTF，SIL OFL 许可，构建期只读）
│
├─ tests/
│  ├─ unit/                       # node:test 纯函数单测（*.test.ts，相对 import 带 .ts 后缀）
│  ├─ dist/                       # 构建产物契约巡检 contract.mjs（读 dist/ 断言 JSON、HTML、体积、URL）
│  └─ helpers/                    # 测试夹具
├─ astro.config.ts                # site、trailingSlash:"always"、prefetch、mdx、sitemap filter、markdown.processor、shiki、image.breakpoints=[640,800,1200,1600]、env.schema、fonts
├─ eslint.config.js / .prettierrc.mjs / .prettierignore / tsconfig.json
├─ .agents/skills/ai-commit-trailer/ # 项目内置 ai-commit-trailer 技能（SKILL.md、LICENSE、references/、scripts/normalize.mjs，零 npm 依赖）
├─ .release-it.json
├─ edgeone.json                   # EdgeOne Makers 边缘规则（CORS、重定向）
├─ giscus.json                    # Giscus 配置（defaultCommentOrder、origins）
└─ .github/workflows/             # ci.yml、release.yml、image-check.yml、giscus-comment-notification.yml
```

## 3. 布局分层

```
Layout.astro（唯一输出 <html>/<head>/<body> 与 <slot /> 的根布局：SEO、OG、JSON-LD、FOUC 主题脚本、ClientRouter、skip-link；只被 MainLayout 直接 import）
  └─ MainLayout.astro（所有页面的唯一外壳：Header + 可选 Breadcrumb + Footer + SearchModal + 快捷键面板 + BackToTopButton）
       ├─ wrapMain=true（默认）：包 <main id="main-content"> → 用于列表页、标签页、归档页、画廊、瞬间、友链、项目、搜索、免责声明、404、About（经 AboutLayout）
       ├─ AboutLayout.astro：薄封装，内部渲染 <MainLayout>（默认 wrapMain=true），只调 About 正文容器样式
       └─ PostLayout.astro：薄封装，内部渲染 <MainLayout wrapMain={false}>（因此文章页的 <main id="main-content"> 由 PostLayout 自己输出一次，绝不嵌套两层 <main>）
```

- `src/pages/` 下的页面**禁止**直接 import 或渲染 `Layout` / `<Header />` / `<Footer />`，必须经 `MainLayout`、`PostLayout` 或 `AboutLayout`。代码审查时检查：除 `MainLayout.astro` 外没有文件直接 import `Layout.astro`；除 `src/layouts/` 内上述布局文件外不应出现 `import Header` / `import Footer`。删减某个布局（如废弃 About 专用样式后直接用 `MainLayout`）时同步改引用并更新本节。
- `PostLayout` 与 `MainLayout` 是**包含关系而非平级**：`PostLayout` 不自行 import Header/Footer/SearchModal，只渲染 `<MainLayout wrapMain={false}>` 并在默认 slot 里放 `<main id="main-content">`（页边栏 + 版心 + 系列/相关/上下篇 + Comments）。若删减评论模块，则从 `PostLayout` 移除 `Comments` 引用。
- 全局只挂载一次的 UI（`SearchModal`、`BackToTopButton`、快捷键面板）在 `MainLayout.astro` 中声明一次（`MobileMenu` 由 `Header.astro` 内部声明；删减搜索模块后移除 `SearchModal` 与快捷键面板中的搜索条目）。**`transition:persist` 只用在 `Layout.astro` 里的 `<body>` 背景装饰容器上**：`Header` 与 `SearchModal` 等 `<dialog>` 弹层都不做 `transition:persist`——弹层每次换页随新 DOM 重建、由 `astro:before-swap` 清理状态，从根本上避免跨页残留。

## 4. 配置与导航单一事实源

- 站点元信息与局部展示开关（如 `showCoverImages`、`copyNotice`）、分页大小、备案号、时区集中在 `src/config/site.ts` 的 `SITE` 常量；页面级功能模块**不**设常驻 `enabled` 布尔开关把死代码留在仓库里，确定去掉某模块时按 `requirements.md` §6.2 直接删除文件与引用。社交链接与编辑 URL 从 `src/config/env.ts` 读取 `PUBLIC_SOCIAL_GITHUB`、`PUBLIC_SOCIAL_X`、`PUBLIC_SOCIAL_LINKEDIN`、`PUBLIC_SOCIAL_EMAIL` 等，**禁止在 `.astro` 或 `.md` 中硬编码个人社交 URL**（正文内提到项目地址除外）。
- 主导航数组 `PRIMARY_NAV`、次级导航 `SECONDARY_NAV`、页脚导航 `FOOTER_NAV`、首页入口卡 `HOME_PORTALS` 都定义在 `src/config/navigation.ts`；`Header` 桌面导航从 `PRIMARY_NAV` 渲染，`MobileMenu` 渲染 `PRIMARY_NAV` + `SECONDARY_NAV`（默认 Tags / Archives / Friends / Moments），`Footer` 链接列从 `FOOTER_NAV` 渲染，首页「四处走走」卡片区从 `HOME_PORTALS` 渲染。四者都在 `navigation.ts` 这一个文件中定义且**只包含当前存在的路由**；调整入口归属或删减模块只改这一个文件（并同步清理硬编码在非导航组件里的个别链接）。
- 环境变量 schema 在 `astro.config.ts` 的 `env.schema` 中声明为 `optional: true`（未配置时不注入、不报错，对应社交按钮自动隐藏）。

## 5. 客户端脚本与生命周期规范（核心机制）

为了避免单页应用式导航（`ClientRouter`）下最常见的事件重复绑定、监听器泄漏与跨页状态污染，客户端脚本统一走以下机制（封装在 `src/scripts/client/lifecycle.ts`）：

### 5.1 唯一入口 `onPageLoad(init)`

所有组件与页面的交互脚本通过 `onPageLoad(key: string, init: (ctx: PageContext) => void | (() => void))` 注册（`key` 为全站唯一的模块名，如 `"search-modal"`、`"post-card-copy"`，重复传同一 key 时后注册覆盖旧回调而不叠加监听），`ctx` 提供：

- `signal: AbortSignal`：在每次 `astro:before-swap` 时自动 `abort()`。组件里所有 `addEventListener`、自定义 `MutationObserver` / `IntersectionObserver` 都传入或监听这个 `signal`（`observer` 在 `signal` 的 `abort` 回调里 `disconnect()`）。
- `root: Document | HTMLElement`：默认 `document`，可在指定容器内查询。

`lifecycle.ts` 内部保证：在 `window` 上挂一个 Symbol 键的单例注册表（跨 bundle / 跨模块重复 import 都共享同一个 Map 与监听器集合），全局只注册一次 `astro:page-load` 与 `astro:before-swap` 监听。Astro 打包后各 `.astro` 的 `<script>` 模块只执行一次；每次 `astro:page-load` 触发时按 key 遍历注册表执行回调，回调返回的清理函数与 `ctx.signal` 一起存入当前页桶，在下一次 `astro:before-swap` 时统一执行清理并 `abort()` signal。

### 5.2 初始化时机规则

| 场景                                                                      | 挂载事件                                                                                                 | 理由                                                          |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 默认全部 UI 交互（卡片、搜索、复制、TOC、灯箱、评论、菜单）               | `astro:page-load`（经 `onPageLoad`）                                                                     | 换入的新 DOM 已就位、滚动位置已恢复                           |
| 主题防闪色同步                                                            | `astro:before-swap`（写 `event.newDocument.documentElement` 的 `data-theme`）+ `<head>` 内联脚本首屏同步 | 换入的新文档在渲染前必须有正确 `data-theme`，否则会闪一下浅色 |
| 全局弹层强制关闭、滚动锁释放、正在播放的媒体暂停                          | `astro:before-swap`（经 `lifecycle.ts` 统一清理回调）                                                    | 旧页面卸载前释放状态，避免弹层 / 遮罩带到新页面               |
| `transition:persist` 保留的元素（仅限 `Layout` 的 `<body>` 背景装饰容器） | 若容器内挂事件则用事件委托绑定在容器自身（只绑一次）                                                     | 容器跨页面存活；背景装饰纯静态时无需额外监听                  |

**禁止**：散落的 `document.addEventListener("astro:page-load", ...)` 且不清理；禁止 `cloneNode(true)` + `replaceWith` 重绑按钮；禁止在 `setTimeout` 回调里不检查 `signal.aborted` 直接操作 DOM。

### 5.3 模态浮层统一用原生 `<dialog>`（`src/scripts/client/dialog.ts`）

- 搜索弹窗、灯箱、快捷键面板统一用 `<dialog>` 元素 + `.showModal()` / `.close()`，配合 `dialog.ts` 的 `openDialog(dialog, trigger?)` 与 `closeDialog(dialog)`：
  - 打开：记录 `trigger = document.activeElement` → `dialog.showModal()` → `lockScroll()` → 添加 `.is-open` 类播进入过渡（原生 `<dialog>` 自带焦点圈定，**不另外手写 Tab 陷阱代码**，只用 Tab 键在顶层 dialog 内自然循环）。
  - 关闭（拦截 `cancel` 事件，`e.preventDefault()`，统一走 `closeDialog`）：若 `dialog` 已有 `.is-closing` 类则**幂等忽略（直接 return）**——连续按两次 Esc 不会叠加计时、不会重复解锁；否则加 `.is-closing` → 非减少动态时等待 `transitionend` **或** 兜底计时器 `setTimeout(时长 + 50ms)`（任一先触发即清掉另一方）→ 调用 `dialog.close()`。若用户中途又点了触发按钮重新打开，移除 `.is-closing`、清除计时器即可打断退出。
  - 对称收尾：所有滚动锁释放只放在 `dialog` 的 `close` 事件监听器里（并配 `locked` 布尔守卫确保只 `unlockScroll()` 一次）——无论是 `closeDialog` 走完动画、脚本直接调用 `dialog.close()` 还是异常关闭，都会走到同一处释放。关闭后若 `trigger?.isConnected` 则 `trigger.focus()`。
  - **不做全局键盘劫持**：快捷键面板 / 搜索弹窗的快捷键监听挂在 `document` 上时先检查 `document.querySelector('dialog[open]')` 栈顶——如果最顶层打开的 dialog 不是自己，不响应快捷键（例如搜索弹窗开着时按 `r` 不触发阅读模式）。嵌套场景（如灯箱压在搜索弹窗之上）原生 top-layer 保证 Esc 只关闭最顶层的 dialog（原生 `cancel` 只发给 topmost modal dialog），我们的 `closeDialog` 也只处理收到 `cancel` 的那一个实例。
- 滚动锁统一调用 `scroll-lock.ts` 的引用计数 `lockScroll()` / `unlockScroll()`，任何组件不得直接改写 `document.body.style.overflow`。

### 5.4 按需加载媒体脚本

音乐卡与视频卡的播放逻辑**不在 Layout 全局加载**。`MusicCard.astro` / `VideoCard.astro` 各自的 `<script>` 中调用 `onPageLoad` 时先检查 `document.querySelector('[data-music-player]')` / `'[data-video-player]'` 是否存在，存在才动态 `import()` 对应播放器模块。页面没有媒体卡时，产物首屏 JS 不包含播放器代码。

## 6. 内容与路径契约

- 路由尾斜杠：`astro.config.ts` 设 `trailingSlash: "always"`，所有非端点页面 canonical 带尾斜杠（`/posts/<slug>/`），`src/lib/content/paths.ts` 的 `postPath(slug)` 返回**带前导与末尾斜杠**的 `/posts/<slug>/`；站内 `<a href>` 一律调用 `postPath()` 或对应路由 helper，禁止手写无尾斜杠站内链接。
- 内容 slug 来源：`glob` loader 的 `id`（去掉 `.md` / `.mdx` 扩展名与 `/index` 后缀）。既有文章目录名（如随机字符 id 或英文 slug）原样保留，URL 不漂移。
- `image.breakpoints`（`astro.config.ts`）固定为 `[640, 800, 1200, 1600]`；保留 `weappApi` 契约时，导出层 `src/lib/export/assets.ts` 的 `TIERS` 必须满足 `TIERS ⊆ image.breakpoints` 并有一条单元测试断言这一包含关系（废弃 `weappApi` 契约后删除该导出单测；`image.breakpoints` 若网页 `<Image>` 仍用则保留）。
- 图片扩展名清单收敛为一个常量 `IMAGE_GLOB_EXT`（定义在 `src/lib/content/images.ts`，导出为 glob pattern 字符串），`content.config.ts`、各保留页面的 glob 与保留的导出层 glob 全部引用它——**禁止把扩展名清单字符串复制到多个文件里各写一份**。

## 7. 评论链路与 Giscus 契约

### 7.1 Giscus 映射与标题格式（先理解原理）

Giscus 配置 `mapping: "pathname"` 时，**Discussion 的标题（`discussion.title`）不是文章中文标题，而是页面的 pathname 字符串**。例如页面 `https://www.baiwumm.com/posts/abc12345/`，对应的 Discussion 标题就是 `/posts/abc12345/`。`send-email.js` 收到的 `discussion.title` 是路径字符串，所以需要拿它去查一张「路径 → 中文标题」映射表（`comment-titles.json`）来发一封写着文章中文名的邮件。

评论存放仓库与分类由 `PUBLIC_GISCUS_REPO`、`PUBLIC_GISCUS_REPO_ID`、`PUBLIC_GISCUS_CATEGORY`（分类名）、`PUBLIC_GISCUS_CATEGORY_ID` 四个环境变量指定——默认是当前仓库，但若要与已积累的 Discussions 保持连续，这四个变量可以指向存有历史评论的仓库；`Comments` 只读这四个环境变量，不把仓库名写死。

### 7.2 四处口径必须一致（改一处必查四处）

1. **`src/lib/comments/giscus.ts`**：导出 `normalizePathname(p)`（确保前导 `/` 与末尾 `/`，根为 `/`）与 `toTitleKey(path)`（去掉首尾的 `/`，如 `/posts/a/` → `posts/a`，根 `/` → 空串不收录）。
2. **`src/components/comments/Comments.astro`**：在注入 giscus script 前，若 `location.pathname !== normalizePathname(location.pathname)`，用 `history.replaceState(null, "", normalizePathname(location.pathname) + location.search + location.hash)` 原地归一（replaceState 不触发 `ClientRouter` 导航）。
3. **`src/pages/comment-titles.json.ts`**：输出 JSON 对象，键为 `toTitleKey(postPath(slug))`（**无前导斜杠、无尾斜杠**，形如 `posts/abc12345`），值为 `title`；只收录非草稿、已到发布时间的 `blog` 文章。
4. **`scripts/giscus-notify/send-email.js`**（CommonJS `.js`，不 import TS 文件，避免 Node 版本差异）：内联同规则字符串处理——把 `discussion.title.trim()` 去掉首尾 `/` 得到 key（若原本不带前导斜杠如 `posts/xxx/` 则直接去掉尾斜杠），用 `fetch(process.env.TITLES_URL || "https://www.baiwumm.com/comment-titles.json")` 拉表查询；查到用真实标题，查不到回退显示去掉首斜杠后的路径。
5. **根目录 `giscus.json`**（供 giscus.app 读取的站点配置）：固定字段：
   ```json
   {
     "defaultCommentOrder": "newest",
     "origins": ["https://www.baiwumm.com", "http://localhost:4321"]
   }
   ```
   `origins` 白名单只放允许嵌入评论的前端域名（不含裸域——裸域已 301 跳 www，如需防旧缓存也可保留裸域 `https://baiwumm.com`）。

### 7.3 评论邮件通知机制

- **触发方式**：GitHub Actions 原生事件 `discussion_comment: [created]`（`.github/workflows/giscus-comment-notification.yml`），纯事件驱动，无 cron 轮询、无状态文件、不需要服务器接收 webhook。
- **脚本与模板**：`scripts/giscus-notify/send-email.js` + `email-template.sample.html` + 独立 `scripts/giscus-notify/package.json`（声明 `nodemailer`）。workflow 在 runner 上进入 `scripts/giscus-notify` 执行 `npm install` 后运行脚本（Node `20`）。
- **过滤规则**：非 `discussion_comment` 事件（手动 Run workflow）正常退出码 `0` 跳过；`discussion.category.name` 不等于进程环境变量 `GISCUS_CATEGORY`（未设时默认 `Announcements`）跳过；评论者在 `AUTHOR_WHITELIST`（逗号分隔 GitHub 用户名）中（博主本人回复）跳过。
- **通知 Secrets / Variables 与环境变量映射**：Repository Secrets `SMTP_HOST`、`SMTP_PORT`、`SMTP_USER`、`SMTP_PASSWORD`、`NOTIFY_EMAIL`（收信邮箱）；Repository Variables `GISCUS_CATEGORY`（可选，默认 `Announcements`）、`AUTHOR_WHITELIST`（可选）。workflow 在运行 `node send-email.js` 的 step 里用同名环境变量原样透传（`GISCUS_CATEGORY: ${{ vars.GISCUS_CATEGORY || 'Announcements' }}`），脚本内只读 `process.env.GISCUS_CATEGORY`，不读 Astro 的 `PUBLIC_GISCUS_CATEGORY`（二者命名空间区分见 `development.md` §2）。
- **失败策略**：查标题映射失败（网络错误或 404）只降级为显示路径，**不阻断发信**；SMTP 配置缺失或发信失败则 `process.exit(1)` 让 workflow 变红暴露问题，不写任何已发状态文件。

## 8. 勿推翻登记（反直觉承重设计，改动前必须停下来确认）

| 设计                                                                                                                                         | 为什么不能「好心优化」掉                                                                                                                                                                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **13 个 `/api/v1/*` 端点与 `schemaVersion: 1`**（保留 `weappApi` 契约时）                                                                    | 已发布的微信小程序按固定路径与字段解析数据；单独删端点或改字段会让线上用户小程序白屏。想加字段只允许「有值才写」的可选键；删减站内子模块但契约保留时按 `api-contract.md` §1 输出合法空数组；只有用户明确整体废弃小程序端契约时，才按 `requirements.md` §6.2 第 11 条整组移除。 |
| **文章排序双轨**：站点列表与「上一篇/下一篇」按 `modDatetime ?? pubDatetime` 降序；导出层列表与 `PostDetail.prev/next` 按 `pubDatetime` 降序 | 站点希望「最近更新优先」，小程序契约（api-contract）冻结的是「发布时间倒序」。统一成一边会破坏另一端的一致性约定。                                                                                                                                                             |
| **评论标题尾斜杠「页面 pathname 带、comment-titles 键无前导/尾斜杠、邮件脚本先剥斜杠」**                                                     | `mapping: "pathname"` 下 Discussion 标题即 pathname（带尾斜杠），而 `comment-titles.json` 键为 `posts/<slug>`（无首/尾斜杠）。统一成同一种格式会让已有 Discussions 匹配不到或邮件查不到标题。                                                                                  |
| **`site.json` 的强调色从 `tokens.css` 解析 `--accent`**                                                                                      | 保证小程序读到的强调色永远与网站 CSS 真源一致；若在 CSS 里改 `--accent` 写法（如改成 `oklch()` 或拆到别的文件），解析正则必须有对应单元测试兜底，不能静默回落成蓝色。                                                                                                          |
| **构建后 `prune-assets`（及保留网页搜索时的 Pagefind 索引生成与拷回）**                                                                      | `import.meta.glob` 为取宽高会落盘无引用原图，`prune-assets` 可回收大量体积，但绝不能删「有引用但 URL 改写后匹配不到」的文件——它的断链断言就是护栏，不能放宽成 warning。Pagefind 部分仅在网页搜索模块保留时适用。                                                               |
| **全局禁止 `transition: all` 与布局属性动画**                                                                                                | 短改动省事会让「零重排、跟手可打断、减少动态」三条目标失效；所有过渡显式列出属性。                                                                                                                                                                                             |
| **不使用全局 `scroll-behavior: smooth`**                                                                                                     | CSS 平滑滚动在 Safari/旧内核与部分减少动态场景下无法可靠豁免，必须由 JS 按媒体查询逐次决定。                                                                                                                                                                                   |
