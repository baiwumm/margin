# 提交与发版（release.md）

> 提交代码、打 tag、触发发版或合并回 `main` 前必读。推送与上线纪律见 [launch-runbook.md](launch-runbook.md)。

## 1. 提交规范

- 提交信息格式为 Conventional Commits：**`类型` 或 `类型(scope)` + `: ` + 中文一句话描述**。
  - 常用类型：`feat` / `fix` / `refactor` / `perf` / `style` / `docs` / `test` / `build` / `ci` / `chore`。
  - 描述用简洁中文说清改了什么，例如 `feat(ui): 接入暖纸色彩与字体 token`、`fix(lightbox): 修复关闭时背景滚动锁未释放`。
  - 不额外引入 commitlint / commitizen 依赖，提交信息直接按本节规则书写；release-it 按 conventionalcommits preset 自动归类 CHANGELOG 分组。
- 一次提交只包含一个逻辑改动，不把无关文件混进来。
- **AI 参与的提交必须遵循 `ai-commit-trailer` 并带 trailer**（纯人工改动不加 AI trailer）：项目已内置该 skill 于 `.agents/skills/ai-commit-trailer/`，**强制使用仓库内这份，不依赖全局是否安装**。提交前先读 [SKILL.md](../.agents/skills/ai-commit-trailer/SKILL.md)。
  1. 确定 `SKILL_DIR` 为仓库根下 `.agents/skills/ai-commit-trailer` 的绝对路径（用 `git rev-parse --show-toplevel` 拼接），校验器为 `node "$SKILL_DIR/scripts/normalize.mjs"`（纯 Node 内置模块，零 npm 依赖）。
  2. 按 SKILL.md 规则确定身份：宿主取当前会话实际运行的 agent（不从历史提交照抄；在 agent 自己运行的命令里可用 `detect --model <模型>` 辅助，但返回无会话变量不代表无 AI 参与）。宿主在 `references/agents.json` 有官方身份时写 `Co-authored-by`（官方产品名 + registry 邮箱，名字不含模型名）与 `Assisted-by`（`宿主:模型`）两条；未注册且没有可确认归属官方邮箱时**只写 `Assisted-by: 宿主:模型`**——严禁编造邮箱，也严禁拿公开搜索到但无官方归属证明的同名个人账号充当 `Co-authored-by`（这类未注册邮箱在默认 `check` 下只是 warning，必须靠 `--strict` 与本条红线一起拦截）。模型名以当前会话真实运行模型为准，不猜测。默认不加未经用户确认的人类 `Co-authored-by`（个人邮箱在 `--strict` 下也会因警告判失败；用户明确要求署名真实人类合作者时先确认身份再按 SKILL.md 处理）。
  3. 消息存到 git 目录内文件（如 `"$(git rev-parse --git-dir)/COMMIT_TRAILER_MSG"`，UTF-8 无 BOM）。
  4. 运行 `node "$SKILL_DIR/scripts/normalize.mjs" fix --message <文件> --write` 后执行 `node "$SKILL_DIR/scripts/normalize.mjs" check --strict --require-assisted-by --message <文件>`（确无 AI 参与的纯人工提交跑 `check --strict`），**两条命令退出码都为 0** 才用 `git commit -F <文件>` 提交。若 `fix` 提示剥离了 `Co-authored-by` 名字里的模型名，需把模型名补进 `Assisted-by` 后重新 `fix` + `check`。
  5. 不改写已推送的提交历史。进入代码阶段配置好 `core.hooksPath` 后，可选运行 `node "$SKILL_DIR/scripts/normalize.mjs" hook --install --strict --require-assisted-by` 安装 `commit-msg` 钩子加固（它只写钩子文件，不覆盖非本工具生成的钩子）；内置 `.agents/skills/ai-commit-trailer/` 升级时从可信上游同步 `SKILL.md`、`references/`、`scripts/normalize.mjs` 与 `LICENSE`。
- **提交前门禁按阶段执行**：
  - **纯文档阶段**（仓库尚无 `package.json`）：不跑 `pnpm verify`、不创建 `package.json`、不安装依赖；改为执行 Markdown 格式检查（环境有 Prettier 时跑 `prettier --check`，自动遵循 `.prettierignore` 排除内置 `.agents/` 第三方技能资产）、文档相对链接存在性检查与 `git diff --cached --check`。
  - **代码实现阶段**：本地 commit 前跑 `pnpm verify`（仅改文档可跑 `pnpm lint && pnpm format:check`）。已配置 pre-commit 钩子时，钩子对暂存图片执行 `pnpm images` 压缩，压缩改动了文件需重新 `git add`。

## 2. 分支与推送纪律（最重要的一节）

- **分支形态**：本重构分支固定为 `refactor/design`，是从零创建的孤儿分支（首个根提交没有父提交，与 `main` 无共同祖先）。不得 merge / rebase `main` 到 `refactor/design`，也不得把 `main` 的旧 `src/` 或构建配置直接复制进来。
- **允许提交与推送本分支**：`refactor/design` 用于后续开发、提交和推送到远端同名分支。允许执行 `git push origin refactor/design`（用户当次明确说「只本地提交、不推送」时服从当次指令）；禁止为「试一下」推空提交或推与文档/代码无关的临时垃圾文件。
- **推送本分支不等于上线**：推送 `refactor/design` 不触发生产部署。CI 的 `deploy-edgeone` 必须同时满足 `github.event_name == 'push' && github.ref == 'refs/heads/main'`，并且非 `main` 分支的构建环境绝不注入 `MAKERS_API_TOKEN`。
- **禁止擅自触碰 `main`**：
  - 禁止 `git push origin main`（含 `--force`）、禁止在本地 checkout `main` 后 merge / cherry-pick `refactor/design` 的提交、禁止未经用户批准创建或合入目标分支为 `main` 的 PR。
  - 原因：推送到 `main` 会触发 CI 用 `INFISICAL_TOKEN` 与部署凭证**直接上传发布到 EdgeOne Makers 线上生产**，没有草稿缓冲；同时直接推 `main` 会把新旧两套独立历史混在一起，破坏从零重构的干净历史。
- **合入或切换到 `main` 的唯一条件**：全部计划功能开发完成、全部验收标准（含用户删减后的最终范围）通过，且用户在当前对话中明确下达合入 / 切换 / 上线指令。届时再按 [launch-runbook.md](launch-runbook.md) §4–§5 执行合并、推送与线上冒烟验证；发版（§3）只在 `main` 已包含新站代码后使用。

## 3. 发版流程（release-it + GitHub Actions）

> 适用前提：`refactor/design` 已按 §2 完成全部开发与验收、经用户明确指令合入 `main` 之后。纯文档阶段与重构分支阶段不创建 `.release-it.json` / release workflow，也不触发发版。

### 3.1 发版前置条件（GitHub 仓库 Secrets）

发版 workflow（`.github/workflows/release.yml`）是**手动触发**（`workflow_dispatch`）：

| Secret                    | 用途                                                                                                    | 为什么需要                                                                                                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RELEASE_TOKEN`           | fine-grained PAT，Repository access = Only select repositories（本仓），权限 `Contents: Read and write` | `main` 受保护 ruleset 要求 `Lint & Build` 必需检查通过，默认 `GITHUB_TOKEN`（github-actions 身份）不能绕过 ruleset 直推 `chore(release)` 提交与 tag；只能用 admin 身份的 PAT 推 release commit 与 tag |
| `INFISICAL_SERVICE_TOKEN` | Infisical 服务令牌，workflow 中映射为 CLI 识别的 `INFISICAL_TOKEN`                                      | 构建预检需注入 `prod` 环境的密钥；注意 CLI 只认 `INFISICAL_TOKEN` 这个环境变量名                                                                                                                      |

缺少 `RELEASE_TOKEN` 时 workflow 会在最前面的 `Check release token` 步骤失败退出，**不产生任何提交、tag 或 Release**。

### 3.2 触发与执行步骤

版本号规则：

- 项目初始版本为 `0.1.0`。首次正式发布 **必须** bump 到 `1.0.0`：在 `bump` 输入框选 `major`（`release-it` 会按配置从 `0.1.0` 跳到 `1.0.0`；若 `release-it` 按常规语义把 `0.1.0` 的 major 也升为 `1.0.0`，可直接验证——`0.x` 的 major 递增就是 `1.0.0`）。
- 也可以在手动触发表单里填 `version=v1.0.0` 显式指定版本号（workflow 支持 `-f version=vX.Y.Z`，有 `version` 时优先于 `bump`）。
- 进入 `1.0.0` 之后按语义化规则日常发版：`fix` 用 `patch`，新增功能用 `minor`，破坏性变更用 `major`。

```bash
# 首次正式发布（确保发出版本为 1.0.0，两种写法任选其一）
gh workflow run release.yml -f bump=major
gh workflow run release.yml -f version=v1.0.0

# 日常版本迭代（patch / minor / major）
gh workflow run release.yml -f bump=patch
```

workflow 顺序：

1. `actions/checkout`（`fetch-depth: 0` 拉取完整历史与 tag 供 changelog 计算区间），Node `24`，`pnpm install --frozen-lockfile`。
2. 预检：`lint` → `format:check` → `test` → `build` → `test:dist`。任何一步红立即中止，无副作用。
3. `Check release token`：验证 `RELEASE_TOKEN` 非空，并用其覆盖本仓库推送凭证（不把 token 写进 remote URL）。
4. `release-it`（传入 `--release-version` 或位置参数 `<bump>`，由 workflow 根据 `version` / `bump` 输入组装）`--ci`：bump 根 `package.json` 版本 → 生成 `CHANGELOG.md` 段落 → 提交 `chore(release): 版本号升至 vX.Y.Z` → 打 annotated tag `vX.Y.Z` → 创建 GitHub Release（非草稿）→ 推回 `main` 与 tag。
5. 推送回 `main` 会再次触发 `.github/workflows/ci.yml`：完整门禁通过后由 `deploy-edgeone` job 用 `@edgeone/makers` CLI 直传 `dist/` 上线。

### 3.3 发版后核对

```bash
gh run list --workflow release.yml --limit 1     # release workflow 全绿
gh run list --workflow ci.yml --limit 1          # 紧随其后的 ci + deploy 全绿
gh release view vX.Y.Z --json tagName,isDraft,isPrerelease   # isDraft=false, isPrerelease=false
curl -s https://www.baiwumm.com/version.json                 # 版本号等于 vX.Y.Z 去掉 v
curl -s https://www.baiwumm.com/api/v1/manifest.json | head -c 200   # 保留 weappApi 契约时执行：线上 JSON 端点可访问且 buildId 更新
```

线上确认步骤见 [launch-runbook.md](launch-runbook.md)。

## 4. 本地应急发版（仅 CI 不可用时）

1. 确认当前在 `main` 且工作区干净、与远端同步（`git status` clean）。
2. 本地跑完整预检：`pnpm format:check && pnpm lint && pnpm test && pnpm build:secrets && pnpm test:dist`（本地用 `build:secrets` 确保构建带完整 `PUBLIC_*`）。
3. 注入 GitHub 凭证后执行 release-it（注意 pnpm 传参陷阱：**不要**用 `pnpm release -- minor`）：
   - bash：`GITHUB_TOKEN=$(gh auth token) pnpm exec release-it patch --ci`（`patch` 可换成 `minor` / `major`）。
4. 等用户明确同意后 `git push origin main --follow-tags`，再按 §3.3 核对线上。
