## 这个 PR 做了什么

<!-- 一句话说清改动与动机；关联 issue 用 Closes #NN -->

## 类型

- [ ] fix（缺陷修复）
- [ ] feat（新能力）
- [ ] refactor / perf（无行为变化）
- [ ] build / chore（依赖、工具链、CI）
- [ ] docs

## 自检（合入前必须全绿）

- [ ] `pnpm build:weapp`
- [ ] `pnpm test`
- [ ] `npx eslint src/ config/ test/`
- [ ] `npx tsc --noEmit`
- [ ] `pnpm test:dist`

## 口径与冻结面

- [ ] 若**改变了现行口径 / 推翻既有决策 / 回滚前一轮实现** → 已在 `docs/decisions.md` 表尾追加 D 记录（只追加、不回改）
- [ ] 若改动 `src/services/`（已验收数据层）→ 已带缓存三态回归（无缓存 / 命中 / buildId 变更驱逐）
- [ ] 若改动契约或 `src/types/` → 只做加性可选字段，`schemaVersion` 保持 1，且 `docs/api-contract.md` 已同步

## 端上原语检查

- [ ] 未引入 `@supports` / `color-mix()` / 空格斜杠 rgba / `*` 通配 / `:hover` 变体
- [ ] custom-tab-bar 的 WXSS 未使用 CSS 变量（关键视觉走 tsx 内联）
- [ ] 横向滚动用 `ScrollView scrollX`；`<scroll-view>` 本体不写 padding

## 真机验证

<!-- 本次是否需要在真机上看？列出一两条具体判据，避免「模拟器绿」误判 -->

- 模拟器：
- 真机（如涉及）： 
