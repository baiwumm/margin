# 内容系统与创作规范（content.md）

> 创建或修改文章，生成 `title` / `description` / `tags`，命名与压缩图片，或调整正文扩展语法前，必读本文。
> 字段校验的真源是 `src/content.config.ts` 中的 zod schema；字段变更必须同步改 schema、本文与（若涉及导出）`src/lib/export/`。

## 1. 目录与文件命名

内容统一放在 `src/content/` 下（`content.config.ts` 的 `glob` loader 从这里读取）：

```text
src/content/
└─ blog/
   ├─ <slug>.md 或 <slug>.mdx            # 无本地图片的文章：平铺文件
   └─ <slug>/index.md(x) + 图片           # 有本地图片的文章：单文件夹结构
```

命名规则：

- **文章 slug（即文件名 / 文件夹名）**：由 AI 从标题提炼——小写英文 + 连字符，1–3 个词，目标 ≤ `16` 字符、硬上限 `24` 字符（如 `nestjs-filter`、`deepseek-harness`、`vibe-coding`），用户可覆盖；同系列各篇用不同语义词，不用 `-1` / `-2` 数字后缀；提炼不出时用核心工具名兜底。带图文章的目录名与文件名一致。文章详情 URL 为 `/p/<slug>/`，列表页 URL 为 `/posts/` 不变。
- **以 `_` 开头的文件**（如 `_draft-notes.md`）会被 glob pattern 忽略，不进入集合，也不出现在任何产物与导出里。
- **图片文件名**：一律「两位数字前缀 + 英文语义短名」，如 `01-hexo-astro-timeline.webp`、`02-desk-setup.jpg`。禁止保留 `IMG_4532.jpg`、`微信图片_xxx.png` 这类原始文件名；图片 `alt` 手写。
- **支持格式**：`jpg` / `jpeg` / `png` / `webp` / `avif` / `gif`（含大写后缀），不支持 `.HEIC`（需先转换）。格式清单由 `src/lib/content/images.ts` 的统一常量 `IMAGE_GLOB_EXT` 定义，新增格式只改这一处。

## 2. Frontmatter Schema

### 2.1 `blog`（文章）

| 字段           | 类型              | 必填 | 说明                                                                                                                 |
| -------------- | ----------------- | ---- | -------------------------------------------------------------------------------------------------------------------- |
| `title`        | string            | 是   | 文章标题                                                                                                             |
| `description`  | string            | 是   | 摘要（30–100 字，规则见 §4）                                                                                         |
| `pubDatetime`  | date / ISO string | 是   | 首次发布时间（带时区最佳，格式 `YYYY-MM-DDTHH:mm:ss+08:00`，例 `2030-01-15T10:00:00+08:00`）                         |
| `modDatetime`  | date / ISO string | 否   | 实质更新日期（修错字不改）；排序取 `modDatetime ?? pubDatetime`                                                      |
| `tags`         | string[]          | 否   | 按 §4 两层规范：主题域 1 个 + 具体技术名 0–2 个（总数 ≤ 3，图集文章 ≤ 4）；schema 默认 `["others"]`，AI 须按正文生成 |
| `featured`     | boolean           | 否   | 默认 `false`；精选带朱批竖线并进入首页候选                                                                           |
| `draft`        | boolean           | 否   | 默认 `false`；`true` 时所有生产产物与导出隐藏                                                                        |
| `series`       | string            | 否   | 系列名（同名按 `pubDatetime` 升序导航）；契约保留时导出 `series`                                                     |
| `ogImage`      | string / image()  | 否   | 自定义分享卡；默认**不写**，用构建期动态 OG                                                                          |
| `coverImage`   | image()           | 否   | 仅 `SITE.showCoverImages` 开启时用于列表封面（默认关）                                                               |
| `canonicalURL` | string (url)      | 否   | 外链转载原文 canonical；站内原创不写                                                                                 |
| `timezone`     | string            | 否   | 单篇时区（默认 `Asia/Shanghai`）                                                                                     |

定时发布采用「提前 `SITE.scheduledPostMargin`（默认 15 分钟）可见」口径：`now > pubDatetime - scheduledPostMargin`（等价于 `pubDatetime < now + 15min`）时视为可见；`pubDatetime > now + 15min` 的将来稿件隐藏。生产构建下隐藏稿件不生成详情页、不进列表 / RSS / sitemap / OG，也不进启用中的 `comment-titles.json`（保留评论模块时）与 `/api/v1/*`（保留 `weappApi` 契约时）；`draft: true` 始终隐藏。dev 模式只豁免时间判断以便预览未到点的定时稿；`draft: true` 在 dev 与生产都隐藏（要保持本地预览体验直接看到草稿，临时把 `draft` 改为 `false` 即可）。过滤逻辑只在 `src/lib/content/filterPosts.ts` 实现一次。

代码块与指令的完整写法见 [development.md](development.md) §6：文件名用围栏语言后缀 `file=src/demo.ts`（值不含空格），行高亮统一用行内注释 `// [!code highlight]`（CSS 用 `/* [!code highlight] */`），不使用围栏 `{1,3}` 行号语法。

## 3. 图片规范（压缩与视频化）

1. **必须先压缩**：新增或替换任何 `src/content/` 下的图片，提交前运行 `pnpm images`（pre-commit 钩子与 CI `image-check.yml` 双重兜底）。
   - 策略：JPEG mozjpeg `80`、WebP `80`、PNG 无损/调色板择优；文章图最大宽 `2400`；剥离 EXIF。
   - 幂等：压缩收益 `<5%` 不回写。GIF 动图与 AVIF **跳过压缩重编码，但**仍需受单文件大小上限约束。
   - 拦截（统一规则）：**所有**格式处理后的文件 > `600KB` 一律拦截（GIF 超过 `600KB` 同样拦截——超限 GIF 请按下方第 3 条转成 mp4 或缩放宽度；这样不会出现「跳过压缩所以不受上限管」的矛盾）。海报图 `public/videos/**/*.jpg` 也纳入同一压缩脚本扫描范围。
2. **超大像素动画 WebP 陷阱**：图片像素总量 `宽 × 高 × 帧数` 超过 sharp 默认上限（约 `2.68 亿`）时，sharp 解码失败会让构建把原 GIF 字节换个 `.webp` 扩展名落盘（浏览器收到 `image/webp` MIME 却实为 GIF 数据而裂图）。遇到这类动图，先用 ffmpeg 压到 `≤1200px` 宽并转成真正的动画 WebP，或改走视频卡片。
3. **屏幕录制优先用 mp4**（依赖保留 `::video` 视频卡能力）：演示动效不要用大 GIF。用 `ffmpeg -i in.gif -movflags faststart -crf 26 -vf "scale='min(1200,iw)':-2,fps=24" out.mp4` 生成视频 + 首帧海报 `out.jpg`，放在 `public/videos/<语义短名>/` 下，正文用 `::video{src="/videos/<name>/out.mp4" poster="/videos/<name>/out.jpg"}` 引用；不再被引用的原 GIF 直接从内容目录删除。
4. **图集文章**（旧站画廊内容迁入，按普通文章处理）：frontmatter 与普通文章一致（不新增字段）；正文为图流（每张图独立一行、手写 `alt`），用 `::gallery{layout, cols}` 包裹图片组、不逐张裸放（普通正文图仍由 `rehypeFigure` 包成 `figure`；图集容器内的版式与图注口径见 [ui-spec.md](ui-spec.md) §5.3）；统一追加「图集」标签，图集标签计入总数，所以图集文章的上限从 3 放宽到 4；图片照常遵守本节第 1 条的命名与 `pnpm images` 压缩规则。

## 4. 文章 Metadata 权威规则（title / description / tags）

AI 负责生成 `title`、`description`、`tags`；未写时自动生成，已有值时用户未要求不擅自改动。

### Title

- 准确概括文章核心内容，自然简洁的中文优先；产品、技术名用官方写法。
- 体现真正讨论的主题，不堆砌关键词，不用「深度解析」「全面总结」「保姆级教程」等夸张套话。

### Description

- 文章描述**必须以「这篇文章」开头**，用 1–2 句话说明写了什么、讨论了什么或记录了什么，长度 `30–100` 字。
- 例外：图集文章可按内容自然叙述，不强制以「这篇文章」开头（已迁入的 3 篇画廊 description 保留原文）。
- 不简单重复标题，不罗列 Tags，不用「本文将带你……」模板句式，不加入正文没有的观点。
- 正确示例：「这篇文章记录了把博客从后台系统迁移到静态生成的原因，以及在维护成本、写作习惯和个人站点定位上的重新思考。」

### Tags

Tags 回答一个问题：**「未来博客里有多篇相近主题的文章时，读者能否靠这个词找到它们？」**

采用两层结构，总数硬线 ≤ `3`（图集标签计入总数，图集文章见 §3 第 4 条、上限放宽到 `4`）：

1. **第一层「主题域」**：每篇必选且只选 `1` 个，只能取下列固定集合（本节是唯一真源，新增主题域须用户拍板）：
   `AI 编程`、`前端`、`Node.js`、`浏览器`、`工程化`、`工具`、`生活`、`随想`。
2. **第二层「具体技术名」**：可选 `0–2` 个，只写文章真正的讨论对象（如 `Nest.js`、`Next.js`、`Astro`、`Vite`、`TypeScript`），统一官方写法；写 Next.js + SWR 数据请求就用 `Next.js`、`SWR`，不要把 React / JavaScript / TypeScript / 前端开发全塞上。

- 跨文章只出现 `1` 次的技术名要警惕：只有确属新技术（值得长期追踪）才新建，否则不写。
- 机械性排除：时间（2026、春节）、情境（加班、夜景）、形式词（记录、分享、总结）、泛化词（技术、互联网、开发）、版本号、只顺带出现一次的工具名。
- **优先复用已有 Tag**（统一写法：`GitHub` 而非 `Github`，`Next.js` 而非 `NextJS`，`Node.js` 而非 `NodeJS`）；含义相同或高度相近时绝不新建变体。
- C++、C# 这类带语义符号的标签按原名书写，slug 由 `tagSlug` 处理（`C++` → `cplusplus`、`C#` → `csharp`，与 `C` 不碰撞），不要改写成 `C Plus Plus` / `C Sharp` 之类会另起变体的写法。
- schema 默认 `["others"]` 只是未写 `tags` 时的兜底，正式文章必须按本规范写出主题域。

## 5. 写作、去 AI 味与发布前检查

- 全站内容、元信息、日期一律中文（`lang: zh-CN`）；导航术语规则见 `requirements.md` D6 与 §5：一级导航、移动菜单与页内子导航标签统一用中文（`文章` / `项目` / `关于`，`标签` / `归档`，`全部` / `标签` / `归档`），面包屑动作（`返回` / `首页`）与按钮提示文案用中文。
- 中文正文引号统一用「」（代码块、外链标题内固有字符不动）；中英文之间留一个半角空格，中文与数字之间同样留半角空格（标准排版术语如 `CSS` 保留原样）。
- 本地图一律相对路径引用并**必须写 `alt`**（正文图由 Astro 图片管线自动转 WebP 与 `srcset`）；正文内的 `<Image>` 首屏大图 eager、其余默认 lazy，尺寸由 `aspect-ratio` 占位，不插无尺寸大图造成 CLS。
- 修改已发布文章保留 `pubDatetime`，实质性补充内容时更新 `modDatetime`；`draft: true` 适合在分支上暂存未写完的稿子。
- **去 AI 味**：AI 新写或大段重写正文后，调用 `humanizer-zh` skill 顺一遍表达：删空泛铺垫、套话、排比腔与公式化总结，保留全部事实、数字、限定条件和作者语气（frontmatter、代码块、表格与链接不改动）。笔误级小修不用跑。
- 发布后自检：本地 `pnpm build` 通过；`dist/p/<slug>/index.html` 存在且 `<title>`、canonical、OG 图链接正确；若 `weappApi` 契约保留，再用 `pnpm test:dist` 验证文章同时出现在 `/api/v1/posts/index.json` 且详情 JSON 小于体积上限（契约废弃后只跑 HTML / canonical / OG 与站内死链断言）。
