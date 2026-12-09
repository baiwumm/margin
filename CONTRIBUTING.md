# 贡献指南

Margin 是个人技术博客 + 图片画廊（Astro 7 + Tailwind CSS 4，纯静态生成）。
本仓库同时是 **margin-app**（微信小程序阅读端）的内容与契约来源：站点构建期把内容导出成
`/api/v1/**` 静态 JSON，小程序只读消费。

## 先读这几份

| 你想做的事 | 先读 |
| --- | --- |
| 改内容 / 加文章、画廊、瞬间 | [`docs/content.md`](docs/content.md)（frontmatter 字段与目录结构） |
| 改页面 / 组件 / 样式 | [`docs/ui-guidelines.md`](docs/ui-guidelines.md) |
| 动导出层（`src/pages/api/v1/**`） | [`docs/development.md`](docs/development.md) 的「关联项目」一节——契约文件在 margin-app 仓内 `docs/api-contract.md` |
| 发布流程 | [`docs/release.md`](docs/release.md) |
| 踩过的坑 | [`docs/pitfalls.md`](docs/pitfalls.md) |

## 开发流程

```bash
pnpm install
pnpm dev          # 需要环境变量：pnpm dev:secrets（Infisical）
```

提交前请跑：

```bash
pnpm lint
pnpm format:check
pnpm test
npx astro check
```

`pnpm build` 会额外跑 `astro check` + 资源裁剪 + Pagefind 索引，耗时较长，CI 会跑。

## 提交与 PR 约定

- 一个功能单元 = 一个 commit，标题用 `type(scope): 中文描述`。
- **改导出层字段时**：只能做**加性可选**变更（`schemaVersion` 保持 1），并在
  margin-app 的 `docs/api-contract.md` 同步登记；破坏性变更需走 `/api/v2` 并存流程。
- 跨仓库影响要先评估：`docs/development.md` 记录了 margin-app 与本仓的耦合点（列表排序口径、
  导出字段、图片档位等），改任一侧都要对照。

## 不要做的事

- 不要手改 `dist/`、`public/pagefind/`（构建产物）。
- 不要往导出 JSON 里塞相对路径凭空拼的 URL（`assertUrls` 会在构建期拦）。
- 不要让构建期回源联网（导出层是纯离线查表，`fetchTdk` / `cachedTrack` 同口径）。

## 报告问题

安全问题请**不要**开公开 issue，按 [`SECURITY.md`](SECURITY.md) 私密报告。
