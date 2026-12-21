# 工程注意事项（Important Notes）

> 本文是 Margin 项目 AI 协作文档之一，总纲与核心原则见根目录 [AGENTS.md](../AGENTS.md)。
> 记录已知陷阱与隐式约定；**任何修改前应扫读一遍**，避免踩中前人已经踩过的坑。

- **搜索索引只在 build 后存在**：`public/pagefind` 被 gitignore，全新 clone 后 dev 环境搜索不可用，需先 `pnpm run build`；dev 下页面会显示「先 build」提示。
- **画廊 / 瞬间图片 glob 5 处重复，扩展名清单以本条为权威**：渲染侧五处为 `src/pages/galleries/index.astro`、`src/pages/galleries/[gallery].astro`、`src/components/Card.astro`、`src/components/GalleryEmbed.astro`、`src/pages/moments/index.astro`，现值 `.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP}`。新增一种扩展名时五处需同步，小程序导出管线里同一清单的三处 glob（`src/utils/export/globs.ts` 的 blog / galleries / moments）也要保持一致；`docs/content.md` 的格式清单需相应更新（当前口径不支持 `.HEIC`，需先转换）。
- **`GalleryEmbed` 的 slug 必须与画廊目录名完全一致**：`<GalleryEmbed slug="...">` 的取值要与 `src/data/galleries/<slug>/` 逐字一致，否则会渲染「Gallery not found」错误块；新增内容时先核对着名字。
- **主题初始化**：`Layout.astro` 内联 FOUC 脚本默认跟随系统偏好，而 `src/scripts/theme.ts` 内部默认值为 `dark`，正常运行依赖内联脚本先执行；改动初始化顺序会引入闪变（FOUC）。
- **品牌资产的真实对应关系**：`src/assets/logo/margin.svg` 是 `Ba{·}wumm` 文字商标（花括号 + 中心点，viewBox 已贴紧墨迹为 `138.25 39.75 728.75 139`），`src/assets/logo/mark.svg` 才是方形「版心」标记，两者在 Header / Footer 组成横排 lockup。站点图标只有 `public/favicon.svg` 与 `public/apple-touch-icon.png`（后者靠 iOS 根目录约定被自动发现，`Layout.astro` 内没有对应 `<link>`）。`public/logo.png` 只被 `Layout.astro` 的 JSON-LD `publisher.logo`（schema.org 要求绝对 URL）引用，不要把它当站点图标。
- **logo 上色依赖 Astro 把 `.svg` 内联**：`.logo-mark-block` 与 `.logo-sphere path`（文字商标的花括号）在 `global.css` 里吃 `var(--accent)`，外框与字母走 `currentColor`；成立前提是 import 的 SVG 被原样注进 DOM（可在 `dist/*.html` 里直接 grep 到 `logo-mark-block` 验证）。若改成 `<img src="/...svg">` 引用，CSS 变量与 `currentColor` 会整体失效。
- **accent 默认值决定在 FOUC 内联脚本里**：`Layout.astro` 内联脚本按 `localStorage`（用户手动选过）> `sessionStorage`（本标签页会话已抽过）> 五档等概率随机的顺序写 `data-accent`，随机值只写 `sessionStorage`、不占用 `localStorage`；`theme.ts` 的 `DEFAULT_ACCENT = "blue"` 仅是内联脚本未执行时的兜底。**副作用**：首次访问的强调色是非确定的，截图或走查需要稳定颜色时先在控制台执行 `localStorage.setItem("accent", "blue")` 再刷新。
- **favicon 跟不了 `data-accent`，只能 JS 重算**：`theme.ts` 的 `reflectFavicon()` 读运行时 `--accent` 生成 data URL 覆盖 `link[rel=icon]`，挂在 `reflectAccent()` 与 `reflectPreference()` 上（accent 明暗两态色值不同，主题切换也要重算）。静态 `public/favicon.svg` 只负责首屏与无 JS，其外框深浅用 SVG 内 `@media (prefers-color-scheme)` 跟随**浏览器**而非站点 `data-theme`，否则标签页底色与描边同色会让图标看不见。`apple-touch-icon.png` 保留不透明深底板（iOS 读静态 PNG，透明底会被填黑）。
- **搜索索引的复制是跨平台的**：`build` 脚本用 Node 的 `fs.cpSync` 把 `dist/pagefind` 复制到 `public/pagefind`（Windows / Linux 均可），dev 下搜索需先 build 一次。
- **搜索索引体积是 CJK 词条分片，不是「内容太多」**：`dist/pagefind` 约 31MB，其中 `index/` 28MB、854 个约 33KB 分片，只覆盖 83 个带 `data-pagefind-body` 的页面；`--exclude-selectors pre` 与临时移走 `dist/tags` 重建都不会改变体积（tags 页本来就不入索引）。用户搜索时按需拉取分片、不下载全量，所以不要为了体积去裁正文；真要减只能减少索引内容，属于搜索质量取舍。
- **构建后会整理图片资源**：`scripts/prune-assets.mjs` 在 `astro build` 之后先按内容去重（同一张图被不同组件以不同参数请求时，Astro 会落出多份字节相同、文件名不同的变体），再删除没有任何引用的图片（`import.meta.glob({ eager: true })` 只为取宽高就会把每张源图原件落盘）。它只碰字节相同或无引用的文件，发现「引用了不存在的图片」会直接报错；不要用单纯的「有没有被正文用到」来手删内容目录里的图。
- **已转视频的 GIF 源文件要同步删除**：`docs/content.md` 要求屏幕录制类演示优先用 mp4 + 首帧海报并在正文改用 `::video`，原 GIF 若不再被任何正文引用就直接删（git 历史仍在），否则它会被画廊/正文 glob 继续打进构建产物。
- **超大动图会超出 sharp 像素上限，被原样拷成 `.webp`**：`宽 × 高 × 帧数` 超过 sharp 默认 `limitInputPixels`（268M）时，Astro 图片服务解析失败并退化成「把原件字节换个扩展名落盘」——产物文件头仍是 `GIF8`，服务端却按 `image/webp` 下发，严格按 MIME 解码的浏览器（如 Safari）会显示裂图；字节数也完全没变。触发示例：1920×790×336 ≈ 509M 像素。验收方法：`od -An -tx1 -N4 dist/_astro/<name>.webp`，出现 `47 49 46 38` 就是伪装成 webp 的 GIF。修法是把源图压进上限内（转成 1200 宽动画 WebP，1395KB → 783KB，且 `sharp` 能正常出变体），不要靠调高 sharp 上限换构建内存。
- **生产构建依赖 devDependencies**：`@tailwindcss/typography`、`@pagefind/default-ui` 位于 devDependencies 但生产构建需要，CI 安装不要用 `--prod`。
- **测试现状**：站点侧 `tests/`（node --test，11 例，含 dist 契约巡检）；小程序侧 `apps/weapp/` vitest（229 例，CI 的 Weapp Gates 强制）。站点 UI 改动仍以人工验证为主；View Transitions 下最常见的回归是事件监听器重复绑定。
- **Markdown 插件改动需强制重建内容缓存**：Astro 内容层可能复用旧渲染结果；修改 remark/Shiki 等插件后，使用 `pnpm exec astro build --force` 重新生成内容缓存再验证产物，避免构建成功但 `dist` 仍是旧 HTML。
- **提交历史较短**：版本 tag 自 `v1.1.0` 起，重大改动前建议先提交或备份当前状态。
- **pnpm 原生依赖构建白名单**：`pnpm-workspace.yaml` 的 `allowBuilds` / `onlyBuiltDependencies` 已放行 esbuild 与 sharp；新增带原生构建脚本的依赖时必须同步该白名单（且按 AGENTS.md「修改原则」先征得用户同意）。
- **tsconfig 中的 `jsx: "react-jsx"` 是上游遗留**（站点 `src/` 无 React 依赖），不要据此引入 React 组件；例外是 `apps/weapp/` 小程序子项目（Taro + React 工程，2026-12-21 并入，根 tsconfig 已 `exclude`）。
- 不要删除 `public/` 下被页面引用的资源（favicon、`audio/` 等）。`default-og.webp` 已删除，`SITE.ogImage` 指向 `/og.png`，勿再恢复。
- **AI 用量页的快照与对齐口径**：`/ai-usage` 的数据在构建期从 token-usage 的 `GET /api/badge/data` 拉取，写回 `src/data/ai-usage.json`（入 git；配了变量就每次构建回源，`TOKEN_USAGE_SYNC=off` 跳过联网）。两个易踩点：① 缓存路径要用 `process.cwd()` 拼 `src/data/ai-usage.json`——用 `import.meta.url` 在构建产物里会指向 Vite 的中间 chunk，写不进仓库；② 快照的起始日是「今天 − 364 天」而不是周一，热力图切周前必须按首日星期补空位（见 `src/components/AiUsageHeatmap.astro`），否则整列会错 1–6 行、与星期标签对不上。
- **评论页 URL 统一带尾斜杠，Giscus 标题依赖 `location.pathname`**：站内链接由 `getPath()` 生成、无尾斜杠，而 canonical / Sitemap / Pagefind 都是带尾斜杠，EdgeOne 也不做路径 301（两种形态都返回 200）。`Comments.astro` 在注入 giscus 前用 `normalizePagePath()` 把地址栏归一为带尾斜杠形态，保证一篇文章只有一个 Discussion 标题；`dist/comment-titles.json` 的键名则**刻意保持无尾斜杠**（`scripts/giscus-notify/send-email.js` 会先剥掉 `discussion.title` 的尾斜杠再查表）。评论链路四处口径——`Comments.astro`（标题带尾斜杠）、`comment-titles.json` 键名（无尾斜杠）、`send-email.js`（剥尾斜杠）、根目录 `giscus.json`（域名白名单，缺失则任意域名都能嵌入评论区）——改任何一处都必须评估其余三处。
- **`astro:after-swap` 按需挂载，不是统一模式**：目前挂载的有 `src/pages/galleries/[gallery].astro`、`src/components/GalleryEmbed.astro`、`PostLightbox`、`MomentLightbox`、`Header.astro` 与 `src/scripts/theme.ts`（画廊列表页 `galleries/index.astro` 用 `astro:page-load`）。画廊灯箱走 `after-swap`，其余用于在新 DOM 上重算滚动 / 主题 / 持久状态；不要按「统一模式」改写，否则 View Transitions 切换后可能不初始化。
