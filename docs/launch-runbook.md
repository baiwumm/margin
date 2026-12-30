# 部署、上线与回滚手册（launch-runbook.md）

> 目标：任何人在不看聊天记录的情况下，照本文能完成部署配置、上线冒烟验证与故障回滚。
> 发版命令与 token 细节见 [release.md](release.md)；密钥变量说明见 [development.md](development.md)。

## 1. 托管架构

- **产物**：Astro 纯静态构建输出到 `dist/`，无服务端运行进程。
- **托管平台**：EdgeOne Makers（项目名 `margin`，类型为 Upload 直传）。
- **发布方式**：GitHub Actions 内完成 `pnpm install --frozen-lockfile` → 构建（Infisical 服务令牌注入 `prod` 环境密钥）→ 使用 EdgeOne Makers CLI 上传 `dist/` 内容到项目。平台侧**零构建**。
- **域名**：
  - 规范域名为 `https://www.baiwumm.com`（canonical、OG、sitemap、RSS 与小程序导出全部用它）。
  - 裸域 `https://baiwumm.com` 只做 301 跳转到 `https://www.baiwumm.com`，不直接承载内容页 200。
  - Makers 域名管理中 `baiwumm.com` 与 `www.baiwumm.com` 必须**都已添加并绑定有效证书**。
- **缓存规则**（Makers 平台默认行为，无需在 `edgeone.json` 里自造规则）：
  - `/_astro/*` 内容哈希资源：`Cache-Control: public, max-age=31536000, immutable`。
  - HTML 与 `/api/v1/*.json`：`public, max-age=0, must-revalidate` + ETag（小程序依赖 ETag 判断缓存是否更新，**禁止给 HTML/JSON 配长缓存**）。

## 2. `edgeone.json` 规则说明

`edgeone.json` 放在**仓库根目录**（不是 `public/`）。ci.yml 在上传前会把它复制到 `dist/edgeone.json` 并剥掉 `outputDirectory` 字段（Upload 类型项目若带 `outputDirectory` 会去内层找同名目录而报 ENOENT）。

必须保留的语义：

1. `redirects`：把 `$host` 为裸域的请求 301 到 `www.baiwumm.com`（`$wwwhost`），透传 path 与 query。
2. `/giscus/*` 响应头加 `Access-Control-Allow-Origin: *`（保留评论模块时必需，删减评论模块后删除本条）：评论 iframe 运行在 `giscus.app` 域下，跨域加载自定义主题 CSS `/giscus/giscus-light.css` 需要此 CORS 头（Makers 不读 Cloudflare 风格的 `_headers` 文件）。改坏这一条会导致评论区样式整体失效。
3. **删除某页路由时**：在 `edgeone.json` 中加 301 重定向到语义最接近的现存页面（如页面下线则重定向到 `/posts/`），并同步从 sitemap filter 与导航配置移除；从未上线过的重构新路由无需强加历史重定向（判断口径见 `requirements.md` §6.2 第 4 条）。

## 3. CI 所需凭证与仓库配置清单

部署与校验在 GitHub Actions 中运行，仓库 `Settings → Secrets and variables → Actions` 需要配置：

| Secret / Variable                   | 必需性           | 说明                                                                                                                                                             |
| ----------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `INFISICAL_SERVICE_TOKEN`           | 必需             | Infisical 服务令牌（读取 `margin` / `prod` 环境）；workflow 内赋给环境变量 `INFISICAL_TOKEN` 供 CLI 识别                                                         |
| `MAKERS_API_TOKEN`                  | 必需（部署 job） | EdgeOne Makers 上传凭证（workflow 环境变量名同名 `MAKERS_API_TOKEN`）；仅授予该项目的部署权限                                                                    |
| `GITHUB_TOKEN`                      | 自动注入         | Actions 默认令牌；生产构建前在 shell 里 `unset GITHUB_TOKEN` 以便 Infisical `prod` 环境注入的同名变量生效（若 Infisical 未配置该项，再让 GitHub 拉取走匿名额度） |
| `RELEASE_TOKEN`                     | 发版必需         | fine-grained PAT（Contents 读写），专供 release.yml 推 release commit 与 tag（见 `docs/release.md`）                                                             |
| 固定项目 ID（写在 workflow 参数中） | 非敏感           | Infisical 项目 ID `e4fc7f27-9bcc-4e48-b0a2-bcc236c40ab3`，在 `infisical run --projectId ...` 参数里显式传入                                                      |

代码安全检查：所有 workflow 文件显式声明 `permissions:`（默认 `contents: read`，仅在需要写 release 的 job 或 release-it 步骤按需授予）。

### 3.1 部署 job 的实际执行方式与分支隔离

`ci.yml` 的 `deploy-edgeone` job 不 checkout 代码、不重复构建，只做三件事：

1. `actions/download-artifact` 下载 `verify` job 上传并已跑过 `test:dist` 的 `site` 产物到 `./dist`（其中已含剥掉 `outputDirectory` 的 `dist/edgeone.json`）。
2. 设置环境变量 `MAKERS_API_TOKEN: ${{ secrets.MAKERS_API_TOKEN }}`。
3. 运行 `npx --yes @edgeone/makers@1.0.5 deploy ./dist -n margin -a global --json`（包版本锁定 `1.0.5`，项目名 `margin`）。

**分支隔离硬条件**：`deploy-edgeone` 必须 `needs: verify`，且 job 级 `if` 明确包含 `github.event_name == 'push' && github.ref == 'refs/heads/main'`。推送到 `refactor/design` 或其他任何分支只能跑非部署的构建校验（纯文档阶段的 `refactor/design` 不含 workflow 文件，推送时不触发任何 Actions），**绝不能进入部署 job 或上传产物到线上 Makers 项目**。

## 4. 新环境首次上线步骤

按顺序执行（只在 `refactor/design` 全部功能开发完成、验收通过并收到用户明确合入 `main` 的指令后进入）：

1. **Infisical**：确认 `margin` / `prod` 下 `development.md` 密钥清单表中适用于当前保留功能模块的变量全部 set（已删减模块对应的可选/必需项已按 `requirements.md` §6.2 同步清理），执行 `pnpm secrets:check` 通过。
2. **EdgeOne Makers 项目**：建好 Upload 类型项目，在「域名管理」绑定 `www.baiwumm.com` 和 `baiwumm.com` 并签发证书；确认 DNS 解析到 Makers 分配地址。
3. **Giscus**（保留评论模块时）：在目标仓库（评论所在仓库，可以是本仓也可以是指定的评论仓库）开启 Discussions，到 `https://giscus.app` 生成 `PUBLIC_GISCUS_REPO`、`PUBLIC_GISCUS_REPO_ID`、`PUBLIC_GISCUS_CATEGORY`（分类名，选 `Announcements`）、`PUBLIC_GISCUS_CATEGORY_ID` 四个值并写入 Infisical `prod`；仓库 ID 必须与实际存放评论的仓库一致，指向错误仓库会让评论区变成空白新讨论区。根目录 `giscus.json` 固定为 `{ "defaultCommentOrder": "newest", "origins": ["https://www.baiwumm.com", "http://localhost:4321"] }`。
4. **跑本地预检**：`pnpm build:secrets && pnpm test:dist` 全绿。
5. **合入并推送 `main`**：经用户明确指令后将 `refactor/design` 合并到 `main`（或切换到 `main` 完成合并），再 `git push origin main` → CI 自动构建并直传 EdgeOne。在此之前 `main` 分支与线上站点保持不变。

## 5. 上线后冒烟验证（必做，5 分钟）

部署 job 变绿后逐项执行（下列命令为全量基线模板；已按 `requirements.md` §6.2 删减的模块从第 2 步 200 路由清单与第 4–6 步中对应去掉，且被删页面路由应返回 404 或 `edgeone.json` 配置的 301 跳转目标页）：

```bash
# 1. 裸域 301 到 www（状态码必须是 301 或 308，最终落到 https://www.baiwumm.com/）
curl -sI https://baiwumm.com/ | head -5

# 2. 首页与保留页面路由返回 200（下行为默认基线；删减模块后删去对应项）
for p in / /posts/ /about/ /projects/ /galleries/ /friends/ /moments/ /tags/ /archives/; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "https://www.baiwumm.com$p")
  echo "$p -> $code"
done

# 3. SEO 与订阅文件
curl -s -o /dev/null -w "sitemap: %{http_code}\n" https://www.baiwumm.com/sitemap-index.xml
curl -s -o /dev/null -w "rss: %{http_code}\n" https://www.baiwumm.com/rss.xml
curl -s -o /dev/null -w "og: %{http_code}\n" https://www.baiwumm.com/og.png

# 4. 生产构建确实注入了 PUBLIC_* 社交链接（第二行的 Giscus CSS 仅在保留评论模块时检查）
curl -s https://www.baiwumm.com/ | grep -oE "github.com/baiwumm|x.com/baiwumm" | sort -u
curl -s -o /dev/null -w "giscus config present: %{http_code}\n" https://www.baiwumm.com/giscus/giscus-light.css

# 5. 小程序契约端点与缓存头（仅在保留 weappApi 契约时执行；整组废弃后跳过）
curl -sI https://www.baiwumm.com/api/v1/manifest.json | grep -iE "HTTP/|cache-control|etag"
curl -s https://www.baiwumm.com/api/v1/site.json | head -c 300

# 6. Giscus 主题 CSS 的跨域响应头（保留评论模块时检查，必须包含 access-control-allow-origin: *）
curl -sI https://www.baiwumm.com/giscus/giscus-light.css | grep -i access-control-allow-origin
```

浏览器人工确认：

- 首页、任意文章页、画廊页在浅色 / 深色下排版正常，切换主题刷新无闪烁；评论能加载、能登录发表评论（发一条测试评论确认邮件通知 Action 也收到且能正确查到文章标题）。
- 手机或浏览器移动模拟下打开汉堡菜单、搜索弹窗，灯箱能开能关且关闭后背景可正常滚动。

## 6. 回滚步骤

因为平台侧零构建、每次部署上传的是完整 `dist/` 产物：

- **优先走代码回滚**：在本地找到上一个正常提交的 commit，新建回滚分支 `git revert <坏 commit>`（或直接 revert 后提 PR / 本地 commit 经用户同意后 push `main`），CI 会重新构建并上传上一个正常版本。这是最安全、可审计的方式。
- **平台侧紧急回滚**（代码暂时不好回退时）：在 EdgeOne Makers 控制台「部署记录 / 版本管理」找到上一个部署版本，选择「回滚 / 设为线上版本」，立即生效；回滚后在仓库里补一条 revert 提交保持代码与线上一致。
- **评论配置回滚**（保留评论模块时）：如果出问题的是评论域名白名单或 Giscus 主题，只需改 `giscus.json` 或 `public/giscus/*.css` 单独提交（不用动文章与导出 JSON），合入 `main` 并推送后生效。

## 7. 评论数据连续性（保留 Giscus 评论模块时适用）

> 若按 `requirements.md` §6.2 删减评论模块，本节、`edgeone.json` 中的 `/giscus/*` CORS 规则、`scripts/giscus-notify/` 与对应 workflow 一并移除；若保留评论模块，调整站点架构或域名、路由形态时按下面核对。

调整站点架构或域名、路由形态时，最容易出的意外是「评论区全变空白」——数据其实仍在 Discussions 里，只是 Giscus 按 pathname 找不到对应的 Discussion：

1. 确认 `PUBLIC_GISCUS_REPO` / `PUBLIC_GISCUS_REPO_ID` / `PUBLIC_GISCUS_CATEGORY` / `PUBLIC_GISCUS_CATEGORY_ID` 指向**存有对应 Discussion 数据的那个仓库与分类**（`giscus.app` 生成的四个值始终与目标仓库一一对应，换了仓库就要重新生成一次）。
2. 确认文章的 pathname 没变（`/posts/<slug>/`）。Giscus `mapping: "pathname"` 按页面路径找 Discussion：只要路由与文章 slug 不变，既有评论就会自动关联回来。
3. 若不同部署阶段存在尾斜杠不一致的 Discussion 标题（部分带尾斜杠、部分不带），按 `architecture.md` §7.2 保持统一：页面渲染前用 `replaceState` 把 `location.pathname` 固定归一为带尾斜杠形态，所有新产生的 Discussion 标题就都是带尾斜杠的规范形式；历史个别不带尾斜杠的旧 Discussion 由作者手动改标题加上尾斜杠即可合并，不要在代码里来回切换路径形态。
