# 测试与开发门禁（testing.md）

> 测试不是覆盖率竞赛：给每项工作定下**可判错的完成标准**，用少量高价值测试兜住关键路径与契约红线，再让机器门禁拦截每次退化。

## 1. 两层门禁

### 1.1 行为门禁（Agent 与开发者）

每次改动完成前，自己对照下面清单，全部能勾选才算「完成」，不能只以「代码写好了」宣布收工：

- [ ] 本次需求点能在 `docs/requirements.md` 或 `docs/ui-spec.md` 里找到依据（新需求已先回写文档）。
- [ ] 没有触碰 `docs/requirements.md` §4「明确不做」清单，没有顺手重构无关文件。
- [ ] 改动涉及的 `AGENTS.md` 路由表对应文档已读过。
- [ ] 涉及颜色 / 间距 / 圆角 / 阴影 / 动效的代码全部来自 token，无裸 hex、无 `transition: all`、无布局属性动画。
- [ ] 客户端脚本用 `onPageLoad` + `signal` 管理监听，无裸 `astro:page-load` 重复注册。
- [ ] `pnpm verify` 全绿（`lint` → `format:check` → `test` → `build` → `test:dist`）。
- [ ] UI 改动在本地构建预览里人工核对了 light / dark 双主题与 `1440px` / `390px` 两种视口。

### 1.2 机器门禁

`pnpm verify` 是**完整代码阶段**（当前，roadmap M5 起）的总门禁命令（CI 与提交前都跑这一条链路）；当前里程碑与验收点见 [roadmap.md](roadmap.md) §1 与 §3，验收口径见 [requirements.md](requirements.md) §9 完整代码阶段验收。**纯文档阶段**（仓库无 `package.json`）按 [release.md](release.md) §1 的文档格式与相对链接检查验收。

| 顺序 | 命令                | 校验内容                                                                                                       | 失败即阻断 |
| ---- | ------------------- | -------------------------------------------------------------------------------------------------------------- | ---------- |
| 1    | `pnpm lint`         | ESLint（含 Astro 规则与 `no-console`）                                                                         | 是         |
| 2    | `pnpm format:check` | Prettier（含 `.astro` 与 Tailwind 类排序）                                                                     | 是         |
| 3    | `pnpm test`         | `node --test` 纯逻辑单元测试（无需先构建）                                                                     | 是         |
| 4    | `pnpm build`        | `clean-search` → `astro check`（类型即红）→ `astro build` → `prune-assets` → Pagefind → 拷回 `public/pagefind` | 是         |
| 5    | `pnpm test:dist`    | 对 `dist/` 的产物契约测试                                                                                      | 是         |

### CI 中的构建模式（防止「无密钥静默上线」）

CI（`.github/workflows/ci.yml`）的 `verify` job（显示名 `Lint & Build`）按事件分支区分模式，**只有 push 到 `main` 且预检全绿时产出的产物才允许进入 `deploy-edgeone` 发布 job**（PR 与 `refactor/design` 等其它分支产物绝不部署）：

| 触发事件                                           | 构建与检查速览                                                       | 产物部署 |
| -------------------------------------------------- | -------------------------------------------------------------------- | -------- |
| PR / fork 或非 `main` push（含 `refactor/design`） | `lint` / `format:check` / `test` → 无密钥 `pnpm build` → `test:dist` | **否**   |
| `push` 到 `main`                                   | 前置三项检查 → `infisical run` 包裹 `pnpm build` → `test:dist`       | **是**   |

两种模式的完整命令与原因：

- **pull_request（含 fork / Dependabot）或 push 到非 main 分支（含 refactor/design）**（产物部署：否）：构建方式：先跑 `lint` / `format:check` / `test`，再直接跑 `pnpm build`（**不注入任何密钥**）→ `pnpm test:dist`。
  - 原因：非 `main` 构建只验证代码可编译；无密钥时社交入口与 Giscus 按降级规则隐藏，构建仍须通过；M8 起本分支含 workflow 文件，推送只跑无密钥校验，不进入部署；release workflow 只在 `main` 上手动触发。
- **push 到 main**（产物部署：是）：构建方式：先跑 `lint` / `format:check` / `test`；构建步骤设置 `INFISICAL_TOKEN: ${{ secrets.INFISICAL_SERVICE_TOKEN }}` 并执行 `unset GITHUB_TOKEN` 后运行 **`npx --yes @infisical/cli@0.45.19 run --env prod --projectId e4fc7f27-9bcc-4e48-b0a2-bcc236c40ab3 -- pnpm build`**，随后 `pnpm test:dist`。
  - 原因：只设 `INFISICAL_TOKEN` 再跑裸 `pnpm build` 是不会把 Infisical 里的 `PUBLIC_*` 注入进进程环境的（那只是 CLI 自身的认证令牌）——**必须用 `infisical run ... -- pnpm build` 包裹构建命令**。

- `npx --yes @infisical/cli@0.45.19` 的版本号锁定 `0.45.19`：该版本已验证能识别 `INFISICAL_TOKEN` 环境变量（`0.46+` 的 profile 机制有行为差异，不要盲目升级）。
- `unset GITHUB_TOKEN` 必须在 `infisical run` 之前执行，避免 Actions 内置 `GITHUB_TOKEN` 抢先覆盖了 Infisical 里为构建准备的 `GITHUB_TOKEN`（用于更高额度的 GitHub API 拉取）。
- `release.yml` 的预检同样跑 `lint` / `format:check` / `test` / `test:dist`，其 `build` 也必须用上面的 `infisical run --env prod ... -- pnpm build` 方式执行（并配 `INFISICAL_SERVICE_TOKEN`），确保发版前验证的就是带完整 `PUBLIC_*` 的生产产物。
- PR 与非 `main` push 的 `dist` 只在 `verify` job 内部完成 `test:dist` 校验，或作为不进入部署 job 的检查产物保存；只有 `main` push 的 `dist` 才通过 `actions/upload-artifact`（名称如 `site`）传给部署 job（`dist` 里先复制好剥掉 `outputDirectory` 的 `edgeone.json`）。
- `deploy-edgeone` job 的 `if` 条件必须显式写出 `github.event_name == 'push' && github.ref == 'refs/heads/main'`（不能只靠「平时只在 main 触发 workflow」的口头约定），且 `MAKERS_API_TOKEN` 只出现在该 job 的环境变量中，绝不注入 `verify` job。

### 测试运行环境约定

`pnpm test` 固定为 `node --test --experimental-strip-types "tests/unit/**/*.test.ts"`，要求 Node `>=24`（原生 type stripping）。被测的 `src/lib/**` 文件只允许使用可被类型擦除的 TS 语法（interface / type / `as` 断言 / 泛型），**不使用 `enum` 或参数属性 `constructor(private x)`**（这类语法需要真正转译而非擦除）；相对 import 显式写 `.ts` 扩展名。

本地提交前门禁按 [release.md](release.md) §1 执行：完整代码阶段（当前，M5 起）统一跑 `pnpm verify`（仅改文档跑 `pnpm lint && pnpm format:check`；本机配好 Infisical 时也可用 `pnpm build:secrets` 验证带密钥构建）。

## 2. 单元测试范围（`tests/unit/`）

使用 Node 内置 `node:test` + `node:assert/strict`，通过 TS 直接执行（Node 24 原生 type stripping 或轻量注册器，零额外测试框架依赖）。**优先测试 `src/lib/` 下的纯函数**——它们不依赖 DOM 或 Astro 运行时，跑得快、边界好断言：

1. **内容与 slug**（`src/lib/content/`）：
   - `filterPosts`：`draft: true` 在 dev 与生产都隐藏；生产环境下 `now > pubDatetime - SITE.scheduledPostMargin` 时可见（默认提前 15 分钟可见），`pubDatetime > now + SITE.scheduledPostMargin` 时隐藏；站点排序 `modDatetime ?? pubDatetime` 始终生效，导出排序 `pubDatetime` 仅在 `weappApi` 契约保留时校验。
   - `slug.ts` / `paths.ts`：拉丁字符转小写连字符、中文保留原字并编码正确、URL 路径与导出 URL 同源一致。
   - `readingTime.ts`：正文中的 Markdown 链接只保留其链接文本计入字数（带捕获组替换，禁止把正文误替换为字面量 `$1`），中英文混排字数合理。
   - `toc.ts`：正确剔除 Markdown `## Table of contents` 标记与代码块内 `#` 注释，提取真实标题层级。
2. **Markdown 指令解析**（`src/lib/markdown/`，只测仍保留的指令）：被保留的 `parseMusic` / `parseVideo` / `parseLinkCard` 对合法参数、缺参数、空字符串、嵌套花括号的行为符合预期；`weappApi` 保留时导出层 Block AST 解析与页面指令共用同一解析器，结果一致。被删减指令的解析器测试一并删除。
3. **小程序导出层**（`src/lib/export/`，仅 `weappApi` 契约保留时；整组废弃契约时删除本组测试）：
   - Envelope 含 `schemaVersion: 1` 与 `buildId` / `generatedAt`。
   - 图片 `TIERS` ⊆ `astro.config.ts` 的 `image.breakpoints`（防止导出变体落不到产物上）。
   - `site.json` 的强调色解析函数：对当前 `tokens.css` 解析出 `--accent` 浅色与深色两值（必须与文件中声明的 hex 一致，不允许回落到兜底蓝色常量）；并针对「输入文本中前面存在同名前缀变量（如 `--accent-soft`）」的用例验证正则锚点只匹配 `--accent` 本身。
   - `search.ts` 的 bigram 分词与拼音 key 规范化（去标点、小写、多音字有固定口径）。
   - 裸域与协议相对 URL 检查器 `assertUrls`：对含 `https://baiwumm.com/` 或 `src="//_astro/..."` 的字符串必须抛错。
   - 站内子模块删减但契约保留时：对应空集合端点返回合法空数组且 `manifest.counts` / `resources` 一致（见 `api-contract.md` §1 第 4 条）。
4. **评论标题口径**（`src/lib/comments/giscus.ts`，仅评论模块保留时）：`normalizePathname` 与 `toTitleKey` 对 `/`、`/p/a`、`/p/a/`、带多级子路径的输入输出符合「页面带尾斜杠、JSON 键无尾斜杠」的规则。

写测试方式：改动 `src/lib/` 纯函数时**先写或补一个会失败的测试**，再改实现让它通过；修 bug 时必须附带一条能复现该 bug 的回归测试。

## 3. 产物契约测试（`tests/dist/`）

`pnpm test:dist` 直接读构建后的 `dist/` 目录（要求先跑 `pnpm build`），断言文件真实存在且内容符合契约。下列为默认全量基线的断言，按 [roadmap.md](roadmap.md) 的里程碑增量加入（M5 已落路由存在 / 死链 / canonical / sitemap / Pagefind / 首页 JS 预算 / `/search` noindex，M6 追加 RSS / robots / OG / version / 404 与内容声明断言，M7 追加 comment-titles、Giscus 引用一致性与主题 CSS 产物断言，之后每个里程碑追加自己的产物断言）；删减模块时必须同步删除已失效断言、补上「被删路由 HTML 不存在」的断言（`requirements.md` §6.2 规则）：

- **13 个 `/api/v1/*.json` 文件全部存在**（仅 `weappApi` 契约保留时；子模块删减但契约保留时，对应集合端点断言为合法空数组 `[]` 而非缺文件），外层 Envelope 结构与 `schemaVersion === 1` 正确，`buildId` 非空。
- **体积预算**：每个导出 `.json` 文件大小 ≤ `400KB`（`search/titles.json` ≤ `64KB`）；逐篇读取详情检查 `JSON.stringify(data)` 字节数 ≤ `200KB`；超限即测试失败（`weappApi` 废弃时随整组导出断言移除）。
- **URL 断言**：递归扫描所有导出 JSON 文本，不得出现 `https://baiwumm.com`（必须 `www.baiwumm.com`）或 `"//_astro/`（`weappApi` 保留时）。
- **排序与计数一致**：`posts/index.json` 数量与站点非草稿非定时文章数一致，且严格按 `pubDatetime` 降序；`manifest.json` 的 `counts` 与对应端点实际条数一致（`weappApi` 保留时）。
- **OG 与页面文件**：`/og.png`、每篇非 draft 文章的 `index.html` 与 `index.png`（frontmatter 自定义 `ogImage` 的文章直接引用该图、不生成 `index.png`）、每个标签的 `og.png` 存在；每个页面 `<link rel="canonical">` 指向 `https://www.baiwumm.com/...`（带尾斜杠）；`/404.html` 存在且 `noindex, follow`、不在 sitemap，`/disclaimer/` 存在且在 sitemap；非 noindex 页面的 `og:image` 指向产物中真实存在的文件；若删减标签页，标签 OG 文件断言同步移除并断言 `/tags/...` HTML 不存在。
- **订阅、爬虫与版本**：`/rss.xml` 存在且含 `xml-stylesheet` 引用、条目数等于可见文章数且每条链接带尾斜杠与 `www` 域；`/robots.txt` 存在且含 `Sitemap` 行；`/version.json` 的 `version` 等于根 `package.json` 的 `version`。
- **搜索索引**：`dist/pagefind/pagefind.js` 与至少一个 `index/` 分片存在（仅网页 Pagefind 搜索模块保留时；删减 Pagefind 后断言 `/search` HTML 不存在）。

## 4. 关键路径走查（无重型 E2E 框架的个人项目方案）

不引入 Playwright / Cypress 重依赖；用两条零依赖手段做关键路径验证：

1. **构建产物链接完整性**（纳入 `test:dist`）：扫描 `dist/**/*.html` 中的站内 `href` / `src`（以 `/` 开头且非外链锚点），检查对应文件在 `dist/` 中存在（找不到映射到 404 的链接直接报错）——防止重构后内部链接悄悄 404。
2. **人工浏览器走查清单**（每次大版本或视觉改动前在本地 `pnpm preview` 上过一遍）：
   - 首页 → 点精选或最新文章 → 进文章页 → 看页边栏目录高亮与平滑滚动 → 复制代码块看到「已复制」停留约 `1.6s` → 点击图片开灯箱并 Esc 关闭 → 点上下篇切换 → 打开评论区（若配了 Giscus 环境变量）。
   - `⌘K` / `Ctrl+K` 打开搜索弹窗 → 输入关键词出结果 → 键盘 `↓` + `Enter` 打开文章 → 再按 `Ctrl+K` 关闭时焦点回到搜索按钮；Tab 在弹窗内循环不跑出背景。
   - 打开 `/search/` → 输入中文关键词出结果并高亮 `<mark>` → 点「加载更多结果」→ 刷新带 `?q=` 的地址自动回填；`/` 聚焦输入框、`↑↓` 在结果间移动焦点、`Esc` 清空；dev 未构建索引时弹窗与 `/search/` 显示提示文案。
   - 主题按钮在浅色 / 深色 / 跟随系统间切换 → 刷新页面无主题闪烁 → 跨页跳转后主题与 Giscus 背景不闪变。
   - DevTools 渲染面板勾选 **Emulate CSS media feature `prefers-reduced-motion`**：刷新后全站无位移 / 缩放动画、点击返回顶部瞬间落位、页面切换无淡入位移动画。
   - 设备模拟切到 `390×844`（iPhone 尺寸，touch 模式）：打开汉堡菜单能开关、按 Esc 或点遮罩关闭；点击文章卡片跳转后返回，卡片上没有残留 hover 位移；整页无横向滚动条。
   - 窄窗口 `768px` / 宽屏 `1920px`：版心宽度不超过 `68ch`，桌面页边栏不挤压正文。
   - 浏览器直接打开 `/rss.xml` 查看 XSL 页浅色 / 深色渲染；访问 `/404` 核对居中构图与三个按钮（回首页 / 搜索打开弹窗 / 全部文章）；访问 `/disclaimer/` 核对内容声明排版。
