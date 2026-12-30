# 开发与构建（development.md）

> 本地环境准备、Infisical 密钥、构建管线与各命令说明。目录职责与代码分层见 [architecture.md](architecture.md)；门禁与测试策略见 [testing.md](testing.md)。

## 1. 环境要求

- Node `24` LTS（`>= 24`）：`package.json` 的 `engines.node` 设为 `>=24`，单测直接依赖 Node 24 原生的 TypeScript 类型擦除（`node --test --experimental-strip-types`），不引入 tsx / ts-node 等额外运行器；`src/lib/` 内相对导入在 TS 源码里显式带 `.ts` 后缀（配合 `tsconfig.json` 的 `allowImportingTsExtensions: true` 与 `noEmit: true`）。
- pnpm：版本以根 `package.json` 的 `"packageManager": "pnpm@x.y.z"` 为准（通过 `corepack enable` 或 `npm i -g pnpm` 安装）。
- Git 钩子路径：仓库用 `.gitattributes` 强制 `* text=auto eol=lf`，Windows 下也保持 LF，不要删除或放宽该文件，否则 `format:check` 会因 CRLF 失败。

首次拉取后只需 `pnpm install`：`package.json` 声明了 `"prepare": "pnpm hooks"`，安装依赖会自动把 `core.hooksPath` 指向 `scripts/githooks`（也可随时手动跑 `pnpm hooks`）。钩子对预提交图片运行 `node scripts/compress-images.mjs`（无参数即压缩暂存图片；传 `--check` 为干跑检查模式，只报告不修改文件，供 CI 使用）。

## 2. 密钥与 Infisical

环境变量真源是 Infisical 项目 `margin`（环境 `prod`），仓库与本地均不保留 `.env`（`.env.example` 仅列变量名与说明）。

每台新机器配置一次：

```bash
npm i -g @infisical/cli
infisical login                                          # 交互式登录，需本人执行
infisical init --project-id e4fc7f27-9bcc-4e48-b0a2-bcc236c40ab3
pnpm secrets:check                                       # 校验必需密钥全部已设置（不打印值）
```

### 密钥清单与用途

`secrets:check` 脚本只把**当前保留功能模块的生产必备项**列为必需项（默认基线下为 `PUBLIC_SOCIAL_GITHUB`、`PUBLIC_SOCIAL_X`、`PUBLIC_SOCIAL_EMAIL`、`PUBLIC_GISCUS_REPO`、`PUBLIC_GISCUS_REPO_ID`、`PUBLIC_GISCUS_CATEGORY`、`PUBLIC_GISCUS_CATEGORY_ID`）——只要其中任何一项 unset 就以退出码 `1` 失败；表中标注「可选」的变量不参与 `secrets:check` 必需判定（CI 的 PR / 非 `main` 分支构建允许全部缺失，靠降级逻辑跑通构建）。删减评论、项目等模块时按 `requirements.md` §6.2 同步增减必需项清单、`.env.example` 与 `scripts/check-env.mjs`。

| 变量                              | 类型           | 用途                                                                                                                                       | 缺失时的行为                              |
| --------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| `PUBLIC_SOCIAL_GITHUB`            | public         | GitHub 主页 URL（导航、页脚、关于页、导出 `site.json`）                                                                                    | 对应社交入口隐藏                          |
| `PUBLIC_SOCIAL_X`                 | public         | X 主页 URL                                                                                                                                 | 对应社交入口隐藏                          |
| `PUBLIC_SOCIAL_LINKEDIN`          | public         | LinkedIn URL（可选）                                                                                                                       | 隐藏                                      |
| `PUBLIC_SOCIAL_EMAIL`             | public         | 邮箱（写 `mailto:` 前缀或完整 URL，导出层统一处理）                                                                                        | 隐藏                                      |
| `PUBLIC_GISCUS_REPO`              | public         | 评论所在仓库，形如 `baiwumm/margin`                                                                                                        | `Comments` 不渲染                         |
| `PUBLIC_GISCUS_REPO_ID`           | public         | Giscus 仓库 ID                                                                                                                             | 同上                                      |
| `PUBLIC_GISCUS_CATEGORY`          | public         | 分类名（`Announcements`）                                                                                                                  | 同上                                      |
| `PUBLIC_GISCUS_CATEGORY_ID`       | public         | 分类 ID                                                                                                                                    | 同上                                      |
| `PUBLIC_GOOGLE_SITE_VERIFICATION` | public（可选） | Google 站点验证 meta                                                                                                                       | 不输出该 meta                             |
| `PUBLIC_EDIT_POST_URL`            | public（可选） | 编辑本文链接模板（受 `SITE.editPost` 控制）                                                                                                | 编辑按钮隐藏                              |
| `GITHUB_TOKEN`                    | 私有           | 构建期拉取项目 stars/forks（避免 GitHub API 限流；删除 `projects` 模块且小程序 `projects.json` 也不再拉 GitHub 时可从必需/可选配置中移除） | 降级为不带 stars 的静态项目卡，构建不失败 |
| `INFISICAL_TOKEN`                 | CI 注入        | CI 用 Infisical 服务令牌（GitHub Secret 名叫 `INFISICAL_SERVICE_TOKEN`，workflow 里映射为 CLI 识别的 `INFISICAL_TOKEN`）                   | 本地开发不需要                            |

**两组评论变量命名空间不同，不要混用**：上表的 `PUBLIC_GISCUS_*` 是 Astro 构建期与浏览器评论组件读取的公开环境变量；`scripts/giscus-notify/send-email.js` 是独立 Node 脚本，只读 `GISCUS_CATEGORY`（分类名，默认 `Announcements`）、`AUTHOR_WHITELIST`、`SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD`、`NOTIFY_EMAIL` 与可选 `TITLES_URL`，由 `giscus-comment-notification.yml` 从仓库 Secrets / Variables 映射注入，不读 `PUBLIC_GISCUS_*`。

### 本地命令与 `--env prod`

`infisical run` 默认环境是 `dev`，必须显式写 `--env prod`（项目脚本已封装好）：

```bash
pnpm dev:secrets       # infisical run --env prod -- pnpm dev
pnpm build:secrets     # infisical run --env prod -- pnpm build
pnpm secrets:check     # infisical run --env prod -- node scripts/check-env.mjs
```

不读密钥的命令（`pnpm lint`、`pnpm format:check`、`pnpm test`、`pnpm check`）直接跑即可。CI 里的密钥注入方式（PR 无密钥裸构建 vs push 用 Infisical 包裹构建）见 [testing.md](testing.md) §1.2 与 [launch-runbook.md](launch-runbook.md) §3。

## 3. 构建管线拆解

`package.json` 的 `build` 是一条串联命令，顺序不可颠倒：

```text
node scripts/clean-search.mjs        # 先删除旧的 public/pagefind（防止上次构建的分片混入本次构建）
  → astro check
  → astro build
  → node scripts/prune-assets.mjs
  → pagefind --site dist --exclude-selectors "pre, script, style, nav, .post-toc-aside"
  → 拷贝 dist/pagefind 到 public/pagefind（供本地 dev 搜索使用）
```

启用网页 Pagefind 搜索模块时，`clean-search.mjs` 是不可省略的第 0 步：否则上次构建拷回 `public/pagefind` 的旧分片会被 `astro build` 当静态文件拷进新的 `dist/pagefind`，与新生成的分片混在一起导致搜索结果引用过期页面。

> 模块删减联动：删减网页搜索模块时，从 `build` 脚本移除 `clean-search.mjs`、`pagefind` 与拷回 `public/pagefind` 三步，并同步删除本文「`pnpm dev` 下搜索的行为」与第 4–5 步说明（`requirements.md` §6.2 同步更新）；若保留导出契约但删掉 `projects` 等模块，对应端点按 `api-contract.md` §1 输出空数组而非从构建中悄悄消失。

### `pnpm dev` 下搜索的行为

- 必须先跑过一次 `pnpm build`（让 `public/pagefind` 存在），dev 服务器才能加载 Pagefind 搜索到内容；未跑过时搜索框显示「请先运行 pnpm build 生成搜索索引」，不报错。
- dev 下搜到的是**最近一次构建时的静态快照**（正文改动不会实时进索引），想搜最新内容重新跑 `pnpm build` 再刷新即可。
- `/posts` 列表页顶部的输入框只做当前页卡片的即时过滤（不依赖 Pagefind），因此在 dev 下任何时候都能正常筛选当前页，无结果时显示 `EmptyState` 并隐藏分页器，清空输入框即恢复列表。

每一步的作用与陷阱：

1. **`astro check`**：先做类型检查（基于 `@astrojs/check`），有类型错误直接中止，不产出 `dist`。
2. **`astro build`**：静态生成 HTML、按需 JS/CSS、图片变体、动态 OG PNG、`rss.xml` / `sitemap-*` / `robots.txt`，以及启用 `weappApi` 契约时的 `api/v1/*.json`。
3. **`scripts/prune-assets.mjs`**：在 `dist/_astro` 内合并字节完全相同的图片变体并改写 HTML/CSS 中的引用，再删除零引用图片。**它会断言被引用的图片都存在**——如果清理后报「引用了不存在的图片」，先查引用来源（常见于手写正则拼接 `_astro` 文件名），不要删断言。
4. **`pagefind`**：扫描 `dist/**/*.html` 中带 `data-pagefind-body` 的区域生成索引，通过 `--exclude-selectors "pre, script, style, nav, .post-toc-aside"` 排除代码块、脚本样式与目录侧栏（减少中文分片体积与噪声）。索引只在构建后存在。
5. **拷贝回 `public/pagefind`**：让 `astro dev` 能直接搜到最近一次 build 的内容；`public/pagefind` 在 `.gitignore` 中，不入库。改了正文结构、`data-pagefind-body` 或 `data-pagefind-ignore` 标记后，必须重新 `pnpm build` 才能让搜索索引生效；dev 环境下未生成索引时搜索框显示「请先运行 pnpm build」提示。

### 构建缓存与强制重建

修改了 `src/lib/markdown/` 下的 remark / rehype / Shiki transformer 插件后，Astro 内容层缓存可能继续复用旧的渲染结果。遇到这种情况用 `pnpm exec astro build --force` 强制重新渲染内容层（不必删整个 `node_modules/.astro`）。

## 4. 开发与预览命令

| 场景           | 命令               | 说明                                                              |
| -------------- | ------------------ | ----------------------------------------------------------------- |
| 日常开发       | `pnpm dev:secrets` | 热更新；端口默认 `4321`                                           |
| 预览生产产物   | `pnpm preview`     | 跑 `astro preview` 预览 `dist/`，与线上行为最接近                 |
| 图片压缩       | `pnpm images`      | 全量幂等；新增图片必须跑；`--check` 为干跑校验模式（CI 用）       |
| 预检（提交前） | `pnpm verify`      | 串行执行 `lint` → `format:check` → `test` → `build` → `test:dist` |

## 5. 外部数据回源与降级

所有外部数据都在**构建期**拉取，浏览器端不向 GitHub API 或自建服务发请求：

- **Projects 页（及保留 `weappApi` 时的 `projects.json`）**：`src/lib/content/github.ts` 读 `GITHUB_TOKEN` 请求 GitHub REST / GraphQL，带超时（如 `8s`）与分页保护；失败时回退 `src/config/projects.ts` 中手写的描述与仓库 URL，不阻断构建。删减 Projects 模块时按 `requirements.md` §6.2 删除 `github.ts`，`projects.json` 若因契约保留则直接输出 `[]`、不再请求 GitHub API。
- **友链头像**（保留友链模块时）：直接引用友链提供的外站头像 URL，构建期不下载（避免外链防盗链或超时拖慢构建）。

## 6. Markdown 扩展语法（渲染与导出共用解析）

| 语法                         | 示例                                                                            | 渲染结果                                                                                                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 代码块行高亮 / 增删 / 词高亮 | `// [!code highlight]`、`// [!code ++]`、`// [!code --]`、`// [!code word:foo]` | `@shikijs/transformers` 生成高亮行 / 增删行；**统一只使用这种行内注释写法**，不使用围栏 meta `{1,3}` 行号写法（保证网页 transformer 与导出层剥离器共用同一规则） |
| 代码块文件名标题栏           | ` ```ts file=src/demo.ts `                                                      | `file=` 后的值必须不含空格（路径用 `/` 与 `-`），标题栏显示等宽文件名（无文件名时显示语言名）                                                                    |
| 链接卡                       | `::link-card[https://example.com]`                                              | 链接卡片组件（优先读本地 TDK 缓存；未命中时网页构建期可联网补全并写回缓存，见下方缓存表；小程序导出层始终只读缓存不联网）                                        |
| 音乐卡                       | `::music{platform="netease" id="..."}`                                          | 音乐卡（曲名与封面构建期查缓存）                                                                                                                                 |
| 视频卡                       | `::video{src="/videos/x.mp4" poster="/videos/x.jpg"}` 或 `::video{id="BV..."}`  | 本地 `<video>` 卡片或 B 站点击后再注入 iframe 的 facade（防自动播放与隐私追踪）                                                                                  |
| 画廊内嵌（MDX）              | `<GalleryEmbed slug="..." cols={3} limit={6} />`                                | 引用指定画廊的图片网格，点击进灯箱；`slug` 与目录名逐字一致                                                                                                      |

`remarkMusic` / `remarkVideo` / `remarkLinkCard` 的解析函数同时被页面渲染层和 `src/lib/export/`（小程序 Block AST 生成，`weappApi` 契约保留时）引用——**解析逻辑只写一份**，保证网页与小程序对同一指令拿到相同参数（但呈现形态不同：网页是 HTML 卡片，小程序是 Block AST 块）。导出层引用 `src/lib/markdown/` 的解析器与缓存读取器，反向依赖（网页插件依赖 `src/lib/export/`）一律禁止，保证废弃导出层时网页正文渲染不受影响。

代码块同理：网页代码块由 Shiki 渲染为 HTML，小程序消费导出层的 `code` Block AST（字段见 [api-contract.md](api-contract.md) §4，含 `file` 文件名与预高亮 `tokens`）；`// [!code ...]` 注释标记在导出 tokens 中必须被剥离（导出层直接复用与 Shiki 相同的标记剥离工具函数，并以「导出文本中不得包含子串 `[!code`」写进单元测试；纯网页渲染的剥离由 Shiki transformer 负责）。

### 本地媒体 / TDK 缓存文件

缓存文件与共用读取器统一放在 **`src/lib/markdown/cache/`**（`mediaCache.ts`）并**提交进 git**——它们首先服务网页正文卡片，导出层（若保留）复用同一个读取器：

| 文件                  | 结构                                                                                             | 生成与更新方式                                                                                                                                                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `music-cache.json`    | `{ "<platform>:<id>": { "name": string, "artist": string, "cover": string, "audio"?: string } }` | 开发期作者新增音乐指令时运行 `pnpm fetch-music`（`node scripts/fetch-media-cache.mjs music`）联网补全并回写；网页构建期只读缓存，未命中时降级为只显示平台与 id 的卡片（导出块不带 `name`/`artist`）；删减音乐卡时连同本文件与对应脚本子命令一起删 |
| `video-cache.json`    | `{ "<bvid:...或aid:...>": { "title": string, "poster": string } }`                               | 同上，脚本子命令 `video`（`::video` 传了 `id` 而非显式 `poster`/`title` 时拉取 B 站元数据）；删减视频卡时一并删                                                                                                                                   |
| `link-tdk-cache.json` | `{ "<url>": { "title": string, "description": string, "fetchedAt": string } }`                   | 网页端 `remarkLinkCard` 在页面构建时允许对未缓存外链联网取 TDK 并写入此缓存（写失败不中断构建，降级用 URL 主机名）；**导出层只读此缓存，绝不联网**（见 `api-contract.md` §4）                                                                     |

网页端读到缓存未命中的音乐 / 视频卡时先显示指令自带参数与占位封面，不阻塞页面渲染；`public/videos/` 下的 mp4 只放经压缩（CRF 26、≤1200 宽、单个尽量 <8MB）的短录屏，超大演示视频托管在外部视频平台用 B 站卡片引用，避免仓库与上传产物膨胀。

> 模块删减联动：删减画廊模块时移除上表 `<GalleryEmbed>` 行及 `remark` 注册中的画廊内嵌组件；删减小程序 `weappApi` 契约时，本节涉及 `src/lib/export/` 的共用说明改为「仅网页层」并清理对应导出测试，网页端指令本身只要还在用就继续保留。完整清单见 [requirements.md](requirements.md) §6.2。
