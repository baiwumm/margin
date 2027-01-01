---
name: astro-margin-conventions
description: Apply Margin's Astro conventions when writing or reviewing .astro pages, components, layouts, client scripts, or styles in this repository. Use when adding or editing an .astro file, creating a page or component, touching src/scripts or src/styles, wiring icons, images, theme, navigation or config, or when asked to review Astro code, check ui-spec compliance, or fix check/lint/build issues in this Astro 7 static blog.
---

# Margin Astro 规范

本 skill 是写/审 Margin（Astro 7 纯静态博客）代码时的按需检查清单。真源仍是仓库文档：冲突时按 `AGENTS.md` → `docs/requirements.md` → `docs/ui-spec.md` → `docs/architecture.md` 裁决，并先在对话里说明冲突点，不要静默替用户决定。

通用 `astro-best-practices` skill 的静态优先、语义 HTML、图片尺寸、无障碍等默认原则同样适用；与本文件或 `AGENTS.md` 冲突时（例如本项目禁止引入 React/Vue/Svelte 岛、范围以 roadmap 当前里程碑为准），以本仓库规则为准。

## 先读哪份真源

| 任务 | 先读 |
| --- | --- |
| 确认当前里程碑范围与验收点 | `docs/roadmap.md`（§1 当前位置 + §3 对应小节） |
| 改首页/组件/样式 | `docs/ui-spec.md` + `docs/requirements.md` §5.2 + `docs/architecture.md` §3–§6 |
| 新建页面/布局 | `docs/architecture.md` §3–§6 |
| 客户端脚本 | `docs/architecture.md` §5 + `src/scripts/client/lifecycle.ts` |
| 颜色/字体/圆角/阴影/动效 | `docs/ui-spec.md` |
| 导出端点 / `api-contract` | `docs/api-contract.md` + `docs/architecture.md` §8 |
| 测试与门禁 | `docs/testing.md` + `docs/development.md` |
| 提交信息 | `.agents/skills/ai-commit-trailer/SKILL.md` + `docs/release.md` §1 |

## 硬规则（不可协商）

### 组件与结构

- 组件一律 `.astro`；不引入 React / Vue / Svelte 组件、UI 组件库或带浏览器运行时的图标包（`requirements.md` §4）。
- 页面只经 `MainLayout` / `PostLayout` / `AboutLayout` 渲染；根 `Layout.astro` 只由 `MainLayout` 引用；页面不直接 import `Layout` / `Header` / `Footer`。
- frontmatter 只做数据组装与类型化 Props（`interface Props`），不访问 `window` / `document`，不做渲染副作用。
- 动态类名用 `class:list`，条件渲染用 `{cond && ...}`；`set:html` 只用于受信任内容。
- 图标统一 `<Icon name="..." size={...} />`（`src/components/ui/Icon.astro`，构建期内联）；品牌自定义 SVG 放 `src/assets/icons/`，不手写内联 `<svg>`。
- 图片：本地图放 `src/assets/` 并 `import` 后交给 `astro:assets` 的 `<Image>`；必须写 `width` / `height`（或稳定 `aspect-ratio`）与 `alt`；首屏主图 `loading="eager"` + `fetchpriority="high"`；本地图不写字符串路径。

### 布局与样式

- 颜色、字号、圆角、阴影、间距只用 `src/styles/tokens.css` 的 CSS 变量或 `global.css` `@theme inline` 的语义类；组件里禁止写死 hex / rgb，派生色用 `color-mix(in srgb, var(...) ...)`。
- 字体只用 `Maple Mono CN`（`--font-sans` / `--font-serif` / `--font-mono` 三入口同源）；全站 `font-weight: 400`，禁止 `300` / `700+` 或合成粗体；不新增字体文件。
- 组件样式写 `<style>`（Astro scoped）；只有作用到 `html` 或全局选择器时才用 `:global()`；跨页共用样式才进 `global.css`。
- 过渡必须显式列属性（`transition-property`）并引用 `--dur-*` / `--ease-*` token；只动 `transform` / `opacity`（颜色类可动 `color` / `background-color` / `border-color`）；禁 `transition: all`。
- 悬停位移 / 缩放必须包在 `@media (hover: hover) and (prefers-reduced-motion: no-preference)`；减少动态下只留颜色变化；按压缩放统一 `scale(0.97)` + `--dur-instant`，交互控件保留 `touch-action: manipulation`。
- 常驻 `infinite` 动画白名单只有正文音乐卡播放时的唱片旋转；其余循环装饰（流光、呼吸、浮动、跑马灯等）一律不做。
- 卡片与弹层不用 `backdrop-filter`（Header 滚动时的 `blur(16px)` 除外）。
- 对比度按 `ui-spec.md` §2.1：正文 ≥ `7:1`、`--foreground-soft` ≥ `4.5:1`、`--muted-foreground` 只用于非关键元信息；可点击链接不得只靠 `--muted-foreground` 且无下划线。

### 客户端脚本

- 交互脚本写在 `.astro` 的 `<script>` 中，统一 `onPageLoad("唯一-key", (ctx) => { ... })`（`src/scripts/client/lifecycle.ts`）。
- 事件监听统一传 `{ signal: ctx.signal }`；`ResizeObserver`、`requestAnimationFrame`、`setTimeout` 在返回的 cleanup 中释放。
- 不在模块顶层查询 DOM 或绑定监听；同 key 重复注册会覆盖旧实例，key 用全站唯一模块名（如 `"search-modal"`）。
- `<script>` 默认由 Astro 打包；`is:inline` 只给 `Layout.astro` `<head>` 里的防闪主题脚本这类必须内联的场景。
- 禁 `console`（ESLint `no-console: error`）；TS strict，不用 `any`；不引入新依赖（需要时先问用户并同步文档）。
- 不自行监听 `astro:page-load` / `astro:before-swap`，`lifecycle.ts` 已统一处理挂载与清理。

### 内容、链接与配置

- 站名 / 作者 / 时区 / 备案读 `src/config/site.ts`；导航与入口卡读 `src/config/navigation.ts`；社交与编辑 URL 读 `src/config/env.ts` 的 `PUBLIC_*`；不硬编码。
- 界面文案用中文；日期按 `SITE.timezone` 经 `src/lib/content/datetime.ts` 的 helper 格式化。
- 未建路由的 `<a>` 不输出 `href`（Logo 指向 `/` 除外，见 `requirements.md` §3.1）；不写运行时布尔开关隐藏路由，路由在对应里程碑落地时直接绑回 `path` 并删除未建路由脚手架（roadmap M4）。
- 不留死代码、死链或布尔开关；删减模块按 `requirements.md` §6.2 删文件、引用并原地更新文档。
- 注释解释「为什么」，不复述代码；只格式化本次改动的文件。

### 无障碍

- 语义地标（`header` / `nav` / `main` / `article` / `footer`）、单一 `h1`、正确标题层级；区块用 `aria-labelledby` 关联标题。
- 所有交互控件可键盘操作且有可访问名称（按钮 / 图标钮写 `aria-label`），保留 `:focus-visible` 外环。
- 装饰元素 `aria-hidden="true"`；图片写有意义 `alt`（纯装饰 `alt=""`）。
- 触控目标 ≥ `44px`（按钮 / 圆钮基准）；保留 `Ctrl/⌘K` 搜索、`Esc` 关闭等已生效键盘行为，不新增快捷键说明面板。

## Astro 常见坑

- Astro scoped 样式不穿透子组件：子组件根元素需 `:global()`，或由父组件通过 class / props 控制。
- `<Image>` 缺 `width` / `height` 会引入 CLS；本地图必须 `import`，不要写 `src="/images/x.jpg"`。
- `ClientRouter` 换页会重建 DOM：任何事件绑定与状态都走 `onPageLoad`，否则重复绑定或泄漏。
- `transition:persist` 只允许用在 `Layout.astro` 的 body 背景装饰容器上；Header 与 `<dialog>` 弹层不做 persist（`architecture.md` §3）。
- 主题三态循环、`localStorage` 键 `theme`、View Transition 圆形揭幕与 `.theme-transitioning` 回退都已在 `src/scripts/theme.ts` 实现；不要另写一份。
- 改 token 要同时改 `tokens.css` 与 `global.css` 的 `@theme inline` 映射；不要在组件里发明新 token 或第三档阴影。
- 不要添加 roadmap 当前里程碑范围之外的模块（Pagefind、导出端点、SSR 适配器、i18n 路由等），除非任务明确进入对应里程碑并先更新 `docs/`。
- 门禁按 `docs/roadmap.md` §4 执行：M5 之前不运行也不宣称 `pnpm test:dist` / `pnpm verify`；`pnpm images` 只在增换 `src/content` 图片时运行。

## 审查输出约定

用户只让 review 时不改文件：按 `path:line — 严重程度（高/中/低）— 问题与依据 → 建议修法` 列出，按严重程度排序；发现与 `docs/` 规则冲突的实现时引用对应文档条目。让实现时保持最小改动，不重构无关文件。

## 收尾检查清单

- [ ] 只改了本次相关文件；格式化只跑改动文件：`pnpm exec prettier --write <files>`。
- [ ] `pnpm check`、`pnpm lint`、`pnpm format:check`、`pnpm test`、`pnpm build` 退出码均为 `0`（多页面实现阶段门禁；完整代码阶段按 `docs/roadmap.md` §4 跑 `pnpm verify`）。
- [ ] `light` / `dark` × `1440px` / `390px` 走查无横向溢出；`prefers-reduced-motion: reduce` 下无位移 / 缩放残留。
- [ ] 新文案中文、图标走 `<Icon>`、颜色走 token、动效走 `--dur-*` / `--ease-*`、图片有尺寸与 `alt`。
- [ ] 规则 / 需求变更已原地更新 `docs/` 真源文档。
- [ ] 提交时按 `docs/release.md` §1：`normalize.mjs fix --write` 与 `check --strict --require-assisted-by` 均退出码 `0` 后再 `git commit -F`。
