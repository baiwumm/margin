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

## 导出层 / 跨仓库影响

- [ ] 未改动 `/api/v1` 导出层
- [ ] 改动了导出层 → 只做**加性可选**字段（`schemaVersion` 保持 1），并已在
      margin-app 的 `docs/api-contract.md` 同步登记
- [ ] 改动了排序口径 / 图片档位等耦合点 → 已对照 `docs/development.md`「关联项目」评估

## 内容改动（如适用）

- [ ] frontmatter 字段符合 `docs/content.md`
- [ ] 图片已按目录约定放置（构建期自动优化）
