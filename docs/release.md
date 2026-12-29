# 提交与发版规范

> 本文是 Margin 项目 AI 协作文档之一，总纲与核心原则见根目录 [AGENTS.md](../AGENTS.md)。
> 涉及提交信息与发版流程；提交代码或执行发版前必读。

# 提交规则

- 提交信息使用 Conventional Commits 格式（与根 `cz.yaml` 的 commitizen 约定一致）：`类型: 描述`，类型如 `feat` / `fix` / `docs` / `refactor` / `style` / `chore` 等。
- **提交描述以中文优先**：用简洁中文一句话说明改动，例如 `fix: 修复搜索弹窗在移动端无法关闭的问题`。
- 有明确作用域时写 `类型(scope): 描述`（如 `docs(agents): ...`），无作用域时省略。
- 一次提交只包含一个逻辑改动，不把无关改动混入同一提交。
- 提交信息会被 release-it 按 Conventional Commits 自动分组进 CHANGELOG 与 GitHub Release（分组标题见 `.release-it.json`），请认真填写：发布说明由插件按提交记录生成，不人工撰写。
- **AI 参与的提交还必须遵守根 [AGENTS.md](../AGENTS.md) 的「提交规范」**：按 `ai-commit-trailer` skill 添加 `Co-authored-by` 与 `Assisted-by` trailer，并用 `normalize.mjs check` 自检；纯人工改动不加。

## 推送纪律

- **`git push` 必须等用户指令**：push main 会直接触发 GitHub Actions 构建并直传 EdgeOne Makers 发布线上（2026-12-29 迁移，平台侧零构建、不再消耗构建额度）；AI 协作时本地可以自由 commit，但 push 即发布，不要在无指令的情况下推送，也不要为“验证一下”而排空提交或试发版。
- 需要验证发版流程时，先说明会产生什么（新 tag / Release / 一次部署），等用户确认再执行。

# 发版流程（一键，全自动）

## 前置条件（只需配一次）

- 仓库 secret **`RELEASE_TOKEN`**：fine-grained PAT，Resource owner = 个人账号，Repository access = Only select repositories → `baiwumm/margin`，权限仅 `Contents: Read and write`（`Metadata: Read-only` 自动附带），有效期 **No expiration**。
- **为何必须用它**：main 的 ruleset「main protection」要求 `Lint & Build` + `check` 两个必需检查，绕过名单只有 Repository admin；`GITHUB_TOKEN` 的身份是 github-actions 集成、不在名单内，直推 main 会被 `GH013` 拒绝。个人仓库的 ruleset 又拒绝把 Actions 集成加进 `bypass_actors`（API 返回 `422 Actor GitHub Actions integration must be part of the ruleset source or owner organization`），所以只能由 admin 身份的令牌推送。
- 缺 secret 时的表现：`Check release token` 步骤直接失败，**不产生任何提交 / tag / Release**。
- 令牌泄露则撤销重建（Settings → Developer settings → Personal access tokens），并更新 secret；未授予 `Workflows` / `Administration`，拿到也无法改 workflow 反推更高权限。

## 触发

- 命令行：`gh workflow run release.yml -f bump=minor`（自定义版本号用 `-f version=v1.9.0`，v 前缀可有可无）。
- 页面：GitHub Actions → Release → Run workflow，选 patch / minor / major 或填自定义版本号。
- 必须在 main 上触发；`.release-it.json` 的 `requireBranch` 也是 `main`。

## 工作流做了什么

1. 全新 checkout（`fetch-depth: 0`，完整 tag 历史供 CHANGELOG 计算区间）。
2. `pnpm install --frozen-lockfile`，Node 版本取自 `package.json` 的 `packageManager` / `node-version: 24`。
3. 预检：`lint` → `format:check` → `test` → `build` → `test:dist` → **Weapp gates**（apps/weapp 内 install / lint / typecheck / test / build:weapp / test:dist），任一失败即中止，不产生任何副作用。
4. `Restore AI usage snapshot`：构建期会回源重写 `src/data/ai-usage.json`，这里还原成仓库版本；否则 release-it 默认的 `requireCleanWorkingDir` 会中止。
5. 校验 `RELEASE_TOKEN` 并以其身份覆盖 git 推送凭证：`persist-credentials: false` + `git config --local http.https://github.com/.extraheader`（不把令牌写进 remote URL）。
6. `release-it <increment> --ci`：bump 根 `package.json` → 更新 `CHANGELOG.md` → **after:bump 钩子把版本同步进 `apps/weapp/package.json`** → 提交 `chore(release): 版本号升至 vX.Y.Z` → 打 tag `vX.Y.Z` → 发布 GitHub Release（直接发布，非草稿）。
7. 推送走 `RELEASE_TOKEN`（admin 身份，绕开 bot 身份的限制）；推送 main 即触发 ci.yml 的 deploy-edgeone job：Actions 构建直传 EdgeOne Makers（平台侧零构建）。

# 版本轴（2026-12-21 仓库并入起）

- **统一版本轴**（apps/weapp/docs/decisions.md D100）：v2.2.0 起站点与小程序共用同一版本号、同一 `v*` tag 与根 CHANGELOG；版本真源 = 根 `package.json`，release-it 的 after:bump 钩子自动同步 `apps/weapp/package.json`（只替换 version 行、自动暂存）。发版前无需手动改小程序版本号。
- **小程序提交 scope 用 `weapp`**（如 `feat(weapp): ...`），CHANGELOG 里可一眼区分两端。
- **首个统一版 v2.2.0 为过渡版本，人工发版**：实测自动 changelog 的区间会连带重发 v1.9.0 / v1.8.0 等历史段且 compare 链接错乱，不可用。人工步骤：两份 package.json 版本号改至 `2.2.0` → 根 CHANGELOG 手写 v2.2.0 段（compare 链接 `compare/v2.1.3...v2.2.0`）→ 提交 `chore(release): 版本号升至 v2.2.0` 并打 annotated tag `v2.2.0` → `gh release create v2.2.0` 粘贴说明 → 按推送纪律等指令推送。**自 v2.3.0 起恢复 release-it 自动生成**（届时 lastTag = v2.2.0，区间干净）。
- 小程序「发版 ≠ 上线」不变：微信侧 DevTools 上传 / MP 后台提审 / 发布是平台强制的人工闸门，上传版本号照抄本次发版号。

## 发版后核对（必做）

- `gh run watch <run-id>` 确认各段全绿：预检（含 Weapp gates）→ push → tag → Release。
- 发版推送会再次触发 ci.yml：其 deploy-edgeone job 应为绿色，线上内容随本次发版更新。
- `gh release view vX.Y.Z --json isDraft,isPrerelease` 应为 `false / false`。
- 线上 `https://www.baiwumm.com/api/v1/manifest.json` 的 `buildId` 前缀应等于发版提交短 SHA。
- 版本真源是根 `package.json`（release-it bump）；`apps/weapp/package.json` 版本号应与之一致（after:bump 钩子产物）。README 版本徽章为动态徽章，均无需手动改。

## 本地应急发版（仅 CI 不可用时）

1. 先跑预检：`pnpm format:check && pnpm lint && pnpm test && pnpm run build && pnpm test:dist`。
2. `git checkout -- src/data/ai-usage.json`（构建刚重写过，工作区不干净会让 release-it 中止）。
3. 注入令牌：PowerShell `$env:GITHUB_TOKEN = (gh auth token)`；bash `export GITHUB_TOKEN=$(gh auth token)`。
4. `pnpm exec release-it <patch|minor|major> --ci`。**不要**用 `pnpm release -- minor`：pnpm 会把 `--` 原样透传，release-it 会误当成版本参数。
5. 同样执行上面的「发版后核对」。
- 本地推送走 SSH admin 身份，能绕过 ruleset；但一次推送 = 一次线上发布（Actions 构建直传 EdgeOne），务必按上面的「推送纪律」等指令再动。
