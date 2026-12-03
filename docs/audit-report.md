# Margin 项目全面审计报告

> **审计日期**：2026-12-03  
> **审计基线**：`v1.7.0`（分支 `main`，HEAD `a0a1bee`）  
> **审计范围**：布局与页面、客户端脚本与样式、工具库与 Markdown/Rehype 插件、小程序导出管线与 API v1 端点、依赖与构建脚本、CI/Git 钩子、测试覆盖、文档与注释同步性  
> **审计方式**：全仓只读静态审查 + `eslint` / `astro check` / `prettier --check` / `compress-images --check` / `pnpm audit` + `dist/` 产物实测核验（未修改任何代码）

---

## 目录

1. [项目现状与主要风险概览](#1-项目现状与主要风险概览)
2. [按严重程度分级的问题清单](#2-按严重程度分级的问题清单)
   - [Critical（数据损坏 / 核心功能失效）](#critical数据损坏--核心功能失效)
   - [High（严重功能缺陷 / 资源泄漏 / CI 门禁失效）](#high严重功能缺陷--资源泄漏--ci-门禁失效)
   - [Medium（边界条件 / 体验退化 / 架构隐忧）](#medium边界条件--体验退化--架构隐忧)
   - [Low（可维护性 / 无障碍 / 细节打磨）](#low可维护性--无障碍--细节打磨)
3. [性能优化专题](#3-性能优化专题)
4. [依赖、构建配置与测试覆盖评估](#4-依赖构建配置与测试覆盖评估)
5. [项目文档、接口契约与注释同步缺口](#5-项目文档接口契约与注释同步缺口)
6. [与现有目标匹配的新功能与能力增强建议](#6-与现有目标匹配的新功能与能力增强建议)
7. [优先级总览（与开发文档索引）](#7-优先级总览与开发文档索引)

---

## 1. 项目现状与主要风险概览

### 1.1 项目规模与技术基线
- **技术栈**：Astro 7（纯静态 SSG）· TypeScript 6（`strict`）· Tailwind CSS 4（CSS-first）· MDX · Shiki · Pagefind 1.6 · Satori + `@resvg/resvg-js` · dayjs · pnpm 12。
- **架构特征**：无 React/Vue 运行时依赖，全部组件保持 Astro Component；同时通过 `src/utils/export/` 在构建期输出 97 个 `/api/v1/*.json` 静态端点供微信小程序 `margin-app` 消费，并通过 `comment-titles.json` 配合 `margin-comments` 完成 Giscus 评论通知。
- **内容与产物规模（实测）**：
  - 内容集合：**83 篇文章**（`src/data/blog`）、**3 个画廊**（`src/data/galleries`）、**9 条瞬间**（`src/data/moments`）、**46 条友链**（`src/data/friends.ts`）、**9 个项目配置**（`src/data/projects.ts`）。
  - 静态产物 `dist/` 总计 **204MB**（其中 `dist/_astro` 92MB、`dist/pagefind` 37MB、`dist/posts` 24MB、`dist/audio` 23MB、`dist/tags` 9.4MB、`dist/giscus` 9.1MB、`dist/videos` + `dist/video` 6.9MB、`dist/api` 2.1MB）。

### 1.2 只读基线巡检结果

| 检查项 | 命令 | 结果 | 关键发现 |
| --- | --- | --- | --- |
| ESLint | `pnpm run lint` | ✅ 通过 | 0 error，0 warning |
| 类型检查 | `pnpm exec astro check` | ⚠️ 1 hint | 0 error，0 warning；`src/layouts/Layout.astro:180` 存在 `ts(6133)` hint |
| 代码格式 | `pnpm run format:check` | ❌ 失败 | **34 个文件**存在 Prettier 格式漂移（CI 未门禁） |
| 图片压缩检查 | `node scripts/compress-images.mjs --check` | ⚠️ 假通过 | 检出 **34 张可压缩图**（总计可瘦身 281KB），但脚本仍以退出码 `0` 退出 |
| 依赖安全审计 | `pnpm audit --registry=https://registry.npmjs.org` | ⚠️ 3 漏洞 | 1 High + 2 Moderate，均位于 `release-it > ... > basic-ftp`（仅发版 CLI） |
| 本地 Git 钩子 | `git config core.hooksPath` | ⚠️ 未启用 | 当前本地克隆未执行 `pnpm hooks`，提交前压缩钩子未生效 |
| 自动化测试 | — | ❌ 0 覆盖 | 无单元测试、无导出契约测试、无端到端回归测试 |

### 1.3 四大核心风险
1. **小程序导出管线存在静默数据损坏**：`src/utils/export/markdown.ts` 的游标同步缺陷与代码高亮正则问题已在 `dist/api/v1/` 实测引发**正文段落丢失、代码词高亮丢失、`file=` 0/11 导出、自定义 OG 404**，且 `friends.json` 已达硬预算 94.1% 临界值。
2. **View Transitions（SPA 导航）生命周期多处破损**：返回按钮失效、评论监听器永久泄漏、文章页脚本与滚顶污染全站、4 处 Lightbox 切图抛 `InvalidStateError` 且可能锁死滚动、音频单例跨页劫持音乐播放、快捷键跨浮层冲突。
3. **CI 与脚本护栏失效/误报**：`compress-images.mjs --check` 不拦截 <=600KB 的未压缩图；`image-check.yml` 删图反倒报错失败；Windows 下画廊图被错压为 2400px；`prune-assets.mjs` 后置改写导致 `manifest.json` 23/96 项字节数失真。
4. **主题对比度与跨环境确定性问题**：暗色模式 `--featured`/`--gallery` 被 `data-accent` 覆盖为浅色深暗色值；`export/stats.ts` 与 OG 模板使用宿主机本地时区导致本地与 CI 产物不一致。

---

## 2. 按严重程度分级的问题清单

> **已拍板保留、本次不列为缺陷的既定决策**：
> - `public/rss.xsl`（Chrome XSLT 弃用已明确保持现状）；
> - 导航英文术语（`Posts / About / Projects / Friends / Archives / Galleries / Moments / Search`，双语视觉设计）；
> - `tsconfig.json` 中 `jsx: "react-jsx"`（上游遗留，已记录于 `docs/pitfalls.md`）。

---

### Critical（数据损坏 / 核心功能失效）

#### C1. 小程序导出管线 `paragraphCursor` 错位导致正文段落静默删除
- **位置**：[src/utils/export/markdown.ts](../src/utils/export/markdown.ts) `:88-94, 505-539, 554-564`
- **原因**：`captureBefore` 只收集前树中的 `paragraph` 节点到 `state.beforeParagraphs`，文章中原生的 HTML 块（如 `<div class="grid ...">` 与 `</div>`）并不在 `beforeParagraphs` 中。但在 `case "html"` 分支里，代码对任意 HTML 节点都无条件执行 `paragraphCursor++`，导致游标永久向前错位。此外 `blockquote`/`list` 内的指令段落会被推入 `deferred` 延后访问，进一步打乱顺序。
- **影响（已在 `dist/api/v1/` 实测验证）**：`dist/api/v1/posts/iy5v650a.json` 在 `<div class="grid ...">` 之后游标偏移 +2，导致真实正文段落 `不需要就删。`（`src/data/blog/iy5v650a/index.md:129`）被**静默删除**并替换成 `{"t":"linkcard","href":"https://astro.build",...}`，而真正的 `::link-card[https://astro.build]`（第 133 行）退化成了 `{"t":"unknown"}` 块。
- **改进建议**：废弃平行游标机制。在导出专用 `getRenderer()` 中改用轻量级离线 remark 插件，直接把 `::link-card` / `::music` / `::video` 转换为带哨兵标记的结构化节点（同时彻底消除导出层联网，见 H11-5）。

#### C2. `transformerNotationWordHighlight` 词高亮在导出时丢失代码内容
- **位置**：[src/utils/export/markdown.ts](../src/utils/export/markdown.ts) `:174-182`
- **原因**：行内 token 提取正则 `const tokenRe = /<span style="([^"]*)">([\s\S]*?)<\/span>/g` 仅匹配只含 `style` 属性的 `<span>`。词高亮插件会生成带 `class="highlighted-word"` 的 `<span>`，无法命中 `tokenRe`；因同行其余 token 已置 `anySpan = true`，兜底文本提取分支不执行，高亮词被整段丢弃。
- **影响（已在 `dist/api/v1/` 实测验证）**：`src/data/blog/m7k3q9x2.mdx:198-200` 中的 `const repo = "margin";` 在 `dist/api/v1/posts/m7k3q9x2.json` 中被导出为 `const repo = "";`。
- **改进建议**：改为匹配 `/<span\b([^>]*)>([\s\S]*?)<\/span>/g` 并从属性串中提取 `style="([^"]*)"`，或直接改用 Shiki 的 `codeToTokens` 生成结构化 token。

---

### High（严重功能缺陷 / 资源泄漏 / CI 门禁失效）

#### H1. `Breadcrumb.astro` 在 View Transitions 下永久失去返回路径记忆
- **位置**：[src/components/Breadcrumb.astro](../src/components/Breadcrumb.astro) `:275-311`
- **原因**：模块 `<script>` 顶层使用 `if (document.querySelector("#back-button"))` 包裹了 `document.addEventListener("astro:page-load", updateGoBackUrl)`。ES 模块脚本每个浏览器会话仅执行一次；若首屏从 `/posts/`、`/tags/`、`/archives/`、`/galleries/` 等不含 `#back-button` 的列表页进入，监听永不注册，后续通过 `ClientRouter` 跳转文章或画廊页时，`#back-button` 永远停留在 `href="/"`。
- **改进建议**：移除外层 `if (document.querySelector("#back-button"))` 守卫，无条件注册 `astro:page-load`（内部第 303 行已做 `if (!backButton) return;` 判空）。

#### H2. `Comments.astro` 每次 SPA 导航永久泄漏 `astro:page-load` 监听器
- **位置**：[src/components/Comments.astro](../src/components/Comments.astro) `:69-177`
- **原因**：使用 `<script is:inline define:vars={{ giscus }}>`，每次 SPA 导航到含评论的页面（文章 / 关于 / 画廊 / 友链）都会重新执行整段脚本，但缺少全局幂等守卫（对比 `friends.astro:442`），每次访问都永久追加一个 `document.addEventListener("astro:page-load", initComments)`。同时第 160 行 `iframe.addEventListener("load", syncTheme, { once: true })` 位于 `!iframe.dataset.themeSynced` 之外，容器 DOM 变动时会重复绑定。
- **改进建议**：改用标准打包 `<script>` 从 `#giscus-container` 的 `data-*` 属性读取配置（天然只执行一次），或加 `window.__giscusCommentsBound` 守卫，并将 `load` 监听移入 `!iframe.dataset.themeSynced` 分支内。

#### H3. 全部 4 处 Lightbox 切图必抛 `InvalidStateError`、滚动锁可泄漏且点空白无法关闭
- **位置**：
  - [src/components/PostLightbox.astro](../src/components/PostLightbox.astro) `:72-74, 161-162, 209-215`
  - [src/components/MomentLightbox.astro](../src/components/MomentLightbox.astro) `:70-72, 157-158, 224-230`
  - [src/components/GalleryEmbed.astro](../src/components/GalleryEmbed.astro) `:281-283, 330-331`
  - [src/pages/galleries/[gallery].astro](../src/pages/galleries/[gallery].astro) `:552-553`
  - [src/components/Lightbox.astro](../src/components/Lightbox.astro) `:19-20, 248-253`
- **原因**：
  1. `async function open(idx)` 无条件调用 `lb.showModal()`；在已打开状态切换上下张图时，浏览器每次都抛出未捕获的 `DOMException: InvalidStateError`。
  2. 4 处均未监听 `<dialog>` 的 `close` 事件和 `astro:before-swap` 释放 `overflow: hidden`，通过浏览器返回或全局快捷键跳页时会导致目标页永久锁死无法滚动。
  3. `.lightbox-layout` 占满 `<dialog>` 100% 尺寸，`PostLightbox`/`MomentLightbox` 中 `if (e.target === lb) close()` 永远不可达；画廊详情与内嵌画廊则完全缺少点击空白关闭。
  4. `PostLightbox`、`MomentLightbox`、`GalleryEmbed` 的 `stage.addEventListener("animationend", ...)` 未传 `{ signal }`。
- **改进建议**：改为 `if (!lb.open) lb.showModal()`；在 `close` 与 `astro:before-swap` 时解除滚动锁；判定点击空白区域（`lb` / `.lightbox-main` / `.lightbox-figure` / `.lightbox-stage`）关闭；补全 `{ signal }`；长期收口为共享控制器模块。

#### H4. `PostDetails.astro` 将进度条、滚动监听与全局滚顶泄漏到所有非文章页
- **位置**：[src/layouts/PostDetails.astro](../src/layouts/PostDetails.astro) `:415-452, 520-531, 572-591`
- **原因**：
  1. 首次打开任意文章后，`initPostScripts` 注册在 `document` 的 `astro:page-load` 上，离开文章页前往首页/关于/友链等页面时未校验 `#article` 是否存在，持续往 `document.body` 插入 `.progress-container` 并绑定滚动事件。
  2. 第 589-591 行永久注册 `document.addEventListener("astro:after-swap", () => window.scrollTo({ left: 0, top: 0, behavior: "instant" }))`，破坏全站浏览器后退/前进滚动恢复与 `#hash` 锚点跳转。
  3. 第 443 行 `(winScroll / height) * 100 + "%"` 未校验 `height > 0`，短页产出 `NaN%`。
  4. 第 520-531 行未把 `copyButton.innerText = "Copied"` 放在 `try` 块内，剪贴板失败仍提示已复制。
- **改进建议**：`initPostScripts` 入口检测 `!document.getElementById("article")` 时立即 `abort()` 并移除 `.progress-container`；删除全局 `astro:after-swap` 强制滚顶；增加 `height > 0` 判断；将 `"Copied"` 状态切换移入 `try` 块。

#### H5. `moments/index.astro` 瀑布流 `relayout()` 导致卡片乱序、媒体重置与布局抖动
- **位置**：[src/pages/moments/index.astro](../src/pages/moments/index.astro) `:139-177`
- **原因**：
  1. 初次分列后，后续 `window.load`（第 176 行）和 `resize`（第 174 行）重新执行 `masonry.querySelectorAll("[data-moment-card]")` 时，拿到的是按列串联的 DOM 顺序（如 `[0, 3, 1, 4, 2, 5]`），二次分列直接打乱精选与倒序排列。
  2. 每次 `resize`（含移动端地址栏收起/展开）都执行 `masonry.innerHTML = ""` 卸载再重挂所有卡片，中断播放中的 `<video>` 与已展开的 B 站 `<iframe>`。
  3. 循环内交替 `target.appendChild(card)` 与读取 `col.offsetHeight`，引发 `O(N × cols)` 次强制同步回流。
- **改进建议**：初始化时保存原始有序卡片数组（或按 `data-moment-index` 排序）；记录当前列数，列数未变时不重排；改用 JS 数组累计估算/预读高度，避免循环内交替读写布局属性。

#### H6. 全局音频单例冲突：`IntroAudioCompact` 跨页劫持音乐卡片 + B 站嵌入未暂停音频
- **位置**：
  - [src/components/IntroAudioCompact.astro](../src/components/IntroAudioCompact.astro) `:201`
  - [src/components/IntroAudio.astro](../src/components/IntroAudio.astro) `:364`
  - [src/utils/introAudioStore.ts](../src/utils/introAudioStore.ts) `:79-104`
  - [src/utils/musicPlayer.ts](../src/utils/musicPlayer.ts) `:74-80, 112-140`
  - [src/utils/videoPlayer.ts](../src/utils/videoPlayer.ts) `:55-60`
- **原因**：
  1. `Header.astro` 每页渲染 `IntroAudioCompact`，其在每次 `astro:page-load` 都主动调用 `getIntroAudioStore({ src: SITE.introAudio.src, ... })`；而 `configureStore` 检测到 `src` 变化且当前正在播放时会自动切源并恢复播放，导致用户在文章中播放 `<Music>` 后切换页面时，音乐被强行切为 LOFI 电台直播流；两张音乐卡互切也会触发两次 `play()`。
  2. `videoPlayer.ts:56-60` 点击展开 B 站嵌入视频时，只遍历了 `document.querySelectorAll("video, audio")`，漏掉了 `new Audio()` 创建、未挂载到 DOM 的 `window.__introAudioStore.audio`，造成音视频同时出声（对比直链视频第 129 行已显式暂停）。
- **改进建议**：`IntroAudio` / `IntroAudioCompact` 初始化时仅被动读取 `window.__introAudioStore` 同步 UI，仅在点击播放按钮时切源；`configureStore` 改为显式 `autoResume = false`；在 `videoPlayer.ts:60` 补充 `window.__introAudioStore?.audio.pause()`。

#### H7. 暗色主题 `--featured` / `--gallery` 语义色被 `html[data-accent]` 完全覆盖
- **位置**：[src/styles/global.css](../src/styles/global.css) `:27-41, 61-88`
- **原因**：`html[data-theme="dark"]`（权重 `0,1,1`）定义了亮色高亮值 `--featured: #f59e0b; --gallery: #a855f7;`，但后方的 `html[data-accent="blue|green|purple|orange|rose"]`（同权重 `0,1,1`）始终生效并覆盖为浅色模式专用的深暗色值（`#b56007`、`#6d28d9`、`#be185d`、`#1158d1`、`#0d7a5f`），导致暗色背景下精选/画廊徽章对比度严重不足。
- **改进建议**：改用已支持明暗双态的 `--accent-*` 变量轮转（如 `html[data-accent="blue"] { --featured: var(--accent-orange); --gallery: var(--accent-purple); }`），或补充 `html[data-theme="dark"][data-accent="..."]` 规则。

#### H8. 键盘快捷键跨浮层冲突（Lightbox / ReadMode / TTS / ShortcutsPanel / SearchModal）
- **位置**：
  - [src/components/ReadMode.astro](../src/components/ReadMode.astro) `:196-200, 287-302`
  - [src/components/TextToSpeech.astro](../src/components/TextToSpeech.astro) `:355-359, 687-697`
  - [src/components/ShortcutsPanel.astro](../src/components/ShortcutsPanel.astro) `:198-252`
  - [src/components/SearchModal.astro](../src/components/SearchModal.astro) `:227-231, 312`
  - [src/pages/posts/[...page].astro](../src/pages/posts/[...page].astro) `:280`
- **原因**：
  1. `ReadMode`、`TextToSpeech`、`ShortcutsPanel` 均未检查 `dialog.lightbox[open]`：灯箱打开时按 `r` 同时旋转图片与切换阅读模式、按 `Esc` 同时关灯箱与退出阅读模式、按 `l` 启动朗读、按 `g+h` 跳转页面并遗留滚动锁。
  2. `ShortcutsPanel` 未检查 `#search-modal.active`，当焦点落在搜索结果 `<a>` 上时按 `t` / `?` / `g+h` 会穿透生效。
  3. `SearchModal:227-231` 焦点在结果 `<a>` 上按 `Enter` 时调用 `activeElement.click()` 且未 `preventDefault()`，造成二次触发。
  4. `SearchModal:312` 与 `posts/[...page].astro:280` 检查 `e.key === "k"` 区分大小写，Caps Lock 下失效。
- **改进建议**：统一检测 `document.querySelector("dialog.lightbox[open]")` 与 `#search-modal.active`；Lightbox 消费按键后 `stopPropagation()`；修复 `SearchModal` 的 `Enter` 双触发；统一 `e.key.toLowerCase() === "k"`。

#### H9. `readingTime.ts` 链接正则缺失捕获组，替换所有链接为字面量 `"$1"`
- **位置**：[src/utils/readingTime.ts](../src/utils/readingTime.ts) `:18, 51`
- **原因**：`.replace(/\[.*?\]\(.*?\)/g, "$1")` 未加捕获组括号，每条 Markdown 链接的文本均被丢弃并替换成字面字符串 `"$1"`（还会被拉丁词正则多计一个 `"1"`）。
- **影响**：全站文章卡片、详情页及小程序导出层的字数与阅读时长普遍失真（如 `f9k2m8xq` 含 24 条链接）。
- **改进建议**：修正为 `.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")`，并抽取公共文本清洗与分钟数计算函数供站点与导出层共同调用。

#### H10. `music.ts` 与 `video.ts` 路径依赖 `import.meta.url` 且存在缓存并发写竞争
- **位置**：[src/utils/music.ts](../src/utils/music.ts) `:97-100, 144-175, 311-353`；[src/utils/video.ts](../src/utils/video.ts) `:112-146, 232-348`；[src/utils/aiUsage.ts](../src/utils/aiUsage.ts) `:102-112`
- **原因**：在 Astro/Vite 打包的 SSR chunk 中，`import.meta.url` 指向构建中间目录而非 `src/utils/`（`docs/pitfalls.md:24` 已有教训），导致 `<Music>`/`<Video>` 与导出层找不到 `src/utils/{music,video}-cache.json` 和 `public/audio/`。且 `music.ts`/`video.ts` 既无 in-flight Promise 去重，又存在多实例直接 `writeFileSync` 相互覆写缓存的风险（`aiUsage.ts:108` 同样为非原子直写）。
- **改进建议**：统一改为 `join(process.cwd(), ...)` 拼路径；加 in-flight 请求去重 `Map`；写缓存前合并磁盘最新内容，通过临时文件 + `renameSync` 原子写盘。

#### H11. 小程序导出管线多项契约与构建一致性缺陷（7 项汇总）
- **H11-1 `file=` 捕获组错位**（[export/markdown.ts](../src/utils/export/markdown.ts) `:493`）：只读 `exec(meta)?.[1]`，导致全站 11 处未加引号的 `file=...` 导出为 **0/11**。应兼容双引号/单引号/无引号三组。
- **H11-2 `search/*.json` 的 `data.buildId` 恒为空串**（[export/builders.ts](../src/utils/export/builders.ts) `:352-372`）：`orderedData` 存入的是 `{ ...titles, buildId: "" }` 浅拷贝，后续改 `titles.buildId` 未生效（实测 `dist/api/v1/search/{titles,terms}.json` 的 `data.buildId === ""`）。
- **H11-3 自定义 `ogImage` 文章输出 404 URL**（[export/builders.ts](../src/utils/export/builders.ts) `:126`、[export/markdown.ts](../src/utils/export/markdown.ts) `:276-277`）：`e8tq4z7k`、`k7m4x9q2`、`k7x2m9fq` 声明了 frontmatter `ogImage`，站点不生成 `/posts/<slug>/index.png`，但导出层仍输出该 404 地址；`linkCardBlock` 对无效 slug（如 `k9x2m7p4` 中 `/posts/r4aca87s`）同样输出 404 `icon`。
- **H11-4 `stats.ts` 混用宿主机时区与 `Date.UTC`**（[export/stats.ts](../src/utils/export/stats.ts) `:7-12, 38-42`）：83 篇文章中有 27 篇在 UTC 与 `Asia/Shanghai` 之间偏移 1 天、2 篇跨月（`trahfpha`、`bp3vp5xw`），导致 `buildId` 非确定性；在 UTC 负时区下 `streakMonths` 错算。应统一用 `dayjs(d).tz(SITE.timezone)` 与整数 `(y, m)` 步进。
- **H11-5 违背「禁联网」约束**（[export/markdown.ts](../src/utils/export/markdown.ts) `:98-108`）：`getRenderer()` 挂载了站点真实 `remarkLinkCard`/`remarkMusic`/`remarkVideo`，构建时对全量文章重复发起外部网络请求并写缓存，随后丢弃 HTML。
- **H11-6 裸域改写与断言遗漏无尾斜杠 URL**（[export/builders.ts](../src/utils/export/builders.ts) `:164-170`、[export/base.ts](../src/utils/export/base.ts) `:109-117`）：仅检查 `"https://baiwumm.com/"`，`bp3vp5xw.json` 与 `y5gb8pjp.json` 仍残留 `"https://baiwumm.com"`；`manifest.json` 未走 `assertUrls`。
- **H11-7 `prune-assets.mjs` 后置改写导致 `manifest.json` 失真**（[scripts/prune-assets.mjs](../scripts/prune-assets.mjs) `:60-82`）：去重改写 `dist/api/v1/**/*.json` 后未同步更新 `manifest.json`，实测 **23 / 96** 个资源的 `bytes` 与磁盘实际大小不一致。

#### H12. 图片压缩脚本与 CI 图片门禁存在三重失效/误报缺陷
- **位置**：[scripts/compress-images.mjs](../scripts/compress-images.mjs) `:76, 98-99, 148-157`；[.github/workflows/image-check.yml](../.github/workflows/image-check.yml) `:31`
- **原因**：
  1. `--check` 干跑模式仅在 `blocked.length > 0`（压后仍 >600KB）时置 `exitCode = 1`；若存在未压缩但压后 <=600KB 的图片（当前仓库实测已有 **34 张**），脚本返回 0，CI 门禁失效。
  2. `image-check.yml:31` 缺少 `--diff-filter=ACMR`，PR 删除 `src/data/` 下任意图片时会把已删路径传给脚本触发 `ENOENT`，导致 CI 误报失败。
  3. `compress-images.mjs:76` 用 `file.split(path.sep).includes('galleries')`，在 Windows Git Bash 下 `pre-commit` 传入 `/` 分隔路径而 `path.sep` 为 `\`，导致画廊图被按 2400px 而非 3000px 缩放。
  4. pnpm 12 原样透传 `--`，导致 `pnpm images -- --check` 把 `"--"` 当成文件报错。
- **改进建议**：`checkOnly` 时 `written.length > 0 || blocked.length > 0` 均退出 1；`image-check.yml` 补 `--diff-filter=ACMR` 与 `-c core.quotepath=false`；路径判断改用 `/[\\/]/` 切分；过滤 `argv` 中的孤立 `"--"`。

---

### Medium（边界条件 / 体验退化 / 架构隐忧）

#### M1. 多处 `localStorage`/`sessionStorage` 未做 `try/catch` 防护
- **位置**：[Layout.astro](../src/layouts/Layout.astro) `:286, 313-321`、[ReadMode.astro](../src/components/ReadMode.astro) `:203, 206, 256, 269`、[TextToSpeech.astro](../src/components/TextToSpeech.astro) `:364, 598`、[ShortcutsPanel.astro](../src/components/ShortcutsPanel.astro) `:186`、[Main.astro](../src/layouts/Main.astro) `:41`、[index.astro](../src/pages/index.astro) `:237`、[Breadcrumb.astro](../src/components/Breadcrumb.astro) `:305`、[search.astro](../src/pages/search.astro) `:164`
- **影响**：隐私模式或禁存储环境下抛出 `SecurityError`，导致 FOUC 初始化脚本中断、阅读模式与朗读崩溃。
- **改进建议**：内联脚本补 `try/catch`，模块脚本复用共享安全存储工具。

#### M2. 定时/草稿过滤与 `SITE.show*` 功能开关门禁不统一
- **位置**：[archives/index.astro](../src/pages/archives/index.astro) `:23-29`、[tags/index.astro](../src/pages/tags/index.astro) `:12-27, 65`、[galleries/index.astro](../src/pages/galleries/index.astro) `:36-39`、[galleries/[gallery].astro](../src/pages/galleries/[gallery].astro) `:21`、[projects.astro](../src/pages/projects.astro)、[friends.astro](../src/pages/friends.astro)、[ai-usage.astro](../src/pages/ai-usage.astro)、[astro.config.ts](../astro.config.ts) `:35-37`
- **影响**：`/archives/` 未用 `postFilter` 过滤定时文会生成 404 链接；`/tags/` 顶部篇数包含草稿/定时文且空标签时 `Math.max(...)` 为 `-Infinity`；关闭 `showProjects`/`showFriends`/`showAiUsage` 后页面仍可访问且进入 Sitemap。
- **改进建议**：集合列表统一走 `postFilter`；`Math.max(1, ...)` 兜底；各独立页补开关重定向并同步 `astro.config.ts` 的 sitemap `filter`。

#### M3. 站内链接与 canonical 尾斜杠不一致导致 Giscus 评论可能分裂
- **位置**：[src/config.ts](../src/config.ts) `:68`、[src/layouts/Layout.astro](../src/layouts/Layout.astro) `:57-60`、[src/pages/comment-titles.json.ts](../src/pages/comment-titles.json.ts) `:15`、各列表/导航链接
- **原因**：站内链接多为无尾斜杠（`/posts/slug`），而 canonical、Sitemap、Pagefind 均为有尾斜杠（`/posts/slug/`）；SPA 导航下无 301 归一化，Giscus `mapping: "pathname"` 可能为同一文章创建两份 Discussion，且带尾斜杠无法命中 `comment-titles.json` 键名。
- **改进建议**：统一尾斜杠口径前须先核查既有 GitHub Discussions 标题格式与 `margin-comments` 匹配规则，避免存量评论断链。

#### M4. JSON-LD 未转义 `<`，存在闭合 `</script>` 注入风险
- **位置**：[src/layouts/Layout.astro](../src/layouts/Layout.astro) `:243, 254`
- **改进建议**：统一改用 `JSON.stringify(data).replace(/</g, "\\u003c")`。

#### M5. `window.theme.setTheme()` 与 `theme.ts` 内部状态脱节
- **位置**：[src/layouts/Layout.astro](../src/layouts/Layout.astro) `:327-333`、[src/scripts/theme.ts](../src/scripts/theme.ts) `:45, 131-144, 192-210`
- **原因**：`Layout.astro` 预先定义了 `window.theme`，`theme.ts` 仅覆写 `setPreference`/`reflectPreference`，未接管 `getTheme`/`setTheme` 同步内部 `themeValue`；且 `astro:before-swap` 未将 `data-theme`/`data-accent` 复制到 `newDocument.documentElement`。
- **改进建议**：始终让 `theme.ts` 绑定 `getTheme`/`setTheme`，并在 `astro:before-swap` 同步主题与强调色属性。

#### M6. `search.astro` 持久化下无法响应新 `?q=` 参数且选择器越界
- **位置**：[src/pages/search.astro](../src/pages/search.astro) `:44, 127-189`
- **原因**：`transition:persist` 令二次跳转 `/search/?q=...` 命中 `childElementCount > 0` 提前返回；`document.querySelector(".pagefind-ui__search-input")` 未限定作用域；点击清除子元素时 `e.target.value` 抛 `TypeError`；缺少 `AbortController`。
- **改进建议**：缓存 `PagefindUI` 实例以支持重复 `triggerSearch`；限定查询到 `pageFindSearch`；改读 `searchInput.value` 并引入 `AbortController`。

#### M7. 数字开头的 `view-transition-name` 违反 CSS `<custom-ident>` 语法
- **位置**：[Card.astro](../src/components/Card.astro) `:40, 188`、[PostDetails.astro](../src/layouts/PostDetails.astro) `:132`、[GalleryCard.astro](../src/components/GalleryCard.astro) `:18, 92`、[galleries/[gallery].astro](../src/pages/galleries/[gallery].astro) `:137`、[archives/index.astro](../src/pages/archives/index.astro) `:155`、[tags/[tag]/[...page].astro](../src/pages/tags/[tag]/[...page].astro) `:78`
- **改进建议**：统一加固定 ASCII 前缀与唯一标识（如 `vt-${collection}-${slugifyStr(id)}`）。

#### M8. 外部 API 请求缺超时/分页/过期缓存回退与域名校验漏洞
- **位置**：[githubContributions.ts](../src/utils/githubContributions.ts) `:116-131`、[projectStats.ts](../src/utils/projectStats.ts) `:75-78, 98-117`、[music.ts](../src/utils/music.ts) `:319-352`、[video.ts](../src/utils/video.ts) `:218, 239-250, 266-314, 505`
- **问题**：GitHub 请求无超时且 `/repos?per_page=100` 未翻页；音乐/视频缓存超 30 天刷新失败时未回退旧缓存；`video.ts:218` `host.endsWith("bilibili.com")` 可被 `evilbilibili.com` 绕过；短链解析未 `cancel()` 响应体；`card.src` 未限制协议。
- **改进建议**：统一加 `AbortSignal.timeout(10_000)`、补全 GitHub 分页、支持 stale 缓存降级、严格校域名与协议白名单。

#### M9. Markdown / TOC / 代码块文件名插件边界缺陷
- **位置**：
  - [remarkLinkCard.ts](../src/utils/remarkLinkCard.ts) `:125-129, 192-203, 217-234, 271, 339-345`：非法数字实体 `RangeError`、单引号/撇号截断、`og:image` 无协议白名单、未流式截断、本地映射未缓存。
  - [getToc.ts](../src/utils/getToc.ts) `:22-52`：嵌套代码块围栏误退、未剥离行内 Markdown 语法、slug 规则与 `github-slugger` 存在偏差。
  - [remarkMusic.ts](../src/utils/remarkMusic.ts) `:54, 97-98, 137, 174-187` & [remarkVideo.ts](../src/utils/remarkVideo.ts) `:52, 105-110`：QQ 音乐卡渲染网易云图标（已在 `dist/posts/m6qk2v8x/index.html` 验证）；未支持弯单引号 `‘...’`；串行 `await`。
  - [transformers/fileName.js](../src/utils/transformers/fileName.js) `:25-35`：空格切分导致带引号含空格或 `=` 的文件名被截断。
- **改进建议**：逐一修复解析边界；`getToc` 优先消费 Astro `render()` 返回的 `headings`；`remarkMusic` 与 `Music.astro` 复用同一 HTML 渲染器。

#### M10. 媒体手势/播放器与排版 CSS 缺陷
- **位置**：
  - [lightboxGestures.ts](../src/utils/lightboxGestures.ts) `:53-83, 96-115, 142-198`：未忽略右键、捏合松指误触发滑切、`lostpointercapture` 重复执行 `endPointer`、缩放/旋转后未重钳 `tx`/`ty`。
  - [videoPlayer.ts](../src/utils/videoPlayer.ts) `:63-70, 139-145, 213-222`：元数据早于监听就绪导致总时长 `0:00`、静音 `aria-label` 不同步、B 站 `<iframe>` 缺 `title`。
  - [musicPlayer.ts](../src/utils/musicPlayer.ts) `:131-170` & [IntroAudio.astro](../src/components/IntroAudio.astro) `:423-431`：seek 缺 `rect.width > 0` / `Number.isFinite` / `[0,1]` 钳制。
  - [typography.css](../src/styles/typography.css) `:98-143`：`.app-prose details` 的 `[&_p]:hidden` 误隐藏文章内所有原生 `<details>` 里的 `<p>`。
  - [music.css](../src/styles/music.css) `:38-40, 321-324`：移动端 `.music-vinyl` 未覆写 `flex-basis: 4.25rem`，圆盘容器拉伸变形。

#### M11. 导出管线次级一致性缺陷与硬预算告警
- **位置**：
  - [export/markdown.ts](../src/utils/export/markdown.ts) `:55-58, 116-125, 252-278, 334-340, 473-477`：Shiki 主题未对齐 `one-light`/`one-dark-pro`；实体解码 `&amp;` 先于 `&lt;` 造成双解码；MDX 多行 JSX（如 `m7k3q9x2.mdx:284-287` 的 `<Video>`）静默丢失；`linkCardBlock` 不识别完整站内 URL。
  - [export/collections.ts](../src/utils/export/collections.ts) `:27-30`：阅读时长未按拉丁词 200 wpm 计算，**17/83 篇文章与站点显示不一致**。
  - [export/builders.ts](../src/utils/export/builders.ts) `:231-235, 343-365`：0 图且无封面画廊崩构建；`dataHash` 漏算正文 16 块以后内容、画廊照片与 `codeColors`。
  - [export/base.ts](../src/utils/export/base.ts) `:74-88`：**`friends.json` 达 `7,707 / 8,192 B`（94.1%）**，新增 2–3 条友链将直接触发预算超限中止构建；`search/terms.json` 85.6%、`search/titles.json` 83.3%。
  - [export/images.ts](../src/utils/export/images.ts) `:96-100, 154`：GIF 经 Sharp 转为静态 WebP 后 `AssetRef.format` 仍报告 `"gif"`。

#### M12. 画廊 OG 漏传、`"index"` 误过滤、AI 用量边界与 OG 时区
- **位置**：
  - [galleries/[gallery].astro](../src/pages/galleries/[gallery].astro) `:82-86, 114-123`：未将 `coverImageSrc` 传入 `<Layout ogImage={...}>`。
  - [GalleryEmbed.astro](../src/components/GalleryEmbed.astro) `:62`、[galleries/[gallery].astro](../src/pages/galleries/[gallery].astro) `:69`、[export/collections.ts](../src/utils/export/collections.ts) `:100, 138`：`!path.includes("index")` 会误过滤名称含 `index` 的图片。
  - [ai-usage.astro](../src/pages/ai-usage.astro) `:18, 100, 236` & [aiUsage.ts](../src/utils/aiUsage.ts) `:67-85`：`models[0].tokens === 0` 产出 `width: NaN%`；未校验 `fetchedAt` 日期格式及 `meta` 字段。
  - [og-templates/{post,site,tag,aiUsage}.js](../src/utils/og-templates/)：日期与年份未按 `SITE.timezone` 格式化。

---

### Low（可维护性 / 无障碍 / 细节打磨）

- **L1. 无障碍细节**：`music.css:305`、`video.css:228`、`typography.css:39` 的 `:focus-visible` 移除了焦点轮廓；`ContributionCalendar.astro:175-176` 仍逐格标注 `role="img"`（未同步 `AiUsageHeatmap` 的整块朗读）；多处 `<button>` 缺 `type="button"`；`Header`/`IntroAudio` JS 用英文覆盖初始中文 `aria-label`；`SearchModal`/`ShortcutsPanel` 缺焦点陷阱与关闭后焦点恢复。
- **L2. `ShareLinks.astro`**：[ShareLinks.astro](../src/components/ShareLinks.astro) `:17, 45-52` 分享链接未用 `encodeURIComponent`，且对 `mailto:` 使用 `target="_blank"`。
- **L3. 边缘清理与防御**：[TextToSpeech.astro](../src/components/TextToSpeech.astro) `:472-478` 切页未清 `resumeTimer`；[PostDetails.astro](../src/layouts/PostDetails.astro) `:101-107, 463-477` 缺 `currentPostIndex === -1` 与无 `id` 标题守卫；[GalleryEmbed.astro](../src/components/GalleryEmbed.astro) `:184` 同 slug 重复嵌入时 `<dialog id>` 冲突且空画廊仍渲染 `<Lightbox>`。
- **L4. 类型、路由与资源卫生**：
  - `og-templates/*.js` 与 `transformers/fileName.js` 为无类型 JS，绕过 `astro check`；
  - `export/search.ts:38-58` `pinyinKey` 保留全角标点且重复存非汉字词；`export/tags.ts:83-99` 按原始大小写分组；`export/base.ts:15` `isInternalUrl("//evil.com")` 返回 `true`；
  - `disclaimer.astro:58` 页面标题为英文 `Disclaimer | Margin`；`friends.astro:81, 326` 分组徽章数用 `friendGroups.length` 而非 `visibleGroups.length`，文案「点击下方按钮」与位置不符；`tags/[tag]/og.png.ts:7` 未检查 `SITE.dynamicOgImage`；`robots.txt.ts:11` 缺 `SITE.website` 兜底与 `charset=utf-8`；
  - `music.ts:67,72,119` 未校验 `id` 字符集；`video-cache.json:6` 缓存了 `http://` 封面地址；`github.ts:10` 重复定义 `getEnv`；`public/video/` 与 `public/videos/` 并存；`MomentCard.astro:243-251` 存在死 CSS；`Layout.astro:180` 存在 1 个 `astro check` hint。

---

## 3. 性能优化专题

### 3.1 构建期性能
1. **OG 字体同步重复读盘（最高收益）**：[loadGoogleFont.ts](../src/utils/loadGoogleFont.ts) `:4-40` 在每次生成 OG 图时同步 `readFileSync` 读取 4.5MB `maple-mono-cn-og.ttf` + 98KB `wotfard.ttf`（全站 100+ 张图合计同步读盘 **~460MB+**），且所有 OG 模板均只使用 `Maple Mono CN`，从未用到 `Wotfard` 却每张图加载解析 4 个字重。改为模块级缓存 + 移除未使用 `Wotfard` + 安全切片 `Buffer`。
2. **导出管线减重与并发化**：
   - `export/markdown.ts` 改离线指令解析，彻底消除构建期重复外网请求。
   - `export/images.ts:133-137` 按 `(globKey, Math.min(tierWidth, meta.width))` 去重，避免 `galleryCover`/`moment` 重复生成 800w 及小图多档重复编码。
   - 合并 `export/` 内 3 处重复的 `blog ?raw` eager glob 与 2 处画廊/瞬间图片 glob，移除死函数 `rawBlogOf`；画廊图片 `toAssetRef` 改并发执行。
3. **`remarkLinkCard.ts` 懒缓存与流式截断**：`buildLocalTdkMap` 改为模块级懒加载缓存，不再每篇文章重扫全量 Markdown；外部 HTML 拉取改为流式读满 512KB 即 `cancel()` 并加 in-flight 去重。

### 3.2 运行时渲染与交互性能
1. **停用隐藏态无限合成动画**：[SearchModal.astro](../src/components/SearchModal.astro) `:353-611` 挂在每页且隐藏仅靠 `visibility: hidden`，内部 3 个 `blur(70px)` 光球、5 个星芒与 `@property` 旋转边框持续消耗 GPU；应限定在 `.active` 时播放，并为 `SearchModal`、`AboutLayout`、`hero-aurora.css` 补全 `prefers-reduced-motion: reduce`。
2. **鼠标辉光节流与消除列表页 2×N 常驻 GPU 层**：10 处页面/组件的 `mousemove` 均缺 rAF `ticking` 节流、`{ passive: true }` 与触屏跳过；`/archives/` 与 `/tags/` 每张卡片常驻 2 个 `will-change: transform` 模糊层，应抽取共享节流工具并仅在 `:hover` 触发。
3. **热力图事件委托与目录滚动节流**：`AiUsageHeatmap` 与 `ContributionCalendar` 各绑定 ~730 个单元格监听器，改为父容器事件委托；`TableOfContents` 仅在 `activeId` 变化且当前 TOC 可见时滚动自身容器。
4. **瀑布流防回流**：修复 `moments/index.astro` 循环内交替 `appendChild` 与 `offsetHeight`。

### 3.3 产物与媒体体积
1. **单页 HTML 内联 SVG 偏重**：实测 `dist/index.html` 140KB 中内联 `<svg>` 占 **43.5KB**（仅 Header + Footer 两次内联 `margin.svg` 即占 15.4KB）。后续接入新品牌 Logo 套件时可精简路径与复用 `<symbol>`。
2. **历史 GIF 与音频体量**：`src/data/blog/` 存量 **15 个 GIF（~4.9MB）**，按规范逐步转 mp4 + poster 既省体积又避免小程序导出时被 Sharp 展平；`public/audio/` 占 23MB（其中 `intro-web.mp3` 482KB 已注释未用）。

---

## 4. 依赖、构建配置与测试覆盖评估

- **依赖安全与供应链**：`pnpm-workspace.yaml` 已开启 `trustPolicy: no-downgrade` 并做精确 `overrides`，Dependabot 配置了周检、分组与 cooldown，基础治理优秀。当前仅 `release-it` 代理链传递引入的 `basic-ftp` 存在 1 High + 2 Moderate 漏洞（仅影响发版 CLI，不影响站点构建产物），可通过 `overrides` 锁定 `>=6.2.4` 或等待上游更新收口。
- **CI 一致性缺口**：
  1. `.github/workflows/release.yml:64` 为 `node-version: 22`，而 `ci.yml`、`image-check.yml` 及 `README.md` 均为 Node 24。
  2. `ci.yml` 未执行 `pnpm run format:check`，导致 34 个文件格式漂移。
  3. `image-check.yml` 漏 `--diff-filter=ACMR`（删图误报失败），且 `compress-images.mjs --check` 对未压缩 <=600KB 图片不返回非零退出码。
  4. `edgeone.json` 的 `/giscus/*` CORS 规则需在线上确认是否覆盖子目录 `/giscus/fonts/maple-mono-cn/*`。
- **测试覆盖**：当前自动化测试覆盖率为 **0%**。纯函数解析器、导出管线与构建后产物契约非常适合用 Node 24 内置 `node:test` 零依赖补齐，彻底杜绝静默回归。

---

## 5. 项目文档、接口契约与注释同步缺口

| 文件与位置 | 当前记载 | 代码实际现状 |
| --- | --- | --- |
| [docs/development.md](../docs/development.md) `:13, 57, 60` | 仅列 `blog`/`galleries` 两集合；`data/blog/` 为「扁平存放」 | 已有 `moments` 第三集合；文章支持 `<slug>/index.md` 目录结构 |
| [docs/development.md](../docs/development.md) `:15` | `Pagefind 1.5` | `package.json` 为 `pagefind ^1.6.0` |
| [docs/pitfalls.md](../docs/pitfalls.md) `:25`、[docs/development.md](../docs/development.md) `:28`、[docs/ui-guidelines.md](../docs/ui-guidelines.md) `:10` | 称仅 `galleries/[gallery].astro` 与 `GalleryEmbed.astro` 挂 `astro:after-swap` | `PostLightbox`、`MomentLightbox`、`Header`、`theme.ts`、`PostDetails` 均挂了 `astro:after-swap` |
| [docs/pitfalls.md](../docs/pitfalls.md) `:7` | 画廊图片 glob 重复 4 处 | `src/pages/moments/index.astro:19-22` 还有第 5 处同口径 glob，且全部缺 `AVIF,GIF` |
| [docs/pitfalls.md](../docs/pitfalls.md) `:10` | `margin.svg` viewBox 为 `136 36 733 145` | 实际为 `138.25 39.75 728.75 139` |
| [docs/ui-guidelines.md](../docs/ui-guidelines.md) `:8` | 列出复用组件 `Tag` | `src/components/Tag.astro` 不存在 |
| [src/utils/export/types.ts](../src/utils/export/types.ts) `:162-170, 193-215` | `Manifest` 缺 `codeColors`；`ProjectPayload` 缺 `accountStars`/`joinedAt`，`desc: string` | 实际导出含 `codeColors`、`accountStars`/`joinedAt`，`Project.description` 可为 `null` |
| [src/pages/api/v1/](../src/pages/api/v1/) 多文件头注释 | 写死 `74 篇`、`titles <40KB`、`projects 失败回退静态数字` | 实际 83 篇、`titles` 预算 64KB（实测 54.6KB）、`projects` 失败返回 `[]` |
| [src/components/ShortcutsPanel.astro](../src/components/ShortcutsPanel.astro) `:82-96` | 将 Vim `j`/`k`/`Enter` 标为全局列表快捷键 | 仅 `src/pages/posts/[...page].astro` 实现，首页/标签/画廊页未生效 |
| 零散注释 | `MomentCard.astro:6`、`typography.css:236`、`videoPlayer.ts:5`、`readingTime.ts:4`、`fileName.js:12`、`music.ts:173` | 均与现行实现不符 |

---

## 6. 与现有目标匹配的新功能与能力增强建议

| 建议项 | 核心价值 | 实现范围 | 潜在影响与关联评估 |
| --- | --- | --- | --- |
| **1. 零依赖 `node:test` 单测 + 产物契约巡检** | 拦截解析器、导出数据、预算与图片门禁回归，告别「盲改」 | 新增 `tests/` 与 `pnpm test`，接入 `ci.yml`；零新增 npm 依赖 | 不进入线上产物；直接保护 `margin-app` 契约质量 |
| **2. 客户端微基础设施收口** | 消除 4 份 Lightbox (~800 行) 与 10 份鼠标辉光重复代码，根治 SPA 回归 | 新增 `lightboxController.ts`、`mouseGlow.ts`、`safeStorage.ts` | 纯站点前端重构，零 API/结构变更 |
| **3. 文章系列 / 合集（Series）导航** | 串联 NestJS、浏览器原理、AI 编程等专题长文，补足纯标签体系的阅读顺序缺口 | `blog` schema 增可选 `series: { name, order }`，`PostDetails` 渲染系列卡片 | 默认缺省向前兼容；如需下发小程序需在 `margin-app/docs/api-contract.md` 走加性字段评估 |
| **4. 画廊显式图片元数据 + 列表快捷键全覆盖** | 支持为画廊单图配置中文说明/alt/拍摄参数；兑现快捷键面板承诺的列表 `j/k` 导航 | `galleries` schema 增可选 `images` 覆盖数组；抽离 `j/k` 列表导航复用到首页/标签/画廊页 | 画廊 `images` 若同步小程序需对齐 `PhotoAsset.alt`；快捷键为纯站点增强 |
| **5. 独立友链健康巡检脚本** | 定期发现 46 条友链中的死链与失效头像，维护页面品质 | 新增 `scripts/check-links.mjs`（仅手动或独立 workflow 运行，不进 `pnpm build`） | 零构建/线上影响 |

---

## 7. 优先级总览（与开发文档索引）

所有待办事项已按 **P0（必须修复）→ P1（建议优化）→ P2（可选增强）** 拆解为可执行、可测试、可逐项打钩的开发任务清单，详见配套开发文档：

👉 **[docs/audit-dev-plan.md](./audit-dev-plan.md)**
