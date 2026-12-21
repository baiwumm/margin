# 贡献指南

Margin 小程序（margin-app）是 [Margin 博客](https://www.baiwumm.com/) 的微信小程序阅读端：
Taro 4 + React 18 + TypeScript strict。数据全部来自站点构建期导出的静态 JSON，**端上零后端、全只读**。
源码随 margin 主仓维护于 `apps/weapp/`（2026-12-21 自独立仓库并入），以下命令均在该目录内执行。

## 先读这几份

| 你想做的事 | 先读 |
| --- | --- |
| 了解整体架构 / 页面清单 | [`docs/requirements.md`](docs/requirements.md) |
| 改数据层或对接新字段 | [`docs/api-contract.md`](docs/api-contract.md)（契约冻结） |
| 改样式 / 视觉 | [`docs/design.md`](docs/design.md)（含 WXSS 硬约束） |
| 查历史决策口径 | [`docs/decisions.md`](docs/decisions.md)（只追加） |
| 工具链怪癖（IDE / 自动化 / 量测） | [`docs/toolchain-quirks.md`](docs/toolchain-quirks.md) |

## 开发流程

```bash
pnpm install
pnpm dev:weapp      # 监听构建（产物落 dist/，微信开发者工具指向它）
```

提交前必须四闸门全绿（CI 也是这套）：

```bash
pnpm build:weapp
pnpm test
npx eslint src/ config/ test/
npx tsc --noEmit
pnpm test:dist      # 产物自洽巡检（包体 / 页面闭环 / 禁用模式）
```

## 提交与 PR 约定

- **一个功能单元 = 一个 commit**，标题沿用 `type(weapp): 中文描述（D 编号）`（并入 margin 主仓后带 scope，便于 CHANGELOG 区分两端）。
- 改变现行口径、推翻既有决策、回滚前一轮实现时，**先在 `docs/decisions.md` 表尾追加一条 D 记录再动代码**；该文件只追加、不回改既有行。
- 人为操作（推送、发版、站点部署）由维护者执行，PR 里不必包含这些步骤。
- 涉及 `src/services/`（已验收数据层）的改动必须带缓存三态回归测试：无缓存 / 命中 / buildId 变更驱逐。

## 不要做的事

- 不要手改 `src/assets/`（由 `node scripts/gen-assets.mjs` 生成）与 `dist/`（构建产物）。
- 不要引入 `@supports`、`color-mix()`、空格斜杠写法 rgba、`*` 通配、`:hover` 变体（WXSS 硬约束，`pnpm test` 有单测拦截）。
- 不要在 custom-tab-bar 的 WXSS 里用 CSS 变量（该组件内不可达）。
- 不要破坏契约：`docs/api-contract.md` 与 `src/types/` 逐字段对齐，只允许**加性可选字段**，`schemaVersion` 保持 1。

## 报告问题

- 安全问题请**不要**开公开 issue，按 [`SECURITY.md`](../../SECURITY.md) 私密报告。
- 功能缺陷 / 建议用 margin 主仓的 issue 模板（「小程序缺陷」「小程序功能建议」）提交，附上微信版本、基础库版本、机型与复现步骤。
