# 旧 slug → 新 slug 映射表（slug-mapping.md）

> 本表是 M3b-1 迁移 25 篇文章与 M0 阶段 3 篇样例文章的「旧 slug → 新 slug」留档，供 M7 批量把保留文章的 Giscus Discussion 标题从 `posts/<旧 slug>/` 改为 `p/<新 slug>/`（无前导斜杠）使用；废弃文章不做迁移、不做重定向。
> 新 slug 的命名规则见 [content.md](content.md) §1；映射范围与迁移逐篇规则见 [roadmap.md](roadmap.md) M3b-1 与 [release.md](release.md) §2。

## 1. 迁移文章（M3b-1 勾选清单，22 篇）

| 旧 slug（`main`）        | 新 slug            | 标题                                                           |
| ------------------------ | ------------------ | -------------------------------------------------------------- |
| `r7x2m9qk`               | `ai-credits`       | AI 平台积分盘点：签到、邀请奖励能领多少                        |
| `t9k4m2vq`               | `token-usage`      | 统计工具开始收费后，我给自己写了个 AI 用量看板                 |
| `v7m2q9xk`               | `agent-skills`     | mattpocock/skills：一套让 AI 先想清楚再写代码的 Agent Skills   |
| `tfjncp6b`               | `vuejs-ai-skills`  | 读 vuejs-ai/skills：一套写给 AI 的 Vue 规范                    |
| `e8tq4z7k`               | `zed-pi-agent`     | 在 Zed 终端里跑 pi：我的极简 Agent 开发组合                    |
| `k7m4x9q2`               | `free-for-dev-cn`  | free-for-dev 中文版：一个每天自动翻译、成本约零的穷鬼套餐索引  |
| `n8wq4r7t`               | `vibecoding-admin` | VibeCoding 一套 Admin 系统，五种技术栈实现                     |
| `theme-switch-animation` | `theme-switch`     | Vibecoding 一个主题切换动画库：15 种揭幕方式                   |
| `iy5v650a`               | `halo-to-astro`    | 从 Halo 到 Astro：博客终于变简单了                             |
| `r4ACa87S`               | `pre-spring-notes` | 年前小记：一次加班，一场尴尬，与一些过年随想                   |
| `trahfpha`               | `hello-2026`       | 您好，2026：愿我们奔赴在热爱里                                 |
| `r254pvqf`               | `nextjs-theme`     | Next.js 动态主题色切换：基于 CSS 变量的实现方案                |
| `s4nu29pj`               | `year-review-2025` | 2025 年终总结：健康、感情与工作                                |
| `xmyhckcd`               | `shots-so`         | 发现一款宝藏工具：Shots.so，几秒钟做出高级感 Mockup            |
| `hesmwubw`               | `diy-pc-build`     | git commit -m "feat: 告诉你妈，我现在买得起房子了！"           |
| `vzybvjqp`               | `travel-debate`    | 一次旅游引发的家庭争论：当节俭传统遇上"趁能走多看看"的晚年愿望 |
| `abb988gt`               | `certimate-https`  | Certimate + Let's Encrypt：零干预的 HTTPS 永续方案             |
| `wjb2am9z`               | `midyear-review`   | 2025 年中复盘：从代码到肠镜，我的跨界学习之旅                  |
| `uecwnwzd`               | `ibd-story`        | 当免疫系统叛变时，一个 IBD 患者的独白                          |
| `c7z4fmmq`               | `humid-spring`     | 年前随笔：回南天的潮湿与春节前的期待                           |
| `k3m8n5p2`               | `farewell-2023`    | 再见，2023，你好，2024！                                       |
| `p7j5s2j1`               | `cdn-abuse`        | CDN 和云存储被恶意高刷如何预防                                 |

## 2. 画廊迁入的图集文章（M3b-1，3 篇）

旧站路径为 `/galleries/<旧 slug>/`，迁入后为普通文章 `/p/<新 slug>/`。

| 旧 slug（`main`） | 新 slug          | 标题                       |
| ----------------- | ---------------- | -------------------------- |
| `changsha`        | `changsha-trip`  | 长沙自驾游：张家界森林公园 |
| `epidemic`        | `covid-lockdown` | 三年疫情，记录疫情封控瞬间 |
| `jinshawan`       | `jinshawan`      | 夜游湛江：金沙湾观海长廊   |

## 3. 样例文章（M0 阶段已迁移，3 篇）

样例文章在 M0 阶段已按语义化 slug 重命名，旧随机 id 来自 `main` 的 `src/data/blog/`，一并留档供 M7 对齐 Discussion 标题。

| 旧 slug（`main`） | 新 slug            | 标题                                              |
| ----------------- | ------------------ | ------------------------------------------------- |
| `a9gdueyj`        | `nestjs-filter`    | Nest.js 实战 (一)：使用过滤器优雅地统一处理响应体 |
| `fjvvy2hf`        | `deepseek-harness` | DeepSeek Harness 入门：从安装配置到跑通第一个任务 |
| `q8x4m2kv`        | `vibe-coding`      | 从零开始 VibeCoding 一个项目：先立规范，再写代码  |
