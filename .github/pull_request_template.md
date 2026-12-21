## 这个 PR 做了什么

<!-- 一句话说清改动与动机；关联 issue 用 Closes #NN -->

## 类型

- [ ] fix（缺陷修复）
- [ ] feat（新能力）
- [ ] refactor / style（无行为变化）
- [ ] build / chore（依赖、工具链、CI）
- [ ] content（文章 / 画廊 / 瞬间内容）
- [ ] docs

## 自检

- [ ] `pnpm lint`
- [ ] `pnpm format:check`
- [ ] `pnpm test`
- [ ] `npx astro check`
- [ ] 涉及构建产物时跑过 `pnpm build`（astro check + 资源裁剪 + Pagefind）
- [ ] 涉及 `apps/weapp/**`：已在其目录内跑五道检查（lint / typecheck / test / build:weapp / test:dist）

## 导出层 / 小程序端影响

- [ ] 未改动 `/api/v1` 导出层
- [ ] 改动了导出层 → 只做**加性可选**字段（`schemaVersion` 保持 1），并已在
      `apps/weapp/docs/api-contract.md` 同步登记
- [ ] 改动了排序口径 / 图片档位等耦合点 → 已对照 `docs/development.md`「关联项目」评估

## 小程序端改动（如适用）

- [ ] 未涉及 `apps/weapp/**`
- [ ] 改变现行口径 / 推翻既有决策 → 已在 `apps/weapp/docs/decisions.md` 表尾追加 D 记录（只追加、不回改）
- [ ] 改动 `src/services/`（已验收数据层）→ 已带缓存三态回归（无缓存 / 命中 / buildId 变更驱逐）
- [ ] 契约或 `src/types/` → 只做加性可选字段（`schemaVersion` 保持 1），`docs/api-contract.md` 已同步
- [ ] 未引入 `@supports` / `color-mix()` / 空格斜杠 rgba / `*` 通配 / `:hover` 变体；custom-tab-bar 的 WXSS 未使用 CSS 变量
- [ ] 需要真机验证的改动已在描述里写明判据（模拟器绿 ≠ 真机绿）

## 内容改动（如适用）

- [ ] frontmatter 字段符合 `docs/content.md`
- [ ] 图片已按目录约定放置（构建期自动优化）
