# 开发计划与里程碑（roadmap.md）

> 本文回答「按什么顺序做、每个里程碑允许做什么 / 不做什么、做完怎么判」。范围与功能的真源仍是 [requirements.md](requirements.md)，视觉数值以 [ui-spec.md](ui-spec.md) 为准，目录与机制以 [architecture.md](architecture.md) 为准；本文只做排序与切分，与三者冲突时以三者为准并先修正本文。
> 本文不写日期与变更历史：里程碑验收通过后，其详述压缩为一段「已交付」摘要（保留回归口径），当前位置标记前移。

## 1. 使用方式与当前位置

- **开工前必读**：本节 + §3 当前里程碑小节 + 该小节「依据」列出的文档章节 + `AGENTS.md` 任务路由表指向的文档。
- **节奏**：每个里程碑**收到用户明确指令才开工**；完成后停在验收点，汇报验收项逐条结果，等用户验收并下达下一个里程碑指令；不跨里程碑预做，不顺手把下一个里程碑的东西带进来。
- **里程碑内部固定五步**：① 文档先行（新需求或视觉数值先回写 `requirements.md` / `ui-spec.md`）→ ② 实现 → ③ 门禁（§4）→ ④ 走查（light / dark × 1440 / 390，交互按 [testing.md](testing.md) §4）→ ⑤ 文档收口（§5 清单）。
- **提交粒度**：一次提交只含一个逻辑改动；各里程碑「提交切分」给出建议，类型与 trailer 规则见 [release.md](release.md) §1。

当前位置（验收通过后把「进行中」移到下一行）：

| 里程碑 | 名称                    | 状态                               |
| ------ | ----------------------- | ---------------------------------- |
| M0     | 文章闭环收口            | 已交付                             |
| M1     | 文章页组件拆分          | 已交付                             |
| 小任务 | 字体回退度量匹配（CLS） | **进行中**：度量匹配回退实现与复测 |
| M2     | 标签与归档              | 待开始                             |
| M3     | 正文扩展与文章迁移      | 待开始                             |
| M4     | 关于与项目              | 待开始                             |
| M5     | 站内搜索与构建管线      | 待开始                             |
| M6     | SEO、订阅与系统页       | 待开始                             |
| M7     | 评论（Giscus）          | 待开始                             |
| M8     | 工程、门禁与上线准备    | 待开始                             |
| M9     | 小程序导出层（决策门）  | 待用户决策                         |
| M10    | 验收、合并与发版        | 仅凭用户指令                       |

## 2. 总览与依赖

里程碑按表中顺序线性推进（后一个以前一个验收通过为前置）；M9 是决策门，M10 只在用户明确指令下执行。

| 里程碑 | 一句话目标                                                         | 主要产出                                                                                                            |
| ------ | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| M0     | 首页、文章列表与详情页验收签字，清掉阶段残留，计划与设计成文       | 残留清理、友链删减、本文与 `ui-spec.md` 设计章节                                                                    |
| M1     | 详情页回归路由薄壳，零视觉与行为变化                               | `components/post/*`、`Comments.astro` 占位、`client/code-copy.ts`、`filterPosts.ts`                                 |
| M2     | 文章一族收口：标签、单标签、归档上线并接通全部标签入口             | `/tags`、`/tags/<tag>`、`/archives`、`lib/content/{tags,archives,slug}.ts`、`Breadcrumb`、`PostsSubnav`、`Datetime` |
| M3     | Markdown 管线补齐 MDX 与三类正文卡片，图片压缩落地，按勾选部分迁文 | `remark{LinkCard,Video,Music}`、媒体卡、`media.ts`、缓存、`pnpm images`、勾选文章                                   |
| M4     | 主导航与首页入口全部接通，站点导航闭环                             | `/about`、`/projects`、`ProjectCard`、`about/*` 组件、删除占位 fixture 与未建路由脚手架                             |
| M5     | Pagefind 全文搜索接入，构建脚本成链，`test:dist` / `verify` 恢复   | `lib/search/pagefind.ts`、`/search`、`clean-search` / `prune-assets`、`tests/dist/contract.mjs`                     |
| M6     | 对外可见性补齐：RSS、robots、动态 OG、404、免责声明、version       | `lib/seo/*`、OG 端点与字体、`rss.xml.ts`、`404.astro`、`disclaimer.astro`、`rss.xsl`                                |
| M7     | 评论上线                                                           | `Comments.astro` 实装、`giscus.ts`、`/giscus/*.css`、`comment-titles.json.ts`、`giscus.json`                        |
| M8     | CI、钩子、密钥自检、发版与边缘规则就位                             | `.github/workflows/*`、githooks、`check-env.mjs`、`.release-it.json`、`edgeone.json`                                |
| M9     | 决定是否接入小程序导出层并执行                                     | 接入：`lib/export/*` + `pages/api/v1/*`；废弃：整组删除并清理文档                                                   |
| M10    | 全量验收、合入 `main`、上线冒烟、发 `v1.0.0`                       | —                                                                                                                   |

## 3. 里程碑详述

### M0 文章闭环收口

- **状态**：已交付。§9「多页面实现阶段验收」首页与文章详情走查已由用户验收通过；回归口径见 [requirements.md](requirements.md) §9 与 [testing.md](testing.md) §4（light / dark × 1440 / 390、减少动态与触屏模拟）。
- **已交付**：清理旧站 `public/pagefind/` 残留；按 §6.2 删减友链（各文档与 `SECONDARY_NAV`）；`ui-spec.md` §5.1–§5.5 设计基准、§4 圆角口径（上下篇卡 `--radius-lg`）与 §5.1 次链接下划线口径成文；修复复制反馈节点选择（`data-copy-label`）、复制链接取 canonical、代码复制定时器重置、次链接悬停动效媒体条件与正文图片键盘灯箱 / 焦点归还；CLS 遗留登记见 §3「字体回退度量匹配（CLS）」。
- **遗留**：字体回退未做度量匹配（文章页首屏 CLS 可达 `0.097`，§8 预算 `0.02`），转入 §3 独立小任务「字体回退度量匹配（CLS）」，排在 M1 之后、M3 之前。
- **后续拍板小项**（见 §6）：`/posts` 页头 kicker 由 `Archive` 改为 `Posts`（M2 执行）。

### M1 文章页组件拆分

- **状态**：已交付。`src/pages/posts/[...slug]/index.astro` 为「路由薄壳」（只做数据组装与组件组合），**零视觉、零行为变化**；回归口径见 [requirements.md](requirements.md) §9 与 [testing.md](testing.md) §4（light / dark × 1440 / 390、减少动态与触屏模拟）。
- **已交付**：新建 `src/components/post/`（`PostHeader.astro`、`PostAside.astro`、`TableOfContents.astro`、`ReadMode.astro`、`SeriesNav.astro`、`PostNav.astro`、`RelatedPosts.astro`）、`src/components/comments/Comments.astro`（占位形态，M7 换实装）、`src/scripts/client/code-copy.ts`；`[data-copy-link]` 行为移入 `ShareLinks.astro`；`filterPosts` 迁出到 `src/lib/content/filterPosts.ts` 并同步 `blog.ts` 与单测 import。
- **回归口径**：详情页文件 ≤ `300` 行且只含数据组装与组件组合；`src/components/post/` 清单与 [architecture.md](architecture.md) §2 树一致；3 篇样例文章 × light / dark × 1440 / 1024 / 390 与拆分前截图逐张一致（只允许字体抗锯齿级噪声）；目录高亮与跳转、代码复制反馈 `1600ms`、阅读模式（`R`、工具条、换页自动退出）、复制链接反馈、灯箱开合、上下篇、相关阅读行为回归正常；系列导航因样例无系列文章只做类型与结构核对，M3 后走查；门禁 A 全绿，单测 28 条不减。

### 字体回退度量匹配（CLS）

- **状态**：进行中（排在 M1 之后、M3 之前的独立小任务，不占用里程碑编号）。
- **依据**：[ui-spec.md](ui-spec.md) §3（字体与排版）、§8（性能预算）；[architecture.md](architecture.md) §2（`styles/` 目录树）。
- **问题**：`public/fonts/maple-mono-cn/maple-mono-cn.css` 的 229 个 `@font-face` 全无 `size-adjust`；Maple 的 CJK 步进 `1.2em`、Latin `0.6em`，系统回退 CJK 为 `1em`，首屏字体换入后标题行数变化把正文推下，文章页首屏 CLS 实测 `0.097`（预算 `0.02`）。
- **方案（度量匹配回退）**：新建 `src/styles/font-fallbacks.css`（由 `global.css` `@import`），为字体栈里的系统回退字体声明本地 `@font-face`（`src: local(...)`，只引用系统已有字体，不新增字体文件）：CJK 面 `size-adjust: 120%`（实测 `1em` → `1.2em`），Latin 等宽面按各自步进折算（`Cascadia Code` 实测 `0.5859em` → `102.4%`，`Consolas` 实测 `0.5498em` → `109.1%`），CJK 面的 `unicode-range` 收在 CJK 区间；`tokens.css` 三个字体 token 把校准后的回退族名放在 `Maple Mono CN` 之后、原始系统名之前。不改 `public/fonts/maple-mono-cn/` 下 cn-font-split 生成的文件；不用 `font-display: optional`（229 片按 `unicode-range` 切分，会出现同页部分字用 Maple、部分用回退的混排）。
- **验收点**：
  1. 3 篇样例文章 × `1440px` 首屏 CLS 全部 ≤ `0.02`（Playwright 无头 Chromium，CPU `4x` 节流 + 限速网络；改前 / 改后数值与测量条件入汇报）；
  2. 某面校准后仍超标时逐面微调 `size-adjust` 并记录每次数值与 CLS；校准值旁注释「以 Windows 常见字体实测，macOS / Linux 回退靠 line-height 锁行高兜底」；
  3. `ui-spec.md` §3 字体加载条目与 §8 CLS 条目同步改写（回退族名、`size-adjust` 口径、由 `font-fallbacks.css` 承载），`architecture.md` §2 `styles/` 目录树加入该文件；
  4. 门禁 A 全绿，单测 28 条不减。
- **提交**：`fix(fonts): 回退字体度量匹配消除首屏 CLS`（代码 + 对应文档，含 `ui-spec.md` 校准口径）。

### M2 标签与归档

- **目标**：文章一族收口——`/tags`、`/tags/<tag>`、`/archives` 上线，子导航与次级导航、首页与文章页的标签全部接上真实链接。
- **依据**：[requirements.md](requirements.md) §5.1、§5.2 第 3 条、§6（三个页面）；[ui-spec.md](ui-spec.md) §5.1（页面页头、子导航、面包屑、标签胶囊）、§5.2（`Datetime`）、§5.4（`/posts`、`/tags`、`/tags/<tag>`、`/archives`）；[architecture.md](architecture.md) §2、§4（导航接线）；[testing.md](testing.md) §2（slug / paths 单测）。
- **范围（允许）**：
  - 纯函数与单测：`src/lib/content/tags.ts`（标签名归一、计数、排序）、`archives.ts`（按 `pubDatetime` 年月分组）、`slug.ts`（拉丁转小写连字符、中文保留原字）。
  - 组件：`src/components/post/PostsSubnav.astro`、`Breadcrumb.astro`、`Datetime.astro`（日期输出统一经它，替换组件里手拼的日期字符串）。
  - 页面：`src/pages/tags/index.astro`、`src/pages/tags/[tag]/[...page].astro`、`src/pages/archives/index.astro`。
  - 接线：`/posts` 页头 kicker 改 `Posts` 并挂子导航；`SECONDARY_NAV` 的「标签」「归档」接回 `href`（`BUILT_ROUTE_PATHS` 增加两条）；首页最新文章、列表行、页边栏、相关阅读的标签胶囊改为 `/tags/<slug>/` 链接。
- **范围（禁止）**：标签 OG 端点（M6）、`data-pagefind-body`（M5）、标签颜色与标签描述页。
- **验收点**：
  1. `dist/tags/index.html`、每个标签的分页页与 `dist/archives/index.html` 生成并进 sitemap；
  2. 标签数等于实际标签数、计数正确（单测覆盖大小写 / 空白归一与默认 `others`）；
  3. 单标签列表每页 12 篇，与 `/posts` 同序；
  4. 所有标签入口（首页、列表、页边栏、相关阅读、子导航、移动菜单）都是带尾斜杠的真实链接，`dist` 内无 `href="undefined"`、无死链；
  5. 归档各月计数之和等于可见文章数，年 / 月 / 月内降序，`draft` 与定时稿不进入；
  6. light / dark × 1440 / 390 走查：标签云折行、单标签页折叠云、时间线窄屏转单列；
  7. 门禁 A 全绿。
- **提交切分**：`feat(content): 标签与归档聚合、标签 slug 与单测` → `feat(ui): 面包屑、文章子导航与 Datetime 组件` → `feat(tags): 标签云与单标签分页页` → `feat(archives): 年月时间线归档页` → `feat(nav): 标签与归档路由接线并接通所有标签入口`。

### M3 正文扩展与文章迁移

- **目标**：Markdown 管线补齐 MDX 与链接卡 / 音乐卡 / 视频卡，图片压缩管线落地，把用户勾选的 `main` 文章按新 schema **部分**迁入（其余废弃、不迁、不保留）。
- **依据**：[development.md](development.md) §6（指令与缓存）；[content.md](content.md) §1–§3（命名、frontmatter、图片压缩）；[architecture.md](architecture.md) §1（MDX）、§2（markdown 插件、缓存、媒体组件、脚本）、§5.4（媒体脚本按需加载）；[ui-spec.md](ui-spec.md) §5.3；[requirements.md](requirements.md) §4 第 8 条、§7；[release.md](release.md) §2（迁移授权边界）。
- **范围（允许）**：
  - 依赖 `@astrojs/mdx`；`astro.config.ts` 注册 MDX、三个 remark 插件与组件映射。
  - 管线：`src/lib/markdown/remarkLinkCard.ts`、`remarkVideo.ts`、`remarkMusic.ts`（`parseLinkCard` / `parseVideo` / `parseMusic` 为纯函数并有单测）。
  - 卡片与样式：`src/components/media/{LinkCard,MusicCard,VideoCard}.astro`、`src/styles/media.css`、`src/scripts/client/media.ts` 与按需加载的播放器模块。
  - 缓存与脚本：`src/lib/markdown/cache/`（`mediaCache.ts` 与三个缓存 JSON）、`scripts/fetch-media-cache.mjs`（`pnpm fetch-music` / `pnpm fetch-video`）。
  - 图片管线：`src/lib/content/images.ts`（`IMAGE_GLOB_EXT`）、`scripts/compress-images.mjs`（`pnpm images`，`--check` 干跑）。
  - 资产：`public/audio/`、`public/videos/`、`public/brand-logos/` 所需文件。
  - 文章：`main` 的 `src/data/blog/` 里用户勾选的文章迁入 `src/content/blog/`（未勾选的废弃文章不迁、不保留）。
- **开工顺序（清单勾选）**：开工先生成 `origin/main` 全部文章的清单表（标题 / 日期 / 标签 / 是否含 `::link-card`、`::video`、`::music` / 是否 `.mdx` / 图片数 / 是否系列），交用户勾选；**只迁勾选项**，未勾选的文章按「废弃」处理（不迁、不保留、不做重定向）；提交分批按勾选结果划分。
- **迁移逐篇规则**（只迁内容，不迁实现）：可迁 = Markdown / MDX 正文、本地图片、公开事实数据；不可迁 = 任何 `.astro`、样式、脚本与配置实现。frontmatter 对齐 `content.md` §2.1，丢弃新 schema 没有的键（`author`、`hideEditPost`、显式 `draft: false`）；slug 按 [content.md](content.md) §1 的语义化规则从标题重命名（平铺 / 目录形态按有无本地图片决定），并生成「旧 slug → 新 slug」映射表留档（M7 迁移评论标题用），旧 slug 不做重定向；图片改名为「两位数字前缀 + 英文语义短名」后跑 `pnpm images`；`## Table of contents` 标记由 `remarkRemoveTocMarker` 处理，正文不改；MDX 里依赖旧组件的写法改写为等价 Markdown 或新指令；除此之外正文内容不做任何改写（错别字另案处理），保证「迁移 = 内容不变」可逐篇 diff。分批：按勾选结果分批（每批 ≤ 15 篇一个提交），顺序为先无图无指令篇 → 含 `::link-card` 篇 → 含视频 / 音乐篇 → `.mdx` 篇；每批迁完立即构建并抽查渲染。
- **范围（禁止）**：OG / RSS / Pagefind / 评论 / 导出层；迁 `moments`、`galleries` 数据；改动 `main`。
- **验收点**：
  1. `dist` 文章数 = 用户勾选数（逐篇对应勾选清单出现在 `dist/posts/<slug>/`；被 `filterPosts` 隐藏的 draft / 定时稿列出清单）；
  2. 扫描保留文章正文里的站内链接，指向被废弃文章的一律处理（改指 `/posts/` 或删链接），`dist` 内无死链；
  3. `dist/**/*.html` 不残留字面量 `::link-card`、`::music`、`::video`、`[!code`、`GalleryEmbed`；
  4. 含图文章均经 `astro:assets` 输出 WebP 变体，无 404；
  5. `pnpm images --check` 退出码 0，无图片 > `600KB`；
  6. 三类卡片 light / dark × 1440 / 390 走查通过，媒体互斥与 `astro:before-swap` 暂停生效；系列导航（此时已有系列文章）走查通过；
  7. 首页最新 6 篇、`/posts` 分页数与文章数一致；
  8. 记录构建耗时作为后续里程碑的对比基线；
  9. 门禁 A 全绿。
- **风险**：外链 TDK 抓取超时（缓存优先、失败降级为主机名）；超大动图（按 `content.md` §3 转 mp4）；MDX 旧组件写法。
- **提交切分**：`feat(markdown): 接入 MDX 与三类正文指令解析器` → `feat(media): 链接卡、音乐卡、视频卡与媒体协调器` → `build(images): 图片压缩脚本与格式清单常量` → 多个 `feat(content): 迁移文章 第 N 批`（按勾选结果分批）。

### M4 关于与项目

- **目标**：主导航与首页入口全部接通，站点导航闭环，删除占位 fixture。
- **依据**：[requirements.md](requirements.md) §5.1、§5.2（四处走走）、§6（`/projects`、`/about`）、§6.2 第 1 条（Projects 的组成清单）；[development.md](development.md) §2（`GITHUB_TOKEN`）、§5（外部数据回源与降级）；[architecture.md](architecture.md) §3（`AboutLayout`）、§4（导航脚手架收尾）；[ui-spec.md](ui-spec.md) §5.4（项目、关于）。
- **范围（允许）**：
  - 关于页：`src/pages/about.mdx`、`src/layouts/AboutLayout.astro`、`src/components/about/{NowList,SkillGroups,Timeline}.astro`、`ProfilePage` JSON-LD。
  - 项目页：`src/pages/projects.astro`、`src/components/projects/ProjectCard.astro`、`src/config/projects.ts`、`src/lib/content/github.ts`；`astro.config.ts` `env.schema` 与 `.env.example` 增加 `GITHUB_TOKEN`（私有、可选）。
  - 首页：入口卡「项目」计数改读真实项目数，**删除** `src/lib/content/homePreviewFixture.ts`。
  - 导航收尾：`PRIMARY_NAV` 与 `HOME_PORTALS` 的「项目」「关于」接回 `href`；三组导航数组的路由此时全部存在，**删除** `navigation.ts` 的 `BUILT_ROUTE_PATHS` / `isRouteBuilt` / `routeHref`，路径常量改为带尾斜杠，各组件直接 `href={item.path}`。
- **范围（禁止）**：友链（已删）；技能跑马灯；除 stars / forks / topics / 语言之外的 GitHub 数据；`projects.json` 导出（属 M9）。
- **验收点**：
  1. `/about/`、`/projects/` 生成并进 sitemap，`ProfilePage` JSON-LD 输出；
  2. `dist` 内不存在缺 `href` 的导航 / 入口 `<a>`；源码中不再有 `routeHref` 与 `homePreviewFixture`；
  3. 无 `GITHUB_TOKEN` 构建通过且项目卡隐藏 stars / forks / topics；请求超时（`8s`）或失败时降级、不阻断构建；
  4. 首页「项目」计数等于项目数；
  5. light / dark × 1440 / 390 走查；
  6. 门禁 A 全绿。
- **需要用户提供**：关于页文案素材（简介、正在做的事、技能与工具分组、经历时间线）与项目清单（仓库名、`featured`、手动 `npmUrl`）。
- **提交切分**：`feat(about): 关于页、AboutLayout 与区块组件` → `feat(projects): 项目页、项目卡与构建期 GitHub 数据` → `refactor(nav): 全部导航路由接通并移除未建路由脚手架` → `chore(home): 删除首页项目计数占位 fixture`。

### M5 站内搜索与构建管线

- **目标**：Pagefind 全文搜索接入（弹窗 + `/search` 页），`build` 脚本改为完整串联，`test:dist` 与 `pnpm verify` 恢复为强制门禁（自此进入完整代码阶段）。
- **依据**：[requirements.md](requirements.md) §6（`/search`）、§6.1（搜索与 Pagefind 选型）、§8.1（sitemap 排除 `/search`）、§6.2 第 4 条；[architecture.md](architecture.md) §1（搜索行）、§2（`lib/search`、`scripts/clean-search.mjs`、`scripts/prune-assets.mjs`、`tests/dist/`）、§8（勿推翻：Pagefind 拷回与 `prune-assets`）；[development.md](development.md) §3（构建管线与 dev 下搜索的行为）；[testing.md](testing.md) §1.2、§3、§4；[ui-spec.md](ui-spec.md) §5（`SearchModal`）、§5.4（`/search`）、§6（Loading）。
- **范围（允许）**：依赖 `pagefind`；`src/lib/search/pagefind.ts`；`src/pages/search.astro`；`scripts/clean-search.mjs`、`scripts/prune-assets.mjs`；`package.json` 的 `build` 改为 `development.md` §3 的串联链并新增 `test:dist`、`verify`；`SearchModal` 由本地过滤改为 Pagefind JS API（`300ms` 骨架、`↑↓` / `Enter`、空态、未建索引提示）；`WebSite` JSON-LD 恢复 `SearchAction`；sitemap filter 排除 `/search`；文章与关于页挂 `data-pagefind-body`；`tests/dist/contract.mjs` 第一版。
- **范围（禁止）**：`@pagefind/default-ui`；搜索历史、联想词等增强。
- **验收点**：
  1. `pnpm build` 后 `dist/pagefind/pagefind.js` 与至少一个分片存在；连续两次构建无旧分片残留；
  2. dev 无索引时弹窗与搜索页显示提示文案，不抛未捕获异常；
  3. 中文关键词抽查 ≥ 5 个能命中正文；
  4. 弹窗键盘路径完整（`Ctrl/⌘K` → 输入 → `↓` `Enter` → 关闭后焦点归还）；
  5. `/search?q=x` 回填并出结果，`noindex, follow`，不在 sitemap；
  6. `test:dist` 第一版断言通过：保留路由 HTML 存在且被删路由（`galleries` / `moments` / `friends`）HTML 不存在、站内链接无死链、canonical 带尾斜杠与 `www` 域、sitemap 与页面一致、Pagefind 索引存在、首页首屏 JS gzip ≤ `40KB`；
  7. `pnpm verify` 退出码 0；
  8. 文档收口：`AGENTS.md` / `README.md` / `testing.md` / `release.md` / `requirements.md` 的阶段括注切换为「完整代码阶段（M5 起）」。
- **提交切分**：`build: 构建脚本串联与资源清理、搜索清理脚本` → `feat(search): Pagefind 加载器与搜索弹窗接入` → `feat(search): /search 页与 SearchAction` → `test(dist): 产物契约测试与 verify 门禁` → `docs(stage): 切换到完整代码阶段`。

### M6 SEO、订阅与系统页

- **目标**：站点对外可见性补齐——RSS、robots、Satori 动态 OG（站点 / 文章 / 标签）、404、免责声明、version。
- **依据**：[requirements.md](requirements.md) §6（`/disclaimer`、`/404`）、§6.1（OG 字体）、§8.1；[architecture.md](architecture.md) §1（satori / resvg、rss）、§2（`lib/seo/*`、端点、字体目录）；[ui-spec.md](ui-spec.md) §5.4（404、免责声明）、§5.5（OG、RSS XSL）；[launch-runbook.md](launch-runbook.md) §5 第 3 步。
- **范围（允许）**：依赖 `@astrojs/rss`、`satori`、`@resvg/resvg-js`；字体 `src/assets/fonts/og/`；`src/lib/seo/{canonical.ts,jsonLd.ts,rss.ts,og/}`（把散在 `Layout` 与页面里的 SEO 组装收敛到 lib，行为不变）；端点 `og.png.ts`、`posts/[...slug]/index.png.ts`、`tags/[tag]/og.png.ts`、`rss.xml.ts`、`robots.txt.ts`、`version.json.ts`；`public/rss.xsl`；页面 `404.astro`、`disclaimer.astro`；`og:image` 由 `/avatar.png` 切到真实 OG（`og:image:width/height` 随之改为 `1200×630`）；`env.schema` 增加可选 `PUBLIC_GOOGLE_SITE_VERIFICATION`。
- **验收点**：
  1. `/rss.xml`（含 xsl 引用）、`/robots.txt`、`/sitemap-index.xml`、`/og.png`、每篇可见文章的 `index.png`、每个标签的 `og.png`、`/version.json`、`/404.html`、`/disclaimer/` 均生成，`test:dist` 增加对应断言（含「每篇非 draft 文章 `index.png` 存在」）；
  2. OG 抽查（站点、最长标题文章、长标签名）文字不溢出、不截断；
  3. 字体不联网下载；构建耗时相对 M3 基线的增量已记录；
  4. RSS 条目数等于可见文章数，链接带尾斜杠与 `www` 域；
  5. `/search`、`/404` 不在 sitemap，`/disclaimer` 在；
  6. 走查 RSS XSL 页、404、免责声明双主题；
  7. `pnpm verify` 退出码 0。
- **需要用户提供 / 拍板**：免责声明文案（须与小程序免责声明页逐句对齐）；Noto Serif SC 入库形态（完整 `.ttf` 体积大，可选预裁常用字子集）。
- **提交切分**：`refactor(seo): SEO 组装收敛到 lib/seo` → `feat(og): Satori 动态 OG 与字体入库` → `feat(rss): RSS 端点与 XSL 样式页` → `feat(pages): 404 与免责声明页` → `feat(seo): robots 与 version 端点`。

### M7 评论（Giscus）

- **目标**：文章评论区上线，四处斜杠口径一致，主题跟随站点。
- **依据**：[requirements.md](requirements.md) D8、§8.1（`comment-titles.json`）、§6.2 第 3 条；[architecture.md](architecture.md) §7；[ui-spec.md](ui-spec.md) §5（`Comments`）、§5.5（Giscus 主题）、§6（Loading）；[development.md](development.md) §2（四个 `PUBLIC_GISCUS_*`）；[launch-runbook.md](launch-runbook.md) §4 第 3 步、§7。
- **范围（允许）**：`Comments.astro` 内部替换占位（无环境变量时不渲染任何占位）；`src/lib/comments/giscus.ts`（`normalizePathname` / `toTitleKey` 与单测）；`public/giscus/giscus-light.css`、`giscus-dark.css`；`src/pages/comment-titles.json.ts`；根目录 `giscus.json`；`env.schema` 与 `.env.example` 增加四个 `PUBLIC_GISCUS_*`。
- **Discussion 标题迁移（一次性，接入 Giscus 后执行）**：用 M3 生成的「旧 slug → 新 slug」映射表，批量把保留文章的 Discussion 标题从 `/posts/<旧 slug>/` 改为 `/posts/<新 slug>/`（GitHub GraphQL 的 `updateDiscussion` 可脚本化）；执行前把映射表交用户确认；废弃文章的旧 Discussion 不动。
- **验收点**：
  1. `giscus.ts` 单测覆盖 `/`、`/posts/a`、`/posts/a/` 与多级路径的归一口径；
  2. `/comment-titles.json` 键数等于可见文章数、键形如 `posts/<slug>`（无首尾斜杠），`test:dist` 断言；
  3. 无环境变量构建通过且不渲染评论；配置后用 `pnpm dev:secrets` / `pnpm build:secrets` 预览：评论可加载、主题切换经 `postMessage` 换肤、阅读模式隐藏评论；
  4. 占位最小高 `200px` 防 CLS；
  5. 保留文章的 Discussion 标题已按经用户确认的映射表改为 `/posts/<新 slug>/`，与页面 pathname 和 `comment-titles.json` 键一致；废弃文章的旧 Discussion 保持不动；
  6. `pnpm verify` 退出码 0。
- **需要用户提供**：在 Infisical `margin` / `prod` 配置四个 `PUBLIC_GISCUS_*`（评论仓库默认本仓库）；确认 `giscus.json` 白名单域名；确认「旧 slug → 新 slug」映射表（批量改 Discussion 标题前）。
- **提交切分**：`feat(comments): Giscus 组件、主题 CSS 与标题映射纯函数` → `feat(comments): comment-titles 端点与 giscus 配置` → `chore(env): 评论公开变量 schema 与示例`。
- **说明**：评论邮件通知的 workflow 与 Secrets 在 M8 统一接入。

### M8 工程、门禁与上线准备

- **目标**：CI、钩子、密钥自检、发版配置与边缘规则全部就位，使本分支具备「合入 `main` 即可按 runbook 上线」的条件。
- **依据**：[testing.md](testing.md) §1.2（CI 构建模式）、§3；[development.md](development.md) §1（`prepare` / hooks）、§2（`secrets:check`）、§4；[release.md](release.md) §3；[launch-runbook.md](launch-runbook.md) 全文；[content.md](content.md) §3（图片压缩兜底）。
- **范围（允许）**：`scripts/check-env.mjs` 与 `pnpm secrets:check`；`scripts/githooks/pre-commit`、`pnpm hooks`、`prepare`；`.github/workflows/{ci.yml,image-check.yml,release.yml,giscus-comment-notification.yml}`；`.release-it.json`；`edgeone.json`（只含裸域 → `www` 的规范域名 301 与 `/giscus/*` CORS；被删路由与文章级重定向都不做）。
- **验收点**：
  1. 推送 `refactor/design` 只触发校验 job、不进入 `deploy-edgeone`（以 Actions 运行记录核对）；`deploy-edgeone` 的 `if` 显式包含 `github.event_name == 'push' && github.ref == 'refs/heads/main'`，`MAKERS_API_TOKEN` 只出现在该 job；
  2. `pnpm verify`、`pnpm images --check` 退出码 0；登录 Infisical 后 `pnpm secrets:check` 退出码 0；
  3. `edgeone.json` 合法且与 `launch-runbook.md` §2 一致，只含裸域 → `www` 规范域名重定向与 `/giscus/*` CORS，无被删路由或文章级 301 规则；
  4. 所有文档的「当前阶段」口径为完整代码阶段，无过时的阶段括注；
  5. `requirements.md` §9 完整代码阶段验收第 1–7 项自检满足（第 8 项待用户）。
- **需要用户拍板 / 提供**：EdgeOne / Actions 凭据配置（`launch-runbook.md` §3）。
- **提交切分**：`build: 密钥自检、Git 钩子与 pre-commit 图片压缩` → `ci: 校验、图片检查、部署与评论通知 workflow` → `build(release): release-it 配置` → `build(edgeone): 边缘规则与规范域名重定向` → `docs(stage): 完整代码阶段口径收口`。

### M9 小程序导出层（决策门）

- **状态**：待用户决策是否继续服务既有微信小程序客户端（[requirements.md](requirements.md) D13）；决策时机为 **Web 端全部完成并上线后**再讨论。
- **若接入**：依据 [api-contract.md](api-contract.md) 全文、`requirements.md` §8.2 与 §6.2 第 8 条、[architecture.md](architecture.md) §2（`lib/export/*`、`pages/api/v1/*`）、§6（`TIERS ⊆ image.breakpoints`）、§8、[testing.md](testing.md) §2 第 3 项与 §3；依赖 `pinyin-pro`；13 个端点中 `galleries/index.json`、`moments/index.json`、`friends.json` 输出 `[]`。验收 = `testing.md` §3 的导出相关断言全部进入 `test:dist` 并通过。
- **若废弃**：先让旧客户端停止访问旧路径，再按 `requirements.md` §6.2 第 8 条整组删除 `src/pages/api/v1/`、`src/lib/export/`、`docs/api-contract.md`，并清理其它文档里指向它的相对链接。

### M10 验收、合并与发版

- **前置**：M0–M8 全部验收通过，M9 已决策并执行。
- **步骤**（全部凭用户明确指令）：`requirements.md` §9 完整代码阶段验收 1–8 → [launch-runbook.md](launch-runbook.md) §4 合并 / 切换到 `main` 并推送 → CI 自动构建并直传 EdgeOne → `launch-runbook.md` §5 冒烟验证 → [release.md](release.md) §3 发 `v1.0.0`。
- **红线**：在此之前禁止任何触碰 `main` 的操作（[release.md](release.md) §2）。

## 4. 门禁、依赖与脚本演进

| 里程碑 | 阶段           | 提交前门禁                                                                               | 新增依赖                                                        | 新增脚本 / 命令                                                                                                             |
| ------ | -------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| M0–M4  | 多页面实现阶段 | 门禁 A：`pnpm check && pnpm lint && pnpm format:check && pnpm test && pnpm build` + 走查 | M3：`@astrojs/mdx`                                              | M3：`pnpm images`、`pnpm images --check`、`pnpm fetch-music`、`pnpm fetch-video`（图片压缩在 M8 前由人工执行）              |
| M5–M8  | 完整代码阶段   | 门禁 B：`pnpm verify`（`lint → format:check → test → build → test:dist`）+ 走查          | M5：`pagefind`；M6：`@astrojs/rss`、`satori`、`@resvg/resvg-js` | M5：`test:dist`、`verify`，`clean-search` / `prune-assets` / Pagefind 进 `build` 链；M8：`pnpm secrets:check`、`pnpm hooks` |
| M9     | 完整代码阶段   | 门禁 B                                                                                   | 若接入：`pinyin-pro`                                            | 若接入：导出断言进 `test:dist`                                                                                              |

- 只改文档的提交：多页面实现阶段跑 `pnpm lint && pnpm format:check` 与文档相对链接检查；完整代码阶段同样只需这两项。
- 依赖只在对应里程碑安装，不预装未用依赖；安装新依赖前先问用户并同步 `architecture.md` §1。
- `pnpm test:dist` 与 `pnpm verify` 在 M5 之前不定义也不宣称通过；每个里程碑的验收汇报只报当期门禁的真实结果。

## 5. 跨里程碑规则

- **文档先行**：需求或视觉数值有变，先回写 `requirements.md` / `ui-spec.md` 再改代码；发现实现与文档冲突时停下说明冲突点，等用户拍板。
- **阶段脚手架不残留**：为「当前阶段」服务的临时机制（未建路由不输出 `href` 的 `routeHref` 一族、首页项目计数占位 fixture、评论占位框）在对应路由 / 数据落地当个里程碑删除，不留布尔开关与死代码。
- **迁移边界**：从 `main` 只迁 Markdown / MDX 正文、本地图片与公开事实数据，不复制任何页面、组件、样式、脚本或构建配置；`refactor/design` 不 merge / rebase `main`。
- **每个里程碑结束的文档收口清单**：
  1. 本文 §1 当前位置前移，已验收里程碑的详述压缩为「已交付」摘要；
  2. `AGENTS.md`、`README.md`、`testing.md`、`release.md`、`requirements.md` §3.1 / §9 里的阶段与里程碑括注更新；
  3. `architecture.md` §2 目录树与实际文件一致；
  4. `launch-runbook.md` §5 路由清单包含当期新增的页面；
  5. `ui-spec.md` 里标注的「落地里程碑」与实际一致。
- **走查矩阵**：每个涉及界面的里程碑至少覆盖 light / dark × 1440 / 390；涉及断点变化的加 1024 / 768；涉及交互的按 `testing.md` §4 清单；减少动态与触屏模拟各过一遍。
- **验收汇报格式**：逐条列出该里程碑的验收点与真实结果（命令退出码、截图位置、抽查样本），未满足的写明原因，不写「基本通过」。

## 6. 需要用户提供或拍板的事项

| 事项                                | 所属里程碑 | 说明                                                                                                                                                          |
| ----------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 文章闭环视觉走查签字                | M0         | `requirements.md` §9 多页面实现阶段验收的走查项                                                                                                               |
| 文章迁移勾选清单                    | M3         | 开工先生成 `origin/main` 全部文章清单表（标题 / 日期 / 标签 / 三类指令 / `.mdx` / 图片数 / 系列）交用户勾选；只迁勾选项，废弃文章不迁、不保留；正文内容不改写 |
| 关于页文案素材、项目清单            | M4         | 简介、正在做的事、技能与工具分组、经历时间线；仓库名、`featured`、`npmUrl`                                                                                    |
| 免责声明文案、OG 字体入库形态       | M6         | 文案须与小程序免责声明页逐句对齐；Noto Serif SC 完整 `.ttf` 或预裁子集                                                                                        |
| 四个 `PUBLIC_GISCUS_*` 与白名单域名 | M7         | 写入 Infisical `margin` / `prod`；`giscus.json` origins                                                                                                       |
| 评论标题迁移映射表                  | M7         | M3 生成的「旧 slug → 新 slug」映射表，确认后批量把保留文章的 Discussion 标题改为 `/posts/<新 slug>/`                                                          |
| EdgeOne / Actions 凭据              | M8         | `launch-runbook.md` §3 的 Secrets                                                                                                                             |
| 是否接入小程序导出层                | M9         | 接入或整组废弃（废弃前先让旧客户端停止访问）；决策时机为 Web 端全部完成并上线后                                                                               |
| 合入 `main`、上线与发 `v1.0.0`      | M10        | 仅凭用户明确指令                                                                                                                                              |
