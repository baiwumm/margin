<p align="center">
  <img src="public/favicon.svg" width="96" height="96" alt="Margin Logo" />
</p>

<h1 align="center">Margin</h1>

<p align="center">
  白雾茫茫丶的个人技术博客 + 图片画廊，基于 <a href="https://github.com/satnaing/astro-paper">AstroPaper</a> 深度二次开发，纯静态生成（SSG）。
</p>

<p align="center">
  <a href="https://github.com/baiwumm/margin/actions/workflows/ci.yml"><img src="https://github.com/baiwumm/margin/actions/workflows/ci.yml/badge.svg?branch=main&style=flat-square" alt="CI" /></a>
  <a href="https://baiwumm.com"><img src="https://img.shields.io/badge/site-baiwumm.com-0A0A0A?style=flat-square" alt="baiwumm.com" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-0A0A0A?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fwww.baiwumm.com%2Fversion.json&query=%24.version&prefix=v&label=version&color=0A0A0A&style=flat-square" alt="Version" />
  <img src="https://img.shields.io/badge/deploy-EdgeOne%20Makers-2ea44f?style=flat-square" alt="EdgeOne Makers" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Astro-7-111?style=flat-square&logo=astro&logoColor=ff5d01&labelColor=111" alt="Astro 7" />
  <img src="https://img.shields.io/badge/TypeScript-strict-111?style=flat-square&logo=typescript&logoColor=3178c6&labelColor=111" alt="TypeScript strict" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-111?style=flat-square&logo=tailwindcss&logoColor=38bdf8&labelColor=111" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/MDX-3-111?style=flat-square&logo=mdx&logoColor=fcb32c&labelColor=111" alt="MDX 3" />
  <img src="https://img.shields.io/badge/Pagefind-搜索-111?style=flat-square&labelColor=111" alt="Pagefind" />
  <img src="https://img.shields.io/badge/pnpm-12-111?style=flat-square&logo=pnpm&logoColor=f69220&labelColor=111" alt="pnpm 12" />
</p>

<p align="center">
  🌐 <a href="https://baiwumm.com">baiwumm.com</a> ·
  📖 <a href="docs/development.md">开发文档</a> ·
  🤖 <a href="AGENTS.md">Agent 规则</a> ·
  📱 <a href="apps/weapp/">小程序阅读端</a>
</p>

## ✨ 特性

- 终端 / 赛博朋克视觉：Aurora 光效、玻璃拟态、网格 + 噪点背景、鼠标辉光
- 全局搜索（⌘K / Ctrl+K）：Pagefind 静态索引，弹窗、搜索页、文章列表三处入口
- 图片画廊：构建期图片优化、原生 `<dialog>` lightbox、MDX 内嵌 `<GalleryEmbed>`
- 动态 OG 图：Satori + resvg 生成站点 / 文章 / 标签三类 OG 图片
- 完整 SEO：canonical、OpenGraph、Twitter Card、JSON-LD、Sitemap、RSS（含 XSL 样式页）
- 明暗双主题 + 5 种强调色（蓝 / 绿 / 紫 / 橙 / Rose）
- 阅读模式（`r` 键）、首页音频播放器、Giscus 评论、回到顶部进度环
- 文章与画廊混合内容流：首页 / 文章列表 / 归档 / 标签 / RSS 统一排序

## 🧱 技术栈

Astro 7（SSG）· TypeScript（strict）· Tailwind CSS 4 · MDX · Shiki 代码高亮 · Pagefind · Satori · dayjs · pnpm

## 🚀 开发

要求 Node.js 22+ 与 pnpm（CI 使用 Node 24）。

```bash
pnpm install        # 安装依赖
pnpm run dev        # 本地开发 http://localhost:4321
pnpm run build      # 类型检查 + 构建 + Pagefind 索引
pnpm run preview    # 预览生产构建
pnpm run lint       # ESLint
pnpm run format     # Prettier 格式化
```

> 搜索索引只在 `pnpm run build` 后生成（会复制到 `public/pagefind`），全新克隆后先 build 一次，dev 下搜索才可用。
> 仓库内 `AGENTS.md`（总纲）与 `docs/`（专题文档）记录了完整的开发规范与注意事项。

## 📁 目录结构

```text
public/             # 静态资源（favicon、giscus 字体等）
src/
  assets/           # 字体、图标、logo
  components/       # 可复用组件
  data/blog/        # 文章（.md / .mdx）
  data/galleries/   # 画廊（每目录一个，含 index.md + 图片）
  layouts/          # Layout / Main / PostDetails / AboutLayout
  pages/            # 路由与端点（og / rss / robots / version.json 等，含 moments、friends）
  styles/           # global.css / typography.css / hero-aurora.css
  utils/            # 内容处理、OG 生成、小程序导出管线（export/）、工具函数
astro.config.ts     # 站点配置、字体、Shiki、集成
```

## 🔤 字体

| 用途                 | 字体                                      |
| -------------------- | ----------------------------------------- |
| 正文 / 代码 / 终端风 | Maple Mono CN（本地子集化，Wotfard 兜底） |
| OG 图（构建期）      | Wotfard + Maple Mono CN（TTF）            |

主站与 Giscus 评论共用 `public/giscus/fonts/` 下的字体（由 Layout 内联加载，避免重复请求）；Wotfard 与 OG 构建期 TTF 位于 `src/assets/fonts/`，由 `astro.config.ts` 注册。

## 📝 写内容

### 📄 文章

在 `src/data/blog/` 新建 `<slug>.md` / `.mdx`，frontmatter：

```yaml
---
title: "文章标题"
pubDatetime: 2026-01-15T10:00:00+08:00 # 必填，ISO 8601
description: "SEO 与卡片摘要" # 必填
tags: ["astro"]
featured: false # 首页精选（金色卡片）
draft: false # 草稿（生产构建隐藏）
modDatetime: 2026-02-01T10:00:00+08:00 # 可选，实质更新时补充
timezone: "Asia/Shanghai" # 可选，覆盖 SITE.timezone
---
```

- 文章 slug 即文件名，路由自动生成；标签、RSS、Sitemap、搜索、分页自动纳入
- MDX 可直接使用组件；目录（TOC）由标题自动生成，无需手动添加
- 代码块支持 `// [!code highlight]`、`// [!code ++]` / `// [!code --]`，语言后追加 `file=文件名` 可显示文件名

### 🖼️ 画廊

在 `src/data/galleries/<slug>/` 放 `index.md` + 图片，slug 即 `/galleries/<slug>` 路由；图片按文件名排序（数字前缀控制顺序），构建期自动优化。详见 [docs/galleries.md](docs/galleries.md)。

MDX 内嵌画廊（无需 import）：

```mdx
<GalleryEmbed slug="画廊文件夹名" />
```

`slug` 必须与 `src/data/galleries/` 下的文件夹名完全一致，否则会渲染错误提示。

## ⚙️ 配置

- 站点配置集中在 `src/config.ts` 的 `SITE`：标题、描述、时区、功能开关（画廊 / 音频 / 阅读模式 / 封面图等）、分页数量
- 社交链接与 Giscus 评论参数来自环境变量（不硬编码个人数据）：复制 `.env.example` 为 `.env` 并填写；未设置的项自动隐藏对应入口
- Giscus 需配置 `PUBLIC_GISCUS_REPO` / `PUBLIC_GISCUS_REPO_ID` / `PUBLIC_GISCUS_CATEGORY` / `PUBLIC_GISCUS_CATEGORY_ID`，并在 `SITE.comments.enabled` 开启
- AI 用量页 `/ai-usage` 的数据来自自托管 [token-usage](https://github.com/baiwumm/token-usage) 的公开聚合快照：在 token-usage 的 Settings → 公开徽章 复制公开页链接，配置 `TOKEN_USAGE_ORIGIN` 与 `TOKEN_USAGE_PAGE_TOKEN`（私有变量，勿加 `PUBLIC_` 前缀）；未配置时页面显示空状态，拉取失败时沿用仓库里的上一次快照，构建不会中断
- 该数据与 `/projects` 一样**只在构建期回源、没有定时任务**，构建环境必须配这两个变量，否则页面会一直用仓库快照 `src/data/ai-usage.json` 里的数据（密钥真源是 Infisical：本地 `pnpm build:secrets`，线上 GitHub Actions 经服务令牌注入）

## 🚢 部署

push 到 `main` 后由 GitHub Actions 全自动完成：lint / format / test 门禁 → 带密钥生产构建 → [EdgeOne Makers](https://edgeone.ai/products/pages) 直接上传发布（平台侧零构建）。PR 只跑门禁，不触发部署。

## 📱 扫码体验

Margin 的微信小程序阅读端（源码随本仓维护于 [`apps/weapp/`](apps/weapp/)，2026-12-21 并入），内容与本站同源（构建期导出管线），微信扫码即用。v2.2.0 起两端统一版本号，接口兼容以 API v1 契约（`apps/weapp/docs/api-contract.md`，`schemaVersion: 1`）为准：

| 微信小程序                                      | 微信公众号                                               |
| ----------------------------------------------- | -------------------------------------------------------- |
| ![微信小程序码](docs/images/miniprogram-qr.jpg) | ![微信公众号二维码](docs/images/official-account-qr.jpg) |

## 🧩 相关项目

- 微信小程序阅读端 —— Taro + React，源码在 [`apps/weapp/`](apps/weapp/)，见上方扫码体验

评论系统基于 [giscus](https://giscus.app)，评论数据存放在本仓库 Discussions 的 Announcements 分类（嵌入域名白名单见根目录 `giscus.json`，评论邮件通知见 `.github/workflows/giscus-comment-notification.yml`）。

## 📄 License

[MIT](LICENSE) © baiwumm · 基于 [AstroPaper](https://github.com/satnaing/astro-paper)（MIT）二次开发。
