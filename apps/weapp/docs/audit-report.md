# margin-app 代码审计报告

> 审计日期：2026-12-08　|　性质：**只读审计**（未修改任何代码与业务逻辑，未执行修复）
> 审计基线：`main` @ `7ed8bc5`（v2.1.0，2026-12-03）　|　对照仓库：margin `main` @ `01d0c64`（v1.9.0）
> 线上产物：buildId `01d0c64-e610428e2c0c`（13 端点 + 83 篇正文全量拉取逐字段核对）
> 配套文档：[audit-dev-plan.md](./audit-dev-plan.md)（修复计划，含逐项勾选清单）

## 目录

1. [项目现状与主要风险概览](#1-项目现状与主要风险概览)
2. [按严重程度分级的问题清单](#2-按严重程度分级的问题清单)
3. [margin 审计优化与 ai-usage 页面的同步评估](#3-margin-审计优化与-ai-usage-页面的同步评估)
4. [未发现问题的类别](#4-未发现问题的类别)
5. [文档、契约与注释同步缺口](#5-文档契约与注释同步缺口)
6. [依赖、CI 与测试覆盖评估](#6-依赖-ci-与测试覆盖评估)
7. [优先级总览](#7-优先级总览)

---

## 1. 项目现状与主要风险概览

### 1.1 项目规模与技术基线

| 项 | 值 |
| --- | --- |
| 技术栈 | Taro 4.2.1（webpack5）+ React 18.3.1 + TS strict + Tailwind v4 / weapp-tailwindcss 5 + pnpm 12.6.0 |
| 源码 | 89 个 ts/tsx（8,364 行）、34 个 scss（4,175 行）、2 个 css |
| 页面 | 19 页（主包 5 个 tab + pagesA 7 + pagesB 7），custom-tab-bar |
| 测试 | 20 个测试文件 / 191 例 |
| 数据 | 13 个 `/api/v1` 静态 JSON 端点（schemaVersion 1，契约冻结），cache-first + SWR，4MB 字节 LRU |
| 线上语料 | 83 篇 / 3 画廊 / 9 瞬间 / 67 标签 / 272 图片；正文合计 1.37MB，单篇最大 61.7KB |

### 1.2 只读基线巡检结果

| 检查 | 结果 |
| --- | --- |
| `npx tsc --noEmit` | 0 错 |
| `eslint`（不带 `--fix`） | 0 输出 |
| `pnpm test` | 20 文件 191 例全过 |
| `pnpm build:weapp` 产物体积 | 主包 533.0KB（红线 1.5MB 的 34.7%）、pagesA 91.6KB、pagesB 121.6KB、合计 746.1KB |
| 线上契约核对 | 13 端点 + 83 篇逐字段：端上类型与线上形状一致；schemaVersion 全为 1；`codeColors` 38 条覆盖 `token.c` 0–37 |
| WXSS 硬约束扫描 | `@supports`、`color-mix(`、空格斜杠 rgba、`*` 通配、hover 变体、custom-tab-bar 内 `var(`：**全部 0 命中** |
| `pnpm audit`（npm 官方源） | 138 条 / 37 包（全部在构建与测试链，见 M8） |
| GitHub CI | 自 2026-10-20 起连续 3 次推送失败（见 H1） |

### 1.3 核心结论

- **严重（数据损坏 / 安全 / 核心链路不可用）：未发现。** 判定标准与下文「高」的分界见 §2 前言。
- **高 4 项。** 其中 3 项落在「弱网 / 失败路径 / 分享路径」这些主流程之外的分支上：远端 CI 门禁已失效约 7 周（H1）；生产包残留 `process.env.VITEST`，manifest 请求一旦失败就抛 `ReferenceError`，首次安装且弱网时首页永久空白（H2）；分享直达文章时返回键无反应（H4）。另 1 项是功能缺口：正文 527 处行内链接没有任何交互出口（H3）。
- **中 10 项。** 集中在三类：与站点的视觉/行为一致性（语义色对比度、正文自托管视频、unknown 横幅）；失败态覆盖不全；以及数据层「文档承诺了、实现没做」的几处（离线快照、水位守卫）。依赖卫生也在此档。
- **低 17 项、建议 11 项。** 多为防御性细节、重复实现、过期注释与仓库治理项。
- **ai-usage 页面：不建议现在同步**，属建议级可选项；该页面背后的「快照形状守卫」做法值得同步到端上数据层（见 §3）。

### 1.4 审计维度分布

| 审计维度 | 结论 | 涉及条目 |
| --- | --- | --- |
| 代码缺陷风险 | 有发现 | H2、H4、M3、M5、M6、M7、L1、L2、L3、L5、L6、L7、L15 |
| 可优化点 | 有发现 | H3、M1、M2、M9、L9、L10、L11、L13 |
| 性能瓶颈 | 当前语料规模下**未发现硬瓶颈**，有 2 处增长性风险 | M4、M5、L4、S7、S11 |
| 资源使用 | 预算内；有口径与边界问题 | L1、L9（包体与存储本身无问题，见 §4） |
| 重复逻辑 | 有发现 | L11、L12 |
| 错误处理 | 有发现 | H2、M3、L2、L5、L6、L7、L8 |
| 可维护性 | 有发现 | M8、M10、L13–L17、S1–S5 |
| 结构合理性 | 分层清晰，整体合理；有局部问题 | L4、L11（其余见 §4） |

---

## 2. 按严重程度分级的问题清单

> 分级口径：**严重** = 数据损坏/丢失、安全漏洞、主流程在正常网络下不可用；**高** = 门禁失效、失败分支崩溃、明确的功能断点；**中** = 一致性/健壮性缺口、规模增长后会恶化的性能点；**低** = 当前语料下不可达或影响很小的边界；**建议** = 非缺陷的增强。

### 严重（Critical）

**未发现。** 逐项排查过且未命中的面：文本渲染全部走 React 子节点（无 `dangerouslySetInnerHTML`、无 rich-text nodes 注入面）；仓库与工作流内无密钥；所有数据只读、无写入站点的通道；主流程（冷启动 → 首页 → 详情 → 收藏/历史）在正常网络下可用，单测与四闸门基线全绿。

### 高（High）

#### H1. CI 工作流自 2026-10-20 起每次推送必失败

- **问题位置**：`.github/workflows/ci.yml:13-15` 显式写 `version: 12`；`package.json:3` 声明 `"packageManager": "pnpm@12.6.0"`。
- **影响范围**：所有 push 与 pull_request 的 `ci` 工作流。
- **风险说明**：`pnpm/action-setup` 同时拿到两个版本号会报「Multiple versions of pnpm specified」并退出。自 `619ad7a`（2026-10-20）起 `619ad7a`、`71a4bbc`、`7ed8bc5` 三次推送全部失败，最近一次成功停在 `7c42b88`。起因是 `619ad7a` 为了修复发版工作流补了 `packageManager` 字段，结果与 `ci.yml` 里既有的 `version: 12` 冲突，而 `ci.yml` 没有同步调整。结果是「合入前四闸门全绿」在远端形同虚设约 7 周，期间 3 个提交未经远端验证，README 的 CI 徽章持续显示失败；后续任何修复如果以 CI 为验收依据，都会得到假阴性。
- **优化建议**：删除 `with.version`（action 会读取 `packageManager` 字段，与 `release.yml` 现状一致）。属一行修复，不动其他逻辑。
- **预期收益**：远端门禁恢复，徽章转绿，后续所有修复项重新获得远端验收依据。
- **验证要点**：本地 `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build:weapp` 全过；推送后 Actions 全绿（推送由用户执行）。

#### H2. 生产包残留 `process.env.VITEST`，manifest 失败分支抛 ReferenceError

- **问题位置**：`src/services/api/manifest.ts:105-114`（catch 块第 107 行 `if (process.env.VITEST)`）；受牵连的收尾逻辑在 `src/hooks/useManifest.ts:27-37`。
- **影响范围**：所有调用 `checkForUpdate()` 的路径，即 17 个页面实例的启动流程。只在 manifest 请求失败（断网、超时、HTTP 错误、解析错误）时进入。
- **风险说明**：构建产物 `dist/common.js` 原样保留了 `process.env.VITEST&&console.error(...)`，而整个 `dist` 没有任何 `process` 垫片，小程序运行时也不存在该全局。于是 catch 块本身抛 `ReferenceError`，`checkForUpdate()` 从设计中的「返回 `{ ok: false }`」变成 reject：
  - **已有缓存的老用户**：`loading` 已是 false，界面照常，但每次页面挂载都产生一个未处理的 Promise 拒绝（全局没有 `onError` / `onUnhandledRejection` 兜底，见 L8）。
  - **首次安装且弱网**：`setLoading(false)`（`useManifest.ts:37`）永不执行，`loading` 永真；首页 `if (loading && !site) return <View className='page page-bg …' />`（`src/pages/home/index.tsx:74-76`）渲染成一个空容器，**永久空白，没有任何提示或重试入口**。`site` 的订阅要以 `buildId` 为前提，manifest 不到达则首屏预热的数据也救不回来。
  - 单测之所以通过，是因为 node 下 `process.env.VITEST` 为真——典型的「测试环境遮蔽生产缺陷」。`manifest.ts:71` 注释声称的「失败模式好」在真机上并不成立。
- **优化建议**：最小修复是删掉这个分支（catch 内直接 `return { ok: false }`）；如果还想保留失败可见性，走 platform adapter 的可选日志钩子，不要直接引用 `process`。同时把 `bootstrap` 的收尾放进 `try/finally`，保证 `setLoading(false)` 必达。此项在 `src/services/` 冻结面内，不改变口径，但必须带缓存三态回归。
- **预期收益**：失败路径恢复设计行为；首装弱网不再卡死在空白页（配合 M3 才有完整的失败态）。
- **验证要点**：`pnpm build:weapp` 后在 `dist/` 内检索 `process.` 应 0 命中；新增单测在 `process` 未定义的前提下跑失败路径，断言 resolve `{ ok: false }` 而非 reject；`test/first-screen.test.ts` 三态全过；真机飞行模式冷装不再空白。

#### H3. 正文行内链接全部不可交互

- **问题位置**：`src/components/block/InlineText.tsx:24-32`（第 28 行对 link 只拼 `link-ext` / `link-int` 类名，没有任何 `onClick` / `onLongPress`）；样式在 `src/components/block/blocks.scss:161-162`。
- **影响范围**：全部正文里的行内链接（段落、标题、引用、列表、表格单元格）。线上 83 篇共 **527 处**：外链 499 处；站内 28 处（分布在 15 篇：子域 14、其他绝对地址 9、`/posts/*` 4、`/tags/markdown/` 1）。
- **风险说明**：链接文字只有配色，`href` 在端上没有任何出口——既不能跳转，也不能复制。站点的「相关阅读」有相当一部分是行内 `/posts/*` 链接形态，端上读者点不动；同一篇文章里 linkcard 块点一下能「阅读 / 复制」，行内链接却毫无反应，行为不一致。文件头注释（第 3 行）自述「站内链接留待 M2 路由，外链长按复制」，两项都没有实现；该文件自 `ed3f28a`（2026-09-29）起没有再改动过，是一个从 M1 遗留至今的未完成项。外层的 `userSelect` 长按是系统文本选择，选中的是文字而不是地址，无法替代。
- **优化建议**（低风险）：行内链接节点挂点击处理，口径直接沿用 linkcard 的现成规则——`/posts/<slug>` 进详情页，站内标签进标签详情，其余复制地址并 toast。头注释承诺的「长按复制」与 `userSelect` 的长按选择手势冲突，建议统一为点击。属于新增交互口径，执行前需在 `docs/decisions.md` 表尾记档。
- **预期收益**：527 处死链可用；正文内两种链接形态行为一致。
- **验证要点**：含站内链接的文章点击可进详情页；外链点击出现「已复制链接」且剪贴板内容正确；真机确认普通文本的长按选择不被误触；新增的链接解析纯函数有单测覆盖三类地址。

#### H4. 分享直达详情页时返回键失效

- **问题位置**：`src/components/NavBar/SubNavBar.tsx:36`（`onClick={() => void Taro.navigateBack()}`，无栈深判断、无兜底）。
- **影响范围**：SubNavBar 被 14 个二级页共用；实际会被分享直达的是文章详情页（`src/pagesA/post/detail.tsx:213-218` 开启了分享给朋友与朋友圈，是全仓唯一开启分享的页面）。
- **风险说明**：从分享卡片或朋友圈进入时页面栈只有 1 层，`navigateBack` 无页可退，点击没有任何反应，读者只能点右上角胶囊退出。分享是内容型小程序的主要拉新入口，这条路径上的返回是断的。
- **优化建议**：`getCurrentPages().length > 1` 时返回，否则 `switchTab` 回首页；导航调用补上失败处理（与 L6 一并处理更干净，但可独立先修）。
- **预期收益**：分享入口闭环。
- **验证要点**：开发者工具添加编译模式、以详情页为启动页模拟栈底，点返回应回首页；正常二级页返回行为不变；14 个二级页冒烟。

### 中（Medium）

#### M1. featured / gallery 语义色未同步站点，暗色对比度不足

- **问题位置**：`src/styles/tokens.css:51-66`（浅色基组）及各 accent 的覆盖组，例如 `:390-405`（orange 暗色 featured `#6d28d9`）。
- **影响范围**：首页 FEATURED 卡、归档与标签页的 featured / gallery 徽章等所有消费 `--c-featured*` / `--c-gallery*` 的样式。
- **风险说明**：端上用的是 margin 调色板改造前的旧值。按 WCAG 相对亮度公式、以页面底色（`#f5f5f3` / `#0b0b0b`）计算，最低只有 **2.77:1**（orange accent + 暗色 featured），另有 green/暗色 3.26、rose/暗色 3.13、purple/暗色 3.72、blue/浅色 featured 4.15，低于或紧贴非文本对比 ≥3:1 的下限。margin 在 `d990b77`（其审计 P0-10）已改成主题感知调色板：浅色 amber `#693804` / purple `#5528a3` / rose `#911919` / blue `#0c3f97` / teal `#084d3c`，暗色 `#f59e0b` / `#aa90fa` / `#f87878` / `#38a8f0` / `#2dd4bf`，轮转 blue→amber/purple、green→rose/blue、purple→teal/amber、orange→purple/rose、rose→blue/teal。这套值在端上底色下的对比度是 **7.45–10.57:1**。按「视觉唯一基准 = margin」的既定原则，端上属于基准漂移。
- **优化建议**：以 margin 现行 token 源为准，把 5 accent × 明暗 × featured/gallery 全组及其透明度派生档同步过来（派生档按新 RGB 重算，保持 `rgba(r, g, b, a)` 逗号写法）。这会改变 D23 里对暗色覆盖的取舍，需先记档再动。
- **预期收益**：与站点视觉一致；暗色下 featured / gallery 文字可读性达标。
- **验证要点**：对比度脚本对全部组合给出 ≥4.5:1（文字用途）；5 accent × 明暗真机截图对照站点同状态；WXSS 硬约束扫描保持 0 命中。

#### M2. 正文自托管视频仍是「复制卡」

- **问题位置**：`src/components/block/BlockRenderer.tsx:99-101`（`video` 一律交给 `VideoCard`）；`src/components/block/LinkCardBlock.tsx:79-95`；对照 `src/components/media/MomentVideo.tsx`（瞬间已按 D52 做了原生内嵌播放）。
- **影响范围**：4 篇文章里的 4 个自托管 video 块——`t9k4m2vq`（`/videos/token-usage-promo.mp4`）、`r254pvqf`（2 个）、`apj3b44k`（`/videos/route-transition.mp4`），均带同域 poster。
- **风险说明**：站点上这些视频是内嵌播放的，端上只能复制出一个 mp4 地址，读者得离开小程序去看。「自托管 ⇒ 内嵌播放」在瞬间（D52）已经落地，正文块却还停在 D8 的一刀切降级，两处口径不一致。另外 `LinkCardBlock.tsx:81-83` 的注释写「正文 4 个 video 块……只有自托管 mp4 会踩」，计数已过期——线上是 8 个块，其中 4 个自托管正好都会踩到。
- **优化建议**：正文 `video` 块在 `selfHostedVideoSrc(block.src)` 命中时复用 `MomentVideo`，其余维持复制卡。复用前要把 `MomentVideo` 的固定 id 改成按块唯一（见 L10）。这是对 D51 / D52 口径的延伸，需先记档。
- **预期收益**：4 处视频可站内播放；正文与瞬间口径统一。
- **验证要点**：4 个自托管块可播、可全屏；3 个 BV 号与 1 个外域地址仍是复制卡；离开页面与切后台停播；同页多个视频互斥；D56 的探针结论不回退。

#### M3. 加载失败态覆盖不全

- **问题位置**：`src/hooks/useCollection.ts:16-32`（只向外给 `data | null`，不暴露 error / loading）。页面侧：`archive/index.tsx:47`、`tag-detail/index.tsx:58`、`friends/index.tsx:55`、`projects/index.tsx:56`、`search/index.tsx:230`、`history.tsx:75`、`favorite.tsx:79`、`stats.tsx:175/262/301/326` 只有「加载中…」；tags / gallery / moment 两个 tab 页加载中与失败都只是显示 0 计数。全仓只有 `post/detail.tsx:182-187,285` 与 `gallery-detail/index.tsx:47-52,114` 有 3 秒超时加重试。
- **影响范围**：断网、弱网、接口 5xx 下的全部二级页与 3 个 tab 页。
- **风险说明**：请求失败后 `fetchAndCache` 返回 null（`src/services/api/collections.ts:59-61`），数据恒为 null，于是要么「加载中…」永久停留，要么（tab 页）显示 0 篇 / 0 标签的**假空态**。用户分不清「没内容」和「加载失败」，也没有重试入口。H2 修好后首页在 manifest 失败时同样是一个没有出口的空壳。
- **优化建议**：在 hook 层补齐「超时判失败 + 重试」，不动 `src/services/`（现有 loader 签名不变，重试即重新订阅）。页面复用详情页已有的失败态样式，不新造组件。tab 页的计数在数据未到达时隐藏，而不是显示 0。
- **预期收益**：弱网可恢复；假空态消除。
- **验证要点**：开发者工具离线模式逐页进入均出现失败态，恢复网络后重试可载入；缓存命中时仍是 0 等待渲染（三态回归不破）；首屏性能基线不变。

#### M4. 搜索结果无上限、无输入节流

- **问题位置**：`src/pagesA/search/index.tsx:73-77`（`results` 不截断）、`:120`（`onInput` 直接 `setQuery`）、`:191-226`（全量渲染 `PostCard`）。
- **影响范围**：搜索页的宽泛查询。
- **风险说明**：单字符查询走 titles 层。在线上语料下，「这 / 篇 / 文 / 章」各命中 **83/83 篇**，「的」命中 80 篇——一次按键就能触发整库文章卡的渲染（每张卡含标题高亮、标签、日期），而且每敲一个字符都整页 diff 加 setData。文件头注释的「真语料基准 <1ms，无需防抖」只覆盖了检索计算，没有覆盖渲染；随着语料增长会线性恶化。
- **优化建议**：结果先渲染前 30 条，其余用「加载更多」或提示输入更精确的关键词；输入加 150–200ms 防抖。「N 条结果」的计数仍展示完整命中数，不改变即输即搜的口径。
- **预期收益**：最坏情况下的单次渲染量下降六成以上；输入不掉帧。
- **验证要点**：输入「的」真机不卡顿，计数仍显示 80；单字符到双字符切换时 terms 懒加载行为不变；`search.test.ts` 与 `search.live.test.ts` 全过。

#### M5. 正文图（widthFix）没有占位比例，加载时布局抖动

- **问题位置**：`src/components/media/CacheImage.tsx:42-53`（`aspectRatio` 只在 `mode === "aspectFill"` 时下发，`:50-52`）；头注释第 3 行写「布局不抖动：width/height 决定占位比例」，与实现不符；`src/components/media/cache-image.scss` 的 `.cache-image-img-fix` 为 `height: auto`。
- **影响范围**：正文图片（`BlockImage` 默认 widthFix），线上 272 个图片资产。
- **风险说明**：图片高度要等加载完成才知道，于是长文里每张图到位时都会把下方内容往下推：滚动位置跳变，目录锚点与阅读进度的分母跟着漂移。`src/pagesA/post/detail.tsx:127-129` 只在渲染后与 1200ms 各量测一次，慢网下量测早于图片到达。另有一处被掩盖的问题：现有占位比例公式用的是「变体宽 ÷ 原图高」（如 800 / 887，真实比例是 1774 / 887），目前因为 aspectFill 的容器都有固定高度（如 `src/pages/gallery/gallery.scss:54`）而没暴露。
- **优化建议**：比例改为 `asset.height / asset.width`（各档位等比，原图比例通用），并对 widthFix 同样下发 `aspectRatio`。
- **预期收益**：正文滚动不再跳动；目录与进度更准确。
- **验证要点**：慢网节流打开多图长文，观察无跳动且目录跳转落点正确；iOS 与 Android 各一台真机确认 `widthFix` 在 `aspect-ratio` 容器内不变形；画廊、瞬间、画廊详情这几处 aspectFill 的尺寸不变。

#### M6. 离线快照兜底未实现、换版本清理存在空窗、70% 水位未接线

- **问题位置**：`src/services/cache.ts:16`（`KEY_SNAPSHOT` 只在保护名单 `:54` 里出现，没有任何读写实现）、`:179-182`（`enforceWaterMark` 无调用方）；`src/services/api/manifest.ts:100-103`（`evictStaleBuildIds` 在各页重取新数据之前执行）。
- **影响范围**：数据层冻结面，以及三处文档声称的行为。
- **风险说明**：
  1. `docs/api-contract.md:273-274`、requirements 与 `cache.ts` 头注释都把 `snapshot` 写成「备案万一失效的唯一兜底」，实现并不存在——文档承诺的离线能力是空的。
  2. manifest 返回 200 且 buildId 变化时，会先删光旧 build 的全部键，再由各页重取。此刻若断网，新键为空、旧键已删，页面直接空白（与 M3 叠加）。
  3. 「>70% 主动淘汰」只在 `getWaterLevel().shouldEvict` 里算了出来，消费它的 `enforceWaterMark` 无人调用，实际生效的只有「>90% 停预取」。
- **优化建议**（均在冻结面内，需走「先记档 + 缓存三态回归」）：a) 快照二选一——要么补一个最小实现（最近一次成功的 manifest / site / posts-index 写入 `snapshot`，三者皆空时读取），要么把文档改成「不做离线快照」并删掉 `KEY_SNAPSHOT`；b) 清理顺序改为「新键写成功后再删旧键」，或推迟到首屏数据到达之后；c) 在 bootstrap 末尾接一行 `enforceWaterMark()`。
- **预期收益**：文档与实现一致；部署沿不断流；水位纪律完整。
- **验证要点**：缓存三态单测全过，并补「驱逐期间断网」与「超水位主动淘汰」两个用例；`test/cache.test.ts`、`test/manifest.test.ts`、`test/first-screen.test.ts` 全绿。

#### M7. 主题快捷切换不落偏好，存在两个状态源

- **问题位置**：`src/components/NavBar/NavBar.tsx:68-70`；`src/hooks/useTheme.ts:55-58`（只改模块级变量）；对照 `src/pagesB/preference.tsx:63-69`（偏好页改值时同时写运行时单例与 prefs）与 `:80`（选中态读 `prefs.theme`）。
- **影响范围**：所有带 NavBar 的页面的主题按钮，以及偏好页。
- **风险说明**：NavBar 上切换后界面即时生效，但偏好页的选中项仍是旧值；模块变量不持久化，杀进程重进又回到旧偏好。用户感知就是「切换不保存」。这与 margin 审计的 M5（`window.theme.setTheme()` 与内部状态脱节）是同一类问题。
- **优化建议**：NavBar 切换时与偏好页走同一写法（`setPrefs({ theme })` 加 `setThemePreference`），或收口成一个共用的切换函数。
- **预期收益**：单一状态源，行为可预期。
- **验证要点**：切到暗色后进偏好页应选中「暗色」，杀进程重进仍是暗色；`app.ts:30-37` 的同步水合路径不变、首帧不闪；`test/prefs.test.ts` 全过。

#### M8. 依赖与工具链卫生

- **问题位置**：`package.json:42-43`（`@babel/preset-react`、`@babel/preset-typescript` 均为 `^8.0.1`）、`:41`（`@babel/core ^7.24.4`，实装 7.29.7）、`:36` 与 `:47`（`@tarojs/webpack5-runner` 同时出现在 dependencies 与 devDependencies）、`:63`（vitest `^1.5.0`，实装 1.6.1）。
- **影响范围**：构建链与测试链。
- **风险说明**：
  1. `pnpm audit` 报 138 条 / 37 包，其中 critical 9 条（decompress、tinypool、websocket-driver、cross-spawn、swiper、vitest、shell-quote），high 含 node-forge、undici、adm-zip、minimatch、follow-redirects、postcss、vite、glob 等。**全部在构建与测试链，没有生产依赖直接命中**，风险面是开发机与 CI 执行环境。
  2. babel preset v8 与 `babel-preset-taro@4.2.1` 声明的 peer（`^7.24.1`）以及 `@babel/core ^7` 错配。当前能构建属于侥幸，任何一侧升级都可能断裂。
  3. 同一个包在两处声明容易漂移；vitest 1.6.1、Taro 4.2.1（最新 4.3.3）落后若干版本。
- **优化建议**：拆成互相独立的小步，一步一个 commit——a) babel preset 回到 `^7` 对齐 peer；b) `@tarojs/webpack5-runner` 只保留 devDependencies；c) 修 `pnpm audit` 可修项，修不掉的用 `pnpm.overrides` 钉到已修复版本并记录原因。Taro 4.3 与 vitest 的升级另立单元，带全量回归，不与前三步混做。
- **预期收益**：peer 警告清零；已知漏洞收敛；之后的升级路径可预期。
- **验证要点**：`pnpm install` 无 peer 警告；`pnpm audit` 条数下降并记录残留原因；每一步四闸门全绿加真机冒烟（babel 版本变化会影响产物）。

#### M9. unknown 兜底一刀切，横幅噪音大

- **问题位置**：`src/components/block/BlockRenderer.tsx:102-107`。
- **影响范围**：11 篇含 unknown 块的文章——`m7k3q9x2` 17 处、`uecwnwzd` 8 处、`iy5v650a` / `kjhzpfcz` / `xmyhckcd` 各 4 处，其余 5 篇各 2 处。
- **风险说明**：线上 49 处 unknown 里有 **42 处（86%）是没有文字内容的纯标签**：布局标签的开闭 19 处（`div` 等）、行内包裹标签 10 处（`<u>`、`<sub>`、`<sup>`、`<kbd>`、`<span>`）、带 Tailwind 类的多行 `<div class="grid …">` 起始标签 13 处。真正有信息量的只有 MDX 组件 6 处（`<Video … />` 3、GalleryEmbed、Transition、NuxtLoadingIndicator）和裸 URL 1 处。现在对每一处都渲染「该内容暂不支持在小程序内展示」，`m7k3q9x2` 一篇就出现 17 条横幅，既影响阅读，又暗示内容缺失——其实里面的文字早已作为独立块导出，并没有丢。
- **优化建议**（纯端上，低风险）：a) `raw` 去首尾空白后若只是单个标签（无文本），不渲染任何内容；b) `<Video … />` 解析 `src` / `poster` / `title` 属性，转成视频卡（M2 之后可内嵌）；c) 其余维持横幅。根治在生产方（导出层把无内容标签并入布局），属跨仓库事项，见 §7。这细化了 unknown 的兜底口径，需先记档。
- **预期收益**：横幅从 49 条降到不超过 7 条；两篇重灾文章恢复正常排版。
- **验证要点**：用线上 49 处 raw 做单测夹具，逐条断言归类；`m7k3q9x2` 真机无横幅且正文文字与站点对照无缺失；`<Video />` 解析失败时仍回落到横幅。

#### M10. 契约文档与类型漂移

- **问题位置**：
  - `docs/api-contract.md:41`（titles 预算写 ≤48KB；生产方 `export/base.ts` 的 BUDGETS 为 64KB，线上 52.4KB 已超文档值）、`:26`、`:32`、`:174`（仍按 74 篇描述）、`:20`（URL 断言写 `https://baiwumm.com/`，实际为 www）、§3.3 Manifest 缺 `codeColors`；
  - `src/types/api.ts:276-277`（注释「margin 未填充（实测恒空串）」，线上内层 `buildId` 已填充）、`:229-249`（`TitleIndex` / `TermIndex` 无使用方）；
  - `src/utils/codeColors.ts:13-16`（用交叉类型断言读取 `codeColors`，`Manifest` 类型里没有这个字段）；
  - `AGENTS.md:45` 与 `docs/requirements.md:8`、`:341`、`:458`（写「本机实际路径 `F:\projects\margin`、`E:\personal-project\margin` 不存在」，与本机现实相反——本机 E: 存在、F: 不存在）。
- **影响范围**：按文档协作的人与自动化工具；`src/types/` 的权威性。
- **风险说明**：AGENTS.md 要求契约与 `src/types/` 逐字段对齐，现状是对不上的。按文档的 48KB 做预算校验会直接误判；`codeColors` 靠断言读取，生产方改名字时 tsc 不会报错；环境事实写反会让脚本与协作者找错仓库（`scripts/gen-assets.mjs` 的 sharp 候选路径就受此影响）。
- **优化建议**：一次纯文档提交对齐契约文档；`Manifest` 加性补上可选字段 `codeColors?: CodeColors[]` 并删掉交叉类型断言（加性可选字段，冻结面允许，理由写在 commit 正文）；环境事实按实际改写——如果是双机环境，写成「两处路径脚本都已兼容」，不要断言某个盘符不存在。
- **预期收益**：文档可信；`codeColors` 受 tsc 保护。
- **验证要点**：`npx tsc --noEmit`；全文检索无 `https://baiwumm.com/` 断言残留；13 端点线上体积与预算表逐项对照。

### 低（Low）

> 这一档在当前语料下要么不可达、要么影响很小，按「问题位置 → 风险 → 建议 / 验证」压缩表述。

**L1. LRU 元数据读-改-写没有串行化，预算按 UTF-16 码元计**　`src/services/cache.ts:69,74,79,96,123-127`。`touchLru` 各自「读 JSON → 改 → 写回」，并发写会互相覆盖，丢掉的那条成为孤儿键，不计入预算（`evictByBudget` 只遍历元数据）；`value.length` 是码元数而不是字节，中文内容实际占用约为计数的 3 倍，4MB 预算偏松。当前全量正文 1.37MB，离预算很远，没有实际影响。→ 建议写入走单一 Promise 队列，字节数复用 `request.ts` 的 `utf8Bytes`；验证：并发写 N 个键后元数据条目等于 N 的单测。

**L2. `fetchAndCache` 吞掉写盘异常**　`src/services/api/collections.ts:42-61`。网络成功但 `writeCache` 抛错时整体返回 null，已到手的数据不下发。→ 建议写盘单独 try/catch，失败仍返回数据；验证：模拟存储写入失败时 `onData` 仍被调用。

**L3. 响应备忘不感知 buildId**　`src/services/request.ts:39-45,152-157`、`collections.ts:43-57`。备忘只按 URL 键，部署沿 30 秒内会回放旧 envelope，并重建刚被驱逐的旧键。→ 建议命中时校验 `envelope.buildId` 与当前 buildId；验证：单测模拟「备忘命中旧 build」。

**L4. 每个页面实例各跑一次 manifest 比对**　`src/hooks/useManifest.ts:18-42`、`manifest.ts:87`（`dedupe: false`）。17 个页面各自 bootstrap，每进一个页面就发一次 manifest 请求（通常是 304）；各页的 manifest 状态互不共享，tab 页不会随后的更新刷新。→ 建议模块级共享一次 bootstrap 并加最小间隔，状态改用订阅（项目里 accent / theme 已有同样的订阅模式）；验证：连续进出 5 个页面，manifest 请求次数为 1。

**L5. 搜索 terms 层的 8 秒兜底永远不触发**　`src/pagesA/search/index.tsx:80-92,183-187`。effect 的依赖里含 `termsState`，`idle → loading` 一提交就重跑 effect，cleanup 把刚武装的定时器清掉了；水位 >90% 时 service 静默不回调，于是「正在载入全文索引…」永久停留，「全文层不可用」分支不可达。→ 建议定时器移到独立 effect；验证：模拟水位拒绝，8 秒后显示不可用。

**L6. 站内跳转全部 `navigateTo` 且无失败处理**　`LinkCardBlock.tsx:43`、`PostCard.tsx:51`、`tags/index.tsx:56`、`tag-detail/index.tsx:38`、`gallery/index.tsx:117`、`archive/index.tsx:38`、`mine/index.tsx:156-192`、`NavBar.tsx:66`。全仓的 `void Taro.xxx()` 都没有 catch；页面栈满 10 层后 `navigateTo` 静默失败，「文章 → 标签详情 → 文章 → 标签」可以链式到达。详情页的上下篇已用 `redirectTo` 规避（`detail.tsx:192-193`）。→ 建议封装一个跳转函数：栈满时改 `redirectTo`，失败给 toast。

**L7. linkcard 站内链接只认相对路径**　`LinkCardBlock.tsx:28-31`。绝对形态的站内 URL 会被当成外链复制（线上当前 0 处）；`decodeURIComponent` 遇到畸形百分号会抛 `URIError`。→ 建议同时匹配带域名的形态并加 try/catch；可与 P0-3 的链接解析函数合并。

**L8. 没有渲染级兜底与全局错误钩子**　`src/app.ts:54-56`（`useLaunch` 是空壳）。任一渲染异常都是整页白屏且无日志。→ 建议接入全局错误回调（Taro 提供相应 hook，接入前以当前版本文档为准），至少把错误落到日志。

**L9. MusicBlock 边界**　`src/components/block/MusicBlock.tsx:36,40,43-68,72`。无 audio 时的回退链接恒为网易域名（QQ 曲目会复制出错误地址；线上 3 块里 1 块无 audio 且恰好是网易，当前不触发）；同一实例换块时 `broken / now / total` 不重置；`audio` 若为绝对地址会重复拼接 base；挂载即创建音频上下文并设置 src（`m6qk2v8x` 一文 3 块，同时 3 个上下文、两首 mp3），是否触发后台预加载流量**待真机验证**。→ 建议按 platform 选回退域名，状态随 src 重置，音频上下文延迟到首次点击创建。

**L10. MomentVideo 细节**　`src/components/media/MomentVideo.tsx:14,53,73-78`。id 固定为 `moment-video`，多视频同页时只能控制第一个（当前语料 1 条）；`poster` 没有过 `currentBase()`（当前瞬间没有 poster，属防御）；帧容器只靠 `aspect-ratio`，没有最小高度兜底。→ 与 M2 复用时一并处理。

**L11. 重复实现与内联组件**　`src/pages/mine/index.tsx:101-105` 内联的 53 周热力图与 `src/utils/statsData.ts:39` 的 `fullHeatmap` 重复，标签防碰撞逻辑已经分叉；`src/pagesB/favorite.tsx:59` 的 `RemoveBtn` 定义在渲染函数内，每次滚动渐变（alpha）变化整组卸载重建；`src/pagesB/about.tsx:94-134` 复制了 AuroraHero 的 22 个光球导入与映射表；4 个本地 store 与 accent / theme / tabBar 的订阅样板高度相似。→ 纯搬运式去重，不改行为。

**L12. 硬编码域名与身份信息**　`src/pages/mine/index.tsx:220`、`src/pagesB/about.tsx:227`（头像兜底 `https://www.baiwumm.com/avatar.png`）、`about.tsx:232,389,391,404` 与 `src/utils/aboutData.ts:11`（昵称「白雾茫茫丶」、`me@baiwumm.com`）。与 requirements §5.2「端上代码不出现硬编码域名」、D64 的倾向以及 `docs/compliance.md:173`「不写死邮箱」相悖。→ 兜底 URL 改走 `currentBase()`；昵称可取 `site.author`；邮箱若站点未下发，要么接受为端上自有内容并记档，要么先在 margin 侧补字段。

**L13. 资产脚本**　`scripts/gen-assets.mjs:66` 浅色前景仍是旧值 `#353538`（令牌 `--c-fg` 已是 `#303036`），生成的 tabbar / navicons / logo 与页面文字不同色；`:40` 用 `Math.random()` 生成噪点，不可复现，每次产出的二进制都不同；`:127-129` 正则不命中时静默产出未替换的 logo；`:20-28` sharp 候选路径不考虑 `MARGIN_REPO`。→ 色值改对或从令牌读取，噪点换固定种子，正则不命中时抛错。验证：重新生成后 `git diff` 只落在预期文件。

**L14. 字体切片 hash 硬编码，响应头已变更待复验**　`src/utils/siteFontData.ts:16,21,34`。切片文件在 margin 仓库自 2026-08 未变，但线上响应的 `Content-Type` 现为 `application/octet-stream`（D63 实测时是 `font/woff2`），需要真机复验字体是否仍生效；margin 侧一旦重生成切片，端上会静默 404。→ margin 侧修正响应头（跨仓库）；端上失败时补一条一次性警告日志。

**L15. 日期口径边界与月份重置**　`src/utils/momentMonths.ts:8-9` 的 `monthKey` 用 UTC 切片，而卡片日期用本地时区（`src/pages/moment/index.tsx:38`），UTC 月末 16 点后的瞬间会分到上一个月（线上 9 条瞬间当前 0 条命中）；文章日期按设备时区，27 篇 16:00Z 的午夜档在非东八区设备上会与站点差一天（D60 已接受）。`moment/index.tsx:56-67` 的网络回填会二次回调，把用户已切换的月份重置回最新月。→ `monthKey` 与展示统一口径；月份只在为空时设置。

**L16. 配置与治理杂项**
- `project.private.config.json` 已写进 `.gitignore:29` 却仍被版本库跟踪（忽略规则对已跟踪文件无效）。
- `darkmode: true`（`src/app.config.ts:9`）没有配 `themeLocation`，窗口配置（`:50-55`）是固定的浅色值：暗色下原生窗口底色、下拉回弹区、胶囊按钮样式仍是浅色——**待真机确认**。
- `NavBar.tsx:26-47` 与代码块的视口几何在模块加载时一次性求值，折叠屏 / 分屏 / PC 微信不会更新。
- 语料里已出现 5 列表格（`hjmbkpt6`），flex 等分下每列约 71px，D41 记录的「语料最宽 4 列」已过期。
- `src/pagesA/friends/index.tsx:82-91`：avatar 为 null 有首字母兜底，图片加载失败（`onError`）没有兜底（线上 1 个 null；margin 的友链巡检另查出 2 个失效头像）。
- `package.json:17` 的 lint 脚本先 `--fix` 再检查，可自动修复的问题不会挂 CI。

**L17. 过期注释与死代码**
- 注释：`archive/index.tsx:7`「74 篇」；`LinkCardBlock.tsx:83` 的 video 计数；`useTheme.ts:22,25`「M2 接入」；`mine/index.tsx:154`「其余后续步骤」；`src/services/` 内引用的 D24 / D30 / D19 与现行编号语义错位。
- 死代码：`cache.ts:101-105` `removeCache`、`:18` `API_KEY_PREFIX`、`:38,91` `memoryOnly` 只写不读；`manifest.ts:117` `assertManifestError`；`src/utils/favorites.ts:68` `isFavoritesReady`；`src/utils/searchHistory.ts:43` `isSearchHistoryReady`；`mine/index.tsx:195` 的「即将上线」toast 不可达；`app.ts:42-45` 的启动日志（D63 / D75 取证用）仍留在生产包。
- `CHANGELOG.md` 把提交标题里的 `#0b0b0b` 识别成了 issue 链接（提交标题以 `#` 片段开头时会触发）。

### 建议（Suggestions）

| 编号 | 建议 | 说明 | 对应来源 |
| --- | --- | --- | --- |
| S1 | 治理对齐 margin | Dependabot（周更 + 分组 + cooldown）、CI 加 `timeout-minutes` 与 `concurrency`、增加 `pnpm audit` 步骤、补 `SECURITY.md` | margin P1-09 |
| S2 | 产物自洽巡检 `test:dist` | 主包 ≤1.5MB / 总包 ≤6MB 断言、页面声明与产物闭环、`dist` 内禁 `process.` / `@supports` / `color-mix(`、custom-tab-bar 的 wxss 无 `var(`。本轮这类检查全靠仓库外的临时脚本 | margin P1-11 |
| S3 | 运行时数据形状守卫 | 对 manifest / posts index / 详情做最小形状校验，坏数据不落缓存、沿用旧值 | ai-usage 的 `isValidSnapshot` 做法 |
| S4 | WXSS 硬约束单测 | 把本轮的扫描规则固化成测试 | AGENTS.md 硬约束 |
| S5 | routes ↔ app.config 一致性单测 | 声明的页面都有文件、路由常量都在声明内 | 本轮人工核对 |
| S6 | ai-usage 页面 | 可选，需用户拍板，见 §3.1 | ai-usage |
| S7 | SWR 省流 | buildId 已被 manifest 304 确认未变时，集合层每次挂载仍整包重拉（文章索引 41.6KB、正文中位约 12KB），可加 ETag 或短 TTL | 本轮 |
| S8 | 无障碍 | 纯图标按钮（NavBar 搜索 / 主题、收藏星标、tabBar 项）补 `aria-label` | margin P1-02 |
| S9 | 系列导航 / 画廊单图元数据 | 如需端上展示，先由 margin 导出层加性下发字段 | margin P2-03 / P2-04 |
| S10 | 浅色方格纸纹理 | margin `332f2ac` 的 24px 方格纸端上未同步（`src/app.scss:22-33` 仍是 100rpx accent 网格），是否跟随由用户定 | margin `332f2ac` |
| S11 | 全量渲染页面的增长性切片 | 归档 83 篇、标签 67 个目前没问题，文章数超过 150 后再做（首页已切片） | 本轮 |

---

## 3. margin 审计优化与 ai-usage 页面的同步评估

### 3.1 ai-usage 页面：不建议现在同步

**它是什么**：margin 站点 2026-11 新增的页面，由 `src/pages/ai-usage.astro`、`src/utils/aiUsage.ts`、`src/components/AiUsageHeatmap.astro` 和数据文件 `src/data/ai-usage.json` 组成。数据是手动维护的快照（`AiUsageSnapshot`：totals / meta / 364 天热力格 / sources / models / series），入口在 projects 页的一张卡片。

**与 margin-app 的关系**：这份数据**不在 `/api/v1` 导出层**（13 个端点都不含），也没有列进 `site.json.nav`。端上零后端、全只读，没有端点就无从消费。

**结论**：页面本身列为**建议级可选**，现在不同步。理由有三：

1. 需要新端点，等于一次跨两个仓库的契约加性变更（api-contract、types、决策记档，加上 margin 侧导出层实现与发布），成本与收益不匹配。
2. 数据价值偏个人记录，与「阅读端」的定位关系较弱。
3. 站点侧这份数据本身仍是手动快照，口径还没稳定，现在跟进容易返工。

**如果以后要做，最小形态**：margin 导出层加 `/api/v1/ai-usage.json`（加性可选端点，schemaVersion 保持 1，预算 ≤16KB，只导 totals 与按月聚合，不导 364 天明细），端上在 pagesB 加一页，复用 stats 页已有的热力图实现，入口放在「我的」或统计页。

**该页面背后值得同步的做法**：快照在落盘前先做形状校验（`isValidSnapshot`）——这一点对应到端上就是 S3；它的「先写临时文件再改名」的原子写思路，对应端上的 L1（LRU 读-改-写串行化）。「构建期回源缓存」在端上没有对应物，不适用。

### 3.2 margin 审计项逐项对照

margin 的审计（P0 ×12、P1 ×11、P2）已全部完成。逐项判断是否需要同步到端上：

| margin 审计项 | margin 侧状态 | margin-app 对应物 | 是否同步 | 说明 |
| --- | --- | --- | --- | --- |
| C1 / C2 导出管线正文丢段、词高亮丢失 | 已修（P0-04） | 只消费产物 | 否 | 线上产物是修复后的构建，本轮 83 篇核对未见异常 |
| H11 导出管线契约一致性（7 项） | 已修（P0-05） | 文档预算没跟上（titles 48 → 64KB） | **是 → M10** | 生产方改了预算，端上文档未同步 |
| H7 暗色 featured / gallery 语义色 | 已修（P0-10） | `tokens.css` 仍是旧值 | **是 → M1** | 影响对比度与视觉一致性 |
| M5 主题切换与内部状态脱节 | 已修（P1-03） | NavBar 切换不落偏好 | **是 → M7** | 同一类问题 |
| P1-09 CI 版本统一、依赖审计收口、格式漂移 | 已修 | CI 失效、138 条漏洞 | **是 → H1 / M8 / S1** | |
| P1-10 文档与过期注释全量同步 | 已修 | 文档与注释漂移 | **是 → M10 / L17** | |
| P1-11 单测 + 构建产物契约巡检 | 已修 | 没有 dist 巡检 | **是 → S2**，连带 S4 / S5 | |
| P1-02 运行时性能与无障碍 | 已修 | 图标按钮缺 `aria-label` | 部分 → S8 | 性能侧端上无对应问题 |
| P2-03 文章系列导航 | 已上线 | 契约未下发 `series` | 可选 → S9 | 需 margin 导出层先加字段 |
| P2-04 画廊单图元数据 | 已上线 | 契约未下发 | 可选 → S9 | 同上 |
| P2-06 友链健康巡检 | 已上线 | 头像加载失败无兜底 | 部分 → L16 | 端上只需补 `onError` |
| `332f2ac` 浅色方格纸纹理 | 已上线 | 未同步 | 可选 → S10 | 视觉基准漂移，由用户定 |
| `d990b77` 主题感知调色板 | 已上线 | 未同步 | 是 → M1 | 即 H7 |
| P2-05 GIF 迁移 mp4 | 评估后不实施 | — | 否 | |
| 其余（View Transitions、Lightbox、Giscus、JSON-LD、键盘快捷键、外部 API 等） | 已修 | 站点运行时特有 | 否 | 端上没有对应物 |

**汇总**：需要同步的是 M1、M7、M10、H1、M8、S1、S2 这 7 项（已全部收录在上文清单里）；可选的是 S8、S9、S10；其余不适用。

---

## 4. 未发现问题的类别

按要求对每个审计维度给出明确结论。以下方面经逐项排查**未发现问题**：

| 方面 | 结论 | 依据 |
| --- | --- | --- |
| 安全与隐私 | **未发现问题** | 正文经 React 子节点渲染，无 HTML 注入面；仓库与工作流无密钥；工作流权限最小化（`ci` 无提权，`release` 仅 `contents: write`）；隐私指引的声明项未发现少于代码实际调用的情况（相册权限属多声明，文档说明文字过期见 §5）；全只读，无数据写入通道 |
| WXSS / 端上原语硬约束 | **未发现问题** | 全量扫描 scss 与 custom-tab-bar：`@supports`、`color-mix()`、空格斜杠 rgba、`*` 通配、hover 变体、custom-tab-bar 的 `var(` 全部 0 命中；表格为 flex 等分；横滚为 `ScrollView` |
| 类型与静态检查 | **未发现问题** | `tsc --noEmit`（strict）0 错，eslint 0 输出 |
| 单测基线 | **未发现问题** | 20 文件 191 例全过（覆盖缺口是另一回事，见 §6） |
| 包体预算 | **未发现问题** | 主包 533.0KB，占红线 34.7%；三分包合计 746.1KB |
| 线上契约一致性 | **未发现问题** | 13 端点与 83 篇逐字段核对，端上类型与线上形状一致；schemaVersion 全为 1；AssetRef 全为 webp 且 alt 齐全；代码色表与 `token.c` 完全对应（文档层面的漂移见 M10） |
| 存储占用 | **未发现问题** | 全量正文 1.37MB，远低于 4MB 预算；单篇最大 61.7KB，低于 1MB 落盘上限 |
| 性能 | **当前规模下未发现硬瓶颈** | 冷启动并发（D50）、`BlockRenderer` 的 memo、代码块分片（最长 125 行）均已落地；增长性风险只有 M4 与 S11 |
| 纯函数健壮性 | **未发现问题** | search / stats / momentMonths / date 等纯函数不改入参 |
| 自托管媒体同源校验 | **未发现问题** | `selfHostedVideoSrc` 只放行站内相对路径与同域绝对地址 |
| 结构合理性（整体） | **未发现问题** | `services/` 零 Taro 依赖、hooks / utils / components / pages 分层清晰；局部问题见 L4、L11 |

---

## 5. 文档、契约与注释同步缺口

| 文档 | 位置 | 现状 | 应为 |
| --- | --- | --- | --- |
| `docs/api-contract.md` | `:41` | titles 预算 ≤48KB | 64KB（线上 52.4KB） |
| | `:26`、`:32`、`:174` | 按 74 篇描述 | 83 篇，或改为不写死数量 |
| | `:20` | 断言不得出现 `https://baiwumm.com/` | 实际基址带 www |
| | §3.3 | Manifest 无 `codeColors` | 补上（线上 38 条） |
| | `:273-274` | `snapshot` 是离线兜底 | 与实现对齐（见 M6） |
| `AGENTS.md` | `:45` | 本机路径写反 | 按实际改写 |
| `docs/requirements.md` | `:8`、`:23`、`:341`、`:458` | 同上；62 个标签 | 67 个，或改为动态口径 |
| `docs/compliance.md` | `:89-90`、`:97-114` | 以 `saveImageToPhotosAlbum` 作为相册权限的由来 | 代码已改用长按系统菜单 |
| | `:166`、`:173` | 「联系博主」页说明与「不写死邮箱」 | 页面已上线；邮箱实际被写死（见 L12） |
| `docs/decisions.md` | D23 | 暗色语义色覆盖的取舍 | 同步 M1 时追加新行 |
| | D41 | 语料最宽 4 列 | 已出现 5 列 |
| 代码注释 | 见 L17 | 多处过期 | 随各项修复顺带更新 |

---

## 6. 依赖、CI 与测试覆盖评估

### 6.1 依赖

详见 M8。补充两点：本机 registry 为 npmmirror，没有 audit 端点，`pnpm audit` 需要显式指定 npm 官方源才能跑；CI 的 registry 是官方源，可以直接加 audit 步骤。

### 6.2 CI 与仓库治理

- `ci.yml` 失效（H1）；没有 `timeout-minutes` 与 `concurrency`（`release.yml` 有）。
- 没有 `pnpm audit` 步骤、没有 Dependabot 配置、没有 `SECURITY.md`。
- main 分支没有保护规则。注意：若要加分支保护，`release.yml` 目前用 `GITHUB_TOKEN` 推送发版提交，需要先换成 PAT——margin 侧已改用 `RELEASE_TOKEN`。
- 仓库无 ruleset，这一点的反面是默认 workflow 权限为只读，属良好实践。

### 6.3 测试覆盖

**覆盖较好的**：纯函数（search、date、stats、momentMonths、prefs、aboutData、code-tokens）、缓存三态（`first-screen.test.ts`）、请求层（`request.test.ts`）、manifest 流程。

**覆盖缺口**：

1. 测试环境遮蔽——`process.env.VITEST` 让失败路径只在 node 下成立（H2 的根因之一）。
2. 组件交互层基本没有测试：InlineText、LinkCard、BlockRenderer、MusicBlock、各页面的状态机。
3. 数据层的并发与口径：LRU 并发、字节口径、备忘与 buildId 的关系。
4. routes ↔ app.config 一致性、WXSS 硬约束——本轮靠临时脚本。
5. `useManifest` 与 `useCollectionData` 的失败路径。
6. 没有产物层巡检（`dist` 内容断言）。

---

## 7. 优先级总览

| 优先级 | 条目 | 一句话 |
| --- | --- | --- |
| **P0 必须修复** | H1 | 恢复 CI 门禁（一行） |
| | H2 | 清除 `process.env` 残留，bootstrap 收尾必达 |
| | H3 | 行内链接接线（527 处） |
| | H4 | 分享直达的返回兜底 |
| **P1 建议修复** | M3 | 加载失败态补齐 |
| | M1 | 语义色同步站点 |
| | M2 | 正文自托管视频内嵌播放 |
| | M4 + L5 | 搜索结果上限、防抖、terms 状态机 |
| | M5 | 正文图占位比例 |
| | M7 | 主题状态单一化 |
| | M9 | unknown 横幅降噪 |
| | M8 | 依赖卫生（三小步） |
| | M10 | 契约文档与类型对齐 |
| | M6 + L1–L4 | 数据层评审单元（冻结面） |
| **P2 可选增强** | S2、S1 | 产物巡检、治理对齐 |
| | S3、S4、S5 | 测试补齐 |
| | L6–L17 | 低风险清理批次 |
| | S6 | ai-usage 页面（需拍板） |
| | S7–S11 | 其他增强 |

**跨仓库事项**（需在 margin 侧处理，端上无法独立解决）：unknown 纯标签的根治（导出层）、字体切片的响应头、失效的友链头像、ai-usage 端点与 `series` 字段（如决定要做）。

具体的执行顺序、依赖关系与逐项勾选清单见 [audit-dev-plan.md](./audit-dev-plan.md)。
