# 安全策略

## 报告漏洞

请优先使用 GitHub 的私密漏洞报告：
<https://github.com/baiwumm/margin/security/advisories/new>

也可以通过邮件联系维护者：<me@baiwumm.com>。

**请不要**在公开 issue、讨论区或评论里披露漏洞细节、复现步骤与受影响地址。

## 适用范围

Margin 是纯静态站点：Astro SSG 构建出的 `dist/` 由 EdgeOne Makers 托管，无服务端渲染、无数据库、无用户登录。本仓还包含微信小程序阅读端（`apps/weapp/`，Taro + React，端上零后端、全只读）：数据源为站点构建期导出的静态 JSON（13 端点，契约冻结），攻击面集中在本地缓存与第三方域名资源加载。

仓库里提交的配置只有 `PUBLIC_*` 前缀的公开常量（站点信息、社交链接、giscus 参数）与小程序的 `project.config.json`（其 AppID 属公开标识、随发布对所有人可见，不是凭据），构建期直接写进产物，不含私密凭据。

下列问题请直接联系对应服务商，本仓库无法处理：

- 评论系统（giscus，基于 GitHub Discussions）
- 托管、CDN 与边缘网络（EdgeOne Makers）
- 第三方统计、图床与 AI 用量快照来源

## 需要上报的部分

- 构建脚本与导出管线（`scripts/`、`src/utils/export/`）
- 页面渲染与客户端脚本导致的 XSS、HTML 注入
- 构建产物（`dist/`）中意外泄露的敏感信息
- 仓库内泄露的凭据或令牌
