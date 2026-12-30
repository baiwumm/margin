# UI 与动效规范（ui-spec.md）

> 本文是视觉与动效的**编码级唯一事实来源**。任何组件样式、颜色、圆角、阴影、间距、动画时长或曲线都必须来自本文件的 token，禁止在组件里随手发明数值。
> 适用范围：网站全部页面、组件、弹层、灯箱、RSS XSL 页、Giscus 自定义主题 CSS 与 OG 图模板。

## 1. 设计原则

1. **纸是底，墨是字，朱红是批注。** 90% 的画面只有纸色、墨色与灰阶；朱红只出现在链接下划线、选中态、当前项、标签强调和极小面积印章点，不做大面积色块背景。
2. **版心是主角，页边放注记。** 正文与标题构成「版心」，日期、标签、阅读时长、目录等元信息住进「页边栏」，用等宽小字排版，与正文形成层级差。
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
| `--olive`            | `#6e7c58`              | `#a3b48a`                   | 次级语义色：画廊标识、复制成功态                   |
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

| Token          | 字体栈                                                                                                                                            | 用途                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `--font-sans`  | `"Inter", system-ui, -apple-system, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", sans-serif`                 | 正文、按钮、表单、卡片描述（`body` 默认）           |
| `--font-serif` | `"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Palatino, Georgia, "Noto Serif SC", "Source Han Serif SC", "Songti SC", "SimSun", serif` | 标题 h1–h6、引用块、数值展示                        |
| `--font-mono`  | `"Maple Mono CN", ui-monospace, "SFMono-Regular", "Cascadia Code", Consolas, monospace`                                                           | 日期、标签、eyebrow / kicker 小标签、快捷键、代码块 |

- 字重分工：标题 `h1` 默认 `font-weight: 300`（系统宋体只有常规字重时回落 `400`），`h2`/`h3` 用 `400` 或 `500`；正文 `400`；按钮与强调 `500`–`600`。**禁止使用 `700+` 粗黑标题**。
- 标题统一在 `@layer base` 设置 `font-family: var(--font-serif); text-wrap: balance;`，组件只调字号与字重。
- 元信息等宽小标签（kicker）：`font-family: var(--font-mono); font-size: 0.6875rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--accent);`。

### 3.1 字阶（Type Scale）

| 角色                 | 尺寸（桌面）                    | 移动（`<640px`）    | 行高   | 字间距                      |
| -------------------- | ------------------------------- | ------------------- | ------ | --------------------------- |
| Hero 主标题          | `clamp(2.75rem, 5vw, 4.5rem)`   | `2.5rem`            | `1.15` | `-0.02em`                   |
| 文章页 h1            | `clamp(2rem, 3.4vw, 2.625rem)`  | `1.85rem`           | `1.28` | `-0.015em`                  |
| 区块 h2              | `clamp(1.75rem, 2.8vw, 2.5rem)` | `1.65rem`           | `1.15` | `-0.015em`                  |
| 卡片标题 h3          | `1.25rem`                       | `1.2rem`            | `1.35` | `-0.01em`                   |
| 正文 prose           | `1.0625rem`（17px）             | `1rem`（16px）      | `1.9`  | `0`                         |
| 正文小标题 h2 / h3   | `1.5rem` / `1.25rem`            | `1.4rem` / `1.2rem` | `1.35` | `-0.01em`                   |
| 描述 / 导语          | `1rem`–`1.0625rem`              | `0.95rem`           | `1.8`  | `0`                         |
| 元信息 / 标签 / 页脚 | `0.75rem`–`0.8125rem`           | `0.75rem`           | `1.5`  | `0.02em`（等宽时 `0.04em`） |

## 4. 间距、圆角、阴影与布局

- **间距基数**：`4px`，只允许使用 Tailwind 默认 spacing scale 的 4px 倍数（`1`=4px, `2`=8px, `3`=12px, `4`=16px, `5`=20px, `6`=24px, `8`=32px, `10`=40px, `12`=48px, `16`=64px, `20`=80px）。
- **圆角**：

| Token           | 值       | 用途                                |
| --------------- | -------- | ----------------------------------- |
| `--radius-sm`   | `8px`    | 小按钮、代码内联块、标签内小元素    |
| `--radius-md`   | `12px`   | 主按钮、输入框、上一篇 / 下一篇卡   |
| `--radius-lg`   | `18px`   | 标准卡片、入口卡                    |
| `--radius-xl`   | `22px`   | 首屏右侧速览 / 最新一篇卡、弹层容器 |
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

| 组件                            | 基准外观与行为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Header.astro`                  | 吸顶 `top: 0`（z-40）。左侧 Logo lockup（符号 + `Margin` 宋体字标 + 等宽小字 `边白`）；右侧一级导航（默认 `Posts` / `Projects` / `Galleries` / `About`，从 `PRIMARY_NAV` 读取；删减模块后随配置只保留剩余项，顺序与间距 token 不变）+ 搜索圆钮 + 主题圆钮（搜索模块删减后去掉搜索圆钮）；`<640px` 折叠为 Logo + 搜索钮（若有）+ 汉堡钮。未滚动时透明底，滚动 > `16px` 后加一层 `blur(16px)` 与底部 `1px` 发丝线（`--border`）。导航高度恒定 `72px`（滚动时**不改 padding 高度**，避免重排抖动）。当前项：墨色文字 + 底部 `1.5px` 朱红短线；悬停仅变 `--accent`。`640px–1023px` 中等宽度下收紧导航间距（`gap` 从 `28px` 降为 `14px`），不隐藏文字也不换行；若实际链接总宽超宽，允许在 `<768px` 提前切汉堡菜单（断点以实测为准，写进组件）。 |
| `Footer.astro`                  | 纸面实底（无 `backdrop-filter`），顶部 `1px` 发丝线 `--border`。上排：左 Logo lockup + 一句简介，右社交图标圆钮（`32px`、`1px` 发丝线圆）+ `Shortcuts` 胶囊小钮。下排：`© 年份 白雾茫茫丶` 与 ICP / 公安备案链接（图标 + 等宽小字）。社交钮悬停只改边框与图标色，不位移。                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `Card.astro`（文章 / 画廊通用） | 默认圆角 `--radius-lg`（`18px`）、`1px` `--border`、`--background` 或 `--surface` 底。标题宋体 `500`，最多 `2` 行省略显示，悬停标题变 `--accent`。元信息行：等宽小字日期 + 阅读时长。描述 `--foreground-soft`，`2` 行 `line-clamp`。标签行：标签文字直接排布（不加 `#` 符号，或用 `0.6rem` 圆点前缀），胶囊小字 `--surface-subtle` 底，悬停变朱红字。精选卡：左侧 `3px` 内嵌朱批竖线（`box-shadow: inset 3px 0 0 var(--accent)`）+ 极淡 `--accent-soft` 底，不做外发光阴影。画廊卡（仅画廊模块保留时）：`--olive` 细描边与画廊小图标；删减画廊后 `Card` 只渲染文章卡，样式不变。                                                                                                                                                           |
| 文章条目（首页最新 / 纯列表态） | 用于首页最新文章或归档：无卡片外框，`1px` 下边框分隔。桌面两列网格：左 `140px` 日期列（等宽 `0.8rem`，`--muted-foreground`），右标题 + 描述 + 标签。悬停整行底色变为 `color-mix(in srgb, var(--surface) 80%, transparent)`，标题变 `--accent`。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `Pagination.astro`              | 居中一行：左 `44px` 圆钮（箭头）、中间等宽小字 `1 / 8`（`--surface-subtle` 胶囊）、右 `44px` 圆钮。无玻璃模糊；悬停朱红描边与文字；按下 `scale(0.97)`（`--dur-instant`）。禁用态 `opacity: 0.4` 且无悬停态。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `Breadcrumb.astro`              | 页顶一行等宽小字（`12px`），无胶囊框：`‹ 返回`（可选，左）与 `首页 / Posts / …`（分隔符 `/` 用 `--accent` 透明度 `0.5`）。当前页用墨色不加底框。窄屏只保留返回钮与当前页。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `SearchModal.astro`             | 纸面索引卡：宽 `min(94vw, 680px)`，`--radius-xl`（`22px`），`--surface` 底，`1px` `--border-strong` 描边，`--shadow-md`，**零装饰背景层、零 `backdrop-filter`**。顶栏：搜索图标 + `Search` 标题 + `⌘K · esc` 小键帽 + 关闭圆钮；主体为自绘搜索界面（底层调 Pagefind JS API：输入框 `56px` 高、`--radius-md`、聚焦时朱红细描边 + `3px` `--accent-soft` 外环；结果卡 `1px` `--border` 边框）；底栏快捷键提示等宽小字。遮罩为 `color-mix(in srgb, var(--background) 72%, transparent)`（非黑遮罩）。                                                                                                                                                                                                                                          |
| `Lightbox.astro`                | 全屏 `<dialog>` 实底 `--background`。顶栏：左计数（等宽）+ 右工具钮组（缩小、放大、重置、旋转、关闭）+ 左右切图圆钮；按钮全部 `40px` 圆钮、`--surface` 实底、`1px` `--border` 描边，**不加 `backdrop-filter`**。切图方向滑动动画时长 `--dur-base`、位移 `24px`。                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `Comments.astro`                | 懒加载 Giscus iframe；加载前显示发丝线边框占位框（最小高度 `200px`，防 CLS）；主题切换时通过 `postMessage` 把 `data-theme` 同步给 Giscus，使用 `/giscus/giscus-light.css` 与 `/giscus/giscus-dark.css`（色值镜像本文件 token，正文无衬线字体栈）。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `BackToTopButton.astro`         | 固定右下（距右 `24px`、距底 `24px`），`44px` 圆钮，`--surface` 底、`1px` `--border` 描边；滚动超过 `1.5` 屏时出现（`opacity` + `translateY(8px)`）。进度环用 `conic-gradient` 静态遮罩或 SVG `stroke-dashoffset`（优先 SVG 属性，避免每帧改 `background-image` 重绘）。                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `EmptyState.astro`              | 静态放大镜 / 纸张线性图标（`--accent` `40%` 不透明度），标题宋体 `1.25rem`，说明文字 `--foreground-soft`。**禁止上下浮动动画**。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

## 6. 页面基准状态

每个数据驱动页面 / 模块必须覆盖以下三态，缺一不可：

- **Loading（加载中）**：首页与列表页数据均在构建期就绪，正常浏览不出现加载态。仅异步模块有 Loading：
  - 搜索弹窗：Pagefind 索引加载期间在结果区显示 `3` 条**静态**骨架行（`--surface-subtle` 圆角块，高度 `64px`，间距 `12px`），不加闪烁 shimmer；若加载超过 `300ms` 才显示骨架，避免闪烁。
  - 图片：`astro:assets` `<Image>` 显式 `widths` / `sizes` + 固定 `aspect-ratio` 容器占位，背景 `--surface-subtle`，加载完成后 `opacity` 从 `0` 过渡到 `1`（`--dur-base`）；禁止未设尺寸直接插入大图引起 CLS。
  - Giscus：占位框（见 §5）+ 居中说明「评论区加载中…」。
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
5. **位移幅度克制**：微交互位移 `2px`；**全站卡片悬停上浮统一为 `translateY(-2px)`**；下拉与菜单面板 `translateY(-8px)` 以内；弹层 `scale(0.98) → 1`；绝不做跨屏飞入。精选卡左侧已有的 `inset 3px` 朱批竖线放在卡片元素本身的 `box-shadow` 上，悬停 `::after` 外阴影层用 `z-index: -1` 铺在卡片底层，不会遮挡竖线，且朱批竖线本身不做过渡。
6. **交错（stagger）**：只允许用于一组元素**首次**进入视口（非每次悬停），最多前 `5` 项参与，间隔 `30ms`，总延迟封顶 `120ms`（第 6 项起延迟为 `0` 或统一 `120ms`）；减少动态效果时全部 `0` 延迟。
7. **阴影过渡技巧**：卡片需要「悬停阴影加深」时，不直接过渡 `box-shadow`（重绘）；在卡片内放一个 `pointer-events: none` 的 `::after` 绝对定位阴影层（初始 `opacity: 0`），悬停时只过渡该层 `opacity`。
8. **悬停只在 `(hover: hover)` 生效**：所有 `:hover` 引起的位移、缩放、阴影出现必须包在 `@media (hover: hover)` 内；触屏点击不得留下悬停位移残留。颜色类悬停可以保留。

### 7.3 状态变化对照表

| 状态变化                                             | 语义解释             | 曲线与时长                                                                                                                                                                                                                                                    | 实现要点                                                                                                                                                                                                                                                               | `prefers-reduced-motion: reduce` 时                                |
| ---------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| 出现（卡片列表、提示条）                             | 内容落位到纸面       | 进入 `--ease-out` / `--dur-base`；`opacity: 0→1` + `translateY(8px→0)`                                                                                                                                                                                        | 同一列表首屏最多交错 `5` 项；路由切换后的新列表统一交错一次，不要每次筛选都交错                                                                                                                                                                                        | 仅 `opacity`（`var(--dur-base) / 2`，即 `120ms`）或直接显示        |
| 消失（条目移除、提示关闭）                           | 退场让位             | 退出 `--ease-in` / `--dur-fast`（`160ms`）；`opacity→0` + `translateY(0→4px)`                                                                                                                                                                                 | 退出完成前保留布局占位或配合 `grid` 容器动画，防止邻近元素瞬跳                                                                                                                                                                                                         | 直接移除或 `120ms` 淡隐                                            |
| 浮层出现（搜索弹窗、快捷键面板）                     | 从纸面抬起的索引卡   | 容器 `scale(0.98)→1` + `translateY(-8px→0)` + `opacity: 0→1`，`--ease-out` / `--dur-base`；遮罩 `opacity` `--dur-base`                                                                                                                                        | 容器 `transform-origin: 50% 0`（搜索弹窗顶部偏中）；焦点同步进入输入框（延迟 `≤100ms`）                                                                                                                                                                                | 直接显示（`opacity` 可保留 `120ms`）                               |
| 浮层消失                                             | 收回纸面             | `calc(var(--dur-base) * 0.8)` `--ease-in`，`scale→0.98` + `translateY(0→-4px)` + `opacity→0`；遮罩同步淡出                                                                                                                                                    | 关闭后焦点归还触发按钮；滚动锁用引用计数保证只释放一次（见 §7.5）                                                                                                                                                                                                      | 瞬时关闭（直接 `close()`，不等 `transitionend`）                   |
| 抽屉 / 移动菜单开合                                  | 从顶栏下方展开       | 面板 `translateY(-8px)→0` + `opacity`，`--dur-base` `--ease-out`；关闭 `calc(var(--dur-base) * 0.8)` `--ease-in`；遮罩 `opacity`                                                                                                                              | 链接列表交错 `30ms × min(i, 4)` 且总延迟 `≤120ms`；关闭时取消所有 `transition-delay`（避免退出拖尾）                                                                                                                                                                   | 直接显隐                                                           |
| 移动（卡片换位、tab 下划线、分页）                   | 从 A 位置连续滑到 B  | `--ease-in-out` / `--dur-base`；列表重排用 View Transitions（FLIP）或 `transform`                                                                                                                                                                             | tab 下划线用 `transform: translateX(...) scaleX(...)` 滑动，不重新创建元素                                                                                                                                                                                             | 直接落位                                                           |
| 缩放（图片预览、按下态）                             | 大小变化有物理因果   | 按下 `scale(0.97)`（`--dur-instant`），松开回 `1`（`--dur-fast` `--ease-out`）；灯箱图片缩放 `--dur-fast`                                                                                                                                                     | 灯箱平移拖拽时 `transition: none`；图片 hover 放大 `scale(1.03)` / `calc(var(--dur-slow) * 1.5)` `--ease-out` 且父容器 `overflow: hidden`（仅 `(hover: hover)`）                                                                                                       | 不缩放（灯箱手势拖拽跟随用户手指的实时位移不在「动画」范畴，保留） |
| 内容 / 图标切换（复制图标→勾、播放→暂停、菜单→关闭） | 同一位置的状态替换   | 旧图标 `opacity→0` + `scale(0.85)`、新图标 `scale(0.85)→1` + `opacity→1`，`--dur-fast` `--ease-out`                                                                                                                                                           | 图标叠放在同一网格单元（`grid-area: 1/1`）避免占位抖动；汉堡三线变形只用 `transform`（旋转 + 位移 + 缩放）与 `opacity`，禁止改 `top` / `width`                                                                                                                         | 直接替换                                                           |
| 数值跳动（统计计数、KPI）                            | 数字增长到目标值     | 默认**直接显示终值**；仅用户主动触发的统计动画用 `calc(var(--dur-slow) * 1.5)` easeOutCubic tween                                                                                                                                                             | 必须加 `font-variant-numeric: tabular-nums` 并预留最大位数宽度，防止数字变宽推挤邻近文字                                                                                                                                                                               | 直接显示终值                                                       |
| 按下（按钮、链接、卡片、分页）                       | 被按住的即时触感     | 统一 `transform: scale(0.97)`，`--dur-instant`（`90ms`） `--ease-out`（全站按压缩放只取 `0.97` 这一个值）                                                                                                                                                     | 配 `touch-action: manipulation` 去移动端双击缩放延迟；`:focus-visible` 保留统一外环                                                                                                                                                                                    | 瞬时按下态（不缩放），只变背景色                                   |
| 悬停（链接、按钮、卡片）                             | 可交互提示           | 颜色过渡 `color` / `border-color` / `background-color`：`--dur-fast` `--ease-out`，离开 `--dur-instant`–`--dur-fast`；卡片上浮 `translateY(-2px)`（`--dur-fast`）                                                                                             | 链接下划线用 `text-decoration-color` 或伪元素 `transform: scaleX(0→1)`（`transform-origin: left`），不用 `background-size` 动画                                                                                                                                        | 仅颜色变化                                                         |
| 加载（骨架屏、图片就位）                             | 告知正在准备         | 骨架占位块 `opacity` 在 `0.6` 与 `1` 间呼吸（`1.2s` `ease-in-out` infinite，CSS 动画）；图片就位 `opacity` `--dur-base`                                                                                                                                       | 骨架块尺寸与真实内容尺寸完全一致（`aspect-ratio` / 固定行高）                                                                                                                                                                                                          | 骨架静态不透明（`opacity: 1`），图片瞬时显示                       |
| 完成（复制成功、操作成功、Toast）                    | 已为你做完           | 图标交叉淡化到勾 + 颜色切 `--olive`（`--dur-fast`）；停留 `1600ms` 后恢复（全局统一 `1600ms`）；Toast 底部进入 `translateY(12px)→0`（`--dur-base` `--ease-out`），停留 `2400ms`（Toast 驻留常量，非动画时长），退出 `--ease-in` `calc(var(--dur-base) * 0.8)` | 所有复制类反馈（代码块、分享、友链）复用同一个 `useCopied` 工具函数与 `1600ms` 常量，杜绝各写各的毫秒数                                                                                                                                                                | 只换图标颜色与文字，不位移                                         |
| 出错（校验失败、加载失败）                           | 需要用户处理         | 错误文案 `opacity` + `translateY(2px→0)` `--dur-fast` `--ease-out`；输入框边框 `border-color` 切 `--danger`（`--dur-fast`）                                                                                                                                   | 错误区域用 `min-height` 预留空间或行内插入，**禁止横向抖动 shake 动画**                                                                                                                                                                                                | 静态显示                                                           |
| 页面切换（Astro ClientRouter）                       | 前进有方向，后退安静 | 前进：新页 `opacity 0→1` + `translateY(8px→0)`，`--ease-out` `--dur-base`（`240ms`），旧页 `opacity 1→0` `--ease-in` `160ms`；后退（`history` back）：仅淡入 `calc(var(--dur-base) * 0.8)`                                                                    | 文章列表 → 详情页标题用 `transition:name="vt-post-<slug>"` 做共享元素过渡（`--dur-slow` `--ease-out`），列表中不存在的其他元素不参与形变；Header 当前项与主题脚本状态在 `before-swap` 同步（Header 与弹层不做 `transition:persist`）；面包屑不做每次导航都播的入场动画 | 全部瞬时切换（`animation: none`）                                  |
| 主题切换（light ↔ dark）                             | 纸面换一盏灯         | 仅对 `body`、Header 背景、面板 `background-color` 与 `color` 做过渡：`240ms` `--ease-in-out`；若用 View Transitions 圆形揭幕，`::view-transition` 时长 `360ms`                                                                                                | 切换期间临时给 `<html>` 加 `.theme-transitioning` 类只约束这几类属性，切换结束移除，避免给 `*` 加 transition 引发连锁动画                                                                                                                                              | 瞬时切换                                                           |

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
- **滚动锁统一入口**：全站只用一个文件 `src/scripts/client/scroll-lock.ts`，导出 `lockScroll(): void` 与 `unlockScroll(): void`（引用计数：每次 `lockScroll()` 计数 +1，只有对应的 `unlockScroll()` 把计数减到 `0` 时才移除 `.is-scroll-locked` 类，类挂在 `document.documentElement` 上即 `.is-scroll-locked { overflow: hidden; }`）。调用方必须用本地布尔变量（如 `let locked = false`）保证自己的 `lock` 与 `unlock` 严格一一配对，杜绝重复 Esc 导致多减计数。搜索弹窗、移动菜单、灯箱、快捷键面板都必须调用它，并在 `astro:before-swap` 强制释放。
- **View Transitions 生命周期**：客户端脚本默认在 `astro:page-load` 初始化 + 模块级 `AbortController` 清理 + `signal` 绑定所有监听器（禁止 `cloneNode` 重绑按钮这种丢焦点做法）。确需在换入 DOM 上先同步状态的脚本挂 `astro:before-swap`；画廊灯箱等需在换入后挂载的脚本挂 `astro:after-swap` 时，必须在 `ui-spec.md` 或组件注释里写明原因，且同样使用 `AbortController` 防止重复绑定。

## 8. 可访问性（a11y）与性能预算

- **焦点可见**：所有可聚焦元素 `:focus-visible` 有统一外环：`outline: 2px solid var(--accent); outline-offset: 3px`（或 `box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--accent)`），禁止裸 `outline: none` 不补替代样式。
- **跳转链接**：页面顶部提供「跳到正文」（`href="#main-content"`），默认视觉隐藏，聚焦时用 `transform: translateY(...)` 移入视口（禁止过渡 `top`）。
- **语义与 ARIA**：模态弹层统一用原生 `<dialog>` + `.showModal()`（自带模态语义与焦点圈定，Tab 在顶层弹层内自然循环；**不手写 Tab 陷阱代码，不给弹层自身或页面背景乱加 `aria-hidden`**），并用 `aria-labelledby` 关联弹层可见标题；非模态展开面板（如移动菜单）与触发按钮用 `aria-expanded` / `aria-controls` 关联；图标按钮必有中文 `aria-label`。
- **性能预算**（在 `test:dist` 或 Lighthouse 抽查）：
  - 首页客户端 JS（不含按需动态 import 的 Pagefind）gzip 后 ≤ `40KB`。
  - 每页同时生效的 `backdrop-filter` ≤ `1`（滚动吸顶 Header），移动菜单展开时 ≤ `2`。
  - 正文容器首屏 CLS ≤ `0.02`（所有图片有宽高 / `aspect-ratio`，无字体巨幅 FOUT 引起的位移；自托管字体须带 `size-adjust` 与 `font-display: swap`）。
