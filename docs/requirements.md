# 需求文档（requirements.md）

> 本文件是需求与范围的唯一事实来源。口头变更必须回写到这里才能生效。
> 视觉与动效数值一律以 [ui-spec.md](ui-spec.md) 为准；目录结构、内容模型与工程约束见 [architecture.md](architecture.md)；部署与发布步骤见 [launch-runbook.md](launch-runbook.md)。

## 1. 一句话需求

为个人创作者「白雾茫茫丶」（域名 `https://www.baiwumm.com/`）做一个**以长文阅读为中心的暖纸风格个人博客**，用静态构建保证零服务端依赖、低维护与高性能，同时向既有微信小程序阅读端提供内容 JSON；第一版不做后端与数据库、不做实时评论服务、不做用户系统、不做多语言切换、不做 AI 生成、不做站点内商城或支付。

## 2. 品牌与定位

- 站点名：**Margin**；中文注记：**边白**（含义「页边空白」，与作者笔名呼应）。
- 作者：**白雾茫茫丶**；GitHub：`https://github.com/baiwumm/`；X：`https://x.com/baiwumm`；邮箱域名：`baiwumm.com`。
- 头像：`public/avatar.png`（所有引用一律走 `/avatar.png` 或从 `public/` 导入）。
- 定位文案（`SITE.desc`）：`边白 · 记录代码、思考与灵感`；首页主标语：「页边的白，留给代码与思考。」。
- 语言：内容与界面文案、导航菜单文案统一用中文（主导航 `文章` / `项目` / `画廊` / `关于`，见 §5）；技术专名（如 `Maple Mono CN`、`Astro`）可保留原文。日期、时区（默认 `Asia/Shanghai`）一律中文格式。

## 3. 已对齐的决策清单

| #   | 决策点           | 已定结论                                                                                                         |
| --- | ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| D1  | 视觉基调         | 暖纸修订版（纸底墨字、Maple Mono CN 全局字体、朱红强调，深色暖咖啡配珊瑚）；Margin 与朱批同源                    |
| D2  | 强调色           | 全站单一朱红（浅 `#c64a30` / 深 `#e8785e`），不多强调色轮盘（确定、可复现）                                      |
| D3  | 字体方案         | 全局（正文、标题、UI、元信息）统一 Maple Mono CN（自托管子集按 unicode-range 加载）；OG 图字体独立自托管（§6.1） |
| D4  | 装饰层           | 无光球、流光、光标辉光、噪点背景；纸面暖色渐变 + 发丝线 + 柔影（保 60fps 余量）                                  |
| D5  | 文章页版式       | 版心 + 页边栏：左页边栏放日期/时长/标签/目录，版心 ≤ `68ch`（Margin 落成版式）                                   |
| D6  | 导航语言         | 一级导航、移动菜单与入口卡标题统一中文并配对应图标，技术专名保留原文                                             |
| D7  | 动效标准         | 曲线时长走 token、只动 transform/opacity、进出对称可打断，守 reduced-motion 与 hover                             |
| D8  | 评论             | 保留 Giscus：域名白名单、Comments、标题映射、邮件脚本四处一致（不丢历史评论）                                    |
| D9  | 小程序内容契约   | 13 个 `/api/v1/*` 静态 JSON（§8.2），`schemaVersion` 恒为 `1`，字段只增不改                                      |
| D10 | 部署             | EdgeOne Makers 经 Actions CLI 直传、平台零构建；`www.baiwumm.com`（裸域 301）                                    |
| D11 | 密钥管理         | Infisical（`margin`/`prod`）为真源，本机不留 `.env`；本地构建 `pnpm build:secrets`                               |
| D12 | 分支、仓库与版本 | 孤儿分支 `refactor/design` 重建、与 `main` 隔离；验收前禁碰 `main`；`0.1.0` 起、首发 `v1.0.0`                    |

补充约束：D3 界面字体自托管 Maple Mono CN（`public/fonts/maple-mono-cn/` 子集分片 + `font-display: swap`，预加载 2 片 ASCII ≈34KB，中文按 unicode-range 按需下载，不打包全量 CJK 单文件；字体目录独立于 `/giscus/`，避免删减评论模块时误删字体）；D7 进入 `--ease-out` 退出 `--ease-in` 且退出更快，尊重 `prefers-reduced-motion` 与 `(hover: hover)`，细则全按 `ui-spec.md` §7；D12 分支、推送权限与发版工具链细则见下方 §3.1（采用 Conventional Commits + release-it，允许推送 `refactor/design` 到远端同名分支，历史独立保证线上 `main` 在验收前不受影响）。

### 3.1 分支与协作边界

- `refactor/design` 为独立孤儿分支：不与 `main` 共享提交祖先，不 merge / rebase `main` 进本分支，不从 `main` 拷贝旧页面或旧组件实现。
- **提交与推送**：本分支允许本地 `commit`，并允许 `git push origin refactor/design` 推送到远端同名分支用于备份和协作（若用户某次明确只让本地提交，以当次指令为准）。推送 `refactor/design` 不得触发生产部署（纯文档阶段本分支不含 `.github/workflows/`；进入代码阶段后 CI 的部署 job 必须限定 `github.event_name == 'push' && github.ref == 'refs/heads/main'`）。
- **合并回 `main` 的前提**：必须同时满足「全部计划功能开发完成」「§9 验收标准全部通过（含用户删减后的最终功能集）」「收到用户明确指令合并或切换到 `main`」。在此之前禁止 `git push origin main`、禁止本地把 `refactor/design` merge 进 `main`、禁止未经批准发起或合入以 `main` 为目标的 PR。
- **当前阶段边界（首页 UI 预览阶段）**：本分支当前只做首页 UI 视觉预览，允许创建最小 `package.json`、`pnpm-lock.yaml`、`src/` 与测试配置并执行依赖安装、检查、测试和构建；仍不创建 `.github/workflows/`、`.release-it.json`、发版 workflow 或任何部署步骤。
  - 交付范围：只做 `src/pages/index.astro` 及其必需的 `Layout → MainLayout` 外壳与首页组件（Header、Footer、ThemeToggle、MobileMenu、搜索预览弹窗、返回顶部、空态）和纯函数阅读时长、首页选文与日期格式化；**不创建** `/posts`、`/about`、`/projects`、`/galleries`、`/tags`、`/archives`、`/friends`、`/moments`、`/search` 等目标路由，不做内容集合迁移、Pagefind 索引管线、13 个 `/api/v1/*` 端点、Satori OG 端点、评论与导出层。本阶段属于阶段性 UI 预览，**不是** §6.2 模块删减，§4 与默认功能基线保持不变。
  - 假数据与链接：首页展示使用独立合成数据模块（10 篇虚构文章：含 2 篇 `featured` 标记用于展示 `FEATURED` 徽标；画廊照片数、项目数以及作者名片统计均取自合成文章计数与合成数字），模块文件与页面 HTML 注释显式标注「合成预览数据」，不读取 `main` 的真实文章或个人介绍文案（作者名、域名、简介与起始年份读 `src/config/site.ts`）。导航、入口卡、文章行与卡片按钮保留完整视觉样式但暂不输出指向未建路由的 `href`（Logo 指向真实存在的 `/`），避免点击 404；进入多页面里程碑时必须恢复真实链接与真实内容数据。预览组件不写运行时开关来隐藏路由，恢复链接时直接改回链接属性与配置。
  - 本阶段搜索弹窗、SEO 与品牌标：搜索弹窗只做本地合成数据过滤并在弹层内明示「未接入 Pagefind」；`WebSite` JSON-LD 暂不输出 `SearchAction`，`og:image` 暂引用真实存在的 `/avatar.png`（避免声明不存在的 `/search` 与 `/og.png`）。品牌标采用方案 A（`A2-margin-paper.html`）的终端提示符造型「M 折线（`fill="none"`、`currentColor` 墨色描边）+ 底部 `--accent` 朱红圆角光标块」（`viewBox="0 0 256 256"`），同步用于页头内联 `src/assets/logo/mark.svg` 与 `public/favicon.svg`（内烤深浅色），位图 `public/logo.png`（`256×256`、不透明暖纸底 `#f4f0e7` + 墨描边 `#241f19` + 朱红光标 `#c64a30`，供 JSON-LD `publisher.logo`）与 `public/apple-touch-icon.png`（`512×512`、不透明深咖啡底 `#1c1814` + 浅墨描边 `#f0e9dd` + 珊瑚光标 `#e8785e`，内缩 iOS 圆角安全边距）也由同一几何图案光栅化导出，页头、标签页、JSON-LD 与 iOS 图标四处统一，不再保留旧方块圆点标；OG 字体 `.ttf` 推迟到 Satori OG 里程碑再入库，本阶段不引入未使用的字体二进制。

## 4. 明确不做（边界）

以下事项与「做什么」同等重要，开发中不得「顺手加上」：

1. 不做 SSR、数据库、后台管理系统、API 写接口（所有数据构建期生成）。
2. 不做用户登录、收藏、阅读进度云同步、付费墙。
3. 不做暗色 / 浅色之外的主题色轮盘切换器。
4. 不做首页流媒体音乐播放器、全站音频单例劫持、技能跑马灯、MBTI 徽章、十年之约倒计时、AI 用量仪表盘页。
5. 不做全文语音朗读（Web Speech TTS）；沉浸阅读模式保留（字号 / 行距 / 宽度）。
6. 不引入 React / Vue / Svelte 等前端框架组件或 UI 组件库；不引入带浏览器运行时或框架组件渲染的图标包（如 React/Vue 图标组件）。站点组件一律 Astro Component（`.astro`），图标统一经 `src/components/ui/Icon.astro` 在构建期输出内联 SVG（客户端零图标 JS）：通用线性图标读本地数据包 `@iconify-json/lucide`（配 `@iconify/utils` 的 `getIconData` 与 `iconToSVG`），品牌与特殊自定义 SVG 放 `src/assets/icons/` 并按同名 `name` 优先命中。
7. 不在正文里硬编码个人社交链接或编辑 URL——一律读 `PUBLIC_*` 环境变量。
8. 不为首页或文章列表自动拉取外站图片做封面；默认纯文字卡片。
9. 不做快捷键说明面板（`ShortcutsPanel`）或页脚/菜单内的快捷键按钮；页面只保留已生效的键盘行为本身（`Ctrl/⌘K` 搜索、`Esc` 关闭）。

> 注：「不做首页流媒体音乐播放器」不等于删除正文里的音乐卡（`::music`）——正文与瞬间里的音乐卡属于内容与小程序契约的一部分，保留。

## 5. 信息架构与导航

### 5.1 一级导航（Header 桌面端）

以下顺序为默认功能基线全部保留时的顺序；删减功能模块时（按 §6.2 执行）同步从 `PRIMARY_NAV` 移除对应项，剩余项相对顺序不变。每项 `label` 为中文、`icon` 为对应的 Lucide 线性图标名，桌面主导航与移动菜单一级分组共用同一项并在文字左侧渲染 `15px` / `18px` 图标：

| 顺序 | 显示文字 | 路径         | 图标（`Icon name`） | 说明                                                               |
| ---- | -------- | ------------ | ------------------- | ------------------------------------------------------------------ |
| 1    | `文章`   | `/posts`     | `file-text`         | 全部文章（含分页；核心文章模块始终保留）                           |
| 2    | `项目`   | `/projects`  | `folder-git-2`      | 开源项目（数据来自 `src/config/projects.ts` + 构建期 GitHub 信息） |
| 3    | `画廊`   | `/galleries` | `images`            | 图片画廊                                                           |
| 4    | `关于`   | `/about`     | `user-round`        | 关于作者                                                           |

Header 右侧固定控件：搜索按钮（打开搜索弹窗，快捷键 `⌘K` / `Ctrl+K`；删减网页搜索模块时一并去掉）、主题切换按钮（浅色 / 深色 / 跟随系统，核心能力始终保留）、移动端汉堡菜单按钮。
不出现在一级导航的次级页面（只列当前保留的模块）入口：

- 页内子导航文案同步中文化（未删减时显示「全部 / 标签 / 归档」），与主导航语言保持一致；
- `标签`（`/tags`，图标 `tags`）/ `归档`（`/archives`，图标 `archive`）/ `友链`（`/friends`，图标 `users`）/ `瞬间`（`/moments`，图标 `coffee`）列入移动菜单次级分组（`SECONDARY_NAV`，文案为中文、文字左侧带 `16px` 图标，删减哪个模块就去掉哪个入口）。页脚不渲染次级链接列与快捷键按钮，只保留版权、社交圆钮与备案底栏；`友链` / `瞬间` 的桌面端补充入口在多页面里程碑放到 `/about` 对应区块。

导航的当前项高亮规则：`isActive` 按路径首段匹配（例如 `/tags/`、`/archives/` 属于 `/posts` 之下的二级页面，高亮一级导航「文章」）。所有导航数组只准包含真实存在的页面路由，由 `test:dist` 死链检查兜底。

### 5.2 首页区块顺序（从上到下）

1. **Hero**：左栏为 eyebrow（`8px` 朱红点 + `4px --accent-soft` 静态光晕 + `--foreground-soft` 文案 `白雾茫茫丶 · 个人博客`）、Maple Mono CN 主标语「页边的白，留给代码与思考。」（在逗号后固定两行断行，后半句「留给代码与思考。」用 `--accent` 强调、`font-style: normal`、`font-weight: 400`，文字内容不变）、简介段落（等于 `SITE.desc`：`边白 · 记录代码、思考与灵感`，与 `site.json` 的 `hero` 字段同源）、带 `book-open` 前缀图标的实色朱红主按钮「开始阅读」（`--accent` 底 + `--on-accent` 字，多页面阶段指向 `/posts`）与带 `user-round` 前缀、`arrow-right` 后缀图标的次链接「关于我」（多页面阶段指向 `/about`）。右栏为**作者名片卡**（参考方案 A 的个人信息卡，**不放任何文章标题、摘要或精选标签**）：
   - 外观：`--radius-xl`（`22px`）圆角、`1px` `--border` 边框、`--surface` 实底、`--shadow-sm` 柔影；无左朱批竖线、无混合色底、无 `backdrop-filter`，多链接卡整体不做悬停位移。
   - 内容自上而下：`72px` 圆头像（显式 `width`/`height`）→ 作者名 `SITE.author` 与等宽副行 `@<裸域名首段> · <裸域名>`（默认 `@baiwumm · baiwumm.com`）→ 发丝线分隔的三栏统计 `<dl>`（`POSTS` / `GALLERIES` / `PROJECTS`：`<dt>` 小线性图标 + 等宽大写小标签，`<dd>` `1.6rem` 数字带 `tabular-nums`，列间竖向发丝线；列数 `--author-stat-count` 自适应）→ 两行元信息（`最近更新` 取可见文章最大 `modDatetime ?? pubDatetime` 按 `SITE.timezone` 格式化为 `YYYY.MM.DD`（无文章显示 `—`），`写作至今` 取当前年份减 `SITE.sinceYear` 的最小 `1` 年值，行首带对应小图标）→ 发丝线上的底部社交按钮行（仅 `SOCIAL_LINKS` 非空时渲染整块：每项为带边框的圆角按钮，左侧放对应品牌 SVG 图标 `github` / `x-social` / `linkedin` / `mail`、右侧放短标签 `GitHub` / `X` / `LinkedIn` / `邮箱`，外链用真实 `href`，悬停只改描边、文字与浅底色；**名片底部不放「关于我」按钮或链接**）。
   - 统计同源与联动：名片三栏只统计 `HOME_PORTALS` 中仍存在且非 `About` 的 `posts` / `galleries` / `projects` 对应项，数字与下方「四处走走」同名卡片共用页面组装层的同一份计数对象；删减模块从 `HOME_PORTALS` 移除对应项时，名片对应统计栏同步消失。
2. **四处走走（入口卡区）**：默认四张为「文章」（文章数）、「画廊」（照片总数）、「项目」（项目数）、「关于」（简介卡，数字位显示 `01`），数据来自 `src/config/navigation.ts` 的 `HOME_PORTALS`（独立数组，不复用主导航或次级导航数组，卡名 `label` 统一中文）。卡片顶行为「语义色点 + 中文类别名」（文章墨点 `全部文章`、画廊朱红点 `影像`、项目橄榄点 `开源`、关于暖灰点 `个人简介`）左置与 `2rem` 数字右置（字重 `400`），中部为图标芯片（`34px` 圆角浅底 + `--accent` 色 `18px` 线性图标，图标名取自 `HOME_PORTALS.icon`）与中文卡名并排的行，下方为中文描述（`0.875rem`、`line-height: 1.75`、`--foreground-soft`）；底部 `1px` `--border` 发丝线下方左置「进入」文字（默认 `--foreground-soft`，卡片悬停变 `--accent`）、右置 `arrow-right` 图标（卡片悬停时图标右移 `2px` 且颜色转 `--accent`，位移只包在 `@media (hover: hover) and (prefers-reduced-motion: no-preference)` 内）。区块头只保留左置可见 `h2`「四处走走」，**不渲染右侧导语 Tip 文案**。`HOME_PORTALS` 存卡片标识、图标名 `icon`、中文文案、色点语义 `dotTone`（`foreground` / `accent` / `olive` / `soft`）与路径字段，数字在页面数据组装时计算（文章取当前可见文章数，画廊取照片总数，项目取项目配置数，关于固定 `01`），不在配置里写死统计数。删减模块时从 `HOME_PORTALS` 移除对应卡片（文章与关于为核心入口，默认保留；首页 UI 预览阶段按 §3.1 保留默认四张用于视觉走查），桌面列数等于实际卡片数（默认 4 张 4 列、3 张 3 列、2 张 2 列；若只剩 1 张则隐藏该卡片区避免孤单单卡），窄屏 `2` 列、`<480px` `1` 列。
3. **最新文章**：经 `filterPosts` 过滤后的可见文章按 `modDatetime ?? pubDatetime` 倒序取前 6 篇（不排除 `featured`），列表式条目（左日期与阅读时长列 + `featured: true` 时标题上方的 `FEATURED` 胶囊徽标 + 标题 + 摘要 + 标签），底部为带 `arrow-right` 图标的「全部文章」链接。日期列展示排序所用的有效日期 `modDatetime ?? pubDatetime`，按单篇 `timezone ?? SITE.timezone` 格式化为 `YYYY年MM月DD日`，同列/同行附 `clock` 小图标 + 阅读时长（公式见 §6.1）；标签渲染为无 `#` 的胶囊文本，多页面阶段在标签路由存在时链接 `/tags/<slug>/`，首页 UI 预览阶段按 §3.1 输出纯文本徽章。

## 6. 页面与功能清单

所有页面的文档骨架都来自根布局 `src/layouts/Layout.astro`（只提供 `<html>`、`<head>`、SEO meta、JSON-LD、主题初始化内联脚本、`ClientRouter`、skip-link 与 `<slot />`，**只由 `MainLayout` 直接引用**）；全局搜索弹窗与返回顶部按钮统一挂在 `MainLayout.astro` 中（不挂载快捷键说明面板）（`PostLayout` 与 `AboutLayout` 内部都包一层 `MainLayout`：`PostLayout` 传 `wrapMain={false}` 并自行输出唯一 `<main>`，`AboutLayout` 用默认 `wrapMain={true}`，见 `architecture.md` §3）。

| 路由                  | 页面文件（相对 `src/pages/`） | 索引速览                |
| --------------------- | ----------------------------- | ----------------------- |
| `/`                   | `index.astro`                 | `sitemap` · WebSite     |
| `/posts`、`/posts/2`… | `posts/[...page].astro`       | `sitemap`               |
| `/posts/<slug>`       | `posts/[...slug]/index.astro` | `sitemap` · BlogPosting |
| `/tags`               | `tags/index.astro`            | `sitemap`               |
| `/tags/<tag>`         | `tags/[tag]/[...page].astro`  | `sitemap`               |
| `/archives`           | `archives/index.astro`        | `sitemap`               |
| `/projects`           | `projects.astro`              | `sitemap`               |
| `/galleries`          | `galleries/index.astro`       | `sitemap`               |
| `/galleries/<slug>`   | `galleries/[gallery].astro`   | `sitemap`               |
| `/friends`            | `friends.astro`               | `sitemap`               |
| `/moments`            | `moments/index.astro`         | `sitemap`               |
| `/about`              | `about.mdx`                   | `sitemap` · ProfilePage |
| `/search`             | `search.astro`                | `noindex, follow`       |
| `/disclaimer`         | `disclaimer.astro`            | `sitemap`               |
| `/404`                | `404.astro`                   | `noindex, follow`       |

各页完整区块功能与 SEO 配置（与上表一一对应）：

- **/**：文件：`src/pages/index.astro`。区块：§5.2 的三个区块。SEO：入 sitemap；`WebSite` JSON-LD（含 `SearchAction`）。
- **/posts、/posts/2…**：文件：`src/pages/posts/[...page].astro`。区块：页头（标题 + 篇数）+ 子导航（`All` / `Tags` / `Archives`）+ 文章卡片列表 + 分页（每页 12 篇）+ 页内即时筛选输入框（按当前已渲染文章卡片的标题与标签做纯客户端 DOM 过滤，不请求 Pagefind）。SEO：入 sitemap。
- **/posts/<slug>**：文件：`src/pages/posts/[...slug]/index.astro`。
  - 区块：页边栏 + 版心正文（Shiki 双主题代码块、链接卡、音乐卡、视频卡、图片灯箱）+ 系列导航 + 相关阅读（按标签重合度，最多 3 篇）+ 上一篇 / 下一篇（按站点排序 `modDatetime ?? pubDatetime` 的全站顺序）+ 分享 + Giscus 评论 + 返回顶部 + 沉浸阅读模式入口。
  - SEO：入 sitemap；`BlogPosting` + `BreadcrumbList` JSON-LD；动态 OG；`data-pagefind-body`。
- **/tags**：文件：`src/pages/tags/index.astro`。区块：标签云（带文章数）与单标签分页文章列表。SEO：入 sitemap。
- **/tags/<tag>**：文件：`src/pages/tags/[tag]/[...page].astro`。区块：标签云（带文章数）与单标签分页文章列表。SEO：入 sitemap。
- **/archives**：文件：`src/pages/archives/index.astro`。区块：按年 / 月分组的时间线（桌面左轴点线）。SEO：入 sitemap。
- **/projects**：文件：`src/pages/projects.astro`。区块：项目卡（名称、描述、语言色点、stars / forks、topics、GitHub 链接；`featured` 置顶）。SEO：入 sitemap。
- **/galleries**：文件：`src/pages/galleries/index.astro`。区块：画廊封面卡网格；详情页图片网格 + 灯箱（缩放 / 旋转 / 键盘 / 手势）+ 上一组 / 下一组 + 评论。SEO：入 sitemap。
- **/galleries/<slug>**：文件：`src/pages/galleries/[gallery].astro`。区块：画廊封面卡网格；详情页图片网格 + 灯箱（缩放 / 旋转 / 键盘 / 手势）+ 上一组 / 下一组 + 评论。SEO：入 sitemap。
- **/friends**：文件：`src/pages/friends.astro`。区块：友链分组卡片（头像、名称、简介、主页链接）+ 友链申请说明（复制模板 + 跳评论区）。SEO：入 sitemap。
- **/moments**：文件：`src/pages/moments/index.astro`。区块：瞬间流（文字、可选图片网格、音乐卡、视频卡、相对时间），**用 CSS 多列布局，禁止 JS 瀑布流搬移 DOM**。SEO：入 sitemap。
- **/about**：文件：`src/pages/about.mdx`（套 `AboutLayout.astro`）。区块：作者简介与头像、正在做的事、技能与工具（静态分组列表，不做跑马灯）、经历时间线、联系方式与社交链接、友链入口。SEO：入 sitemap；`ProfilePage` JSON-LD。
- **/search**：文件：`src/pages/search.astro`。区块：Pagefind 全文搜索页，支持 `?q=` 参数回填。SEO：`noindex, follow`，不入 sitemap。
- **/disclaimer**：文件：`src/pages/disclaimer.astro`。区块：内容免责声明正文（与小程序免责声明页文案逐句对齐）。SEO：入 sitemap。
- **/404**：文件：`src/pages/404.astro`。区块：纸面风格 404 提示 + 回首页按钮。SEO：`noindex, follow`。

### 6.1 功能行为要求

- **搜索**：全局搜索弹窗（`Cmd/Ctrl+K` 开关、`Esc` 关闭、原生 `<dialog>` 焦点圈定让 Tab 在弹层内循环、↑↓ 选择结果、关闭后焦点归还触发元素）与 `/search` 页共用 Pagefind 静态索引。Pagefind 只在构建后生成；开发模式未构建索引时显示明确提示，不抛未捕获异常。搜索弹窗背景不做光球动画，采用纸面索引卡样式（`ui-spec.md` §5）。
- **主题**：`html[data-theme="light"|"dark"]` 控制，跟随系统为默认；`localStorage` 键为 `theme`，值 `light` / `dark`；未手动设置时跟随 `prefers-color-scheme`。首屏在 `<head>` 内联脚本中同步设置 `data-theme` 与 `meta[name="theme-color"]` 防闪烁（FOUC）；View Transitions 导航前后同步主题避免闪色。
- **沉浸阅读模式**：在文章页页边栏操作区提供 `Read Mode` 切换按钮与快捷键 `r`（弹层打开时不响应）。开启后给 `<html>` 设置 `data-read-mode="true"`，隐藏页边栏、上下篇、相关阅读与评论区，正文宽度居中放大至 `44rem`（`70ch` 内）；提供字号缩放（`90%` / `100%` / `115%`）与 Maple Mono CN / 阅读衬线字体切换控件，字号偏好存 `localStorage` 键 `readScale`（默认 `1`）。切换到其它页面时自动退出阅读模式。
- **正文图片与灯箱收集**：Markdown 正文图片由自定义 rehype 插件（或 Astro Markdown 组件映射）统一渲染为带显式 `width` / `height` 与 `aspect-ratio` 包装容器的外壳，加载完成淡入（`--dur-base`），点击打开 `Lightbox`；`PostLayout` 的客户端灯箱脚本在初始化时收集 `article .app-prose img`（排除徽章 / 图标）作为一个相册序列，支持左右切图。全站只维护一个 `<dialog>` 外壳组件 `src/components/media/Lightbox.astro`（文章正文图、画廊详情、画廊内嵌 `GalleryEmbed`、瞬间图片四处复用，各自页面初始化各自收集各自的图片集）；开合必须有过渡动画（用 `@starting-style` + `transition-behavior: allow-discrete` + `overlay`，禁止 `display:none` 与 `opacity` 同帧切换）。
- **相关阅读算法**：与当前文章共享标签的文章按「共同标签数」降序排序；同分按站点列表顺序（`modDatetime ?? pubDatetime` 降序）排；排除当前文章自身、草稿与定时未发布文章；不足 3 篇时不用无关文章补齐（有几篇显示几篇，0 篇则不渲染整个区块）。最多取 `3` 篇。
- **上一篇 / 下一篇**：取全部已发布文章按站点顺序（`modDatetime ?? pubDatetime` 降序）排成的一维列表，当前文章的「上一篇」= 列表中紧跟其后的那篇（更早的），「下一篇」= 排在它前面的那篇（更新的）。
- **阅读时长与字数**：纯函数集中在 `src/lib/content/readingTime.ts`：先剔除围栏代码块、行内代码、HTML 标签与注释、指令行及 URL，图片标记不计字数，普通 Markdown 链接与引用式链接只保留锚文本；`wordCount = 汉字数 + 拉丁词数`（汉字按 Unicode Han 字符计，拉丁词按连续字母/数字词计，词内撇号、连字符与小数点不拆词），`readingTime = max(1, ceil(汉字数 / 400 + 拉丁词数 / 200))` 分钟，界面显示「X 分钟阅读」；导出层的 `readingTime` 与 `wordCount` 必须调用同一纯函数。
- **代码块**：构建期 Shiki 双主题（浅 `one-light`、深 `one-dark-pro`），在 `src/styles/prose.css` 内把 Shiki CSS 变量映射到暖纸底色；代码块右上角复制按钮文案固定宽度（「复制」→「已复制」），停留 `1600ms` 后恢复。
- **Pagefind 与搜索 UI 选型**：搜索弹窗与 `/search` 页统一使用 **Pagefind JavaScript API**（在 `src/lib/search/pagefind.ts` 里用 `new URL('/pagefind/pagefind.js', location.origin).href` 配合 `import(/* @vite-ignore */ url)` 动态加载并 await 其 `search()` 返回结果，再自绘结果卡片），**不使用 `@pagefind/default-ui` 的 `PagefindUI` 组件**——这样可以完全控制骨架屏（300ms 延迟显示 3 条静态骨架）、键盘 `↑↓` 选择、弹窗焦点归还与空态样式，不会出现两套交互口径。
- **OG 图字体**：Satori 必须显式传入字体文件 Buffer（不支持系统字体与 `.woff2`）。站点统一使用 SIL OFL 许可的 **Noto Serif SC（中文宋体标题）+ Inter（英文与数字）的 `.ttf`**，字体文件存放在 `src/assets/fonts/og/` 并随仓库提交（单文件在生成 OG 时按本张卡片用到的文字做代码点缓存），使用 `satori` 的 `fonts` 数组传入；不联网下载字体。模板字体色与底色引用暖纸常量。
- **复制版权**：正文选中复制超过 30 字时，剪贴板自动追加作者与原文链接（受 `SITE.copyNotice` 控制）。

### 6.2 模块删减清单（后续按需去掉部分功能时执行）

你可以按个人需要去掉下列任一可选模块。删减原则是**直接删干净文件、配置与引用，不用常驻布尔开关把关闭态死代码留在仓库里**。固定执行顺序：

1. **先回写本文件**：把被删模块从 §5 导航与首页、§6 页面清单、§6.1 行为要求和 §9 验收标准中移除或改写，并在 §4「明确不做」补上被砍掉的功能名，防止后续开发又加回来。
2. **按下面清单删代码与文档**：逐条执行「删文件与入口」「改配置与共用件」「契约与测试」「清理专题文档」四步；每条标注的**保留项**不要误删。
3. **机器兜底查残留**：代码实现阶段删完后跑 `pnpm build && pnpm test:dist`，用站内死链断言找出所有仍指向已删路由的 `<a href>` 并清干净；确认被删页面的 HTML 不再生成。
4. **旧链接处理**：若被删路由在旧站线上已存在且你不希望外部旧链接 404，在 `edgeone.json` 加一条 301 到语义最近的现存页（如 `/posts/`）；从未上线过的新路由不需要背 301 历史包袱，直接返回 404 即可。
5. **纯文档阶段删减**：如果删减发生在代码实现之前（只改文档），跳过第 3 步的构建命令，只做文档格式检查、文档相对链接检查，并确认各文档之间不再引用已删文件路径或已删小节。

**全站共用底座（不随单个模块删减而删除）**：根布局 `Layout` 与 `MainLayout` / `PostLayout`、浅/深主题切换与防闪脚本、`blog` 内容集合与 `/`、`/posts`、`/posts/<slug>` 核心文章页、`filterPosts.ts`、基础 SEO（canonical / OG / sitemap / RSS）；以及被多处复用的基础件——`Lightbox.astro`（只要文章正文图或瞬间图片仍在用就保留）、`--olive` 色彩 token（复制成功态也在用，只清理其画廊专用样式分支）、`src/scripts/client/copy.ts` 与 `1600ms` 常量（代码块与分享复制也在用）。

1. **Projects（开源项目）**
   - 删文件与入口：`src/pages/projects.astro`、`src/config/projects.ts`、`src/lib/content/github.ts`；`PRIMARY_NAV` 的 `Projects` 项、`HOME_PORTALS` 的 `Projects` 卡（作者名片 `PROJECTS` 统计栏随之隐藏）、移动菜单 `Projects` 项与名片/移动菜单对应入口。
   - 改配置与共用件：清理 `github.ts` 引用与项目统计拉取代码；`GITHUB_TOKEN` 不再被任何保留代码使用时，从 `.env.example`、Infisical 说明与 `astro.config.ts` `env.schema` 中移除。
   - 契约与测试：若 `weappApi` 契约保留，`/api/v1/projects.json` **保留文件并输出 `data: []`**，不再发起 GitHub API 请求，删除对应非空/拉取断言；若 `weappApi` 整组废弃则随导出层删除。
   - 清理专题文档：`ui-spec.md` §6 Error 中的 GitHub stars 例子改写通用错误降级规则、`development.md` §5 Projects 条目与 §2 `GITHUB_TOKEN` 行、`architecture.md` §2 树与 §4 中 `projects.ts`/`github.ts` 描述、`launch-runbook.md` §5 路由循环中的 `/projects/`。

2. **Galleries（图片画廊）**
   - 删文件与入口：`src/pages/galleries/`、`src/content/galleries/`、`GalleryCard.astro`、`GalleryEmbed.astro`、`src/lib/content/` 中画廊专用查询/封面函数；`PRIMARY_NAV` 的 `Galleries`、首页 `HOME_PORTALS` 画廊卡（作者名片 `GALLERIES` 统计栏随之隐藏）及移动菜单对应项。
   - 改配置与共用件：从 `content.config.ts` 删除 `galleries` 集合；从 MDX 全局注入组件中移除 `<GalleryEmbed>`；**保留** `Lightbox.astro`（只删画廊页面/画廊卡对它的调用）和 `--olive` token。
   - 契约与测试：若 `weappApi` 保留，`galleries/index.json` 保持存在并输出 `data: []`，不再产生 `galleries/<slug>.json`；`tags/index.json` 只聚合仍存在的集合（字段结构不变）；`stats.json` 的 `galleryCount` 与 `manifest.counts.galleries` 为 `0`，`manifest.resources` 与实际产出的静态 JSON 文件保持一致；删除画廊页面测试，改写导出测试中对非空画廊的假设。
   - 清理专题文档：`content.md` §2.2 整节、§1 目录树 `galleries` 行与 §3 画廊专属说明（600KB 通用上限与文章图压缩规则保留）、`development.md` §6 `<GalleryEmbed>` 行、`api-contract.md` §3 `tags/index.json` 聚合范围说明（JSON interface 字段不删）、`architecture.md` §2 树、`launch-runbook.md` §5。

3. **Moments（瞬间）**
   - 删文件与入口：`src/pages/moments/`、`src/content/moments/`、`src/lib/content/` 中瞬间专用查询；移动端菜单的 `Moments` 入口。
   - 改配置与共用件：从 `content.config.ts` 删除 `moments` 集合。正文里的 `::music` / `::video` 若 blog 文章仍在用则**保留**（要一起去掉按第 5 条 `mediaEmbeds` 执行）。
   - 契约与测试：若 `weappApi` 保留，`/api/v1/moments/index.json` 输出 `data: []`，`manifest.counts.moments` 与 `stats.momentCount` 为 `0`；删除瞬间 schema 与页面断言。
   - 清理专题文档：`content.md` §2.3 整节与 §1 `moments` 目录/命名规则、`architecture.md` §2 树与 §6 `IMAGE_GLOB_EXT` 中的瞬间引用说明（`IMAGE_GLOB_EXT` 本身保留）、`launch-runbook.md` §5。

4. **Friends（友链）**
   - 删文件与入口：`src/pages/friends.astro`、`src/config/friends.ts`；移动菜单以及 `/about` 页面上的友链入口与友链申请复制模板。
   - 改配置与共用件：清理 `friends.ts` 全部 import；保留通用复制工具 `copy.ts`。
   - 契约与测试：若 `weappApi` 保留，`/api/v1/friends.json` 保持存在并输出 `data: []`（符合 `FriendGroup[]` 类型）；删除友链相关断言。
   - 清理专题文档：`requirements.md` §5.1 与 §6 对应行、`architecture.md` §2 树、`development.md` §5 友链头像条目、`launch-runbook.md` §5。

5. **mediaEmbeds（正文扩展卡片指令：`::music` / `::video` / `::link-card`，可单独或组合删减）**
   - 删文件与入口：按勾选删除 `src/lib/markdown/` 下对应的 `remarkMusic.ts` / `remarkVideo.ts` / `remarkLinkCard.ts`、`src/components/media/` 下对应的卡片组件，以及 `astro.config.ts` `markdown.processor` 里的插件注册和 MDX 组件映射。三项中音乐与视频全删时才删 `src/styles/media.css`、`src/scripts/client/media.ts` 与 `scripts/fetch-media-cache.mjs`；`link-tdk-cache.json` 只在链接卡也删除时才删。
   - 改配置与共用件：音乐卡删除后把 `ui-spec.md` §7.4 的黑胶旋转从常驻动画白名单移除（音乐卡也删光时白名单为空、常驻动画清零）；若仍有任一音视频卡，保留媒体互斥协调器剩余部分并同步清理无引用函数；代码块 `[!code ...]` 行高亮是核心代码块能力，**不属于本模块，保留**。
   - 契约与测试：删除被砍指令对应的 `parse*` 单元测试与页面组件断言；`weappApi` 保留时 `api-contract.md` §4 的 `Block` 联合类型属于冻结结构，**类型成员保留不删**，只是导出结果不再产生对应类型的 block（Block 解析改为调用仍在的解析器）。代码块 tokens 中不得残留 `[!code` 的导出测试保留。
   - 清理专题文档：`development.md` §6 表格对应行、解析器共用段落与缓存表对应行，`content.md` §3 第 3 条（仅在视频卡也删除时改写视频处理规则），`ui-spec.md` §5 `media` 相关卡片与 §7.4 白名单，`architecture.md` §2 树与 §5.4 按需加载媒体脚本段落。

6. **Comments（Giscus 评论）**
   - 删文件与入口：`src/components/comments/Comments.astro`、`src/lib/comments/giscus.ts`、`public/giscus/`、`src/pages/comment-titles.json.ts`、根目录 `giscus.json`、`scripts/giscus-notify/`、`.github/workflows/giscus-comment-notification.yml`；删除所有页面（文章页、画廊详情页等）对 `<Comments />` 的引用。
   - 改配置与共用件：从 `astro.config.ts` `env.schema`、`.env.example`、Infisical 与 `scripts/check-env.mjs` 必需项中同步移除 `PUBLIC_GISCUS_REPO`、`PUBLIC_GISCUS_REPO_ID`、`PUBLIC_GISCUS_CATEGORY`、`PUBLIC_GISCUS_CATEGORY_ID` 四项；从 `edgeone.json` 移除 `/giscus/*` 的 CORS 响应头规则。
   - 契约与测试：13 个 `/api/v1/*` 端点**不包含评论数据**，删除 Giscus 不影响 `weappApi` JSON 契约；删除 `giscus.ts` 单测、本文件 §9 第 7 条以及 `test:dist` 的 `comment-titles.json` 断言。
   - 清理专题文档：`requirements.md` D8、§6、§8.1、§9，`architecture.md` §2 树、§3、§7 整节、§8 评论条目，`ui-spec.md` `Comments.astro` 基准与 §6 Giscus Loading，`development.md` §2 密钥表与必需项说明，`testing.md` §1.2 CI 说明/§2/§4，`launch-runbook.md` §2/§4/§5/§6/§7。

7. **Search（网页 Pagefind 全文搜索；不等于小程序检索 JSON）**
   - 删文件与入口：`src/pages/search.astro`、`src/components/search/SearchModal.astro`、`src/lib/search/pagefind.ts`、`scripts/clean-search.mjs`；`MainLayout` 里的 `SearchModal` 挂载、Header 搜索圆钮及 `⌘K` / `Ctrl+K` 全局快捷键。`/posts` 页内即时筛选输入框是纯 DOM 过滤、不依赖 Pagefind，默认可继续保留。
   - 改配置与共用件：从 `package.json` `build` 移除 `clean-search.mjs`、Pagefind CLI 与拷回 `public/pagefind` 步骤，删除本地 `public/pagefind/`；从 `src/lib/seo/jsonLd.ts` 的 `WebSite` JSON-LD 移除 `SearchAction`（否则会向搜索引擎声明一个已不存在的 `/search`）；清理 `astro.config.ts` sitemap filter 中的 `/search` 排除项。
   - 契约与测试：`/api/v1/search/titles.json` 与 `/api/v1/search/terms.json` 属于小程序 `weappApi` 冻结契约，**不随网页 Pagefind 删除**；`weappApi` 保留时它们照常生成。删除 `test:dist` 中 Pagefind 索引存在断言和搜索页 `noindex` 断言，保留首页 JS 预算与死链断言。
   - 清理专题文档：`requirements.md` §5.1、§6、§6.1 搜索两条、§8.1、§9，`architecture.md` §1 搜索行、§2 树、§3、§8（把 Pagefind 拷回从「勿推翻」行移除，`prune-assets` 保留），`development.md` §3 构建管线，`testing.md` §1.2、§3、§4，`ui-spec.md` `SearchModal.astro` 基准、§6 Loading 搜索项与 §8 性能预算中的 Pagefind 例外说明。

8. **标签页面（`/tags`、`/tags/<tag>`；注意与文章 `tags` 字段区分）**
   - 删文件与入口：`src/pages/tags/`（含标签 OG 端点）与 `src/lib/content/tags.ts`（若其它模块不引用；`tags` 字段聚合函数若被相关阅读/SEO 使用则保留仍被引用的纯函数）；移动菜单「标签」入口与 `/posts` 子导航中的 `Tags` 项。
   - 改配置与共用件：`blog` frontmatter 的 `tags` 字段**保留**（相关阅读、文章标签展示、JSON 的 `tags` 字段都依赖它）；如果只想隐藏标签跳转链接，把文章标签渲染改为纯文本徽章而不带 `/tags/...` 链接。
   - 契约与测试：若 `weappApi` 保留，`/api/v1/tags/index.json` **继续正常输出**（数据来自 frontmatter `tags` 聚合，不依赖网页标签页），`Tag.slug` 仍用统一 slug 函数；删除标签页路由与标签 OG 断言，保留 `tags` 字段相关测试。
   - 清理专题文档：`requirements.md` §5.1、§6、§8.1 标签 OG 条目，`architecture.md` §2 树与 `tags` OG 相关行，`testing.md` §4，`launch-runbook.md` §5。

9. **Archives（归档页 `/archives`）**
   - 删文件与入口：`src/pages/archives/index.astro`、`src/lib/content/archives.ts`（若无其它调用方）；移动菜单 `Archives` 入口与 `/posts` 子导航中的 `Archives` 项。
   - 改配置与共用件：清理 `archives.ts` import；文章 `pubDatetime` 字段与日期格式化工具保留。
   - 契约与测试：`weappApi` 13 个端点没有独立归档端点（时间聚合在 `stats.json` 内由 `pubDatetime` 直接计算，不依赖归档页文件），删归档页不影响 JSON 契约；删除归档路由断言并保留 `stats` 测试。
   - 清理专题文档：`requirements.md` §5.1、§6，`architecture.md` §2 树与 `lib/content` 清单，`launch-runbook.md` §5。

10. **Read Mode（沉浸阅读模式）**
    - 删文件与入口：`src/components/post/ReadMode.astro` 及 `PostLayout` 中的挂载点、快捷键 `r` 监听。
    - 改配置与共用件：删除 `data-read-mode` 属性相关 CSS、`localStorage` 的 `readScale` 读写逻辑；代码复制、灯箱、TOC 等常规阅读功能保留。
    - 契约与测试：纯客户端显示模式，不影响任何 JSON 契约；删除阅读模式切换走查项与单测（若有）。
    - 清理专题文档：本文件 §4 第 5 条改写为「不做全文语音朗读（Web Speech TTS），也不做沉浸阅读模式（Read Mode）」并同步删 §6 与 §6.1 对应条目，`ui-spec.md` 阅读模式相关样式状态，`architecture.md` §2 树中 `ReadMode.astro`。

11. **weappApi（小程序静态 JSON 契约：13 个 `/api/v1/*` 端点）**
    - 删文件与入口：只有当你明确确认**不再需要服务既有微信小程序客户端**时才整体执行。删除 `src/pages/api/v1/`、`src/lib/export/`、`docs/api-contract.md`；保留的缓存文件已放在 `src/lib/markdown/cache/`，不受删除 `export/` 影响。
    - 改配置与共用件：从 `package.json` / `test:dist` / `testing.md` 中移除全部导出契约断言与体积预算中的 JSON 专项；从 `astro.config.ts` 与图片配置中清理仅为导出 `TIERS` 服务的约束说明（`image.breakpoints` 本身若网页 `<Image>` 还用就保留）；`pinyin-pro` 若只为导出检索使用则从依赖中移除；`launch-runbook.md` 冒烟第 5 组删除；`stats` / 检索缓存相关说明同步清理。
    - 契约与测试（强制红线）：**禁止只删 13 个端点中的一部分却让其余端点和 `manifest.json` 继续声称 `schemaVersion: 1` 冻结契约可用**。旧小程序若仍请求该域名，`/api/v1/*` 消失会导致对应页面白屏/报错；废弃前必须先让旧客户端版本停止访问旧路径（升级客户端改源或确认旧客户端已停用），再整组下线。`docs/api-contract.md` 整份移除后，同步删掉其它文档里指向它的相对链接（本仓库要求文档相对链接零失效）。
    - 清理专题文档：本文件 §1 小程序半句、D9、§6 `/disclaimer` 的小程序文案对齐说明（`/disclaimer` 页面本身可保留为站内声明）、§8.2 整节、§9 第 3/4 条中的导出项；`architecture.md` §1 `pinyin-pro` 行、§2 树 `api/v1/` 与 `lib/export/`、§6 `image.breakpoints` 导出联动、§8 导出契约行；`development.md` §3 与 §6 导出共用说明；`testing.md` §2 第 3 项与 §3 JSON 契约断言；`README.md` 特性中的静态 JSON 条目与文档导航 `api-contract.md` 行。

## 7. 内容模型

默认三个内容集合（`src/content.config.ts` 用 `zod` schema 校验；删减画廊或瞬间模块时移除对应行与 schema）：

| 集合        | 内容目录                        | 必填字段                              |
| ----------- | ------------------------------- | ------------------------------------- |
| `blog`      | `src/content/blog/`             | `title`、`description`、`pubDatetime` |
| `galleries` | `src/content/galleries/<slug>/` | `title`、`description`、`pubDatetime` |
| `moments`   | `src/content/moments/`          | `pubDatetime`、`text`                 |

目录布局与全部可选字段（与上表对应）：

- **blog**：目录约定：`src/content/blog/`（`xxx.md` / `xxx.mdx` 或 `<slug>/index.md`）。可选字段：`modDatetime`、`tags`（默认 `["others"]`）、`featured`、`draft`、`series`、`ogImage`、`coverImage`、`canonicalURL`、`timezone`。
- **galleries**：目录约定：`src/content/galleries/<slug>/index.md` + 图片。可选字段：`coverImage`、`tags`、`images`（`{ file, alt? }[]`）。
- **moments**：目录约定：`src/content/moments/`（`<id>.md` 或 `<id>/index.md` + 本地图片）。
  - 可选字段：`images`（本地图片相对路径数组，未写为 `[]`）、`tags`（未写为 `[]`）、`music`（`platform` 限 `netease` / `qq`，含 `id` / `audio`）、`video`（`id` 或 `src` + `poster` 等）。

过滤口径：草稿（`draft: true`）一律不发布、不导出；定时发布按「提前 `SITE.scheduledPostMargin`（默认 15 分钟）可见」处理，即 `pubDatetime > now + 15min` 时才隐藏，等价于 `now > pubDatetime - 15min` 时可见。dev 模式下（`import.meta.env.DEV`）只豁免时间判断以便预览定时稿，但 `draft: true` 在 dev 与生产构建都隐藏。所有过滤只在 `src/lib/content/filterPosts.ts` 实现一次。

## 8. 端点与外部契约

### 8.1 站内基础端点

- `/rss.xml`：RSS 2.0（含 `public/rss.xsl` 样式表引用，XSL 配色同步暖纸）。
- `/robots.txt`、`/sitemap-index.xml`（`@astrojs/sitemap` 生成，保留网页搜索页时排除 `/search`）。
- `/og.png`（站点默认 OG）、`/posts/<slug>/index.png`（文章 OG）、`/tags/<tag>/og.png`（标签 OG，保留标签页面时），由 Satori + `@resvg/resvg-js` 构建期生成，暖纸风格（宋体标题、纸底、朱红印章点）。
- `/comment-titles.json`（保留评论模块时）：`posts/<slug>`（**无前导斜杠、无尾斜杠**）→ 文章标题映射，供评论邮件通知脚本 `scripts/giscus-notify/send-email.js` 查真实中文标题；根路径特殊页若收录则用 `about` 这种无前导斜杠形式（邮件脚本查表前会把 `discussion.title` 剥掉首尾斜杠后再查）。
- `/version.json`：`{ "version": "<package.json version>" }`。

### 8.2 小程序 JSON 契约（冻结面）

以下 13 个静态 JSON 端点路径与结构**默认保留**（契约独立冻结），供仓库外部的已发布微信小程序客户端消费（本仓只产出静态 JSON，不内嵌小程序源码）。若后续整体废弃 `weappApi` 契约，按 §6.2 第 11 条与 [api-contract.md](api-contract.md) §1 执行整组下线，不允许单独删其中几个端点：

1. `/api/v1/manifest.json`
2. `/api/v1/site.json`
3. `/api/v1/posts/index.json`
4. `/api/v1/posts/<slug>.json`
5. `/api/v1/galleries/index.json`
6. `/api/v1/galleries/<slug>.json`
7. `/api/v1/moments/index.json`
8. `/api/v1/tags/index.json`
9. `/api/v1/friends.json`
10. `/api/v1/projects.json`
11. `/api/v1/stats.json`
12. `/api/v1/search/titles.json`
13. `/api/v1/search/terms.json`

各端点 `data` 载荷的**逐字段类型定义**（`PostMeta`、`PostDetail`、`Block` AST、`AssetRef`、`Manifest`、`TitleIndex`、`TermIndex` 等）以 [api-contract.md](api-contract.md) 为准——该文件为小程序端唯一契约对齐源，字段名、嵌套与类型必须与线上客户端完全一致。

契约红线（任何一条违反都视为不通过验收）：

- 外层统一 Envelope：`{ schemaVersion: 1, buildId, generatedAt, data }`；`schemaVersion` 恒为 `1`，只允许加性可选字段，不允许删字段、改字段类型、改嵌套层级。
- `assetBase` 恒为 `https://www.baiwumm.com`（无尾斜杠），所有输出 URL 不得出现裸域 `https://baiwumm.com` 或协议相对 `//_astro/`。
- 列表不分页；文章列表按 `pubDatetime` 降序（与站点列表的 `modDatetime ?? pubDatetime` 双轨口径各自保持，不得强行统一）。
- `site.json` 的 `theme.accent` 与 `theme.accentDark` 必须从 `src/styles/tokens.css` 中的 `--accent` 声明解析得到（当前分别为浅 `#c64a30`、深 `#e8785e`），不得在代码中写死常量；解析函数集中在一处并有单元测试覆盖。
- 图片引用 `AssetRef` 结构冻结，格式恒为 `webp`；导出层从 `astro:assets` 构建期已产出的变体档位中挑选（`TIERS ⊆ image.breakpoints`，`image.breakpoints` 固定为 `[640, 800, 1200, 1600]`），档位挑选与 [api-contract.md](api-contract.md) §3.1 一致：优先取「≤ 目标宽度的最大可用档」，若所有变体都大于目标宽度则回落取最小可用变体，并如实写实际像素宽度；导出管线只选择已生成的变体，不另起 sharp 重编码任务（`1×1` 平均色采样除外）。
- 体积硬上限：单请求 JSON ≤ 400KB，`search/titles.json` ≤ 64KB，首页 JSON 合计 gzip ≤ 120KB，单篇正文 ≤ 200KB；由 `test:dist` 在构建产物上强制校验。
- 导出过程禁止为生成链接卡或媒体卡而实时抓取外站 TDK / 元数据（只能读 `src/lib/markdown/cache/` 下对应的 `link-tdk-cache.json` / `music-cache.json` / `video-cache.json`）。

## 9. 可检查的验收标准

验收分两个阶段口径，不得混用：

**纯文档阶段验收**（适用条件：仓库无根 `package.json`）：

- 仓库只含 `AGENTS.md`、`README.md`、`docs/`、`public/avatar.png`、基础仓库配置（`.gitignore` / `.gitattributes` / `.prettierignore` / `.env.example`）与内置第三方技能目录 `.agents/skills/ai-commit-trailer/`（只含 `SKILL.md`、`LICENSE`、`references/` 与 `scripts/normalize.mjs` 共 6 个文件，无 `package.json`、无外部依赖、无嵌套 `AGENTS.md` 或 `.github/workflows`），不含根 `package.json`、`src/`、`astro.config.ts`、构建产物或根 `.github/workflows/` CI 文件。
- 全部 Markdown 通过 Prettier 格式检查，所有文档相对链接指向真实存在的文件（无指向已删文件的死链），`git diff --cached --check` 无空白错误。
- 分支为独立孤儿分支 `refactor/design`（与 `main` 无共同祖先），`main` 分支引用未被移动。

**首页 UI 预览阶段验收**（当前阶段；适用规则见 §3.1）：

- `pnpm check`、`pnpm lint`、`pnpm format:check`、`pnpm test`（已实现纯函数的单测）与 `pnpm build`（`astro check && astro build`）退出码均为 `0`。本阶段**不定义也不宣称通过** `pnpm test:dist` 与 `pnpm verify`；二者在入口页面、导出契约与 Pagefind 管线接入后恢复为强制门禁。
- 首页保留 §5.2 三个区块并使用显式标注的合成预览数据；除 Logo 指向 `/` 与真实社交/备案外链外，指向未建路由的 `<a>` 不输出 `href`，`dist/` 只生成首页路由 HTML（不生成任何虚构文章详情或其它业务页面），`WebSite` JSON-LD 不含指向未建 `/search` 的 `SearchAction`，`sitemap` 只包含 `/`。
- 视觉与行为走查（Chrome 实测）：`light` / `dark` × `1440px` / `390px` 截图通过，无横向溢出；Hero 标题字阶与两行断行、作者名片卡圆角/三栏统计与无文章标题混入、入口卡默认四列与 `<480px` 一列、列表左 `140px` 日期列与发丝线符合规范；全局计算 `font-family` 首位为 `Maple Mono CN` 且所需字体分片请求成功（无 404）、首屏 CLS ≤ `0.02`，页脚无 `.footer-top` 且无快捷键按钮、不挂载 `ShortcutsPanel`；桌面导航与移动菜单为中文标签且每项图标已渲染；名片底部无「关于我」链接且社交按钮图标正常；入口卡标题为中文、无右侧导语 Tip、描述字号 `0.875rem`；强调色为朱红、卡片无 `backdrop-filter`；`prefers-reduced-motion: reduce` 下无位移/缩放残留，触屏模拟点击后无悬停位移残留；搜索弹窗可用 `Esc` 幂等关闭、焦点归还触发按钮、滚动锁成对释放；主题三态循环、`localStorage` 键 `theme` 与 FOUC 防闪脚本行为正确；首页首屏客户端 JS gzip ≤ `40KB`。

**代码实现阶段验收**（进入多页面与全量功能开发后按声明的累计里程碑推进；已按 §6.2 删减的模块只验收保留部分，并确认被删路由不再生成；**合并回 `main` 前本节 1–8 项必须全部满足**）：

1. `pnpm run check`（= `astro check` 类型检查）退出码 0，`0 errors`。
2. `pnpm run lint` 与 `pnpm run format:check` 退出码 0。
3. `pnpm run test`（纯逻辑单元测试：slug、阅读时长、TOC，以及保留模块对应的导出层字段、色彩解析等）全部通过。
4. `pnpm run build`（需要密钥时用 `pnpm build:secrets`）退出码 0，且 `pnpm run test:dist` 退出码 0——巡检范围与当前保留模块一致：保留 `weappApi` 契约时断言 13 个端点全部存在（删减的子模块对应集合端点返回合法空数组）、Envelope `schemaVersion=1`、无裸域 / `//_astro/`、体积预算达标；保留网页 Pagefind 搜索时断言索引生成；所有保留页面的 `canonical` 与站内链接正确、无死链。
5. 视觉验收：首页、文章详情、列表页在 `light` / `dark` 双主题、`1440px` / `390px` 两种视口下截图走查通过——无横向溢出、正文宽度不超过 `68ch`、强调色为朱红、卡片无玻璃模糊层。
6. 动效验收：在 DevTools 开启「减少动态效果」（`prefers-reduced-motion: reduce`）后，全站无位移 / 缩放动画、无平滑滚动、无跑马灯；在触屏模拟（`pointer: coarse` / `hover: none`）下点击卡片后无悬停位移残留。
7. 评论链路四处口径一致（仅保留评论模块时验收）：`Comments.astro`（页面 URL 带尾斜杠）、`comment-titles.json.ts`（键名无前导/尾斜杠）、`send-email.js`（剥掉首尾斜杠查表）、根目录 `giscus.json`（白名单域名）。
8. 全部门禁通过且用户明确验收批准后，才允许按 [release.md](release.md) §2 讨论合并或切换到 `main`。
