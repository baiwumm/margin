# UI 与动效规范（ui-spec.md）

> 本文是视觉与动效的**编码级唯一事实来源**。任何组件样式、颜色、圆角、阴影、间距、动画时长或曲线都必须来自本文件的 token，禁止在组件里随手发明数值。
> 适用范围：网站全部页面、组件、弹层、灯箱、RSS XSL 页、Giscus 自定义主题 CSS 与 OG 图模板。

## 1. 设计原则

1. **纸是底，墨是字，朱红是批注。** 90% 的画面只有纸色、墨色与灰阶；朱红只出现在链接下划线、选中态、当前项、标签强调和极小面积印章点，不做大面积色块背景。
2. **版心是主角，页边放注记。** 正文与标题构成「版心」，日期、标签、阅读时长、目录等元信息住进「页边栏」，用更小字号与次级灰排版，与正文拉开层级。
3. **高级感来自留白与比例，不来自装饰层。** 没有光球、没有旋转渐变边框、没有噪点、没有全屏网格、没有流光渐变文字。
4. **深浅同源。** 深色不是「反相的黑」，而是暖咖啡底 + 米白纸墨 + 珊瑚朱红；两套 token 语义一一对应。

## 2. 色彩 Tokens

所有颜色在 `src/styles/tokens.css` 中定义为 CSS 自定义属性；组件内通过 Tailwind 语义类或 `color-mix()` 引用，**禁止在组件里写死 hex 色值**。token 与 Tailwind 工具类的映射固定如下（在 `src/styles/global.css` 的 `@theme inline` 中一一声明 `--color-*: var(--*)`）：

| Tailwind 类前缀（`bg-` / `text-` / `border-` 通用） | 对应 CSS 变量        |
| --------------------------------------------------- | -------------------- |
| `background`                                        | `--background`       |
| `surface`                                           | `--surface`          |
| `surface-subtle`                                    | `--surface-subtle`   |
| `foreground`                                        | `--foreground`       |
| `foreground-soft`                                   | `--foreground-soft`  |
| `muted-foreground`                                  | `--muted-foreground` |
| `accent`                                            | `--accent`           |
| `accent-hover`                                      | `--accent-hover`     |
| `accent-soft`                                       | `--accent-soft`      |
| `on-accent`                                         | `--on-accent`        |
| `olive`                                             | `--olive`            |
| `olive-soft`                                        | `--olive-soft`       |
| `danger`                                            | `--danger`           |
| `border`                                            | `--border`           |
| `border-strong`                                     | `--border-strong`    |

阴影也同步在 `@theme inline` 中声明 `--shadow-sm: var(--shadow-sm); --shadow-md: var(--shadow-md);`（以及 `--radius-*` 同理），**这会有意覆盖 Tailwind 内置同名 `shadow-sm` / `shadow-md` 类**，使全站 `shadow-sm` / `shadow-md` 永远输出暖纸阴影，不出现第三档阴影。

| Token                | 浅色（`light` / 默认） | 深色（`dark`）              | 用途                                               |
| -------------------- | ---------------------- | --------------------------- | -------------------------------------------------- |
| `--background`       | `#f4f0e7`              | `#1c1814`                   | 页面纸底 / 暖咖啡底                                |
| `--surface`          | `#fffdf8`              | `#26211b`                   | 抬升面板（入口卡、速览卡、代码块、弹层）           |
| `--surface-subtle`   | `#ebe5d8`              | `#241f1a`                   | 次级填充（输入框、标签底、代码内联底）             |
| `--foreground`       | `#241f19`              | `#f0e9dd`                   | 主墨色                                             |
| `--foreground-soft`  | `#5c5348`              | `#c8beaf`                   | 正文次级（描述、导语）                             |
| `--muted-foreground` | `#847a6c`              | `#8f8477`                   | 弱化文字（日期、脚注、占位符）                     |
| `--accent`           | `#c64a30`              | `#e8785e`                   | 品牌朱红（浅）/ 珊瑚（深）：链接、当前项、朱批竖线 |
| `--accent-hover`     | `#ad3e26`              | `#f08970`                   | 链接 / 按钮悬停色                                  |
| `--accent-soft`      | `#f7e3da`              | `rgba(232, 120, 94, 0.14)`  | 强调色浅底（徽章、选中光晕外环）                   |
| `--on-accent`        | `#fffaf4`              | `#1c1814`                   | 实色朱红按钮上的文字色（白字浅底 / 深字深底）      |
| `--olive`            | `#6e7c58`              | `#a3b48a`                   | 次级语义色：复制成功态、首页项目入口色点           |
| `--olive-soft`       | `#eaf0e0`              | `rgba(163, 180, 138, 0.14)` | 橄榄浅底                                           |
| `--danger`           | `#b3261e`              | `#f08a80`                   | 错误态文字与描边                                   |
| `--border`           | `#e6dfd2`              | `#352f27`                   | 常规发丝线（`1px`）                                |
| `--border-strong`    | `#d3c9b7`              | `#4b4338`                   | 输入框 / 强调分隔发丝线                            |

### 2.1 对比度要求

- 正文与版心文字对底色对比度 ≥ `7:1`（AAA）。
- 次级正文 `--foreground-soft` 对 `--background` ≥ `4.5:1`。
- `--muted-foreground` 只用于非关键元信息（字号 ≥ 12px），对比度 ≥ `3.5:1`；可点击链接不得仅用 `--muted-foreground` 且无下划线。
- `--accent` 用于正文内联文字（如链接）时对比度须 ≥ `4.5:1`：浅色 `#c64a30` 对 `#f4f0e7` 约 `4.8:1`（合格）；深色 `#e8785e` 对 `#1c1814` 约 `6.1:1`（合格）。

### 2.2 背景与纸面质感

- 页面背景：纯色 `--background` + 两个**静态径向渐变**（无 `filter: blur()`、不随滚动 `fixed` 重绘）：
  - 右上柔光：`radial-gradient(900px 520px at 86% -6%, color-mix(in srgb, var(--accent) 8%, transparent), transparent 64%)`
  - 左上柔光：`radial-gradient(760px 480px at -8% 22%, color-mix(in srgb, var(--olive) 6%, transparent), transparent 62%)`
  - 深色下柔光透明度分别为 `9%` 与 `5%`。
- 选中文字 `::selection`：浅色 `background: color-mix(in srgb, var(--accent) 22%, transparent); color: var(--foreground)`（荧光笔效果，文字不变白）；深色同款，文字保持 `--foreground`。
- 代码块底色在 `src/styles/prose.css` 中把 Shiki 变量（`--shiki-light` / `--shiki-dark` 与 `--shiki-light-bg` / `--shiki-dark-bg`）映射到 `--surface` 与 `--border` 体系，不直接使用默认主题底色块。

## 3. 字体与排版 Tokens

全局字体统一使用 **Maple Mono CN**（正文、标题、按钮、导航、元信息、代码与数值），保留三个语义 token 名作为组件引用入口，取值完全一致：

| Token          | 主字体与回落栈                                                            | 用途                                        |
| -------------- | ------------------------------------------------------------------------- | ------------------------------------------- |
| `--font-sans`  | `Maple Mono CN` → 校准回退族（Cascadia / Consolas / CJK）→ 原始系统回退栈 | 正文、按钮、表单、卡片描述（`body` 默认）   |
| `--font-serif` | `Maple Mono CN` → 同上回退栈                                              | 标题 h1–h6、引用块、数值展示                |
| `--font-mono`  | `Maple Mono CN` → 同上回退栈                                              | 日期、标签、eyebrow / kicker 小标签、代码块 |

完整字体栈原值（写入 `src/styles/tokens.css`，顺序即回落优先级；校准回退族由 `src/styles/font-fallbacks.css` 声明）：

```css
--font-sans:
  "Maple Mono CN", "Maple Fallback Cascadia", "Maple Fallback Consolas",
  "Maple Fallback CJK", ui-monospace, "SFMono-Regular", "Cascadia Code",
  Consolas, "PingFang SC", "Microsoft YaHei", monospace;
--font-serif:
  "Maple Mono CN", "Maple Fallback Cascadia", "Maple Fallback Consolas",
  "Maple Fallback CJK", ui-monospace, "SFMono-Regular", "Cascadia Code",
  Consolas, "PingFang SC", "Microsoft YaHei", monospace;
--font-mono:
  "Maple Mono CN", "Maple Fallback Cascadia", "Maple Fallback Consolas",
  "Maple Fallback CJK", ui-monospace, "SFMono-Regular", "Cascadia Code",
  Consolas, "PingFang SC", "Microsoft YaHei", monospace;
```

- **加载方式**：自托管子集放 `public/fonts/maple-mono-cn/`（`maple-mono-cn.css` + 229 片 `.woff2` + `OFL.txt`，SIL OFL 1.1），`Layout.astro` 用 `<link rel="stylesheet">` 引入并预加载两片可打印 ASCII 分片（`2f04d0609cf5de6e65c92a1db9b41dee.woff2` 与 `4eee787d900af2eff915fa460dcc0904.woff2`，共约 34KB，`crossorigin="anonymous"`）；中文按 `unicode-range` 按需分片加载，声明自带 `font-display: swap`。目录独立于 `/giscus/`，禁止改为全量 CJK 单文件，也不依赖访客系统预装字体。**不改** `public/fonts/maple-mono-cn/` 下 cn-font-split 生成的文件，也**不用 `font-display: optional`**（229 片按 `unicode-range` 切分，会出现同页部分字用 Maple、部分用回退的混排）。
- **回退度量匹配（`src/styles/font-fallbacks.css`，由 `global.css` `@import` 承载）**：为字体栈里的系统回退字体声明本地 `@font-face`（`src: local(...)`，只引用系统已有字体，不新增字体文件），按 Maple 的步进（CJK `1.2em` / Latin `0.6em`）折算 `size-adjust` 并把校准后的族名放在 `Maple Mono CN` 之后、原始系统名之前：CJK 面 `Maple Fallback CJK`（`PingFang SC` / `Microsoft YaHei` / `Noto Sans CJK SC` / `Source Han Sans SC` / `Noto Sans SC`，实测 `1em` → `120%`，`unicode-range` 收在 CJK 区间，避免在未装等宽字体的系统上抢走 Latin 字形）；Latin 等宽面 `Maple Fallback Cascadia`（`Cascadia Code` / `Cascadia Mono`，实测 `0.5859em` → `102.4%`）与 `Maple Fallback Consolas`（`Consolas`，实测 `0.5498em` → `109.1%`）。校准值以 Windows 常见字体实测，macOS / Linux 回退靠 `line-height` 锁行高兜底；`ch` 单位随之对齐，`68ch` 版心宽度换字前后不变。
- **字重分工**：自托管 `Maple Mono CN` 子集只声明 `font-weight: 400`，全站标题 `h1`–`h6`、正文、按钮、导航与标签统一用原生 `400`；层级由字号、字间距与颜色承担。**不写 `300` 细字或 `700+` 粗字**，避免浏览器合成细体/假粗体破坏圆角笔画；`<em>` 强调只改 `--accent` 颜色并保持 `font-style: normal`。
- **回退与 CLS**：回退面按 Maple 步进折算后，`font-display: swap` 换字前后行数与 `68ch` 版心宽度一致，首屏 CLS ≤ `0.02`（不靠隐藏文字或 `font-display: optional` 规避换字）。
- 标题统一在 `@layer base` 设置 `font-family: var(--font-serif); font-weight: 400; text-wrap: balance;`，组件只调字号。
- 元信息小标签（kicker）：`font-family: var(--font-mono); font-size: 0.6875rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--accent);`。文案约定：列表页与独立页的页头、各区块头的 kicker 用英文大写（如 `Tags`、`Archives`、`Keep reading`），紧随其后的 `h1` / `h2` 用中文；文章页头的 kicker 是内容本身（系列名或首个标签，中文）；导航、按钮、表单、提示等一切可操作文案一律中文（`requirements.md` D6）。。

### 3.1 字阶（Type Scale）

| 角色                 | 尺寸（桌面）                    | 移动（`<640px`）              | 行高   | 字间距                      |
| -------------------- | ------------------------------- | ----------------------------- | ------ | --------------------------- |
| Hero 主标题          | `clamp(2.5rem, 4.4vw, 3.5rem)`  | `clamp(2rem, 8.8vw, 2.25rem)` | `1.18` | `-0.02em`                   |
| 文章页 h1            | `clamp(2rem, 3.4vw, 2.625rem)`  | `1.85rem`                     | `1.28` | `-0.015em`                  |
| 区块 h2              | `clamp(1.75rem, 2.8vw, 2.5rem)` | `1.65rem`                     | `1.15` | `-0.015em`                  |
| 卡片标题 h3          | `1.25rem`                       | `1.2rem`                      | `1.35` | `-0.01em`                   |
| 正文 prose           | `1.0625rem`（17px）             | `1rem`（16px）                | `1.9`  | `0`                         |
| 正文小标题 h2 / h3   | `1.5rem` / `1.25rem`            | `1.4rem` / `1.2rem`           | `1.35` | `-0.01em`                   |
| 描述 / 导语          | `1rem`–`1.0625rem`              | `0.95rem`                     | `1.8`  | `0`                         |
| 元信息 / 标签 / 页脚 | `0.75rem`–`0.8125rem`           | `0.75rem`                     | `1.5`  | `0.02em`（等宽时 `0.04em`） |

> 移动端 Hero 字号依据：Maple Mono CN 的 CJK 步进宽度实测为 `1.2em`（ASCII `0.6em`），后半句「留给代码与思考。」8 个全角字符加 `-0.02em` 字距约 `9.44em`，且句号 `。` 受避头尾约束不能单独折到下一行；移动端 `clamp(2rem, 8.8vw, 2.25rem)` 保证 360px 与 390px 视口下后半句都完整落在单行内；桌面端上限 `3.5rem` 保证 `≥1024px` 双栏左列内后半句同样保持单行不折行。

## 4. 间距、圆角、阴影与布局

- **间距基数**：`4px`，只允许使用 Tailwind 默认 spacing scale 的 4px 倍数（`1`=4px, `2`=8px, `3`=12px, `4`=16px, `5`=20px, `6`=24px, `8`=32px, `10`=40px, `12`=48px, `16`=64px, `20`=80px）。
- **圆角**：

| Token           | 值       | 用途                                |
| --------------- | -------- | ----------------------------------- |
| `--radius-sm`   | `8px`    | 小按钮、代码内联块、标签内小元素    |
| `--radius-md`   | `12px`   | 主按钮、输入框                      |
| `--radius-lg`   | `18px`   | 标准卡片、入口卡、上一篇 / 下一篇卡 |
| `--radius-xl`   | `22px`   | 弹层容器、深色插画藏书票画板        |
| `--radius-full` | `9999px` | 胶囊徽章、头像、图标圆钮、分页圆钮  |

- **阴影**（只用以下两档，颜色用暖墨而非纯黑）：

| Token         | 值                                                                     | 用途                                 |
| ------------- | ---------------------------------------------------------------------- | ------------------------------------ |
| `--shadow-sm` | `0 1px 2px rgba(36,31,25,0.04), 0 12px 32px -24px rgba(36,31,25,0.22)` | 默认卡片、弹层内卡片                 |
| `--shadow-md` | `0 2px 4px rgba(36,31,25,0.05), 0 24px 52px -28px rgba(36,31,25,0.28)` | 悬停抬升卡片、模态弹窗、移动菜单面板 |

深色主题下阴影改为 `0 1px 2px rgba(0,0,0,0.3), 0 16px 40px -24px rgba(0,0,0,0.65)` 与 `0 2px 4px rgba(0,0,0,0.35), 0 28px 60px -26px rgba(0,0,0,0.8)`。普通文章列表行不挂阴影，只有悬停 / 卡片容器才允许使用。

- **玻璃模糊（`backdrop-filter`）使用上限**：
  1. 吸顶 Header 在滚动后：一层 `blur(16px)` + 半透明 `--background`（78% 不透明度）。
  2. 移动端抽屉菜单面板：一层 `blur(16px)`（可选，优先用实底）。
  3. 除以上两处外，全站**不使用** `backdrop-filter`（灯箱按钮、徽章、卡片、页脚、标签、目录卡一律用实色或半透明实色，不挂模糊）。
- **布局宽度**：
  - 全站容器 `.app-layout`：`width: min(100% - 2rem, 1120px); margin-inline: auto`（宽屏 `≥1280px` 时上限 `1200px`）。
  - 版心容器 `.measure`（文章正文、上下篇、相关阅读）：`max-width: 68ch`（约 `680px`）。
  - 文章页「版心 + 页边栏」网格（`≥1024px`）：`grid-template-columns: 200px minmax(0, 68ch); justify-content: center; column-gap: 4rem`；`<1024px` 单列，页边栏收起为标题下方的内联元信息 + 折叠目录。
- **断点**：沿用 Tailwind 默认 `sm 640px` / `md 768px` / `lg 1024px` / `xl 1280px`；`<640px` 显示汉堡菜单。

## 5. 组件基准（视觉事实来源）

下列组件是全站视觉与行为的**基准实现**，新增页面必须优先复用它们，不得为单页重造一套长相：

| 组件                                                       | 核心规格速览                                                                                                                  |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `Header.astro`                                             | 吸顶 `top: 0`（z-40）、高恒 `72px`；未滚动透明，滚动 `>16px` 加 `blur(16px)`                                                  |
| `Footer.astro`                                             | 纸面实底无毛玻璃、顶部 `1px` 发丝线；仅单行底栏（版权 / 社交圆钮 + 备案），无 `.footer-top` 与快捷键按钮                      |
| 首页主视觉插画（Hero 右侧）                                | 无框暖纸插画（浅色 `multiply` + 径向羽化；深色暖纸圆角藏书票画板）；支持轻视差倾斜与点击 Q 弹                                 |
| 卡片基准（带框卡片通用）                                   | `--radius-lg`（`18px`）圆角、`1px` 边框；标题 `400` 两行截断；文章列表不用卡片，一律用条目                                    |
| 文章条目（首页最新 / 纯列表态）                            | 无外框、`1px` 下边框分隔；左 `140px` 日期/阅读时长列 + 右徽标/标题/描述/标签                                                  |
| `Pagination.astro`                                         | 居中 `44px` 左右圆钮 + 页码胶囊；悬停朱红、按下 `scale(0.97)`                                                                 |
| `Breadcrumb.astro`                                         | `12px` 等宽小字无框；返回钮 + 路径，当前页墨色不加底框                                                                        |
| `SearchModal.astro`                                        | `min(94vw, 680px)` 纸面卡、`--radius-xl`、零 `backdrop-filter`                                                                |
| `Lightbox.astro`                                           | 全屏 `<dialog>` 实底；`40px` 工具圆钮组、不加 `backdrop-filter`；序列由 `.app-prose` 散图与每个 `.prose-gallery` 容器分别注册 |
| `Comments.astro`                                           | 懒加载 Giscus，最小高 `200px` 防 CLS；随主题 `postMessage` 换肤                                                               |
| `BackToTopButton.astro`                                    | 右下 `24px` 固定 `44px` 圆钮；滚过 `1.5` 屏出现、SVG 进度环                                                                   |
| `EmptyState.astro`                                         | 朱红 `40%` 线性图标 + `1.25rem` 标题；禁止上下浮动                                                                            |
| `ShareLinks.astro`                                         | 文末分享条：区块头（`Share` 眉标 + 「分享」）+ 胶囊钮「复制链接」「分享到 X」；复制反馈复用 `1600ms`                          |
| 阅读模式工具条（`.read-toolbar`）                          | 仅 `data-read-mode="true"` 显示；底部居中纸面胶囊，含字号三档、字体两档与「退出阅读」                                         |
| 正文插图画板（`.prose-figure`）                            | `figure` + `.figure-plate`（`--radius-lg`、`1px` 边框；深色收进暖纸衬底）+ 等宽小字图注                                       |
| 页面页头 / 文章子导航                                      | kicker（朱红点 + 大写等宽小字）+ `h1` + 一行说明；「全部 / 标签 / 归档」文字 tab，当前项墨色 + 朱红底线                       |
| `TableOfContents.astro`                                    | 左 `1px` 发丝线竖线列表；当前小节竖线转朱红、文字转墨；移动端为 `<details>` 折叠目录                                          |
| `SeriesNav.astro` / `PostNav.astro` / `RelatedPosts.astro` | 发丝线卡（系列、上下篇）与发丝线分隔行（相关阅读）；当前项左侧 `2px` 朱红竖线                                                 |
| 链接卡 / 音乐卡 / 视频卡                                   | 正文媒体卡：发丝线 + `--radius-lg` + `--surface` 底；只有音乐卡播放态才有唱片旋转                                             |
| 标签云 / 归档时间线                                        | 标签胶囊 + 计数；`≥768px` 左年份列 + 轴点，窄屏年份分隔行                                                                     |
| `ProjectCard.astro` / 关于页                               | 发丝线项目卡（语言色点 + stars / forks，精选带 `FEATURED`）；关于页 = `96px` 圆头像页头 + 发丝线区块                          |
| `/search` / 404 / 内容声明                                 | `48px` 搜索框 + 发丝线结果行（`<mark>` 荧光笔）；404 居中构图水印数字；内容声明走 prose                                       |
| OG 图 / RSS XSL / Giscus 主题                              | `1200×630` 暖纸 OG（宋体标题 + 朱红印章点）；XSL 与 Giscus 主题 CSS 镜像 token 色值                                           |

各组件完整基准（与上表对应，补充全部状态、间距与条件细则）：

- **图标统一入口 `Icon.astro`**：一律 `<Icon name="..." size={...} />` 由组件在构建期输出内联 SVG，禁止在各组件里各自 `?raw` 导入通用图标或内联手写重复路径。通用线性图标来自本地 `@iconify-json/lucide` 数据包，品牌与特殊 SVG 放 `src/assets/icons/`（`24×24` viewBox、`stroke 1.6` `currentColor`）并按同名 `name` 优先命中；`name` 类型为两者键名联合，未知名在构建期直接报错。装饰性图标容器 `aria-hidden="true"`，纯图标按钮必带中文 `aria-label`。常用尺寸：圆钮 `20px`、按钮内 `14–16px`、卡片芯片内 `18px`、元信息行内 `12–14px`，与文字间距 `8px`（胶囊钮内 `6px`）。图标动效仅限文字按钮/链接内的 `arrow-right` 在 `@media (hover: hover)` 下随悬停 `translateX(2px)`。

- **`Header.astro`**：吸顶 `top: 0`（z-40）。
  - 左侧 Logo lockup（方案 A 的 M 折线 + 底部朱红光标块符号，桌面 `36px`、移动 `32px`，`currentColor` 墨色描边配 `--accent` 光标块，内联自 `src/assets/logo/mark.svg`；右侧 `Margin` 字标 + 小字 `边白`）；右侧一级导航（默认 `文章` / `项目` / `关于`，从 `PRIMARY_NAV` 读取，每项在文字左侧带 `15px` 对应图标 `file-text` / `folder-git-2` / `user-round`、图标与文字间距 `6px`；删减模块后随配置只保留剩余项，顺序与间距 token 不变）+ 搜索圆钮 + 主题圆钮（搜索模块删减后去掉搜索圆钮）；`<640px` 折叠为 Logo + 搜索钮（若有）+ 汉堡钮。移动菜单一级与次级链接同步使用中文标签（一级「文章 / 项目 / 关于」、次级「标签 / 归档」），文字左侧分别放 `18px` / `16px` 对应图标，当前项仍保留右侧 `1.5px` 朱红短线。
  - 未滚动时透明底，滚动 > `16px` 后加一层 `blur(16px)` 与底部 `1px` 发丝线（`--border`）。导航高度恒定 `72px`（滚动时**不改 padding 高度**，避免重排抖动）。当前项：墨色文字 + 底部 `1.5px` 朱红短线；悬停仅变 `--accent`。
  - `640px–1023px` 中等宽度下收紧导航间距（`gap` 从 `28px` 降为 `14px`），不隐藏文字也不换行；若实际链接总宽超宽，允许在 `<768px` 提前切汉堡菜单（断点以实测为准，写进组件）。
- **`Footer.astro`**：纸面实底（无 `backdrop-filter`），顶部 `1px` 发丝线 `--border`。**不设 `.footer-top` 上排模块**，只有一行 `.footer-bottom`（内部不再加边框）：左侧排 `© 年份 白雾茫茫丶 · Margin` 版权小字、社交图标圆钮（`32px`、`1px` 发丝线圆，随 `SOCIAL_LINKS` 条件渲染）；右侧排 ICP / 公安备案链接（真实图标 + `0.75rem` 字）。行内 `padding: 20px 0 28px`，窄屏自然换行成上下两组并留 `12px` 间距。社交钮悬停只改边框与图标色，不位移。页脚不放快捷键按钮，全局不挂载 `ShortcutsPanel`；`favicon.svg` 与页头 `mark.svg` 同为 M 折线 + 光标块图案（favicon 内烤深浅色 hex）。位图 `logo.png`（256×256、暖纸底 `#f4f0e7` + 墨 `#241f19` + 朱红 `#c64a30`）与 `apple-touch-icon.png`（512×512、不透明深底 `#1c1814` + 浅墨 `#f0e9dd` + 珊瑚 `#e8785e`，带 iOS 圆角安全边距）也由同一图案光栅化导出。
- **首页主视觉插画（Hero 右栏）**：`src/assets/home/hero-mascot.webp`（`4:3`，显式 `width`/`height` 与 `loading="eager"`、`fetchpriority="high"`），浅色模式用 `mix-blend-mode: multiply` 与柔和径向羽化直接融入 `#f4f0e7` 暖纸底，无卡片外框；深色模式收进暖纸圆角藏书票画板（`#f4f0e7` 衬底、`1px` 浅墨细描边与 `--shadow-md`）。桌面悬停支持克制的 `±4°` 3D 视差倾斜，点击触发 Q 弹回弹与短暂飘起的短句彩蛋。Hero 底部一行极轻引导元信息栏左置「往下滑」锚点按钮、右置 `最近更新` 与 `写作第 N 年`。
- **卡片基准（带框卡片通用，不单独建文件）**：默认圆角 `--radius-lg`（`18px`）、`1px` `--border`、`--background` 或 `--surface` 底。标题 `400`，最多 `2` 行省略显示，悬停标题变 `--accent`。元信息行：日期 + 阅读时长。描述 `--foreground-soft`，`2` 行 `line-clamp`。带框卡片（系列导航、上下篇、项目卡、媒体卡）都以此为准；文章列表一律用条目形态（见下一条），不用卡片。
  - 标签行：标签文字直接排布（不加 `#` 符号，或用 `0.6rem` 圆点前缀），胶囊小字 `--surface-subtle` 底，悬停变朱红字。
  - 首页「四处走走」入口区：区块头只保留 `h2`「四处走走」，右侧不放导语 Tip；去掉独立白卡外框，改为上下 `1px` 发丝线与列间竖向发丝线的开放排版，配一层共享悬停/聚焦滑块高亮（`--surface` 底、`1px --border`、`--shadow-sm`，随指针或焦点以 `transform: translate3d(...)` 平滑滑移）；卡名统一中文（默认「文章 / 项目 / 关于」），标题行左为 `34px` 图标芯片（`--radius-md` 圆角、`--accent-soft` 与 `--surface` 混合浅底、`--accent` 色 `18px` 图标）+ 中文卡名（`1.2rem` / `1.25rem`），中文描述字号统一 `0.875rem`（`line-height: 1.75`），底部左「进入」文案 + 右 `arrow-right` 图标。
- **文章条目（首页最新 / 纯列表态）**：用于首页最新文章或归档：无卡片外框，`1px` 下边框分隔。悬停时左侧 `2px` 朱批竖线自中点展开（`transform: scaleY(0 → 1)`），整行底色变为 `color-mix(in srgb, var(--surface) 80%, transparent)`，标题变 `--accent`。桌面两列网格：左 `140px` 日期与阅读时长列（`0.8rem` 与 `0.75rem` `--muted-foreground`，阅读时长带 `clock` `12px` 图标），右可选 `FEATURED` 徽标（`--accent-soft` 底、`--accent` 字、`0.625rem` 大写胶囊，仅 `featured: true` 显示）+ 标题 + 描述 + 标签。窄屏日期与阅读时长横向并排置于标题上方。
- **`Pagination.astro`**：居中一行：左 `44px` 圆钮（箭头）、中间等宽小字 `1 / 8`（`--surface-subtle` 胶囊）、右 `44px` 圆钮。无玻璃模糊；悬停朱红描边与文字；按下 `scale(0.97)`（`--dur-instant`）。禁用态 `opacity: 0.4` 且无悬停态。
- **`Breadcrumb.astro`**：页顶一行等宽小字（`12px`），无胶囊框：`首页 / 文章 / …`（分隔符 `/` 用 `--accent` 透明度 `0.5`），标签与动作一律中文。当前页用墨色不加底框。窄屏只保留「首页 / 当前页」。使用位置与完整规格见 §5.1。
- **`SearchModal.astro`**：纸面索引卡：宽 `min(94vw, 680px)`，`--radius-xl`（`22px`），`--surface` 底，`1px` `--border-strong` 描边，`--shadow-md`，**零装饰背景层、零 `backdrop-filter`**。
  - 顶栏：搜索图标 + `Search` 标题 + `⌘K · esc` 小键帽 + 关闭圆钮；主体为自绘搜索界面（底层调 Pagefind JS API：输入框 `56px` 高、`--radius-md`、聚焦时朱红细描边 + `3px` `--accent-soft` 外环；结果卡 `1px` `--border` 边框）；底栏快捷键提示等宽小字。
  - 遮罩为 `color-mix(in srgb, var(--background) 72%, transparent)`（非黑遮罩）。
- **`Lightbox.astro`**：全屏 `<dialog>` 实底 `--background`。顶栏：左计数（等宽）+ 右工具钮组（缩小、放大、重置、旋转、关闭）+ 左右切图圆钮；按钮全部 `40px` 圆钮、`--surface` 实底、`1px` `--border` 描边，**不加 `backdrop-filter`**。切图方向滑动动画时长 `--dur-base`、位移 `24px`。序列收集范围：现有的 `article .app-prose img` 散图选择器排除 `.prose-gallery` 内的 `img`，改由每个 `.prose-gallery` 各自注册相册序列（与散图序列分开）。
- **`Comments.astro`**：懒加载 Giscus iframe；加载前显示发丝线边框占位框（最小高度 `200px`，防 CLS）；主题切换时通过 `postMessage` 把 `data-theme` 同步给 Giscus，使用 `/giscus/giscus-light.css` 与 `/giscus/giscus-dark.css`（色值镜像本文件 token，正文使用 `--font-sans` 全局 Maple Mono CN 字体栈）。
- **`BackToTopButton.astro`**：固定右下（距右 `24px`、距底 `24px`），`44px` 圆钮，`--surface` 底、`1px` `--border` 描边；滚动超过 `1.5` 屏时出现（`opacity` + `translateY(8px)`）。
  - 进度环用 `conic-gradient` 静态遮罩或 SVG `stroke-dashoffset`（优先 SVG 属性，避免每帧改 `background-image` 重绘）。
- **`EmptyState.astro`**：静态放大镜 / 纸张线性图标（`--accent` `40%` 不透明度），标题 `1.25rem`，说明文字 `--foreground-soft`。**禁止上下浮动动画**。

- **`ShareLinks.astro`**：文末分享条，结构与文章底部其它区块一致（`1px` 发丝线区块头 + `14px` 上间距的胶囊钮行）。「复制链接」复用 `src/scripts/client/copy.ts` 的 `copyText` 与 `COPIED_DURATION`（`1600ms`），文案在「复制链接 / 已复制 / 复制失败」间切换；「分享到 X」为 `https://x.com/intent/post?text=<标题>&url=<canonical>` 外链，`target="_blank"` + `rel="noopener noreferrer"`。页边栏与移动端的「复制链接」与本组件共用同一 `[data-copy-link]` 行为。
- **阅读模式工具条（`.read-toolbar`）**：只在 `html[data-read-mode="true"]` 时 `display: flex`（非阅读模式 `display: none`，不占焦点顺序）；`position: fixed` 底部居中（`bottom: 24px`，`<640px` 上移到 `76px` 避开返回顶部圆钮）、`--surface` 实底、`1px` `--border`、`--shadow-md`、无 `backdrop-filter`。内含两组胶囊分段钮（字号 `90% / 100% / 115%`、字体「等宽 / 衬线」，选中态 `--surface` 底 + `--accent` 字，`aria-pressed` 标记）与「退出阅读」胶囊钮；字号写入 `--read-scale`、字体写入 `html[data-read-font]`，仅在阅读模式下作用于 `.app-prose`。
- **正文插图画板（`.prose-figure` / `.figure-plate`）**：独占一行的正文图片由 `rehypeFigure` 包成 `figure`；画板负责 `--radius-lg` 圆角、`1px` `--border` 与 `--surface-subtle` 衬底，深色下换为暖纸衬底 `--mascot-plate-bg` + `color-mix(in srgb, var(--foreground) 16%, transparent)` 描边 + `--shadow-md`，避免亮图直接压在深底上；图注为 `--font-mono` `0.6875rem` 居中 `--muted-foreground`（取图片 `alt`，`alt` 为空则不渲染）。画板内图片去掉自身边框 / 圆角 / 阴影，加载完成淡入 `--dur-base`，加载失败隐藏破图只留画板占位色块。图片带 `role="button"`、`tabindex="0"` 与中文 `aria-label`，按 `Enter` / `Space` 打开灯箱，灯箱关闭后焦点归还该图片；`:focus-visible` 使用统一外环（`outline: 2px solid var(--accent); outline-offset: 3px`）。

### 5.1 基础控件与页面骨架

全站复用的**配方**（类名固定，写在 `global.css` 或首个使用它的页面 / 组件 `<style>` 里，不单独建组件文件）；新页面一律复用，不得为单页另造一套长相。

- **主按钮 `.btn-primary`**（Hero「开始阅读」已用）：`inline-flex; min-height: 48px; gap: 8px; padding: 12px 24px; border-radius: var(--radius-md)`，实色 `--accent` 底 + `--on-accent` 字，`0.95rem`；悬停底色 `--accent-hover`（颜色过渡 `--dur-fast`）；按下 `scale(0.97)`（`--dur-instant`）；前缀图标 `14–16px`。每页最多一个实色主按钮。
- **次链接**（Hero「关于我」已用）：`min-height: 48px; padding: 12px 4px; color: var(--accent)`，`0.95rem`；下划线用伪元素 `1.5px`，默认 `scaleX(0.32)` 露出短线，悬停在 `(hover: hover)` 且非减少动态时展开到 `scaleX(1)`；前缀 / 后缀图标 `14px`，`arrow-right` 悬停 `translateX(2px)`（包在 `(hover: hover)` 内）。
- **幽灵按钮 `.ghost-btn`**（页边栏、移动端操作行、阅读工具条已用）：`inline-flex; gap: 6px; padding: 8px 10px; border: 1px solid var(--border); border-radius: var(--radius-full)`，透明底，`--foreground-soft` 等宽 `0.6875rem`；悬停与 `[aria-pressed="true"]` 同态：边框 `--accent`、底 `--accent-soft`、字 `--accent`；内嵌快捷键用紧凑键帽（`18px` 高、`5px` 圆角、`--surface-subtle` 底、`0.625rem`）。
- **图标圆钮 `.icon-circle`**（Header、灯箱已用）：`40×40`、`1px --border-strong`、`--radius-full`、透明底、`--foreground-soft`；悬停边框 `--accent` + 底 `--accent-soft` + 图标 `--accent`；按下 `scale(0.97)`。尺寸变体只有三档：页脚社交钮 `32px`（`1px --border`）、Header / 灯箱工具钮 `40px`、分页 / 返回顶部 `44px`。
- **键帽 `.keycap`**（搜索弹窗已用）：`min-height: 24px; padding: 0 8px; border: 1px solid var(--border-strong); border-radius: var(--radius-sm)`，`--surface-subtle` 底，`--foreground-soft` 等宽 `0.75rem`；只用于标示已生效的快捷键，不做快捷键说明面板。
- **标签胶囊 `.tag-capsule`**：`--surface-subtle` 底、`--foreground-soft` 字、`--radius-full`、等宽；两档尺寸——标准档 `padding: 4px 12px` / `0.75rem`（列表行、标签云、首页），紧凑档 `padding: 4px 9px` / `0.6875rem`（页边栏、相关阅读、项目卡 topics）。作链接时：悬停字 `--accent` + 底 `color-mix(in srgb, var(--accent-soft) 60%, transparent)`；当前标签 `--accent-soft` 底 + `--accent` 字 + `aria-current="page"`；不可点击的胶囊保持纯文本样式、无指针光标。胶囊内不加 `#` 前缀（相关阅读的 `#标签` 是纯文本行，不是胶囊）。
- **`FEATURED` 徽标**：`inline-flex; gap: 4px; padding: 3px 9px; border-radius: var(--radius-full)`，`--accent-soft` 底、`--accent` 字，等宽 `0.625rem`、`letter-spacing: 0.08em`，前置 `sparkles` `11px`；只用于列表行与项目卡，不进正文。
- **输入框**（列表筛选已用；搜索弹窗、搜索页复用）：`1px --border-strong`、`--radius-md`、`--surface` 底、等宽 `0.8125rem`、`padding: 10px 14px`；聚焦：边框 `--accent` + 静态 `0 0 0 3px var(--accent-soft)` 外环（只过渡 `border-color`，不对 `box-shadow` 插值）；可内嵌左侧 `search` `16px` 图标（`--muted-foreground`，与文字间距 `8px`）。高度变体：列表筛选 `40px`、搜索页 `48px`、搜索弹窗 `56px`。
- **区块头 `.section-head`**（文章底部区块已用；关于页、搜索页复用）：`display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding-bottom: 12px; border-bottom: 1px solid var(--border-strong)`；左侧 `.section-title`（`--font-serif` `1.25rem` / `line-height 1.3`）由英文 kicker（等宽 `0.625rem`、`letter-spacing: 0.1em`、大写、`--accent`）与中文标题组成（`gap 10px`）；右侧可选 `.section-more` 链接（等宽 `0.75rem`、`--foreground-soft`、`arrow-right` `13px`，悬停 `--accent`）。
- **页面页头**（列表与独立页通用，`/posts` 已用）：页级上下留白 `40px`（`<640px` 上 `24px` 下 `28px`）。自上而下：kicker 行（`7px` 朱红圆点 + `4px` `--accent-soft` 静态光晕，`gap 10px`，等宽 `0.6875rem`、`letter-spacing: 0.1em`、大写、`--accent`）→ `h1`（`clamp(1.75rem, 2.8vw, 2.5rem)`、`line-height 1.15`、`letter-spacing: -0.015em`，`margin-top: 14px`）→ 说明行（`0.9375rem`、`line-height 1.7`、`--foreground-soft`、`tabular-nums`，`margin-top: 12px`，计数写「共 N 篇」）→ 可选工具行（`margin-top: 22px`、`gap 12px`）；页头 `margin-bottom: 32px`，其后内容以 `1px --border-strong` 顶部发丝线起头。面包屑（若有）位于 kicker 行上方 `20px`。各页文案见 §5.4 总表。
- **文章子导航 `.posts-subnav`**（`/posts`、`/tags`、单标签页、`/archives` 共用）：`inline-flex; gap: 28px`（`<640px` `gap 20px`），`margin-top: 18px`；三项中文「全部 / 标签 / 归档」，等宽 `0.8125rem`、`padding: 8px 0`、`--foreground-soft`；指示线为 `::after`（高 `1.5px`、`--accent`、`transform: scaleX(0)`、`transform-origin: left`、`--dur-base --ease-out`）；当前项（`aria-current="page"`）字 `--foreground` 且指示线常显，非当前项悬停字 `--accent` + 指示线 `scaleX(1)`（位移类过渡包在 `@media (hover: hover) and (prefers-reduced-motion: no-preference)`）。`/posts` 的筛选输入框与计数与子导航同行、靠右（`justify-content: space-between`），`<640px` 子导航独占一行、工具行换行在下。四页各自渲染同一子导航，不做共享滑块（换页走 ClientRouter 过渡）。
- **面包屑 `Breadcrumb.astro`**（用于 `/tags/<tag>`；文章详情页不用，页边栏已有「‹ 全部文章」返回链接）：页头 kicker 上方一行等宽 `12px` 小字，无胶囊框，`<nav aria-label="面包屑">` + `<ol>`；分隔符 `/` 用 `color-mix(in srgb, var(--accent) 50%, transparent)`；链接 `--muted-foreground`、悬停 `--accent`；当前页 `--foreground` 且 `aria-current="page"`、不加底框；`<640px` 只保留「首页 / 当前页」。不做入场动画。

### 5.2 文章页组件基准

下列数值是文章详情页**已实现**的样子，即拆分组件时的基准：把它们从页面文件拆成组件（roadmap M1）必须零视觉、零行为变化。

- **文章页头 `PostHeader.astro`**：kicker 行同页面页头配方，文案取「系列 · <系列名>」，无系列取首个标签，都没有则「文章」；`h1`（`clamp(2rem, 3.4vw, 2.625rem)`、`line-height 1.28`、`letter-spacing: -0.015em`、`text-wrap: balance`，`margin-top: 16px`，常驻 `view-transition-name: vt-post-title`）；导语取 `description`（`max-width: 62ch`、`1.0625rem`、`line-height 1.85`、`--foreground-soft`、`margin-top: 18px`，`<640px` `1rem`）。页头 `margin-bottom: 34px; padding-bottom: 28px; border-bottom: 1px solid var(--border)`。
- **页边栏 `PostAside.astro`**（同时输出桌面与移动两套 DOM，由断点决定显示哪套）：
  - 桌面（`≥1024px`，`<aside aria-label="文章信息与目录">`）：`position: sticky; top: 104px; max-height: calc(100vh - 128px); overflow-y: auto; padding-right: 6px; scrollbar-width: thin`。自上而下：返回链接「‹ 全部文章」（`arrow-left` `12px` + 等宽 `0.75rem` `--muted-foreground`，悬停 `--accent`）；元信息 `<dl>`（`gap 14px; margin-top 24px; padding-top 20px; border-top 1px`；`dt` 等宽 `0.625rem`、`letter-spacing 0.12em`、大写、`--muted-foreground`；`dd` 等宽 `0.75rem`、`line-height 1.6`、`--foreground-soft`、`tabular-nums`；四项依次「发布于 / 更新于（有才显示）/ 阅读（约 N 分钟 · N 字）/ 标签（紧凑胶囊，链接 `/tags/<slug>/`）」）；操作行（`gap 8px; margin-top 20px; padding-top 18px; border-top 1px`）：幽灵按钮「阅读模式」（`book-open` `12px` + 紧凑键帽 `R`，`aria-pressed`）与「复制链接」（`link` `12px`）；目录。
  - 移动（`<1024px`）：`display: grid; gap: 14px; margin-top: -14px; margin-bottom: 26px`：返回链接 → 元信息行（等宽 `0.75rem` `--muted-foreground`，「更新于 ?? 发布于 · 约 N 分钟 · N 字」，`gap 6px 14px`）→ 标签（紧凑胶囊）→ 折叠目录 → 操作行（同上，省略键帽）。
- **目录 `TableOfContents.astro`**（props：`headings`、`variant: "aside" | "collapsible"`；收录 `h2`–`h4`，扁平不缩进）：
  - 桌面：小标「目录」（等宽 `0.625rem`、`letter-spacing 0.12em`、大写、`--muted-foreground`）；列表 `gap 2px; margin-top 12px`；链接块级，左 `1px --border` 竖线，`0.8125rem`、`line-height 1.55`、`padding: 7px 0 7px 14px`、`--muted-foreground`；悬停字 `--foreground`；当前小节 `.is-active`：竖线 `--accent` + 字 `--foreground`。当前小节由滚动位置驱动（经 `onPageLoad` + `signal` 清理）；点击按 `href` 原始值（不用百分号编码的 `link.hash`）定位并经 `scroll.ts` 平滑滚动。
  - 移动折叠态：`<details class="mobile-toc">`，`1px --border`、`--radius-md`、`color-mix(in srgb, var(--surface) 70%, transparent)` 底、`padding: 0 14px`；`summary`（等宽 `0.75rem`、`letter-spacing 0.06em`、`--foreground-soft`，`padding: 11px 0`）右侧 `+` / `−` 朱红符号切换；内部链接无竖线、`padding: 5px 0`，列表底部留 `10px`。
- **文章结束符 `.post-end`**：`display: flex; align-items: center; gap: 14px; margin: 2.4em 0 0`，居中「完」（等宽 `0.6875rem`、`letter-spacing 0.16em`、`--muted-foreground`），两侧各一枚 `5px` 朱红圆点 + 延伸到两侧的 `1px --border` 发丝线；`aria-label="文章结束"`。
- **系列导航 `SeriesNav.astro`**（系列文章 ≥ 2 篇才渲染）：容器 `1px --border`、`--radius-lg`、`--surface` 底、`--shadow-sm`、`padding: 18px 20px 12px`；头部 `flex; align-items: baseline; justify-content: space-between; padding-bottom: 10px`：左侧小标「系列」（等宽 `0.625rem`、`letter-spacing 0.12em`、大写、`--muted-foreground`）+ 系列名（`--font-serif` `1.0625rem`、`line-height 1.4`、`margin-top 4px`），右侧「当前序号 / 总数」（等宽 `0.6875rem` `tabular-nums`）；列表 `gap 2px`，每项 `flex; align-items: baseline; gap 12px; padding: 8px 10px`、`--radius-sm`、`0.875rem` `--foreground-soft`：两位数序号（等宽 `0.6875rem` `--muted-foreground`）+ 标题；悬停底 `--surface-subtle` + 字 `--accent`；当前项（`aria-current="page"`）底 `color-mix(in srgb, var(--accent-soft) 55%, transparent)`、字 `--foreground`、左侧 `2px` 朱红竖线（上下内缩 `10px`）。
- **上一篇 / 下一篇 `PostNav.astro`**（`<nav aria-label="上一篇与下一篇">`）：`display: grid; gap: 12px; margin-top: 16px`，`≥640px` 两等列，缺一侧时渲染 `visibility: hidden` 占位保持对齐；卡片 `display: grid; gap: 6px; padding: 16px 18px`、`1px --border`、底 `color-mix(in srgb, var(--surface) 55%, transparent)`，圆角按 §4 圆角表「上一篇 / 下一篇卡」一行；下一篇右对齐；小标「← 上一篇」/「下一篇 →」（等宽 `0.625rem`、`letter-spacing 0.12em`、大写、`--muted-foreground`）+ 标题（`0.9375rem`、`line-height 1.55`）；悬停边框 `--border-strong`、底 `--surface`、标题 `--accent`。
- **相关阅读 `RelatedPosts.astro`**（`<section aria-labelledby>`，最多 3 篇，0 篇不渲染）：区块头 kicker `Keep reading` + 「相关阅读」+ 右侧「全部文章」链接；每项 `grid-template-columns: 88px minmax(0, 1fr); gap 14px; align-items: baseline; padding: 17px 4px; border-bottom: 1px solid var(--border)`；左列点分日期（等宽 `0.6875rem` `--muted-foreground` `tabular-nums`）；右列标题（`0.9375rem`、`line-height 1.6`）+ `#标签` 行（等宽 `0.6875rem` `--muted-foreground`，`gap 6px`，`margin-top 7px`）；悬停行底 `color-mix(in srgb, var(--surface) 70%, transparent)`、标题 `--accent`。
- **文章底部区块顺序与间距**：正文结束符 → `.post-footer`（`margin-top: 48px`）：系列导航 → 上一篇 / 下一篇（`margin-top: 16px`）→ 相关阅读（`margin-top: 48px`）→ `ShareLinks` → 评论（`margin-top: 48px`）。阅读模式（`html[data-read-mode="true"]`）隐藏页边栏、移动元信息块、上下篇、相关阅读与评论，版心放大到 `44rem` 居中。
- **`Datetime.astro`**：统一输出 `<time datetime={ISO}>`，格式由 `src/lib/content/datetime.ts` 的 helper 决定（点分 `YYYY.MM.DD` 用于页边栏与相关阅读，中文 `YYYY年MM月DD日` 用于列表行），时区取 `post.timezone ?? SITE.timezone`；新页面出现日期一律经它输出，不在模板里手拼字符串。

### 5.3 正文媒体卡

样式集中在 `src/styles/media.css`，由卡片组件按需 `import`，不进全站首屏 CSS。三张卡只出现在 `.app-prose` 内：与段落上下间距同为 `1.5em`，满版心宽、不居中不缩进；卡内字号用 `em`，随 `--read-scale` 缩放；卡内文字不继承正文链接的下划线样式。脚本按 `architecture.md` §5.4：卡片 `<script>` 在 `onPageLoad` 里先查对应 `data-*` 容器存在，才动态 `import()` 播放器模块。

- **链接卡 `LinkCard.astro`**（`::link-card[url]`，整卡一个 `<a>`）：`grid-template-columns: 34px minmax(0, 1fr); gap: 14px; align-items: center; padding: 14px 16px`，`1px --border`、`--radius-lg`、透明底（`min-height: 68px` 防缓存缺失时塌陷）。左：图标芯片（同首页入口卡配方：`34px`、`--radius-md`、`--accent-soft` 与 `--surface` 混合浅底、`--accent` 色 `18px` `link` 图标；`public/brand-logos/` 有该域名品牌 SVG 时改显品牌图 `20px`）；中：标题（`1rem` `--foreground` 单行截断，`overflow-wrap: anywhere`）→ 描述（`0.8125rem` `--foreground-soft`、`line-height 1.6`，两行截断）→ 主机行（等宽 `0.6875rem` `--muted-foreground` + `external-link` `12px`）。悬停：边框 `--border-strong`、底 `--surface`、标题 `--accent`（`--dur-fast`）；`(hover: hover)` 且非减少动态时 `translateY(-2px)` 并淡入 `::after` 阴影层（`--shadow-sm`）。外链 `target="_blank" rel="noopener noreferrer"`；站内链接（同 `SITE.domain`）正常跳转且不显示外链图标。TDK 缓存未命中：标题回退为去协议的主机名 + 路径，描述不渲染（`development.md` §6）。
- **音乐卡 `MusicCard.astro`**（`::music{platform, id}`，`<figure data-music-player>`）：`grid-template-columns: 56px minmax(0, 1fr) auto; gap: 14px; align-items: center; padding: 14px 16px`，`1px --border`、`--radius-lg`、`--surface` 底、无阴影。左：封面 `56×56`、`--radius-md`、`object-fit: cover`、占位底 `--surface-subtle`，中心叠 `10px` `--background` 色圆孔 + `1px --border` 环（唱片意象）；仅 `.is-playing` 时整张封面旋转（§7.4 白名单：`rotate(360deg)` `linear infinite`，一圈 `20s`），暂停或播完移除类名即停。中：曲名（`1rem` 单行）→ 歌手（`0.8125rem` `--foreground-soft` 单行）→ 平台徽标（等宽 `0.625rem`、`letter-spacing 0.08em`、大写、`--muted-foreground`，取指令 `platform` 原值）。右：播放 / 暂停圆钮（`.icon-circle` 配方 `40px`，`play` / `pause` `16px`，`aria-label`「播放」「暂停」），缓存带 `audio` 才渲染，否则显示不可点的 `music` `16px` 静态图标。进度条（播放过后出现，`grid-column: 1 / -1`）：`2px` 轨道 `--border`，填充 `--accent` 以 `transform: scaleX(var(--progress))` 推进（`transform-origin: left`，不写 `width`），两侧 `mm:ss` 等宽 `0.6875rem` `tabular-nums`。`<audio>` 隐藏（无 `controls`、`preload="none"`）。缓存未命中：曲名显示 `platform · id`、歌手「未缓存歌曲信息」、不渲染播放钮。
- **视频卡 `VideoCard.astro`**（`<figure data-video-player>`，两种形态共用画板）：画板 `aspect-ratio: 16 / 9`、`--radius-lg`、`1px --border`、占位底 `--surface-subtle`，宽度满版心。
  - 本地视频（`::video{src, poster}`）：`<video controls preload="metadata" poster playsinline>`，用原生控件（零 JS；`color-scheme` 随主题）。
  - B 站门面（`::video{id}`）：海报（缓存 `poster`，未命中用占位底）+ 居中 `56px` 播放圆钮（`--surface` `88%` 不透明底、`1px --border`、`play` `22px` `--accent`，`aria-label="播放视频"`）+ 底部标题条（`--background` `72%` 不透明、`1rem` `--foreground` 单行截断、`padding: 10px 14px`，取缓存 `title`，无则不渲染）；点击后门面 `opacity → 0`（`--dur-fast`）并替换为同比例 iframe（`border: 0`，`//player.bilibili.com/player.html?bvid=<id>&autoplay=1&danmaku=0`），激活前不加载任何第三方资源。
- **媒体互斥**：全站音乐卡、本地视频与已激活的 B 站 iframe 共用一个协调器（`src/scripts/client/media.ts`）：任一开始播放即暂停其它；`astro:before-swap` 时统一暂停并让 iframe 停止（§7.4）。

#### 图集 `.prose-gallery`

`::gallery{layout, cols}`（`.md`）与 `<Gallery layout="…">`（`.mdx`）共用 `Gallery.astro` 与 `media.css` 的 `.prose-gallery` 三版式；语法见 [development.md](development.md) §6。

- **容器**：与正文段落上下间距 `1.5em`，满版心宽；内部图片不套单个 `figure` 的画板（`.figure-plate`），改由容器统一承载。
- **`grid`（默认）**：`display: grid; grid-template-columns: repeat(cols, minmax(0, 1fr)); gap: 8px`（`<640px` 固定 `2` 列、`gap: 6px`）；每格 `aspect-ratio: 4 / 3`、`object-fit: cover`、`--radius-md` 圆角、占位底 `--surface-subtle`、加载完成淡入 `--dur-base`；图注不逐张显示（`alt` 进 `aria-label`），鼠标悬停格子上显示 `alt` 作标题提示（`title` 属性即可，不做覆盖层动画）。
- **`carousel`**：`display: flex; overflow-x: auto; scroll-snap-type: x mandatory; gap: 12px`；每页 `flex: 0 0 min(100%, 640px)`、`scroll-snap-align: start`、`aspect-ratio: 16 / 9`、`--radius-lg` 圆角；隐藏原生滚动条（`scrollbar-width: none`）；左右圆钮用 `.icon-circle` 配方 `40px` 悬浮在容器两侧垂直居中，`<640px` 移到容器下方一行并与计数同排；计数「3 / 12」等宽 `0.75rem` `--muted-foreground`；`scroll-behavior` 由 JS 按 `prefers-reduced-motion` 决定（禁全局 smooth）；键盘：容器 `tabindex="0"`，`←` `→` 键翻页；不做自动播放、不进 §7.4 常驻动画白名单。
- **`compare`**：`display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px`（`<640px` 单列）；每图 `aspect-ratio` 自适应、`--radius-md`、各自保留 `figcaption`（等宽 `0.6875rem` 居中 `--muted-foreground`）。
- **灯箱与键盘**：三种版式内的图片都带 `role="button"` `tabindex="0"`（同 `rehypeFigure` 现有口径），点击 / `Enter` / `Space` 进灯箱；灯箱按容器收集为一个相册序列（`grid` 与 `compare` 内按 DOM 顺序，`carousel` 按可视页顺序），`Esc` 关闭后焦点归还触发的图片。

### 5.4 逐页版式基准

未建页面按本节实现；每页都走 `MainLayout` 默认 `wrapMain`，内容放在 `.app-layout` 内，页头用 §5.1 配方。各页文案与落地里程碑：

| 页面          | kicker              | `h1`         | 说明行                                 | 落地 |
| ------------- | ------------------- | ------------ | -------------------------------------- | ---- |
| `/posts`      | `Posts`             | 文章         | 共 N 篇 · 记录代码、思考与灵感         | M2   |
| `/tags`       | `Tags`              | 标签         | 共 N 个标签 · M 篇文章                 | M2   |
| `/tags/<tag>` | `Tag`               | <标签名>     | 共 N 篇文章 · 按最近更新排序           | M2   |
| `/archives`   | `Archives`          | 归档         | 共 N 篇 · YYYY–YYYY                    | M2   |
| `/projects`   | `Open source`       | 项目         | 共 N 个开源项目 · 数据于构建期更新     | M4   |
| `/about`      | `About`（页头特例） | 白雾茫茫丶   | 一句简介（取 frontmatter description） | M4   |
| `/search`     | `Search`            | 搜索         | 输入关键词，在全站正文里找             | M5   |
| `/disclaimer` | `Disclaimer`        | 内容声明     | 最后更新 YYYY年MM月DD日                | M6   |
| `/404`        | —（居中构图）       | 这一页走丢了 | 页面可能已经移动或删除                 | M6   |

- **`/posts`**：页头 + 子导航 + 文章列表（`PostRow`）+ 分页；落地子导航时把页头 kicker 由 `Archive` 改为 `Posts`（避免与归档页混淆）。其余不变。
- **`/tags`**：页头 → 子导航（当前「标签」）→ 标签云 `.tag-cloud`：`display: flex; flex-wrap: wrap; gap: 10px`（`<480px` `gap 8px`），顶部 `1px --border-strong` 发丝线，`padding-top: 24px`；胶囊用标准档，内容为标签名 + 计数（等宽 `0.6875rem` `--muted-foreground` `tabular-nums`，与文字间距 `6px`）；排序：文章数降序，同数按 `Intl.Collator("zh-Hans-CN")` 升序；`aria-label="<标签>，N 篇文章"`。无分页、无加载态；站内无文章时整页显示 `EmptyState`。
- **`/tags/<tag>`**：面包屑「首页 / 文章 / 标签 / <标签名>」→ 页头 → 子导航（当前「标签」）→ 可折叠标签云（`<details>` 默认收起：`summary`「全部标签（N）」等宽 `0.8125rem` `--foreground-soft` + `chevron-down` `14px`，展开换 `chevron-up`；展开后同 `/tags` 的云，当前标签高亮）→ 列表（`PostRow`，排序与顶部发丝线同 `/posts`）→ 分页（每页 12 篇）。不存在的标签不生成页面。
- **`/archives`**：页头 → 子导航（当前「归档」）→ 年份锚点行（跨年 > 1 时显示：`2026` `2025` … 等宽 `0.75rem` 链接，`gap 16px`，`--foreground-soft` → 悬停 `--accent`，点击平滑滚到年份组）→ 时间线：
  - `≥768px`：每年一组，`grid-template-columns: 140px minmax(0, 1fr); column-gap: 32px`；左列年份（`clamp(1.5rem, 2.4vw, 2rem)`、`--font-serif`、`tabular-nums`、右对齐、`padding-right: 24px`、`position: sticky; top: 104px`），左列右缘为轴（`border-right: 1px solid var(--border)`），轴顶 `9px` 朱红节点（`right: -5px`，`box-shadow: 0 0 0 3px var(--background)` 静态环）；右列 `padding-left: 32px`。
  - 月份块：标签「03 月」（等宽 `0.75rem`、`letter-spacing: 0.06em`、`--muted-foreground`，`margin: 20px 0 6px`，每年首月 `margin-top: 0`）；文章行 `.archive-row`：`grid-template-columns: 56px minmax(0, 1fr); gap: 16px; align-items: baseline; padding: 9px 8px 9px 4px; border-bottom: 1px solid var(--border)`（末行不画）；日期 `MM.DD`（等宽 `0.75rem` `--muted-foreground` `tabular-nums`）+ 标题（`0.9375rem` `--foreground` 单行截断）；`featured` 标题前 `sparkles` `12px` `--accent`；悬停行底 `color-mix(in srgb, var(--surface) 70%, transparent)`、标题 `--accent`（`--dur-fast`）。不显示摘要与标签。
  - `<768px`：单列，年份作分隔行（`--font-serif` `1.5rem` + 右侧延伸发丝线，`margin: 32px 0 8px`），不画轴与节点；行布局不变。
  - 口径：按 `pubDatetime`（`post.timezone ?? SITE.timezone`）分年月，年、月、月内均降序；空月不渲染；`draft` 与定时未发布不进入。无分页、无加载态。
- **`/projects`**：页头 → 网格 `.project-grid`（`repeat(auto-fill, minmax(300px, 1fr)); gap: 16px`，`<640px` 单列 `gap 12px`；顶部 `1px --border-strong`，`padding-top: 24px`）→ 项目卡 `ProjectCard.astro`（`<article>`）：
  - 容器 `position: relative`，`1px --border`、`--radius-lg`、透明底（悬停 `--surface`）、`padding: 18px 20px`、无阴影；`featured` 排在网格最前，并在名称行上方显示 `FEATURED` 徽标。
  - 元信息行（等宽 `0.75rem` `--muted-foreground` `tabular-nums`，`min-height: 20px`）：左「`10px` 语言色点（GitHub 语言色，缺失 `--muted-foreground`）+ 语言名」，右「`star` `13px` + stars」「`git-fork` `13px` + forks」（`gap 14px`）。
  - 名称（`h2`，`1.125rem`，`<640px` `1.0625rem`）为指向仓库的 `<a>`，后跟 `arrow-up-right` `14px` `--muted-foreground`；用该 `<a>::after { position: absolute; inset: 0 }` 把整卡拉成可点。
  - 描述（`0.9375rem` `--foreground-soft`、`line-height 1.7`，两行截断）→ topics（最多 4 个紧凑胶囊 + 「+N」，纯文本）→ 页脚行（有 `npmUrl` 才渲染：独立 `<a>`「`package` `13px` + 包名」等宽 `0.75rem` `--foreground-soft`，`position: relative; z-index: 1` 盖在拉伸层之上）。
  - 悬停：边框 `--border-strong`、底 `--surface`、名称 `--accent`（`--dur-fast`）；`(hover: hover)` 且非减少动态时 `translateY(-2px)` 并淡入 `::after` 阴影层（`--shadow-sm`，`z-index: -1`，与拉伸层分开两个伪元素或改用内层 `<span>` 承载阴影）。
  - 数据在构建期拉取：失败或无 `GITHUB_TOKEN` 时不渲染描述 / stars / forks / topics（语言仅当配置手写时显示），卡片靠 `min-height` 保持等高，不出现浏览器端加载态。
  - 排序：`featured` 优先，其余按 `src/config/projects.ts` 书写顺序。
- **`/about`**（`about.mdx` 套 `AboutLayout`，区块由 `src/components/about/` 组件承载，数据写在组件 props）：
  - 页头 `.about-head`：`grid-template-columns: 96px minmax(0, 1fr); gap: 24px; align-items: center`（`<640px` 单列，头像 `72px`）；头像 `--radius-full` + `1px --border-strong` 描边；右侧 kicker `About`（无圆点）→ `h1`「白雾茫茫丶」（`clamp(1.75rem, 2.8vw, 2.5rem)`）→ 一句简介（`1.0625rem` `--foreground-soft`）→ 社交圆钮行（`32px`、`1px --border`，读 `SOCIAL_LINKS`，缺环境变量的钮不渲染，`aria-label` 用平台名）。
  - 区块自上而下，每块 = `.section-head`（英文 kicker + 中文 `h2`）+ 内容，`margin-top: 48px`，首块上方 `1px --border-strong` 发丝线：
    1. 「正在做的事」（`Now`）→ `NowList.astro`：每条一行，`6px` `--olive` 圆点 + 文字（`1rem`、`line-height 1.8`、`--foreground`），行距 `10px`，2–4 条。
    2. 「技能与工具」（`Toolbox`）→ `SkillGroups.astro`：`≥768px` 两列（`gap: 24px 40px`），每组 = 组名（等宽 `0.625rem`、`letter-spacing 0.12em`、大写、`--muted-foreground`）+ 紧凑胶囊换行（`gap 6px`）；静态，不做跑马灯。
    3. 「成长足迹」（`Journey`）→ `Timeline.astro`：行 `grid-template-columns: 96px minmax(0, 1fr)`（`<640px` 单列）= 时间段（等宽 `0.75rem` `--muted-foreground` `tabular-nums`）+ 标题（`0.9375rem`）+ 说明（`0.8125rem` `--foreground-soft`），行间 `1px --border`；`time` 为空时不渲染时间段列。
    4. 「联系」（`Contact`）：一句说明 + 幽灵按钮「发邮件」（`mail` `12px`，`mailto:` 读 `PUBLIC_SOCIAL_EMAIL`，缺失时整块不渲染）。
  - 不设友链区块；`ProfilePage` JSON-LD 的 `sameAs` 列出已配置的社交链接。
- **`/search`**：页头 → 搜索表单（`<form role="search">`，输入框 `48px` 高、`min(100%, 560px)` 宽，`placeholder`「搜索文章、标签与正文…」，右侧键帽 `/`）→ 状态行（等宽 `0.75rem` `--muted-foreground`，`min-height: 20px`：「找到 N 条结果」/「正在加载索引…」/「未找到搜索索引：请先运行 pnpm build」）→ 结果列表（顶部 `1px --border-strong`；每条 `<a>` `display: grid; gap: 6px; padding: 16px 4px; border-bottom: 1px solid var(--border)`：标题 `1.0625rem`（悬停 `--accent`）+ 路径（等宽 `0.6875rem` `--muted-foreground`）+ 摘要（`0.9375rem` `--foreground-soft`、`line-height 1.75`，Pagefind 摘要里的 `<mark>` 用荧光笔样式：底 `color-mix(in srgb, var(--accent) 22%, transparent)`、字色不变、不加粗、`border-radius: 2px`、`padding: 0 1px`））；每页 8 条，底部幽灵按钮「加载更多结果」。
  - 骨架：索引加载超过 `300ms` 才显示 3 条静态骨架行（与结果行同结构：`40%` / `24%` 宽标题条 + `100%` / `72%` 宽摘要条，高 `12px`、`--radius-sm`、`--surface-subtle`，无闪烁）。
  - 空态：`EmptyState`「没有找到相关内容」+「换个关键词，或去标签页看看」+ 链接「浏览标签」（`/tags/`）。
  - 键盘与 URL：`/` 聚焦输入框（非输入态）；`↑` `↓` 在结果间移动焦点，`Enter` 打开，`Esc` 清空；输入防抖 `200ms` 后 `history.replaceState` 写 `?q=`，带 `?q=` 进入时自动回填并搜索。
  - 索引范围：文章容器 `.post`（挂 `data-pagefind-body`）与关于页正文；排除 `pre`、目录、页边栏、分享、评论、`.prose-gallery` 图集容器与媒体卡标题文字（选择器与 `development.md` §3 一致）。`noindex, follow`，不入 sitemap。
- **`/disclaimer`**：通用页头 + 正文容器 `.app-prose .measure`（无页边栏、无目录），只用 prose 排版（标题、段落、列表）；入 sitemap。
- **`/404`**：居中构图 `max-width: 520px; margin: 0 auto; padding: 96px 0 128px; text-align: center`（`<640px` `padding: 64px 0 96px`）：大号「404」（`--font-serif`、`clamp(4rem, 12vw, 7rem)`、`line-height 1`、`letter-spacing: -0.04em`，水印级墨色 `color-mix(in srgb, var(--foreground) 12%, transparent)`，右下角一枚 `8px` 朱红圆点）→ `h1`「这一页走丢了」（`clamp(1.75rem, 2.8vw, 2.5rem)`，`margin-top: 24px`）→ 说明「页面可能已经移动或删除。回首页，或者搜一下想找的内容。」（`1rem` `--foreground-soft`）→ 按钮行（`margin-top: 32px; gap: 12px; justify-content: center`，`<480px` 纵向）：主按钮「回首页」（`home` `14px`）+ 幽灵按钮「搜索」（`search` `12px`，打开搜索弹窗）+ 幽灵按钮「全部文章」。无动画、无插画；`noindex, follow`，不入 sitemap。

### 5.5 站外与第三方呈现

这三处拿不到站内 CSS 变量，色值以**镜像常量**写入对应文件；修改 §2 色彩表时必须同步改这里。

- **OG 图模板**（`src/lib/seo/og/`，Satori + resvg）：画布 `1200×630`，只有浅色暖纸一套（不随浏览者主题）。镜像常量：纸 `#f4f0e7`、墨 `#241f19`、次墨 `#5c5348`、弱墨 `#847a6c`、朱红 `#c64a30`、朱红浅底 `#f7e3da`、发丝线 `#e6dfd2`。字体：标题 Noto Serif SC、英文与数字 Inter（`.ttf` 存 `src/assets/fonts/og/`，以 Buffer 传给 Satori，不联网、不读系统字体）。
  - 公共版式：`padding: 72px 80px`；左上 M 折线标 `64px`（墨描边 + 朱红光标块，与页头同一几何）；其右 kicker「MARGIN · 边白」（Inter `26px` 朱红、`letter-spacing 4`）；底部 `1px` 发丝线，线下左侧日期 / 阅读时长（Inter `28px` 弱墨），右侧 `14px` 朱红圆点 + `www.baiwumm.com`（Inter `26px` 弱墨）。
  - 站点默认 OG（`/og.png`）：主标语「页边的白，留给代码与思考。」Noto Serif SC `88px` 墨色，最多 2 行；下一行「边白 · 记录代码、思考与灵感」Inter `40px` 次墨。
  - 文章 OG（`/p/<slug>/index.png`）：标题 Noto Serif SC，按字数三档字号（≤ 16 字 `80px`；≤ 32 字 `60px`；其余 `48px`），最多 3 行，超出以省略号截断；摘要 Inter `32px` 次墨最多 2 行；日期「YYYY.MM.DD」与「约 N 分钟阅读」；最多 3 个标签胶囊（`26px`、`1px` 发丝线描边、朱红浅底）。frontmatter 自定义 `ogImage` 时不生成、直接引用。
  - 标签 OG（`/tags/<tag>/og.png`）：标签名 Noto Serif SC `112px` + 「N 篇文章」Inter `40px` 次墨。
  - 输出 PNG 单张目标 ≤ `300KB`；长标题、长标签名各抽 1 张做溢出走查。
- **RSS XSL 页**（`public/rss.xsl`，浏览器打开 `/rss.xml` 时渲染）：`max-width: 760px` 居中，字体栈同 §3；页头 = 站名（`1.5rem`）+ 定位文案 + 「用阅读器订阅」提示与等宽字体的订阅地址框；条目列表以 `1px` 发丝线分隔：日期（等宽 `0.8125rem` 弱墨）+ 标题（`1.125rem`，链接墨色、悬停朱红）+ 描述（`0.9375rem` 次墨）。无 JS。色值镜像：浅色 纸 `#f4f0e7` / 墨 `#241f19` / 次墨 `#5c5348` / 朱红 `#c64a30` / 发丝线 `#e6dfd2`，`@media (prefers-color-scheme: dark)` 下对应 `#1c1814` / `#f0e9dd` / `#c8beaf` / `#e8785e` / `#352f27`。
- **Giscus 主题 CSS**（`/giscus/giscus-light.css`、`giscus-dark.css`）：容器 `.comments-box` 为 `1px --border` + `--radius-lg`、`min-height: 200px`，iframe `border: 0`；加载前居中「评论区由 GitHub Discussions 提供」（等宽 `0.75rem` `--muted-foreground`，静态）；不写失败态脚本，client.js 加载失败时保留静态文案。主题文件把 Giscus 的 GitHub Primer 变量映射到 token：

| Giscus 变量                                       | 取值（light / dark）                                    |
| ------------------------------------------------- | ------------------------------------------------------- |
| `--color-canvas-default` / `--color-canvas-inset` | `transparent`（透出纸底，不出白块）                     |
| `--color-canvas-overlay`                          | `--surface`：`#fffdf8` / `#26211b`                      |
| `--color-border-default` / `--color-border-muted` | `--border`：`#e6dfd2` / `#352f27`                       |
| `--color-fg-default`                              | `--foreground`：`#241f19` / `#f0e9dd`                   |
| `--color-fg-muted`                                | `--foreground-soft`：`#5c5348` / `#c8beaf`              |
| `--color-accent-fg` / `--color-accent-emphasis`   | `--accent`：`#c64a30` / `#e8785e`                       |
| `--color-accent-muted` / `--color-accent-subtle`  | `--accent-soft`：`#f7e3da` / `rgba(232, 120, 94, 0.14)` |
| `--color-btn-outline-border`                      | `--border-strong`：`#d3c9b7` / `#4b4338`                |

两个文件分别声明 `color-scheme: light` / `dark`，`font-family` 用 §3 的 Maple Mono CN 字体栈（字体经 `@import url("/fonts/maple-mono-cn/maple-mono-cn.css")` 引用站点同一份分片，不复制字体；回退 `@font-face` 与 `src/styles/font-fallbacks.css` 保持同步），评论卡圆角 `12px`、无阴影、无 `backdrop-filter`。主题切换经 `postMessage({ giscus: { setConfig: { theme: <对应 CSS 的绝对 URL> } } })`；`/giscus/*` 与 `/fonts/maple-mono-cn/*` 的跨域响应头在 `edgeone.json`（`launch-runbook.md` §2）。

## 6. 页面基准状态

每个数据驱动页面 / 模块必须覆盖以下三态，缺一不可：

- **Loading（加载中）**：首页与列表页数据均在构建期就绪，正常浏览不出现加载态。仅异步模块有 Loading：
  - 搜索弹窗：Pagefind 索引加载期间在结果区显示 `3` 条**静态**骨架行（`--surface-subtle` 圆角块，高度 `64px`，间距 `12px`），不加闪烁 shimmer；若加载超过 `300ms` 才显示骨架，避免闪烁。
  - 图片：`astro:assets` `<Image>` 显式 `widths` / `sizes` + 固定 `aspect-ratio` 容器占位，背景 `--surface-subtle`，加载完成后 `opacity` 从 `0` 过渡到 `1`（`--dur-base`）；禁止未设尺寸直接插入大图引起 CLS。
  - 媒体卡封面与视频海报：固定比例容器占位 + `loading="lazy"`，规则同上。项目页数据在构建期拉取，浏览器端没有加载态。
  - Giscus：占位框（见 §5）+ 居中说明「评论区由 GitHub Discussions 提供」。
- **Empty（空态）**：列表无文章 / 搜索无结果 / 标签下无内容时统一用 `EmptyState.astro`：一句中文标题（如「这里还没有文章」）+ 一句引导 + 回 `/posts` 的文字链接。
- **Error（出错）**：外链拉取失败（GitHub 项目 stars / 贡献数据）降级为不显示该项数字而非整页报错；图片加载失败隐藏破图或回退占位色块；表单 / 复制 / 评论加载失败给行内中文提示（颜色 `--danger`，左侧 `2px` 朱红竖线），不弹浏览器 `alert`。

## 7. 动效统一规范（状态变化）

### 7.1 Token（定义在 `src/styles/motion.css`）

```css
:root {
  --dur-instant: 90ms; /* 按下、微反馈 */
  --dur-fast: 160ms; /* 悬停、颜色、图标切换 */
  --dur-base: 240ms; /* 常规出现 / 消失、内容切换 */
  --dur-slow: 360ms; /* 大面板、共享元素、页面切换 */

  --ease-out: cubic-bezier(0.22, 1, 0.36, 1); /* 进入、移动：快出缓停 */
  --ease-in: cubic-bezier(0.5, 0, 0.75, 0); /* 仅用于退出：加速离场 */
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1); /* 两个可见状态之间往复 */
  --ease-spring: cubic-bezier(
    0.34,
    1.56,
    0.64,
    1
  ); /* 只给小徽标/开关确认感，不用于面板 */
}
```

### 7.2 全局铁律（编码级约束）

1. **只动可合成属性**：动画与过渡只允许作用于 `transform`、`opacity`、`clip-path`（进度条用 `transform: scaleX`）；小面积元素（按钮、链接、标签、图标）可额外过渡 `color` / `background-color` / `border-color`。
2. **禁止的属性动画**（代码审查与 ESLint/脚本检查项）：`width`、`height`、`top`、`left`、`right`、`bottom`、`margin`、`padding`、`box-shadow`、`filter`、`backdrop-filter`、`text-shadow`、`background-size`、`background-position`，以及任何 `transition: all`。
3. **方向对称、节奏不对称**：进入用 `--ease-out` + 对应时长，退出用 `--ease-in` 且时长比进入短约 `20%`（例：弹层进入 `--dur-base` `--ease-out`，退出 `calc(var(--dur-base) * 0.8)` `--ease-in`）。透明度与位移同步开始和结束，不分先后。
4. **可打断、跟手**：所有交互动画用 CSS transition（不从第 0 帧重播 keyframe）。JS 驱动动画（数字 tween、手势拖拽）每帧以当前值为起点插值；拖拽过程中关闭 transition，松手后开启 transition 到目标值。
5. **位移幅度克制**：微交互位移 `2px`；**全站卡片悬停上浮统一为 `translateY(-2px)`**；下拉与菜单面板 `translateY(-8px)` 以内；弹层 `scale(0.98) → 1`；绝不做跨屏飞入。卡片外阴影悬停层统一用 `::after`（`z-index: -1` 铺在卡片底层）并以 `opacity` 过渡，不对 `box-shadow` 做插值。
6. **交错（stagger）**：只允许用于一组元素**首次**进入视口（非每次悬停），最多前 `5` 项参与，间隔 `30ms`，总延迟封顶 `120ms`（第 6 项起延迟为 `0` 或统一 `120ms`）；减少动态效果时全部 `0` 延迟。
7. **阴影过渡技巧**：卡片需要「悬停阴影加深」时，不直接过渡 `box-shadow`（重绘）；在卡片内放一个 `pointer-events: none` 的 `::after` 绝对定位阴影层（初始 `opacity: 0`），悬停时只过渡该层 `opacity`。
8. **悬停只在 `(hover: hover)` 生效**：所有 `:hover` 引起的位移、缩放、阴影出现必须包在 `@media (hover: hover)` 内；触屏点击不得留下悬停位移残留。颜色类悬停可以保留。

### 7.3 状态变化对照表

| 状态变化           | 曲线与时长速览                 | 减少动态速览         |
| ------------------ | ------------------------------ | -------------------- |
| 出现（列表、提示） | `--ease-out` / `--dur-base`    | 仅 `opacity` 120ms   |
| 消失               | `--ease-in` / `--dur-fast`     | 移除或 120ms 淡隐    |
| 浮层出现           | `--ease-out` / `--dur-base`    | `120ms` 淡入或直接显 |
| 浮层消失           | `--dur-base`×0.8 `--ease-in`   | 瞬时 `close()`       |
| 抽屉 / 菜单        | `--dur-base` `--ease-out`      | 直接显隐             |
| 移动 / 换位        | `--ease-in-out` / `--dur-base` | 直接落位             |
| 缩放 / 按下        | `--dur-instant` → `--dur-fast` | 不缩放（手势除外）   |
| 内容 / 图标切换    | `--dur-fast` `--ease-out`      | 直接替换             |
| 数值跳动           | 默认直显（tween 见下）         | 直接显示终值         |
| 按下               | `scale(0.97)` `--dur-instant`  | 不缩放、仅变色       |
| 悬停               | `--dur-fast` `--ease-out`      | 仅颜色变化           |
| 加载 / 骨架        | `1.2s` 呼吸 / `--dur-base`     | 骨架 `opacity: 1`    |
| 完成 / Toast       | `--dur-fast`（驻留 1600ms）    | 只换图标色与文字     |
| 出错               | `--dur-fast` `--ease-out`      | 静态显示             |
| 页面切换           | `--dur-base`（旧页 160ms）     | 全部瞬时切换         |
| 主题切换           | `240ms` `--ease-in-out`        | 瞬时切换             |

各状态完整语义、参数与实现要点（与上表一一对应）：

- **出现（卡片列表、提示条）**：语义：内容落位到纸面。曲线与时长：进入 `--ease-out` / `--dur-base`；`opacity: 0→1` + `translateY(8px→0)`。实现：同一列表首屏最多交错 `5` 项；路由切换后的新列表统一交错一次，不要每次筛选都交错。减少动态：仅 `opacity`（`var(--dur-base) / 2`，即 `120ms`）或直接显示。
- **消失（条目移除、提示关闭）**：语义：退场让位。曲线与时长：退出 `--ease-in` / `--dur-fast`（`160ms`）；`opacity→0` + `translateY(0→4px)`。实现：退出完成前保留布局占位或配合 `grid` 容器动画，防止邻近元素瞬跳。减少动态：直接移除或 `120ms` 淡隐。
- **浮层出现（搜索弹窗、灯箱）**：语义：从纸面抬起的索引卡。曲线与时长：容器 `scale(0.98)→1` + `translateY(-8px→0)` + `opacity: 0→1`，`--ease-out` / `--dur-base`；遮罩 `opacity` `--dur-base`。
  - 实现：容器 `transform-origin: 50% 0`（搜索弹窗顶部偏中）；焦点同步进入输入框（延迟 `≤100ms`）。减少动态：直接显示（`opacity` 可保留 `120ms`）。
- **浮层消失**：语义：收回纸面。曲线与时长：`calc(var(--dur-base) * 0.8)` `--ease-in`，`scale→0.98` + `translateY(0→-4px)` + `opacity→0`；遮罩同步淡出。实现：关闭后焦点归还触发按钮；滚动锁用引用计数保证只释放一次（见 §7.5）。
  - 减少动态：瞬时关闭（直接 `close()`，不等 `transitionend`）。
- **抽屉 / 移动菜单开合**：语义：从顶栏下方展开。曲线与时长：面板 `translateY(-8px)→0` + `opacity`，`--dur-base` `--ease-out`；关闭 `calc(var(--dur-base) * 0.8)` `--ease-in`；遮罩 `opacity`。
  - 实现：链接列表交错 `30ms × min(i, 4)` 且总延迟 `≤120ms`；关闭时取消所有 `transition-delay`（避免退出拖尾）。减少动态：直接显隐。
- **移动（卡片换位、tab 下划线、分页）**：语义：从 A 位置连续滑到 B。曲线与时长：`--ease-in-out` / `--dur-base`；列表重排用 View Transitions（FLIP）或 `transform`。实现：tab 下划线用 `transform: translateX(...) scaleX(...)` 滑动，不重新创建元素。减少动态：直接落位。
- **缩放（图片预览、按下态）**：语义：大小变化有物理因果。曲线与时长：按下 `scale(0.97)`（`--dur-instant`），松开回 `1`（`--dur-fast` `--ease-out`）；灯箱图片缩放 `--dur-fast`。
  - 实现：灯箱平移拖拽时 `transition: none`；图片 hover 放大 `scale(1.03)` / `calc(var(--dur-slow) * 1.5)` `--ease-out` 且父容器 `overflow: hidden`（仅 `(hover: hover)`）。减少动态：不缩放（灯箱手势拖拽跟随用户手指的实时位移不在「动画」范畴，保留）。
- **内容 / 图标切换（复制图标→勾、播放→暂停、菜单→关闭）**：语义：同一位置的状态替换。曲线与时长：旧图标 `opacity→0` + `scale(0.85)`、新图标 `scale(0.85)→1` + `opacity→1`，`--dur-fast` `--ease-out`。
  - 实现：图标叠放在同一网格单元（`grid-area: 1/1`）避免占位抖动；汉堡三线变形只用 `transform`（旋转 + 位移 + 缩放）与 `opacity`，禁止改 `top` / `width`。减少动态：直接替换。
- **数值跳动（统计计数、KPI）**：语义：数字增长到目标值。曲线与时长：默认**直接显示终值**；仅用户主动触发的统计动画用 `calc(var(--dur-slow) * 1.5)` easeOutCubic tween。实现：必须加 `font-variant-numeric: tabular-nums` 并预留最大位数宽度，防止数字变宽推挤邻近文字。减少动态：直接显示终值。
- **按下（按钮、链接、卡片、分页）**：语义：被按住的即时触感。曲线与时长：统一 `transform: scale(0.97)`，`--dur-instant`（`90ms`） `--ease-out`（全站按压缩放只取 `0.97` 这一个值）。实现：配 `touch-action: manipulation` 去移动端双击缩放延迟；`:focus-visible` 保留统一外环。
  - 减少动态：瞬时按下态（不缩放），只变背景色。
- **首页首屏入场与微交互**：首屏标题按行做基线揭幕（`clip-path`/遮罩 + `translateY`，一次性，不循环）；右栏主视觉插画做轻度 `opacity + scale + translateY` 落位，桌面悬停仅 `(hover: hover)` 且非减少动态时跟随指针做克制的 `±4°` 3D 视差倾斜，点击触发 Q 弹回弹（spring）与短暂飘字反馈。页顶固定 `2px` 朱批阅读进度线随滚动以 `transform: scaleX(...)` 推进。
- **悬停（链接、按钮、卡片）**：语义：可交互提示。曲线与时长：颜色过渡 `color` / `border-color` / `background-color`：`--dur-fast` `--ease-out`，离开 `--dur-instant`–`--dur-fast`；卡片上浮 `translateY(-2px)`（`--dur-fast`）。
  - 实现：链接下划线用 `text-decoration-color` 或伪元素 `transform: scaleX(0→1)`（`transform-origin: left`），不用 `background-size` 动画。减少动态：仅颜色变化。
- **加载（骨架屏、图片就位）**：语义：告知正在准备。曲线与时长：骨架占位块 `opacity` 在 `0.6` 与 `1` 间呼吸（`1.2s` `ease-in-out` infinite，CSS 动画）；图片就位 `opacity` `--dur-base`。实现：骨架块尺寸与真实内容尺寸完全一致（`aspect-ratio` / 固定行高）。
  - 减少动态：骨架静态不透明（`opacity: 1`），图片瞬时显示。
- **完成（复制成功、操作成功、Toast）**：语义：已为你做完。
  - 曲线与时长：图标交叉淡化到勾 + 颜色切 `--olive`（`--dur-fast`）；停留 `1600ms` 后恢复（全局统一 `1600ms`）；Toast 底部进入 `translateY(12px)→0`（`--dur-base` `--ease-out`），停留 `2400ms`（Toast 驻留常量，非动画时长），退出 `--ease-in` `calc(var(--dur-base) * 0.8)`。
  - 实现：所有复制类反馈（代码块、分享条、复制文章链接）复用 `src/scripts/client/copy.ts` 的 `copyText` 与 `COPIED_DURATION`（`1600ms`）常量，杜绝各写各的毫秒数。减少动态：只换图标颜色与文字，不位移。
- **出错（校验失败、加载失败）**：语义：需要用户处理。曲线与时长：错误文案 `opacity` + `translateY(2px→0)` `--dur-fast` `--ease-out`；输入框边框 `border-color` 切 `--danger`（`--dur-fast`）。实现：错误区域用 `min-height` 预留空间或行内插入，**禁止横向抖动 shake 动画**。减少动态：静态显示。
- **页面切换（Astro ClientRouter）**：语义：前进有方向，后退安静。曲线与时长：前进：新页 `opacity 0→1` + `translateY(8px→0)`，`--ease-out` `--dur-base`（`240ms`），旧页 `opacity 1→0` `--ease-in` `160ms`；后退（`history` back）：仅淡入 `calc(var(--dur-base) * 0.8)`。
  - 实现：文章列表 → 详情页标题用 `transition:name="vt-post-<slug>"` 做共享元素过渡（`--dur-slow` `--ease-out`），列表中不存在的其他元素不参与形变；Header 当前项与主题脚本状态在 `before-swap` 同步（Header 与弹层不做 `transition:persist`）；面包屑不做每次导航都播的入场动画。
  - 减少动态：全部瞬时切换（`animation: none`）。
- **主题切换（light ↔ dark）**：语义：纸面换一盏灯。曲线与时长：仅对 `body`、Header 背景、面板 `background-color` 与 `color` 做过渡：`240ms` `--ease-in-out`；若用 View Transitions 圆形揭幕，`::view-transition` 时长 `360ms`。
  - 实现：支持 `document.startViewTransition` 且非减少动态时，从触发按钮中心做 `clip-path: circle()` 圆形揭幕（切换期间 `<html>` 加 `.theme-wipe-active` 约束 `::view-transition-old/new(root)` 层级与混合模式，结束移除）；不支持时回退为临时给 `<html>` 加 `.theme-transitioning` 类只约束上述几类属性，切换结束移除，避免给 `*` 加 transition 引发连锁动画。减少动态：瞬时切换。

### 7.4 常驻动画（`infinite`）白名单与媒体互斥

全站常驻循环动画白名单默认**只有一项**（删减音乐卡后白名单为空，即全站零常驻动画）：

- 用户主动播放**正文音乐卡**时，卡内黑胶唱片旋转：`transform: rotate(360deg)` `linear infinite`（仅在 `.is-playing` 状态挂载动画，暂停或播完立即移除类名停止）。

除这一项外，任何无限循环装饰动画（音频跳动条、光球漂移、shimmer 流光、ping 扩散、星星闪烁、旋转边框、图标上下浮动、跑马灯）一律禁止。加载骨架呼吸仅限加载中的短暂时刻。

**媒体互斥**：全站所有音乐卡与视频卡共享一个媒体协调器（`src/scripts/client/media.ts`）：任意一个开始播放时，自动暂停其它正在播放的音乐卡与 `<video>`，并在 B 站 iframe 激活时暂停音乐卡（用 postMessage 或记录状态由用户继续）。`astro:before-swap` 时统一暂停所有媒体。

### 7.5 减少动态效果、滚动锁与滚动行为

- **`prefers-reduced-motion: reduce`**（三态一刀切清晰，无覆盖死锁）：在 `src/styles/motion.css` 中做全局兜底：
  ```css
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
    ::view-transition-group(*),
    ::view-transition-old(*),
    ::view-transition-new(*) {
      animation: none !important;
    }
  }
  ```
  开启减少动态后**所有过渡（包括颜色过渡）与动画都是 `0.01ms` 瞬时完成**（表格「减少动态」列里的「仅 `opacity`（120ms）」等仅作为无 JS 兜底 CSS 时的语义说明，实际由上述全局规则统一压为瞬时，组件不再另写覆盖——这样保证零歧义）。交互代码里若用 `transitionend` 驱动收尾（弹窗关闭、滚动锁释放），**不得依赖 `transitionend` 唯一触发**：`dialog.ts` 在减少动态模式下直接同步执行 `dialog.close()`，非减少动态模式下用「`transitionend` + 兜底 `setTimeout(时长 + 50ms)`」双保险（先触发者生效并清除另一方，通过 `signal` 清理）。
- **平滑滚动**：**禁止全局 `html { scroll-behavior: smooth }`**。仅返回顶部按钮、目录点击跳转、搜索结果定位使用 `element.scrollIntoView({ behavior })`，其中 `behavior` 由运行时 `matchMedia('(prefers-reduced-motion: reduce)')` 决定（`reduce` → `'auto'`，否则 `'smooth'`）。
- **滚动锁统一入口**：全站只用一个文件 `src/scripts/client/scroll-lock.ts`，导出 `lockScroll(): void` 与 `unlockScroll(): void`（引用计数：每次 `lockScroll()` 计数 +1，只有对应的 `unlockScroll()` 把计数减到 `0` 时才移除 `.is-scroll-locked` 类，类挂在 `document.documentElement` 上即 `.is-scroll-locked { overflow: hidden; }`）。调用方必须用本地布尔变量（如 `let locked = false`）保证自己的 `lock` 与 `unlock` 严格一一配对，杜绝重复 Esc 导致多减计数。搜索弹窗、移动菜单、灯箱都必须调用它，并在 `astro:before-swap` 强制释放。
- **View Transitions 生命周期**：客户端脚本默认在 `astro:page-load` 初始化 + 模块级 `AbortController` 清理 + `signal` 绑定所有监听器（禁止 `cloneNode` 重绑按钮这种丢焦点做法）。确需在换入 DOM 上先同步状态的脚本挂 `astro:before-swap`；文章图片灯箱等需在换入后挂载的脚本挂 `astro:after-swap` 时，必须在 `ui-spec.md` 或组件注释里写明原因，且同样使用 `AbortController` 防止重复绑定。

## 8. 可访问性（a11y）与性能预算

- **焦点可见**：所有可聚焦元素 `:focus-visible` 有统一外环：`outline: 2px solid var(--accent); outline-offset: 3px`（或 `box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--accent)`），禁止裸 `outline: none` 不补替代样式。
- **跳转链接**：页面顶部提供「跳到正文」（`href="#main-content"`），默认视觉隐藏，聚焦时用 `transform: translateY(...)` 移入视口（禁止过渡 `top`）。
- **语义与 ARIA**：模态弹层统一用原生 `<dialog>` + `.showModal()`（自带模态语义与焦点圈定，Tab 在顶层弹层内自然循环；**不手写 Tab 陷阱代码，不给弹层自身或页面背景乱加 `aria-hidden`**），并用 `aria-labelledby` 关联弹层可见标题；非模态展开面板（如移动菜单）与触发按钮用 `aria-expanded` / `aria-controls` 关联；图标按钮必有中文 `aria-label`。
- **性能预算**（在 `test:dist` 或 Lighthouse 抽查）：
  - 首页客户端 JS（不含按需动态 import 的 Pagefind）gzip 后 ≤ `40KB`。
  - OG 图 PNG 单张 ≤ `300KB`（站点 OG 与抽查文章）。
  - 每页同时生效的 `backdrop-filter` ≤ `1`（滚动吸顶 Header），移动菜单展开时 ≤ `2`。
  - 正文容器首屏 CLS ≤ `0.02`（所有图片有宽高 / `aspect-ratio`；字体回退按 §3 由 `src/styles/font-fallbacks.css` 用 `local()` + `size-adjust` 做度量匹配，自托管字体带 `font-display: swap`，不用 `font-display: optional`）。
