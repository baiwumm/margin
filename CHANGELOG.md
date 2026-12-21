# Changelog

## [2.2.1](https://github.com/baiwumm/margin/compare/v2.2.0...v2.2.1) (2026-12-21)

### 🐛 Bug Fixes | Bug 修复

* **deps:** 钉 cross-spawn 7.1.1 / css-what 8.1.0 / minimatch 11.0.10 清根侧告警 ([02c588f](https://github.com/baiwumm/margin/commit/02c588f1dc2694a241b41c03f5b5708e6a15c357))
* **notify:** nodemailer ^6.9.0 升 ^10.1.4 清 21 条告警 ([e8f6e58](https://github.com/baiwumm/margin/commit/e8f6e58cadbaab133985249358dbe194888e7df5))
* **weapp:** 钉 vite 6.4.6 / css-what 8.1.0 / semver 修复版清 weapp 告警 ([9833ef5](https://github.com/baiwumm/margin/commit/9833ef5f2ef243f0ade83bd7352811d7cdaa718c))

### 🎫 Chores | 其他更新

* **deps:** bump the npm-minor-patch group across 1 directory with 13 updates (#27) ([5fe46ec](https://github.com/baiwumm/margin/commit/5fe46ec0d002cec6b545cacf74635b901407672f))

### 📝 Documentation | 文档

* 文档审计——修漂移并精简历史叙述 ([f7e8b96](https://github.com/baiwumm/margin/commit/f7e8b96981444f93fc07bceacc67d1a143d5401a))

### 👷‍ Build System | 构建

* **release:** release-it 补 issuePrefixes 配置（假 issue 链接防护随并仓迁回） ([d733274](https://github.com/baiwumm/margin/commit/d7332743f57e2ee4cbcb404fb5ff36cb9bf0c856)), references [GH-123](https://github.com/baiwumm/margin/issues/123)

## [2.2.0](https://github.com/baiwumm/margin/compare/v2.1.3...v2.2.0) (2026-12-21)

### ✨ Features | 新功能

* **comments:** 评论链路并入本仓库 Discussions（自 margin-comments 迁移） ([c96b084](https://github.com/baiwumm/margin/commit/c96b0848d2687affec56b2148301ec2dc591103d))
* **export:** PostMeta 加性导出 series 字段（P2-03 / api-contract S9） ([3abb2a3](https://github.com/baiwumm/margin/commit/3abb2a31482954eb246e607777c147f9c5a01f41))

### 🎫 Chores | 其他更新

* **weapp:** 并入 margin-app 仓库（git subtree 全历史导入） ([2f539b5](https://github.com/baiwumm/margin/commit/2f539b516d87d86e0fd8e81a0c73b96910d5d3da))
* **weapp:** 合并后工程隔离与决策记档（D100） ([8cd6e26](https://github.com/baiwumm/margin/commit/8cd6e2672c4513f34792d5ba4650ff5b5c717e97))
* **weapp:** gen-assets 默认路径适配子目录布局 ([cf4d175](https://github.com/baiwumm/margin/commit/cf4d175d7194a0c62013582c3c826efd3744cf6c))
* 用 Infisical 管理环境变量 ([01d0c64](https://github.com/baiwumm/margin/commit/01d0c64d2ecb5d206fa5e3ac689639d88443a3d4))

### 📝 Documentation | 文档

* 补齐社区健康文件（CONTRIBUTING / 行为准则 / issue 与 PR 模板） ([30a15a0](https://github.com/baiwumm/margin/commit/30a15a024f27734bd0fa58f6da1abbd104f66f84))
* 文档与社区文件同步至合并后布局 ([9811fd6](https://github.com/baiwumm/margin/commit/9811fd6b20fe55092e77dde5c823e87484d03328))
* 修正旧仓归档的前瞻性表述 ([0098628](https://github.com/baiwumm/margin/commit/0098628731f8da40b17ec45e597f9b595fd514d7))

### 👷‍ Build System | 构建

* **release:** 统一两端版本轴（v2.2.0 起单 tag 单 CHANGELOG） ([c1a50d6](https://github.com/baiwumm/margin/commit/c1a50d61f9e57a46f38a96ad6b5bf0d5b7cea2d8))
* **release:** sync 脚本豁免 no-console 并格式化 weapp-ci.yml ([79d3c8b](https://github.com/baiwumm/margin/commit/79d3c8b1a3e7405d766736adda6c365d488b9218))

### 🔧 Continuous Integration | CI 配置

* **weapp:** 小程序 CI 并入根仓库并接入 dependabot ([9f6c7d3](https://github.com/baiwumm/margin/commit/9f6c7d34fc53bf1c99220066803bb59638fa0ff4))
* **deps:** dependabot 新增 npm / actions 的 major 分组 ([4689257](https://github.com/baiwumm/margin/commit/46892576ad8f1557f7ea7425527fbc9e900a374d))

## [1.9.0](https://github.com/baiwumm/margin/compare/v1.8.0...v1.9.0) (2026-12-04)

### 🎫 Chores | 其他更新

* **deps:** 升级 npm minor/patch 组依赖 ([791eda9](https://github.com/baiwumm/margin/commit/791eda97bef74bea1e8f7044751b739d61f0e984))
* **deps:** 升级 prettier-plugin-astro 到 1.1.2 并适配新排版 ([1a7ad1a](https://github.com/baiwumm/margin/commit/1a7ad1a275dce01b864337f7d361f32b052cada8))
* **deps:** 升级 release-it 到 21.1.3 ([17d2086](https://github.com/baiwumm/margin/commit/17d2086e0a174137ff2d4ff5092e39bbc9ea81a5))

### 📝 Documentation | 文档

* **agents:** 推送纪律升级为核心红线 ([4a0724f](https://github.com/baiwumm/margin/commit/4a0724fcc9367a70fe84f47c6b7159e57bbe0b29))
* **plan:** 收口上线与人工验收结论，artifacts/ 加入忽略 ([6d7ac9d](https://github.com/baiwumm/margin/commit/6d7ac9debc2fe66db0e24d3c8170b60d55bf3247))
* **plan:** 记录 RELEASE_TOKEN 永不过期及其撤回路径 ([86245a4](https://github.com/baiwumm/margin/commit/86245a49124f357c5e8a1fa23a9915599eb4898a))
* **plan:** 记录 RELEASE_TOKEN 绕过 ruleset 的实测结论 ([3ee7384](https://github.com/baiwumm/margin/commit/3ee73842145c6b16c4bd84e311657017648abb00))
* **release:** 补全发版前置条件与发版后核对，本地应急流程写清楚 ([38c7b19](https://github.com/baiwumm/margin/commit/38c7b19d16cc27dbb78fed801686b74463573286))
* **release:** 记录推送纪律与下次发版的默认动作 ([5c564dc](https://github.com/baiwumm/margin/commit/5c564dc9e9fe70e38497020f788e81648989762b))
* **security:** 新增 SECURITY.md 安全策略 ([9b6e1f9](https://github.com/baiwumm/margin/commit/9b6e1f95c5c47b81eb9a2f9917ac74e8cc79c1e1))
* 清理文档里的日期历史叙述，只保留现状说明 ([203045d](https://github.com/baiwumm/margin/commit/203045de3963c031746ba479f99e532c65b4eedb))

### 🔧 Continuous Integration | CI 配置

* **release:** 一键发版改走 RELEASE_TOKEN 并补齐发版预检 ([f49e234](https://github.com/baiwumm/margin/commit/f49e23431a61113eb1b760c229c2e89cc4739b42))
* **release:** 删除临时令牌探针工作流 ([1ded0b5](https://github.com/baiwumm/margin/commit/1ded0b5242108feb04692bf5174fc939a5ed7df0))
* **release:** 推送凭证改用 RELEASE_TOKEN，并加临时探针验证 ([bae20be](https://github.com/baiwumm/margin/commit/bae20bec86fa305f2c9e0821df2ced0c5c5f0481))

## [1.8.0](https://github.com/baiwumm/margin/compare/v1.7.0...v1.8.0) (2026-12-03)

### ✨ Features | 新功能

* **ai:** 新增 AI 用量页，数据取自自托管 token-usage 公开快照 ([4648714](https://github.com/baiwumm/margin/commit/4648714d794eb351c571995f30da3aac5e766bd2))
* **content:** 新文章《ZCode 每天送 3 亿 Token：GLM-5.3-Flash 额度常态化》（规则表、领取三步、量级换算与三项限制，2 图） ([4ae0ac8](https://github.com/baiwumm/margin/commit/4ae0ac8b910245fed3548417792b0bf6ee19960b))
* **content:** 新增《读 vuejs-ai/skills：一套写给 AI 的 Vue 规范》文章（含 React 版对比与 A/B 实测） ([c4b29a9](https://github.com/baiwumm/margin/commit/c4b29a9471adeeca1b42d11194e3d5c282e366cc))
* **content:** 新增《统计工具开始收费后，我给自己写了个 AI 用量看板》文章 ([af586e3](https://github.com/baiwumm/margin/commit/af586e3f6587ca9c27c2124ac2b6155d6ba14fd5))
* **content:** 新增《mattpocock/skills：一套让 AI 先想清楚再写代码的 Agent Skills》文章（含四类失败模式与最小工作流） ([47417c8](https://github.com/baiwumm/margin/commit/47417c818708c29b94d3df0d895e8c1e879bc293))
* **friends:** 新增友链 墨堆 ([145d98d](https://github.com/baiwumm/margin/commit/145d98dae84bac0e94270c1572b906a0b83dc565))
* **friends:** 新增友链 滔滔网 ([b93a91b](https://github.com/baiwumm/margin/commit/b93a91b6f6893e32a34d8acb57403c3458438110))
* **friends:** 新增友链 Aiixi Bear 數位後花園、音乐虫子 ([ff8d34b](https://github.com/baiwumm/margin/commit/ff8d34b6f338b0b36333b2b9efc9a3c4327f8b34))
* **friends:** 新增友链「谨言慎行」 ([8e7384a](https://github.com/baiwumm/margin/commit/8e7384ad0e871bfe7992b940d4927965a514d274))
* **gallery,ux:** 画廊单图 alt 覆盖与列表页 j/k/Enter 导航 ([eb9b48c](https://github.com/baiwumm/margin/commit/eb9b48c9bf169382e7a4f56d97efd8b9a8edf14e))
* **post:** 支持文章系列导航 ([81ac73c](https://github.com/baiwumm/margin/commit/81ac73cdc4cab2a48ad17e03f6cba9485d4f64f4))
* **projects:** 置顶新增开源项目 token-usage ([2c73872](https://github.com/baiwumm/margin/commit/2c73872e3c445650c85d4b6baa4af40be776d08b))
* **projects:** token-usage 补充 npm 包链接 ([4d13af2](https://github.com/baiwumm/margin/commit/4d13af2c3740e375180a247955dbccba5237a170))
* **projects:** token-usage 卡片新增「用量看板」入口 ([fb5ca11](https://github.com/baiwumm/margin/commit/fb5ca118bb49ba4636d0ddc1ca358d96af189cbe))
* **rss:** RSS 阅读页换肤终端风——暗 [#0b0b0b](https://github.com/baiwumm/margin/issues/0b0b0b)、浅色方格纸，aurora 改 accent 相对混合 ([f5182c2](https://github.com/baiwumm/margin/commit/f5182c2880ca22b8c92c3fb95196366f7ff5aad1))
* **scripts:** 新增友链健康巡检脚本 ([f4cb5c9](https://github.com/baiwumm/margin/commit/f4cb5c9d512765e633a410e732706498319439a1))
* **seo:** 完成 SEO 审计修复——索引治理、结构化数据补全与图片可访问性 ([f5cb412](https://github.com/baiwumm/margin/commit/f5cb4124d2d96f45681ccb029e881bb73d2c267d))
* **seo:** 为 /ai-usage 生成专属分享卡 ([328dc54](https://github.com/baiwumm/margin/commit/328dc54641d2ace849b4729f06f1968691cb5774))
* **theme:** 浅色打印稿深化——墨水加深至 [#303036](https://github.com/baiwumm/margin/issues/303036)、选中态改荧光笔划过、浅色标题去 CRT 磷光光晕 ([3502082](https://github.com/baiwumm/margin/commit/35020828a27184e42c156e7375aa5b2e558d1fe9))
* **theme:** 浅色模式加工程方格纸纹理——「纸上的终端」，编辑器网格线母题，仅浅色叠加 ([332f2ac](https://github.com/baiwumm/margin/commit/332f2acbbb7131cb2338a0bafd79b69ede79feb7))
* **theme:** 全站背景终端化——暗色纯黑 [#0b0b0b](https://github.com/baiwumm/margin/issues/0b0b0b)、浅色去绿石灰白 [#f5f5f3](https://github.com/baiwumm/margin/issues/f5f5f3)，muted 中性化，theme-color 与 giscus 明暗两套主题同步 ([0b53dd5](https://github.com/baiwumm/margin/commit/0b53dd5b8bec336ad86ca0a822b2d1fa390c7555))
* **ui:** 代码块语法配色换 Atom One 系（one-light / one-dark-pro），呼应终端主题 ([8415f22](https://github.com/baiwumm/margin/commit/8415f22c616c7eb54dee02dd751c8c26e95a0079))
* **ui:** 文章代码块改 Mac 窗口风格——标题栏红黄绿灯/语言标签/文件名徽章收栏，底色对齐站点中性色，高亮行 accent 化 ([447aeab](https://github.com/baiwumm/margin/commit/447aeab1651c5f240e03cf606f3f833e7c99d023))

### 🐛 Bug Fixes | Bug 修复

* **a11y:** 清理低危无障碍、文案与路由细节 ([aa2df7c](https://github.com/baiwumm/margin/commit/aa2df7c3d8aa4f8b49266a7f3430996b874a4b9a))
* **a11y:** 热力图改为整块朗读，不再逐格暴露 ([e64c16e](https://github.com/baiwumm/margin/commit/e64c16e7a535d1192ad50d7c297589faba521687))
* **audio:** 修复音频跨页劫持与视频互斥 ([4d73a9d](https://github.com/baiwumm/margin/commit/4d73a9dc7c528e30485215c8776ed9be48ff2c41))
* **cache:** 音乐/视频缓存从永不过期改为 30 天有效 ([07e6069](https://github.com/baiwumm/margin/commit/07e6069082100b5ad29b73c724f3cc51d83ec6fb))
* **comments:** 统一评论页 URL 尾斜杠形态 ([4ba0f74](https://github.com/baiwumm/margin/commit/4ba0f74edebe9b6093c463982c3e8d268bf8d870))
* **content:** 统一集合开关与搜索和过渡边界 ([ba6699a](https://github.com/baiwumm/margin/commit/ba6699a72888fe43bd4ca4029916de35198dce2d))
* **content:** 统一阅读时长计算并修复链接清洗 ([562834c](https://github.com/baiwumm/margin/commit/562834c52d7b779ffcecae057e101c2f65614545))
* **export:** 收口导出层标签、URL 与资源格式口径 ([cc8d189](https://github.com/baiwumm/margin/commit/cc8d1892ad088564c95602725d368f2e1fad9ff4))
* **export:** 修复 Markdown 导出管线数据损坏 ([cf13bf6](https://github.com/baiwumm/margin/commit/cf13bf62d1dc184458732961a48d0d7407f311ae))
* **export:** 修复导出构建契约与产物一致性 ([513b6da](https://github.com/baiwumm/margin/commit/513b6da97932d5d6df6c6724709521322bc7c5b9))
* **images:** 修复图片压缩门禁并压缩存量图片 ([82f6296](https://github.com/baiwumm/margin/commit/82f6296c5d9b43cfd3161c0d59a5bd96005a4433))
* **lightbox:** 关闭灯箱时作废待解码的打开请求 ([b1e73d9](https://github.com/baiwumm/margin/commit/b1e73d909249b86d12a4776bdb28007bb2cff60c))
* **media:** 修复超像素上限的动图产物并统一视频目录 ([9d6bcd8](https://github.com/baiwumm/margin/commit/9d6bcd856638ffe8dbeee6c074a1be0ac9d40f10))
* **media:** 修复音视频路径与并发缓存写入 ([33b173f](https://github.com/baiwumm/margin/commit/33b173f1f7ac11df4a7036ac64006d24733b8c69))
* **moments:** 稳定瀑布流顺序与媒体状态 ([8c882f0](https://github.com/baiwumm/margin/commit/8c882f0864f9706d2b6e71dca670812b25d5dcf4))
* **parse:** 修复 GitHub 与 Markdown 解析边界 ([3e9bd12](https://github.com/baiwumm/margin/commit/3e9bd120488cdecbf4cde7f9b7852584c6a39403))
* **projects:** 修正项目卡片标签错位、+N 与置顶徽章折行 ([2988258](https://github.com/baiwumm/margin/commit/298825848d91db614bd726fdf02da0c9b2284bbf))
* **scripts:** processOne 的 JSDoc 返回类型修正为 Promise，消除 astro check ts(80007) 警告 ([e21beae](https://github.com/baiwumm/margin/commit/e21beaef97f1d48b29859ff5c139a06fd40b6a38))
* **theme:** 补全安全存储与主题状态同步 ([471d90e](https://github.com/baiwumm/margin/commit/471d90e876a8437d89282d4c4e92bd72a2e517f1))
* **ui:** 修复暗色精选与画廊语义色对比度 ([d990b77](https://github.com/baiwumm/margin/commit/d990b776e395a511fd6edbf1dd0547921814a87c))
* **ui:** 修复灯箱切图、滚动锁与手势边界 ([922eeb2](https://github.com/baiwumm/margin/commit/922eeb2538cc1e57d8c0e7f0dd9437086ca7c81b))
* **ui:** 修复浮层快捷键冲突与搜索双触发 ([e5dc71a](https://github.com/baiwumm/margin/commit/e5dc71a6064a241c2808086cb705bfecb26533bd))
* **ui:** 修复面包屑与评论的跨页生命周期 ([3243400](https://github.com/baiwumm/margin/commit/3243400b5fd85161612311bc7731d29db289df2e))
* **ui:** 修复文章脚本跨页残留与滚动重置 ([017fb94](https://github.com/baiwumm/margin/commit/017fb94abbbd46112ead6e4a8d98ed677790b285))
* **ui:** GitHub 贡献日历改为与 AI 用量同窗口同对齐 ([fa44a7e](https://github.com/baiwumm/margin/commit/fa44a7ed5abefb5980b645db6a0150390ae6f809))
* **ui:** GitHub 贡献日历首月标签与下月重叠 ([1ad6842](https://github.com/baiwumm/margin/commit/1ad68424165c65a9d173c7d829a57a90cad9bc56))

### 🎫 Chores | 其他更新

* 空提交验证 Cloudflare Workers 构建触发 ([6cd30cc](https://github.com/baiwumm/margin/commit/6cd30cc7e8283d168afc7118617fa6549802284d))
* **cache:** 刷新音乐与视频缓存时间戳 ([3a3c64a](https://github.com/baiwumm/margin/commit/3a3c64aacd2233e7ca89010e5335c273a5a6ff47))
* **data:** 刷新 AI 用量快照 ([a0a1bee](https://github.com/baiwumm/margin/commit/a0a1bee38ebf7ee8ec1dad1ade66e479d6eb6567))
* **data:** 刷新 AI 用量快照 ([02fb052](https://github.com/baiwumm/margin/commit/02fb052dfc396f24c6fa7d3e5d4d86b1e7aa59a4))
* **data:** 刷新 AI 用量快照 ([ad15cc3](https://github.com/baiwumm/margin/commit/ad15cc3dc569ea8afd12887d7e1a7a38c822d41e))
* **deploy:** 托管迁回 EdgeOne Makers，规范域名统一为 www（含裸域 301 与 giscus CORS 修复） ([fe2a482](https://github.com/baiwumm/margin/commit/fe2a48273d624d54e354769207836587b8d9a2e7))
* **deps:** 固定 basic-ftp 修复版本 ([7c7851b](https://github.com/baiwumm/margin/commit/7c7851b8855cd502182c5f84214a3f4d64c80294))
* **deps:** 批量合并 8 个 Dependabot 更新 ([#9](https://github.com/baiwumm/margin/issues/9)) ([a41f9f6](https://github.com/baiwumm/margin/commit/a41f9f6d94b84e038ad72b8bb5a71f4271efbab6))
* **deps:** 收口安全审计中的三个传递依赖告警 ([0524091](https://github.com/baiwumm/margin/commit/0524091560c20cd6abf4372bfe726e4275fc4f82))
* **deps:** 收口传递依赖告警并给 Dependabot 加 cooldown ([#10](https://github.com/baiwumm/margin/issues/10)) ([ff3b2ce](https://github.com/baiwumm/margin/commit/ff3b2cefcf44a50413f475c571afbdb7bcccb80a))
* **theme:** 删除已无引用的 default-og.webp（OG 已全量动态化），pitfalls 同步 ([5fbe63f](https://github.com/baiwumm/margin/commit/5fbe63f495ddb42f479c1bcc03c31136c8eeca4e))

### 📝 Documentation | 文档

* 红线措辞同步双语界面现状——导航等界面术语保留英文属特意设计（2026-10-20 拍板），避免后续协作误判为缺陷 ([c61a7f6](https://github.com/baiwumm/margin/commit/c61a7f69efa037ca38fff8982cbfd66c4530bce1))
* 同步文档与过期代码注释 ([85ff018](https://github.com/baiwumm/margin/commit/85ff018e4484e2ce6191e7fae986e7e92e80e82e))
* 修正过期表述并记录排序口径与图片档位约定 ([ef143e0](https://github.com/baiwumm/margin/commit/ef143e0e40470aedb586635d310f0c6155901910))
* **agents:** 提交规范统一使用 ai-commit-trailer ([a014f73](https://github.com/baiwumm/margin/commit/a014f7398b7fbf59b5613b28cd94d7fb1289eb01))
* **ai:** 说明 AI 用量数据只在构建期回源 ([f063fa9](https://github.com/baiwumm/margin/commit/f063fa921720bf8961567940e43aaba4bf7e36f4))
* **ai:** 同步 /ai-usage 的页面清单、环境变量与陷阱说明 ([1d8708c](https://github.com/baiwumm/margin/commit/1d8708cdca8288d8fc7a95ac2612bd90b41fbc03))
* **content:** 新增「成文后去 AI 味」创作规范，AGENTS.md 文档索引同步 ([1cac8a0](https://github.com/baiwumm/margin/commit/1cac8a04c3c82f3d72974c0f092451212539c466))
* **pitfalls:** 记录 Pagefind 索引体积的实测结论 ([a316212](https://github.com/baiwumm/margin/commit/a316212b9031cae0a73c66bda06b4127dfa7ca16))
* **plan:** 记录 P1-06 遗留的 Discussion 标题已补尾斜杠 ([4c1017b](https://github.com/baiwumm/margin/commit/4c1017b660de021ce6d615ed0c594c9e533eb6e2))
* **plan:** 记录跨仓遗留项已办结与 P2-05 的最终处置 ([04c859b](https://github.com/baiwumm/margin/commit/04c859b87fadc813469fb41ef83506de1be66c09))
* **plan:** 收口依赖审计残留结论并标注 P2-05 已评估不实施 ([ea597e1](https://github.com/baiwumm/margin/commit/ea597e138f499d87e2752bed04afa445cd57ea43))

### 💄 Styles | 风格

* 收口仓库 Prettier 格式漂移 ([81805cc](https://github.com/baiwumm/margin/commit/81805cc4418331e1ff342d726f20ddeb1dd7220e))

### ♻ Code Refactoring | 代码重构

* 收口四处灯箱脚本为共享控制器 ([02c23f7](https://github.com/baiwumm/margin/commit/02c23f7e8c28bb1fa977d9a94b90907d614f3fbc))
* **ai:** 移除定时刷新，改为构建期回源 ([4456e0c](https://github.com/baiwumm/margin/commit/4456e0c97076e9b257114756af313b783a66e2ee))
* **content:** 《读 vuejs-ai/skills》按 humanizer-zh 去 AI 味——删跨段重复表达，中文引号统一为「」 ([6dd06ce](https://github.com/baiwumm/margin/commit/6dd06ce4186bcee4af4e87c29ef320da7351a885))
* **lightbox:** 四处灯箱合并为共享 Lightbox 组件 ([fd22b6a](https://github.com/baiwumm/margin/commit/fd22b6ac3132cc0d14d3765d2eb7b83031bcc081))
* **types:** OG 模板与文件名校验器迁移到 TypeScript ([81c7741](https://github.com/baiwumm/margin/commit/81c7741ab60c314e874feae98fb2af7c2a19f10f))

### ⚡ Performance Improvements | 性能优化

* **build:** 构建后按内容去重字节相同的图片变体 ([3cd858c](https://github.com/baiwumm/margin/commit/3cd858c4b5c9e6f7f11ccc75b2c33a51a8f2cacb))
* **build:** 缓存字体与导出图片并收口内容 glob ([8351a19](https://github.com/baiwumm/margin/commit/8351a19cb40c0a35c24b0cd61127d76735671a87))
* **build:** 收敛图片变体档位并裁剪构建产物中的无引用图片 ([32f0df1](https://github.com/baiwumm/margin/commit/32f0df1b974d6aa3962869f8c2789136b90b0c7d))
* **fonts:** 字体 CSS 改为非阻塞加载 ([a71ff5c](https://github.com/baiwumm/margin/commit/a71ff5c16c13013a9b7def240b7220a7c1ec841a))
* **tags:** 去掉标签卡片逐卡生成的 View Transition 内联样式 ([c293507](https://github.com/baiwumm/margin/commit/c293507359275856cf7e96865e02c205a94f2e3a))
* **ui:** 优化辉光热力图与目录滚动并补齐无障碍 ([e58a8e0](https://github.com/baiwumm/margin/commit/e58a8e007e5f3b40dd5b447e4f1cf5fced00aefc))

### ✅ Tests | 测试

* 引入 node:test 单测与产物契约巡检 ([0f7eb85](https://github.com/baiwumm/margin/commit/0f7eb85a3daf6e72e8ad6718212427b1d28841d0))

### 🔧 Continuous Integration | CI 配置

* 统一 Node 版本并接入格式门禁 ([2042046](https://github.com/baiwumm/margin/commit/2042046374f45681bf5e1c9e4e18097cfa4b359b))
* 新增 lint + build 门禁与 Dependabot 周更配置 ([5cee80e](https://github.com/baiwumm/margin/commit/5cee80edd2529a54b11159ac7fa85223e65e438c))
* **ai:** 每 3 天定时刷新 AI 用量快照 ([bc190ae](https://github.com/baiwumm/margin/commit/bc190ae0945ff8761f22d6b3d116dbc6bc4da9f5))

## [1.7.0](https://github.com/baiwumm/margin/compare/v1.6.0...v1.7.0) (2026-10-20)

### ✨ Features | 新功能

* /disclaimer 免责声明页 + 页脚「内容声明」链接（D64 站点侧配套，与小程序端 pagesB/disclaimer 同文案两端对齐） ([583d1b4](https://github.com/baiwumm/margin/commit/583d1b4f4b0992ffe3828500163ef6743b5b9455))
* **blog:** 新增《free-for-dev 中文版：一个每天自动翻译、成本约零的穷鬼套餐索引》文章 ([273d014](https://github.com/baiwumm/margin/commit/273d014bd03a0812fa56098bac867274ce56765e))
* **blog:** 新增《从零开始 VibeCoding 一个项目：先立规范，再写代码》文章 ([44769bb](https://github.com/baiwumm/margin/commit/44769bbe598aeace554c5eafb3b131c3316c7558))
* **content:** 新文章《DeepSeek 刚更新，Qoder 就把它免费了》（Qoder 1024 预热、V4.1-Flash-1017 限时免费 0x，海报/官方公告/官网横幅/实机模型选择器 4 图、guizang 封面 ogImage） ([e8b6c74](https://github.com/baiwumm/margin/commit/e8b6c74e3d3ef69759fa0f094fcada523f45be56))
* **content:** 新文章《在 Zed 终端里跑 pi：我的极简 Agent 开发组合》（zed/vscode 冷启动与内存实测、pi 与 opencode 图鉴 7 图、guizang 封面 ogImage） ([bf877ac](https://github.com/baiwumm/margin/commit/bf877ac4806312639bc6e3253978c4e23a3e9f55))
* **export:** projects.json 加性下发 accountStars/joinedAt（D66，站点 hero 徽章口径）——逐项冗余避开信封/缓存层透传限制，拉取失败整组缺席，schemaVersion 保持 1 ([8079583](https://github.com/baiwumm/margin/commit/8079583ec028ee05336a300e92fc2dcadb9261c5))
* **export:** 搜索体积预算治理——正文索引口径 28→16 块、titles 提档 64KB、assertBudget 新增 80% 预警 ([640ae5b](https://github.com/baiwumm/margin/commit/640ae5be963d4c17eb08495ba35663efd8b40e5c))
* **og:** 全站动态 OG 换肤为黑底终端风——移植手作封面设计语言（Maple Mono CN 站内同源、2400×1260 渲染），post/site/tag 三模板统一，非文章页改用动态站点 OG，规范写入 docs/content.md ([614efe5](https://github.com/baiwumm/margin/commit/614efe50a21a5b9d6ebd19f052514d3736753bfb))
* **projects:** 新增 free-for-dev-zh 项目并补充 JavaScript 语言色映射 ([f2fe8db](https://github.com/baiwumm/margin/commit/f2fe8db8c5d8e80d8f0cffa9a4c8a56e80268d76))
* **tools:** pre-commit 钩子自动压缩暂存图片（core.hooksPath，pnpm hooks 启用） ([8ca287c](https://github.com/baiwumm/margin/commit/8ca287c1a2bef3320c3a3396adfb2605221078f9))
* **tools:** 新增图片压缩脚本 compress-images（pnpm images） ([34aff4a](https://github.com/baiwumm/margin/commit/34aff4ae46dcd1a786143657d499cb2f875ec5d7))

### 🎫 Chores | 其他更新

* **data:** 全量压缩存量图片——168 张瘦身 3.1MB，画质策略 mozjpeg q80 / webp q80 / png 无损与调色板择优，画廊大图到顶保留 ([d4567f7](https://github.com/baiwumm/margin/commit/d4567f7b571b311daaba420e2da0cfdae6c47ecf))
* **data:** 存量图片按现行压缩策略重压——55 张（文章截图 52、画廊 webp 3），画质策略与 d4567f7 一致 ([70669e1](https://github.com/baiwumm/margin/commit/70669e1a13d5c3749ed440f68fc54e172d54c4cb))

### 📝 Documentation | 文档

* **blog:** theme-switch-animation 文章对齐库 v0.5.1（15 种类型、reverse 选项），六张配图重绘为瑞士克莱因蓝风格并压缩（3080KB→1092KB） ([575c2a0](https://github.com/baiwumm/margin/commit/575c2a0d8e875c5b42222f196576b382d26a33d9))
* **blog:** 压缩 free-for-dev 中文版文章配图（1181KB→434KB，尺寸不变） ([ea89d7b](https://github.com/baiwumm/margin/commit/ea89d7b451521341c42fe26afc363e3f461e20e8))
* **license:** 版权主体统一为 baiwumm，移除模板遗留第三方署名 ([e9c4ebc](https://github.com/baiwumm/margin/commit/e9c4ebc02a1237df596a30e18577dcddaf43116d))
* **readme:** 小程序/公众号扫码双码 + 相关项目（三仓互指） ([0c6fb1b](https://github.com/baiwumm/margin/commit/0c6fb1b0c21d44ce6020d5dedb6f301acfaa5a39))
* **readme:** 版本口径一行——小程序 2.x / 站点 v1.x 两轴独立 ([f7214d0](https://github.com/baiwumm/margin/commit/f7214d048b085dbf40a9158313e11e068c7f91b1))
* 全量校对 AI 协作文档事实错误并补记 margin-app / margin-comments 关联项目 ([b8154d7](https://github.com/baiwumm/margin/commit/b8154d7cd36bfb6413dd314e2573f3338622037c))
* 新增图片压缩约定（AGENTS 红线、content 规范、development 命令） ([28e39ed](https://github.com/baiwumm/margin/commit/28e39ed5bc054c7ec49ee5e8fd9c25953e74b1c4))

### 💄 Styles | 风格

* **avatar:** 本站头像更换为新图（148KB→45KB），/friends 页「本站信息」三处引用同步改用 avatar.png ([8557f04](https://github.com/baiwumm/margin/commit/8557f040af6ab293df6442e9c7d346960e4b15cf))
* **footer:** 「内容声明」入口换盾牌图标，移至社交图标列右侧（/disclaimer 链接保留不变） ([751a46d](https://github.com/baiwumm/margin/commit/751a46deca8311d3e53ac59c7bac5c16160491d4))

### 🔧 Continuous Integration | CI 配置

* **release:** 关闭 release-it 默认 npm publish——静态站点无 npm 发布诉求，CI 无 npm 凭证导致新版 workflow 首跑失败 ([a203672](https://github.com/baiwumm/margin/commit/a203672408570917d975c131196273f2f3520f8f))
* **release:** 发版改为 workflow_dispatch + release-it 全自动流程 ([38ae039](https://github.com/baiwumm/margin/commit/38ae03920751a494f8eea5c1fd5b2cfd638f8004))
* 新增未压缩图片校验 workflow（push/PR 触发，--check 干跑兜底钩子） ([7d6529a](https://github.com/baiwumm/margin/commit/7d6529a620bb3fcaa5a3fbe8c0894a81bafcf4a3))
