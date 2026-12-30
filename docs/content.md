# 内容系统与创作规范（content.md）

> 创建或修改文章、画廊、瞬间，生成 `title` / `description` / `tags`，命名与压缩图片，或调整正文扩展语法前，必读本文。
> 字段校验的真源是 `src/content.config.ts` 中的 zod schema；字段变更必须同步改 schema、本文与（若涉及导出）`src/lib/export/`。

## 1. 目录与文件命名

内容统一放在 `src/content/` 下（`content.config.ts` 的 `glob` loader 从这里读取）：

```text
src/content/
├─ blog/
│  ├─ <slug>.md 或 <slug>.mdx            # 无本地图片的文章：平铺文件
│  └─ <slug>/index.md(x) + 图片           # 有本地图片的文章：单文件夹结构
├─ galleries/<slug>/index.md + 图片       # 每个画廊一个文件夹
└─ moments/<id>.md 或 <id>/index.md       # 每条瞬间：纯文本可平铺；引用本地图片时用目录式就近放图
```

命名规则：

- **文章 slug（即文件名 / 文件夹名）**：未由作者指定时，用 **8 位「数字 + 小写字母」随机组合**（如 `r4ac87s2`），不用中文、不写长英文句子；带图文章的目录名与文件名一致。URL 为 `/posts/<slug>/`。
- **瞬间 `id`**：平铺时取文件名（不含 `.md`），目录式时取目录名（去掉 `/index` 后缀）；同样优先用 8 位数字 + 小写字母随机组合，保持稳定不复用。
- **以 `_` 开头的文件**（如 `_draft-notes.md`）会被 glob pattern 忽略，不进入集合，也不出现在任何产物与导出里。
- **图片文件名**：一律「两位数字前缀 + 英文语义短名」，如 `01-hexo-astro-timeline.webp`、`02-desk-setup.jpg`。画廊默认按文件名升序排列；若 frontmatter 写了 `images` 数组，则以**文件名为准对齐顺序**（即排序主键仍是文件名升序，`images` 只用来查 alt，不改变展示顺序——避免「文件名排序」与「数组排序」两个口径打架），前缀用于控制顺序；`images` 中写了但目录里不存在的文件名在构建时抛出清晰错误（帮助及时发现拼写错误）。禁止保留 `IMG_4532.jpg`、`微信图片_xxx.png` 这类原始文件名。图片 alt 手写；画廊未在 `images` 中指定 `alt` 时由文件名推导。
- **支持格式**：`jpg` / `jpeg` / `png` / `webp` / `avif` / `gif`（含大写后缀），不支持 `.HEIC`（需先转换）。格式清单由 `src/lib/content/images.ts` 的统一常量 `IMAGE_GLOB_EXT` 定义，新增格式只改这一处。

## 2. Frontmatter Schema

### 2.1 `blog`（文章）

| 字段           | 类型              | 必填 | 说明                                                                                                                                |
| -------------- | ----------------- | ---- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `title`        | string            | 是   | 文章标题                                                                                                                            |
| `description`  | string            | 是   | 摘要（30–100 字，规则见 §4）                                                                                                        |
| `pubDatetime`  | date / ISO string | 是   | 首次发布日期时间（带时区偏移最佳，格式如 `YYYY-MM-DDTHH:mm:ss+08:00`（例：`2030-01-15T10:00:00+08:00`））                           |
| `modDatetime`  | date / ISO string | 否   | 实质性更新日期；仅修错别字不改；站点列表排序取 `modDatetime ?? pubDatetime`                                                         |
| `tags`         | string[]          | 否   | 1–3 个（最多 4 个），缺省时 schema 默认 `["others"]`，但创作规范要求 AI 必须按正文生成，不留默认占位                                |
| `featured`     | boolean           | 否   | 默认 `false`；精选文章在列表中带朱批竖线并进入首页候选                                                                              |
| `draft`        | boolean           | 否   | 默认 `false`；`true` 时在所有生产产物与导出中隐藏                                                                                   |
| `series`       | string            | 否   | 系列名；同名系列文章按 `pubDatetime` 升序组成系列导航；若 `weappApi` 契约保留，导出给小程序的加性字段 `series` 同步（未写不带该键） |
| `ogImage`      | string 或 image() | 否   | 自定义分享卡图；默认**不写**，用构建期生成的动态 OG                                                                                 |
| `coverImage`   | image()           | 否   | 仅当 `SITE.showCoverImages` 开启时用于列表卡片封面（默认关闭）                                                                      |
| `canonicalURL` | string (url)      | 否   | 外链转载原文 canonical 地址；站内原创不写                                                                                           |
| `timezone`     | string            | 否   | 单篇时区（默认 `Asia/Shanghai`）                                                                                                    |

定时发布采用「提前 `SITE.scheduledPostMargin`（默认 15 分钟）可见」口径：`now > pubDatetime - scheduledPostMargin`（等价于 `pubDatetime < now + 15min`）时视为可见；`pubDatetime > now + 15min` 的将来稿件隐藏。生产构建下隐藏稿件不生成详情页、不进列表 / RSS / sitemap / OG，也不进启用中的 `comment-titles.json`（保留评论模块时）与 `/api/v1/*`（保留 `weappApi` 契约时）；`draft: true` 始终隐藏。dev 模式只豁免时间判断以便预览未到点的定时稿；`draft: true` 在 dev 与生产都隐藏（要保持本地预览体验直接看到草稿，临时把 `draft` 改为 `false` 即可）。过滤逻辑只在 `src/lib/content/filterPosts.ts` 实现一次。

### 2.2 `galleries`（画廊）

| 字段          | 类型                               | 必填 | 说明                                                                  |
| ------------- | ---------------------------------- | ---- | --------------------------------------------------------------------- |
| `title`       | string                             | 是   | 画廊标题                                                              |
| `description` | string                             | 是   | 一句话说明                                                            |
| `pubDatetime` | date                               | 是   | 拍摄或整理日期                                                        |
| `coverImage`  | image()                            | 否   | 封面图；未写时自动取目录内排序第一张图                                |
| `tags`        | string[]                           | 否   | 1–3 个                                                                |
| `images`      | `{ file: string; alt?: string }[]` | 否   | 按文件名覆盖单张图片的 alt 或指定说明；未列出的文件仍按文件名自动展示 |

MDX 正文中内嵌画廊：`<GalleryEmbed slug="目录名" cols={3} limit={6} showLink={true} />`，组件已在文章 MDX 渲染时注入，正文里**无需 import**；`slug` 必须与 `src/content/galleries/` 下的目录名逐字一致，不匹配时组件渲染友好提示块并在构建日志中告警。

代码块与指令的完整写法见 [development.md](development.md) §6：文件名用围栏语言后缀 `file=src/demo.ts`（值不含空格），行高亮统一用行内注释 `// [!code highlight]`（CSS 用 `/* [!code highlight] */`），不使用围栏 `{1,3}` 行号语法。

### 2.3 `moments`（瞬间）

| 字段          | 类型                                      | 必填 | 说明                                                                                                                                               |
| ------------- | ----------------------------------------- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pubDatetime` | date                                      | 是   | 发布时间                                                                                                                                           |
| `text`        | string                                    | 是   | 瞬间正文（纯文本段落）                                                                                                                             |
| `images`      | string[]                                  | 否   | 相对该 Markdown 文件的本地图片路径数组（或经 `image()` 校验的图片引用），用于瞬间图片网格；未写时为空 `[]`，导出为 `Moment.images`（`AssetRef[]`） |
| `tags`        | string[]                                  | 否   | 瞬间标签，未写时为空 `[]`，导出为 `Moment.tags`                                                                                                    |
| `music`       | `{ platform, id, audio? }`                | 否   | 附带的歌曲信息，`platform` 限定 `"netease"` 或 `"qq"`（删减音乐卡模块时从 schema 移除本字段）                                                      |
| `video`       | `{ id? , src?, poster?, title?, ratio? }` | 否   | B 站 BV 号或本地 mp4（删减视频卡模块时从 schema 移除本字段）                                                                                       |

## 3. 图片规范（压缩与视频化）

1. **必须先压缩**：新增或替换任何 `src/content/` 下的图片，提交前运行 `pnpm images`（pre-commit 钩子与 CI `image-check.yml` 双重兜底）。
   - 策略：JPEG mozjpeg `80`、WebP `80`、PNG 无损/调色板择优；普通文章图最大宽 `2400`，画廊图最大宽 `3000`；剥离 EXIF。
   - 幂等：压缩收益 `<5%` 不回写。GIF 动图与 AVIF **跳过压缩重编码，但**仍需受单文件大小上限约束。
   - 拦截（统一规则）：**所有**格式处理后的文件 > `600KB` 一律拦截（GIF 超过 `600KB` 同样拦截——超限 GIF 请按下方第 3 条转成 mp4 或缩放宽度；这样不会出现「跳过压缩所以不受上限管」的矛盾）。海报图 `public/videos/**/*.jpg` 也纳入同一压缩脚本扫描范围。
2. **超大像素动画 WebP 陷阱**：图片像素总量 `宽 × 高 × 帧数` 超过 sharp 默认上限（约 `2.68 亿`）时，sharp 解码失败会让构建把原 GIF 字节换个 `.webp` 扩展名落盘（浏览器收到 `image/webp` MIME 却实为 GIF 数据而裂图）。遇到这类动图，先用 ffmpeg 压到 `≤1200px` 宽并转成真正的动画 WebP，或改走视频卡片。
3. **屏幕录制优先用 mp4**（依赖保留 `::video` 视频卡能力）：演示动效不要用大 GIF。用 `ffmpeg -i in.gif -movflags faststart -crf 26 -vf "scale='min(1200,iw)':-2,fps=24" out.mp4` 生成视频 + 首帧海报 `out.jpg`，放在 `public/videos/<语义短名>/` 下，正文用 `::video{src="/videos/<name>/out.mp4" poster="/videos/<name>/out.jpg"}` 引用；不再被引用的原 GIF 直接从内容目录删除。

## 4. 文章 Metadata 权威规则（title / description / tags）

AI 负责生成 `title`、`description`、`tags`；未写时自动生成，已有值时用户未要求不擅自改动。

### Title

- 准确概括文章核心内容，自然简洁的中文优先；产品、技术名用官方写法。
- 体现真正讨论的主题，不堆砌关键词，不用「深度解析」「全面总结」「保姆级教程」等夸张套话。

### Description

- 文章描述**必须以「这篇文章」开头**，用 1–2 句话说明写了什么、讨论了什么或记录了什么，长度 `30–100` 字。
- 不简单重复标题，不罗列 Tags，不用「本文将带你……」模板句式，不加入正文没有的观点。
- 正确示例：「这篇文章记录了把博客从后台系统迁移到静态生成的原因，以及在维护成本、写作习惯和个人站点定位上的重新思考。」

### Tags

Tags 回答一个问题：**「未来博客里有多篇相近主题的文章时，读者能否靠这个词找到它们？」**

- 数量 `1–3` 个（内容丰富最多 `4` 个，不凑数）。
- 粒度取「核心主题 / 核心工具 / 长期领域」：如文章写「在湛江金沙湾散步看夜景」，用 `湛江、旅行` 而非 `湛江、夜景、春节、观海长廊`。
- 技术文章只选真正作为讨论对象的词：如写 Next.js + SWR 数据请求，用 `Next.js、SWR`，不要把 React / JavaScript / TypeScript / 前端开发全塞上。
- 机械性排除：时间（2026、春节）、情境（加班、夜景）、形式词（记录、分享、总结）、泛化词（生活、技术、互联网）、版本号、只顺带出现一次的工具名。
- 地点 / 人物 / 事件只有「文章本身就是围绕它展开」时才作为 Tag。
- **优先复用已有 Tag**（统一写法：`GitHub` 而非 `Github` / `Github`，`Next.js` 而非 `NextJS`）；含义相同或高度相近时绝不新建变体。新主题概念确实独立有价值时允许新建。

## 5. 写作、去 AI 味与发布前检查

- 全站内容、元信息、日期一律中文（`lang: zh-CN`）；导航术语规则见 `requirements.md` D6 与 §5：一级导航与二级导航标签保留英文（`Posts` / `Projects` / `Galleries` / `About` / `Tags` / `Archives` / `All`），面包屑动作（`返回` / `首页`）与按钮提示文案用中文。
- 中文正文引号统一用「」（代码块、外链标题内固有字符不动）；中英文之间留一个半角空格，中文与数字之间同样留半角空格（标准排版术语如 `CSS` 保留原样）。
- 本地图一律相对路径引用并**必须写 `alt`**（正文图由 Astro 图片管线自动转 WebP 与 `srcset`）；正文内的 `<Image>` 首屏大图 eager、其余默认 lazy，尺寸由 `aspect-ratio` 占位，不插无尺寸大图造成 CLS。
- 修改已发布文章保留 `pubDatetime`，实质性补充内容时更新 `modDatetime`；`draft: true` 适合在分支上暂存未写完的稿子。
- **去 AI 味**：AI 新写或大段重写正文后，调用 `humanizer-zh` skill 顺一遍表达：删空泛铺垫、套话、排比腔与公式化总结，保留全部事实、数字、限定条件和作者语气（frontmatter、代码块、表格与链接不改动）。笔误级小修不用跑。
- 发布后自检：本地 `pnpm build` 通过；`dist/posts/<slug>/index.html` 存在且 `<title>`、canonical、OG 图链接正确；若 `weappApi` 契约保留，再用 `pnpm test:dist` 验证文章同时出现在 `/api/v1/posts/index.json` 且详情 JSON 小于体积上限（契约废弃后只跑 HTML / canonical / OG 与站内死链断言）。
