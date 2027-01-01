# 小程序静态 JSON 数据契约（api-contract.md）

> **本文是导出层（`src/lib/export/` 与 `src/pages/api/v1/`）与微信小程序客户端的唯一契约对齐源。**
> `src/lib/export/types.ts` 中的 TypeScript interface 必须与本文逐字段一致；改 `types.ts` 而不改本文（或反之）一律视为构建缺陷。
> 契约状态：**冻结**。字段名、字段类型、嵌套层级、排序方向一经冻结不得改动。本文在小程序阅读端契约（`requirements.md` D9）保留时适用；若用户明确整体废弃小程序阅读端，须按本文 §1 先处置旧客户端再整组清理导出层与本文（联动清单见 `requirements.md` §6.2）。

## 1. 变更规则（加性与 `/api/v2` 并存）

1. `schemaVersion` 恒为 `1`。只允许**加性可选字段**（例：`PostMeta.series` 只在文章写了 `series` 时输出该键，未写不带键）；老客户端忽略未知键。
2. **破坏性变更流程**：若确需删字段、改字段类型、改列表排序或废弃某端点，**不得改动 `/api/v1/**`**。正确做法：
   - 新建平行目录 `/api/v2/**`，`schemaVersion: 2`，由 `src/lib/export/v2/` 构建期**与 `/api/v1` 同时产出**；
   - 客户端对 `schemaVersion` 不匹配做软降级（继续用本地缓存 + 只渲染认识的字段），不弹强制升级提示；
   - `/api/v1/**` 持续产出，直到依赖它的旧版客户端占比降到约定阈值以下，经用户明确批准后方可下线。
3. 给 `api-contract.md` 与 `types.ts` 加可选字段时，必须同步补一条单元测试验证「有值时写出、无值时不带键」。
4. **站内模块删减与冻结契约的关系**（与 `requirements.md` §6.2 联动）：
   - **只删站内页面、保留小程序契约**：13 个 `/api/v1/*` 端点路径一个都不能变成 404。被删减模块对应的集合类端点（如 `galleries/index.json`、`moments/index.json`、`friends.json`、`projects.json`）继续产出合法空数组 `[]`；对应详情端点不再产生新文件；`tags/index.json` 只聚合仍存在的集合；`stats.json` 对应计数与 `manifest.json` 的 `counts` / `resources` 同步反映真实输出。客户端读到空集合应正常显示空态。当前站内已删减画廊、瞬间与友链模块：`galleries/index.json`、`moments/index.json` 与 `friends.json` 输出 `[]`，`galleries/<slug>.json` 不再产生文件，`stats.json` 的 `galleryCount` / `momentCount` 与 `manifest.json` 的 `counts.galleries` / `counts.moments` 为 `0`（`FriendGroup` 类型成员保留不删）。
   - **整体废弃小程序阅读端**：只有用户明确确认不再需要服务既有小程序客户端时才执行；必须先下线或切换旧客户端的域名 / 数据源指向，再整组移除 13 个端点、`src/lib/export/`、`src/pages/api/v1/` 与本文档，不允许只删其中一部分端点而让 `manifest.json` 指向失效资源。

## 2. 公共约定

```ts
interface ApiEnvelope<T> {
  schemaVersion: number; // 恒为 1
  buildId: string; // git short sha + 内容 hash；内容 hash 为主键
  generatedAt: string; // ISO8601 时间字符串
  data: T;
}
```

- **全量不分页**：所有列表端点一次给全量，`Envelope` 不含 `page` / `hasNext` / `total`；端上自行切片分页。
- **`assetBase`**：恒为 `https://www.baiwumm.com`（无尾斜杠）。`PostMeta.path` 等 `path` 字段是站点相对路径（如 `/p/<slug>/`；列表页仍为 `/posts/`）。
- **详情路径**：文章详情 `path` 按 `/p/<slug>/` 输出；M9 接入时按此路径对齐，旧客户端若仍请求 `/posts/` 形态需同步升级。
- **URL 硬断言**：产物 JSON 中任何 URL 字符串不得出现 `//_astro/`（协议相对或无前导双斜杠资产路径错误），不得出现裸域 `https://baiwumm.com/`（子域如 `nav.baiwumm.com` 不受此限）。由 `src/lib/export/assert.ts` 在构建期递归扫描，违例直接 `throw` 终止构建。
- **体积硬线**（gzip 前字节数，CI `test:dist` 校验）：单请求 ≤ `400KB`；单篇正文 ≤ `200KB`；首页 JSON 合计 gzip 后 ≤ `120KB`；各端点预算见 §3 表。
- **缓存 HTTP 头**：`/api/v1/**` 保持 `Cache-Control: public, max-age=0, must-revalidate` + ETag；图片 `/_astro/*` 为 `max-age=31536000, immutable`。EdgeOne Makers 默认行为已满足，禁止在 `edgeone.json` 给 JSON 加长缓存。

## 3. 13 个端点与类型定义

所有端点在构建期由 `src/pages/api/v1/**` 调用 `src/lib/export/builders.ts` 落盘为静态 JSON。

| 端点                    | `data` 类型        | 说明                                                                  | 体积预算 |
| ----------------------- | ------------------ | --------------------------------------------------------------------- | -------- |
| `manifest.json`         | `Manifest`         | 资源清单、计数、`codeColors` 代码配色表                               | ≤ 24 KB  |
| `site.json`             | `SitePayload`      | 站点配置、社交、导航、主题强调色                                      | ≤ 6 KB   |
| `posts/index.json`      | `PostMeta[]`       | 全量文章元数据（**无正文**），**按 `pubDatetime` 降序**               | ≤ 80 KB  |
| `posts/<slug>.json`     | `PostDetail`       | 单篇文章详情（Block AST + 目录 + 图片资产表）                         | ≤ 200 KB |
| `galleries/index.json`  | `Gallery[]`        | 画廊模块已删：保留文件并输出空数组 `[]`                               | ≤ 4 KB   |
| `galleries/<slug>.json` | `Gallery`          | 画廊模块已删：不再产生新文件                                          | ≤ 200 KB |
| `moments/index.json`    | `Moment[]`         | 瞬间模块已删：保留文件并输出空数组 `[]`                               | ≤ 60 KB  |
| `tags/index.json`       | `Tag[]`            | 标签聚合（当前仅统计 `blog`；删减集合后只统计仍存在的集合，字段不变） | ≤ 12 KB  |
| `friends.json`          | `FriendGroup[]`    | 友链模块已删：保留文件并输出空数组 `[]`                               | ≤ 16 KB  |
| `projects.json`         | `ProjectPayload[]` | 项目列表（构建期刷新 stars/forks）                                    | ≤ 8 KB   |
| `stats.json`            | `Stats`            | 数据看板（按 `pubDatetime` 聚合）                                     | ≤ 16 KB  |
| `search/titles.json`    | `TitleIndex`       | 检索一层：标题/标签/摘要/小标题/拼音                                  | ≤ 64 KB  |
| `search/terms.json`     | `TermIndex`        | 检索二层：bigram 倒排                                                 | ≤ 400 KB |

### 3.1 文章与详情

```ts
interface PostMeta {
  slug: string; // 文章 slug（不含目录），端上不自行推算路径
  path: string; // 站点相对路径，如 "/p/r4ac87s2/"（带前导与末尾斜杠）
  title: string;
  description: string;
  tags: string[];
  series?: string; // 加性可选：文章写了 series 才带此键
  pubDatetime: string; // ISO8601（Asia/Shanghai）
  modDatetime: string | null;
  featured: boolean;
  draft: false; // 导出前已过滤草稿，恒为 false
  cover?: AssetRef; // 一期默认不输出；为精选封面预留的可选字段
  ogImage: string | null; // "/p/<slug>/index.png"（绝对 URL 或相对路径均可，推荐绝对 URL），只服务分享
  readingTime: number; // 分钟（整数，400 汉字/分 + 200 拉丁词/分公式见 requirements.md §6.1，与 readingTime.ts 同一纯函数）
  wordCount: number; // 汉字数 + 拉丁词数（与 readingTime 同一 readingTime.ts 口径，见 requirements.md §6.1）
}

interface PostDetail {
  meta: PostMeta;
  blocks: Block[];
  toc: TocItem[];
  assets: AssetRef[]; // 正文所有本地图片去重后的 AssetRef 表；img 块按下标引用
  prev: PostMeta | null; // 按导出列表口径（pubDatetime 降序）的上一篇
  next: PostMeta | null;
  canonicalURL: string; // 绝对 URL，带尾斜杠
}

interface TocItem {
  id: string;
  text: string;
  depth: 2 | 3 | 4;
}

interface AssetRef {
  src: string; // 绝对 URL，全屏预览档（该图可用的最大变体）
  md: string; // 绝对 URL，正文档（目标 ≤800px）
  thumb: string; // 绝对 URL，缩略图档（目标 ≤400px）
  srcWidth: number; // src 变体的实际像素宽度
  mdWidth: number; // md 变体的实际像素宽度
  thumbWidth: number; // thumb 变体的实际像素宽度
  width: number; // 源图原始宽度（与 height 决定占位宽高比）
  height: number; // 源图原始高度
  format: "webp" | "avif" | "png" | "jpg"; // 变体真实格式，当前恒为 "webp"
  bytes: number; // 源图片文件字节数（stat 源文件，≠ 变体文件字节数）
  avgColor: string; // "#RRGGBB"，sharp 1×1 采样平均色，作显色前占位底
}
```

图片档位规则：各集合图片经 `astro:assets` 产出的宽度档可能不同，导出层**只选择、不生成**：

- `thumb`：优先选宽度 `≤ 400px` 的最大可用变体；若该图所有变体宽度都 `> 400px`（例如最小档就是 `640`），回落取**最小可用变体**，并把 `thumbWidth` 如实写成该变体真实像素宽度（如 `640`）；
- `md`：优先选宽度 `≤ 800px` 的最大可用变体；若所有变体宽度都 `> 800px`，同样回落取最小可用变体并如实写宽度；
- `src`：取该图可用变体中的最大档。
  所有变体统一转 `webp`，`srcWidth` / `mdWidth` / `thumbWidth` 必须是所选变体文件的**真实像素宽度**（不是目标期望值）。

### 3.2 画廊、瞬间、标签、友链、项目

> 画廊、瞬间与友链模块已从站内删减（见 `requirements.md` §4），下方 `Gallery` / `Moment` / `FriendGroup` interface 仍属冻结契约类型，保留不删；导出结果不再产生对应数据（集合端点输出 `[]`、详情端点不生成文件）。

```ts
interface Gallery {
  slug: string; // 画廊目录名
  path: string; // "/galleries/<slug>/"
  title: string;
  description: string;
  tags: string[];
  photoCount: number; // = photos.length
  cover: AssetRef;
  photos: GalleryPhoto[];
}
interface GalleryPhoto {
  asset: AssetRef;
  alt: string; // frontmatter images 中的 alt 优先，未写则用 name
  name: string; // 文件名去掉扩展名与数字前缀的语义短名（- / _ 转为空格）
}

interface Moment {
  id: string; // 平铺文件名或目录名派生的稳定 id（不含扩展名与 /index 后缀，见 content.md §1）
  text: string; // frontmatter 的 text 字段
  pubDatetime: string;
  images: AssetRef[]; // 由 frontmatter 可选 images 本地图片生成；未写 images 时输出 []
  tags: string[]; // 由 frontmatter 可选 tags 输出；无标签字段时为空数组 []
  music?: { platform: "netease" | "qq"; id: string; audio?: string };
  video?: {
    id?: string;
    src?: string;
    poster?: string;
    title?: string;
    ratio?: string;
  };
  likes: null; // 恒为 null
}

interface Tag {
  name: string;
  slug: string; // 与站点标签页 URL 一致的 slug（见 src/lib/content/slug.ts）
  count: number;
  color: string; // 构建期定死的浅底色，端上零计算
  colorDark: string; // 深色模式色值
  ink: string; // 文字色（构建期做 WCAG 对比度断言 ≥ 4.5:1）
}

interface FriendGroup {
  title: string;
  items: { name: string; url: string; desc: string; avatar: string | null }[];
}

interface ProjectPayload {
  name: string;
  url: string; // GitHub 仓库 URL（repoUrl）
  desc: string; // 仓库 description，缺失时回退配置里的描述或空串
  lang: string | null;
  stars: number; // GitHub 拉取失败时回退上次配置或 0
  forks: number;
  topics: string[];
  accountStars?: number; // 加性可选：账号总 stars；拉取失败时整组 accountStars/joinedAt 都不带
  joinedAt?: string; // 加性可选：GitHub 账号注册日期（ISO 日期）
}
```

### 3.3 统计与清单

```ts
interface Stats {
  postCount: number;
  galleryCount: number;
  momentCount: number;
  tagCount: number;
  totalWords: number;
  readingMinutes: number;
  streakMonths: number; // 连续写作月数
  heatmap: { date: string; count: number }[]; // YYYY-MM-DD → 当日发布篇数（按 pubDatetime 聚合，不依赖 git）
  monthBuckets: { month: string; words: number; posts: number }[]; // month 形如 "2026-12"
}

interface Resource {
  name: string;
  path: string;
  hash: string;
  bytes: number;
} // hash = sha256 前 12 位

interface Manifest {
  schemaVersion: number; // 与外层一致，恒为 1（注意：Manifest 是放在 Envelope.data 内的对象，自身也带这 3 个顶层摘要字段）
  buildId: string;
  generatedAt: string;
  assetBase: string; // 固定 "https://www.baiwumm.com"
  site: { title: string; author: string; desc: string };
  counts: {
    posts: number;
    galleries: number;
    moments: number;
    tags: number;
    images: number;
  }; // images = 正文本地图片引用总数
  resources: Resource[]; // 各 JSON 端点（name 用短名如 "posts-index"，path 为 "/api/v1/..." 绝对或相对路径，hash 与该文件内容一致）
  searchIndex: {
    titlesPath: string;
    titlesHash: string;
    termsPath: string;
    termsHash: string;
    termsMinChars: 2;
    strategy: "bigram";
  };
  codeColors: { light: string; dark: string }[]; // 代码块 tokens 的配色表（CodeToken.c 是此数组的下标）
}
```

### 3.4 `site.json` 载荷

```ts
interface SitePayload {
  title: string; // "Margin"
  desc: string; // SITE.desc
  author: string; // "白雾茫茫丶"
  avatar: string; // 绝对 URL "https://www.baiwumm.com/avatar.png"
  socials: { name: string; url: string }[]; // 未配置的社交项不输出
  nav: { label: string; path: string }[]; // label 取自站点导航配置（按 D6 默认英文导航术语），path 为对应站内路径；与 navigation.ts 当前配置一致，删减模块后不含已删路由
  hero: string; // 首页简介文案（等于 SITE.desc）
  announcement: null; // 恒为 null
  theme: { accent: string; accentDark: string }; // 从 src/styles/tokens.css 的 --accent 解析（当前 "#c64a30" 与 "#e8785e"）
}
```

## 4. 正文结构化：Block AST（`src/lib/export/blocks.ts`）

网页正文是 Shiki + rehype 渲染的 HTML，小程序不渲染 HTML，而是消费 `Block[]`：

```ts
type Block =
  | { t: "p"; i: Inline[] }
  | { t: "h"; d: 2 | 3 | 4; i: Inline[]; id: string }
  | { t: "img"; a: number; alt?: string } // a = PostDetail.assets 的数组下标
  | {
      t: "code";
      lang?: string;
      file?: string;
      lines: number;
      tokens: CodeToken[][];
      highlighted: true;
    } // 纯文本 = tokens 各行 t.v 拼接（不带 code 字段以省体积）
  | { t: "quote"; i: Inline[] }
  | { t: "list"; ordered: boolean; items: Inline[][] }
  | { t: "table"; head: Inline[][]; rows: Inline[][][] }
  | { t: "hr" }
  | { t: "linkcard"; href: string; title: string; desc?: string; icon?: string }
  | {
      t: "music";
      platform: "netease" | "qq";
      id: string;
      audio?: string;
      name?: string;
      artist?: string;
      cover?: string;
    }
  | {
      t: "video";
      id?: string;
      src?: string;
      poster?: string;
      title?: string;
      ratio?: string;
    }
  | { t: "unknown"; raw: string }; // 未识别节点降级为原始文本，不静默丢段落

interface Inline {
  t: "text" | "code" | "br";
  v: string;
  bold?: boolean;
  italic?: boolean;
  strike?: boolean;
  link?: { href: string; external: boolean };
}

interface CodeToken {
  v: string;
  c?: number;
} // c 为 manifest.codeColors 下标
```

转换规则（写代码时必须逐条落实）：

1. **指令同源**：`::link-card` / `::music` / `::video` 三个 remark 插件导出纯函数 `parseLinkCard(node)` / `parseMusicCard(node)` / `parseVideoCard(node)`。页面渲染插件与导出层 `blocks.ts` **都调用这三个解析函数**，保证网页与小程序拿到完全相同的指令参数。
2. **代码块清理 transformer 标记**：导出层读取的是 rehype 节点或 Shiki 高亮结果。`file=` 提取进 `code.file`；`// [!code highlight]`、`// [!code ++]`、`// [!code --]`、`// [!code word:...]` 行内标记**必须在导出前剥离干净**，绝不能残留在小程序 `tokens` 的 `v` 文本里（Shiki transformer 已在 HTML 阶段移除这些注释，因此导出层应对**已经过 transformer 处理的行文本**生成 tokens；若从原始 mdast 取值则必须先调用同一个剥离函数）。行高亮通过 `codeColors` 的背景行样式或直接包含在行文本之外的块级信息呈现——若行背景色需要区分，在 `tokens` 行内用第一个 token 的 `c` 不足以表达行底色时，**不新增 `lines` 之外结构**，保持 Shiki 前景色高亮即可。
3. **外链图片**：远程 URL 的 `img` 不进 `assets` 下标体系时统一落 `{ t: "unknown", raw: 图片地址 }`（或先将远程图纳入本地优化 AssetRef，但默认只允许本地内容图进 `assets`；构建日志统计告警）。
4. **MDX JSX / 自定义 HTML 包裹标签**：非指令、非标准 Markdown 的组件节点（如手写 `<div class="grid">`）输出 `{ t: "unknown", raw }`，构建期汇总 unknown 计数并打印警告，不阻断构建。
5. **链接卡 TDK 禁联网**：导出层生成 `linkcard` 时**禁止**调用会发 HTTP 请求的 `fetchTdk()`。标题/描述优先取指令参数里的作者手写标题/备注，其次查本地缓存 `src/lib/markdown/cache/link-tdk-cache.json`，再降级为 URL 的 hostname 作标题。

## 5. 检索索引规则

```ts
interface TitleIndex {
  buildId: string;
  docs: {
    slug: string;
    title: string;
    tags: string[];
    desc: string;
    headings: string[];
    pinyin: string; // 见下方口径
    pubDatetime: string;
  }[];
}

interface TermIndex {
  buildId: string;
  fields: ["title", "tags", "description", "headings", "body"];
  terms: Record<string, string>; // term → "docId:weight,docId:weight"
  strategy: "bigram";
}
```

- **`pinyin` 口径**：「标题 + 空格 + 标签拼接」交给 `pinyin-pro` 生成「全拼 + 空格 + 首字母」，随后剔除所有标点与空白并转小写，两段之间用**单个空格**连接；若清洗后全拼串与首字母串完全相同（如纯拉丁标题），只保留一份；清洗后为空则写 `""`。端上用 `contains` 匹配，不按空格硬拆两段。
- **切词 bigram**：中文每连续 2 字滑窗（「小程序」→ `小程`、`程序`），拉丁字母与数字按连续词小写去标点；建索引与客户端查询共用 `src/lib/export/search.ts` 的同一个 `tokenize()` 纯函数。
- **权重**：`title: 5`、`tags: 4`、`description: 3`、`headings: 2`、`body: 1`。`terms` 的 postings 字符串中 `weight` 即该字段权重（同字段多次命中累加）。
- **体积控制**：若 `terms.json` 超过 `400KB`，先把正文参与索引的段落数限制为前 `N` 段（默认前 `28` 段，超限时逐步下调），**不放宽 400KB 上限**。
