# Changelog

> **历史归档（2026-12-21，D100）**：margin-app 仓库并入 margin 仓库后启用统一
> 版本轴——v2.2.0 起两端共用同一版本号与 tag，后续发版条目记录在仓库根目录的
> [CHANGELOG.md](../../CHANGELOG.md)。本文件保留 v2.1.3 及更早的小程序历史；
> 文中指向 baiwumm/margin-app 的链接在旧仓归档后仍可访问。

## [2.1.3](https://github.com/baiwumm/margin-app/compare/v2.1.2...v2.1.3) (2026-12-09)

### 🐛 Bug Fixes | Bug 修复

* CHANGELOG/Release 的假 issue 链接 + 根因防护 ([fe95aad](https://github.com/baiwumm/margin-app/commit/fe95aadbe696c9308b67d20f748ffb4785e21d79))
* 下架全部原生视频播放，修复「视频服务类目」审核驳回（D99） ([8ef56cc](https://github.com/baiwumm/margin-app/commit/8ef56cc4b22d92febfd1c91d6fe3d1a9db7b31a4))

### 📝 Documentation | 文档

* 依赖告警清零的处置记档（D98） ([ed9a016](https://github.com/baiwumm/margin-app/commit/ed9a01643d43426162d8789f449c0012dc2222f2))
* 修复被 shell 吞掉的标识符（toolchain-quirks 假 issue 链接那条） ([f1ae8ce](https://github.com/baiwumm/margin-app/commit/f1ae8ce0a348dcc6f35c5763c8471b141abdb05a))

### ✅ Tests | 测试

* 补提交 moment-video 单测的删除（D99 跟随组件下架） ([76cf59c](https://github.com/baiwumm/margin-app/commit/76cf59c0568bcafc7e69090c3d6201478d5bed1e))

### 👷‍ Build System | 构建

* vitest 3 → 4（清 4 条告警，238 例零改动） ([b1d20c1](https://github.com/baiwumm/margin-app/commit/b1d20c1d755acc3c9fcc9e66ca0ed95ddfb9fbbd))
* 再清三条可修告警（glob / minimatch / vite 补丁线） ([3cf3168](https://github.com/baiwumm/margin-app/commit/3cf3168b46ea026e48282e55a9e9f997caa78251))
* 再清运维两处（minimatch 补丁 + glob / html-minifier 跨大版本） ([4f5ca6a](https://github.com/baiwumm/margin-app/commit/4f5ca6ab5013a4f1165d829bc1016c9e4b916c75))

## [2.1.2](https://github.com/baiwumm/margin-app/compare/v2.1.1...v2.1.2) (2026-12-09)

### 🐛 Bug Fixes | Bug 修复

* custom-tab-bar 读屏文本不再显示（组件样式隔离） ([163daf1](https://github.com/baiwumm/margin-app/commit/163daf1c23480bb5be535f1c62a6f7ba6931cb57))
* 补 themeLocation，暗色下原生窗口跟随系统（P2-12 收尾 / L16） ([ce619c3](https://github.com/baiwumm/margin-app/commit/ce619c36599eddce38b06c5b32bf8b18d4cd3ac4))

### 📝 Documentation | 文档

* AGENTS.md 同步五道检查与发版事实 ([ec783da](https://github.com/baiwumm/margin-app/commit/ec783da770e86ae69fa4313aacd3198b7c10447a))
* 修复被 shell 吞掉的标识符（toolchain-quirks 组件隔离那条） ([b220a59](https://github.com/baiwumm/margin-app/commit/b220a5929906b0ee06c3ad0192169371fa906dd1))
* 同步文档漂移（托管平台 / 语义色 / 快照残留 / lint 说明） ([cf43afd](https://github.com/baiwumm/margin-app/commit/cf43afd0b112b58b6e93f4a31dff313ebf05fa4a))
* 清理计划文档过期勾选框 ([1185596](https://github.com/baiwumm/margin-app/commit/1185596f2358acde2f346f3c5082b8a75e0d437e))
* 记档「不做 Taro 4.3 升级」的评估与触发条件（D96） ([0efaf9c](https://github.com/baiwumm/margin-app/commit/0efaf9c7daa443834d308d5ebdd14b284a2256d4))

### 👷‍ Build System | 构建

* swiper 钉到 12.1.2，清掉最后一条可修的 critical ([5c36a20](https://github.com/baiwumm/margin-app/commit/5c36a2056376ce49977f81f3ccf5cbab71b6f19a))

## [2.1.1](https://github.com/baiwumm/margin-app/compare/v2.1.0...v2.1.1) (2026-12-09)

### ✨ Features | 新功能

* 产物自洽巡检 test:dist（P2-1 / S2） ([7604356](https://github.com/baiwumm/margin-app/commit/7604356b4c257846bac9fa5fa1c6512459acb8d8))
* 全局错误与未处理拒绝钩子（P2-5 / L8） ([ac1a056](https://github.com/baiwumm/margin-app/commit/ac1a0561ed9cce13496acaecb8227d3f773fdf5a))
* 正文自托管视频内嵌播放（D82） ([683ad8b](https://github.com/baiwumm/margin-app/commit/683ad8b3f8434238e4ce347efcc0e9827a029daf))
* 正文行内链接可点击（D80） ([1ed956b](https://github.com/baiwumm/margin-app/commit/1ed956b84971eab2ab7dd5447d4a19eb8c8f693a))
* 系列导航落地（P2-16 / S9，D91） ([6a0a55d](https://github.com/baiwumm/margin-app/commit/6a0a55dfe2a8eef056ad490c88031f988d4daf9a))
* 纯图标按钮补 aria-label（P2-15 / S8） ([7355742](https://github.com/baiwumm/margin-app/commit/735574258090283df692d300db70db12deb59896))
* 运行时数据形状守卫 + decisions 失效链接修复（P2-3 / S3，D85） ([6f5a36f](https://github.com/baiwumm/margin-app/commit/6f5a36fd91afd2b8d525cb659d48af6d18b0dd0b))

### 🐛 Bug Fixes | Bug 修复

* bootstrap 末尾接水位主动淘汰（P1-10 步骤 b / D84） ([66f96e7](https://github.com/baiwumm/margin-app/commit/66f96e700051783056b6bc60b5e1e7f24cdbcd72))
* fetchAndCache 写盘失败不吞数据（P1-10 步骤 e / D84） ([87df8ab](https://github.com/baiwumm/margin-app/commit/87df8ab6f69d61bcada4ec35aca12d254bb45556))
* MusicBlock 边界与硬编码兜底 URL（P2-6 / P2-8 可做部分） ([83454bd](https://github.com/baiwumm/margin-app/commit/83454bd365f76ae5c4129876a24a6cd3e67e88d0))
* unknown 块按内容归类，无内容标签不再出横幅（D83） ([dd16482](https://github.com/baiwumm/margin-app/commit/dd164823aa38bd1a7af78d498a55fe747fa57f43))
* 主题快捷切换写入偏好 ([36e7752](https://github.com/baiwumm/margin-app/commit/36e7752f946144d1b0722e936ce2a8b59520c3a6))
* 分享直达时返回键回退首页 ([a3e5eed](https://github.com/baiwumm/margin-app/commit/a3e5eed1300d038b61d4f0e95588d661f58842b1))
* 备忘命中校验 envelope buildId（P1-10 步骤 f / D84） ([ff71a28](https://github.com/baiwumm/margin-app/commit/ff71a28920ea96b63a85945d0315e7cdd737b68d))
* 无障碍改隐藏文本——aria-label 在 Taro 4.2.1 不透传（P2-15 修正 / D90） ([3579cb8](https://github.com/baiwumm/margin-app/commit/3579cb885d3f7a5d39eab21c42b592170d4349ba))
* 正文图按原图比例占位 ([ed23dda](https://github.com/baiwumm/margin-app/commit/ed23dda4c244b7221e05694c1d86e3f6ea2f20b1))
* 瞬间分月统一本地时区，月份不被回填重置（P2-11 / L15，D86） ([edc342d](https://github.com/baiwumm/margin-app/commit/edc342dfb679780604215592b002b1b2229b7af0))
* 移除 manifest 失败分支的 process.env 残留，bootstrap 收尾必达 ([0cd27eb](https://github.com/baiwumm/margin-app/commit/0cd27ebd4b0056ba159902e062bf44aadc9b2017))
* 资产脚本四处修正（P2-9 / L13） ([faa31f0](https://github.com/baiwumm/margin-app/commit/faa31f0bc67e7696a88e2b972f45734c8eba58a3)), closes [#353538](https://github.com/baiwumm/margin-app/issues/353538) [#f6f7f8](https://github.com/baiwumm/margin-app/issues/f6f7f8)
* 集合页加载失败态与重试 ([afa6330](https://github.com/baiwumm/margin-app/commit/afa633085c6e6f655852b1be7e708e48a949637f))
* 顶栏几何跟随窗口变化 + 过期注释同步（P2-12 / L16+L17） ([d7afbaf](https://github.com/baiwumm/margin-app/commit/d7afbaf17270dab4ab29c27f4489e91eb7e77e95))

### 🎫 Chores | 其他更新

* 字体失败改一次性告警、移除取证用成功日志（P2-10 / L14+L17） ([dc49872](https://github.com/baiwumm/margin-app/commit/dc498728aed0565a0b2f391ca9dd134aad0128d8))
* 死代码与过期注释清理、lint 脚本去 --fix（P2-12 / L16+L17） ([04db8ad](https://github.com/baiwumm/margin-app/commit/04db8ad1e5eeebb09a9b1030d51f83f09ac69b5b))
* 治理对齐 margin（P2-2 / S1） ([9342972](https://github.com/baiwumm/margin-app/commit/934297271f1e81da5ba35a1acb70476e29e1569b))
* 补齐社区健康文件与 Dependabot 收敛规则 ([0cee24b](https://github.com/baiwumm/margin-app/commit/0cee24b0b220038eda30f1ba95144a8aeac0388a)), closes [7/#8](https://github.com/7/margin-app/issues/8)

### 📝 Documentation | 文档

* D83 行笔误修正（重复句清理） ([e7da4bb](https://github.com/baiwumm/margin-app/commit/e7da4bb59511bdaf0dc86889abbd97b828087894))
* P0-1 勾选并记录 ([d0b2011](https://github.com/baiwumm/margin-app/commit/d0b20117f3f8185aaef51f12b73573b2b53ff39f))
* P0-1 远端验收补勾 ([af6a1a0](https://github.com/baiwumm/margin-app/commit/af6a1a095dcfd8bd0c8f35e763447565b24709ec))
* P0-2 勾选并记录 ([099fbe1](https://github.com/baiwumm/margin-app/commit/099fbe1e8d666c95ea8af2c18c7ae3465dba0af0))
* P0-3 勾选并记录 ([29b8805](https://github.com/baiwumm/margin-app/commit/29b880576a9bb29f8c1e00f607afcc2187cb876f))
* P0-4 勾选并记录 ([206afd0](https://github.com/baiwumm/margin-app/commit/206afd0b3b59f3911caddb5dd68e095aa5032235))
* P1-1 勾选并记录 ([4085136](https://github.com/baiwumm/margin-app/commit/4085136fa2d7083aa498e19d51ff39e548b99f96))
* P1-10 勾选并记录 ([d7aabfa](https://github.com/baiwumm/margin-app/commit/d7aabfa69480aeeec628bf93f9226eee6ea17a91))
* P1-2 勾选并记录 ([550b84a](https://github.com/baiwumm/margin-app/commit/550b84aa6996b0b1e962158c82a5d153d3d4a9d3))
* P1-3 勾选并记录 ([2fa2bf8](https://github.com/baiwumm/margin-app/commit/2fa2bf8ad8cce56a778bf0f0de7e0b51678b0b5d))
* P1-4 勾选并记录 ([f22312c](https://github.com/baiwumm/margin-app/commit/f22312c8a2b5cf45637b7d354ca3510611fc06f1))
* P1-5 勾选并记录 ([e55ed07](https://github.com/baiwumm/margin-app/commit/e55ed07b73336893ee6ff373070c555f94882c73))
* P1-6 勾选并记录 ([ff7a626](https://github.com/baiwumm/margin-app/commit/ff7a62627224d87e849f7d36a50328fbfb997a72))
* P1-7 勾选并记录 ([2ec062a](https://github.com/baiwumm/margin-app/commit/2ec062a79d4db8d340f668c9e8f0ee5b0104903c))
* P1-8 / P1-10 真机复看补勾 ([00c1ed1](https://github.com/baiwumm/margin-app/commit/00c1ed1ab67814fec6c4e17b5f5155169c7e25bd))
* P1-8 勾选并记录 ([f066733](https://github.com/baiwumm/margin-app/commit/f066733e9880569576285fe67f36b4b2dee037f6))
* P1-8 标题补勾 + 执行中新发现记档 ([1946758](https://github.com/baiwumm/margin-app/commit/1946758bf8df3a2ffc13fd1a26c2f8d8cd9f4cb3))
* P1-9 勾选并记录 ([412fb6f](https://github.com/baiwumm/margin-app/commit/412fb6fb2e566352ff8612fe697a8f688aefd650))
* P2-11 勾选并记录 ([c5f34d8](https://github.com/baiwumm/margin-app/commit/c5f34d885a188a3420c8e1c12d752aa83fd57ea0))
* P2-12 勾选并记录 ([3138d63](https://github.com/baiwumm/margin-app/commit/3138d63521d64b2d7af996b52f3f6fbcf72cdc55))
* P2-15 勾选并记录 ([96601dc](https://github.com/baiwumm/margin-app/commit/96601dc3f7813665f03634bb819e11a03d303847))
* P2-16 两仓闭环勾选 ([faa5f29](https://github.com/baiwumm/margin-app/commit/faa5f29d92443efee0572cde756a3ac59bd36dfe))
* P2-3 勾选并记录 ([e691392](https://github.com/baiwumm/margin-app/commit/e691392c80a264f0bf5ff12e16ad48169a567bce))
* P2-4 勾选并记录 ([67a2336](https://github.com/baiwumm/margin-app/commit/67a2336bacbf96739c4313c8a9c478b76895eef9))
* P2-5 勾选并记录 ([d86871d](https://github.com/baiwumm/margin-app/commit/d86871dc6f928138f2caf63a423e681702e9c9c7))
* P2-6/P2-8 部分完成勾选（余真机项与邮箱拍板） ([273e07d](https://github.com/baiwumm/margin-app/commit/273e07d67264767e401997f3f9aae7dcf31078fe))
* P2-7 勾选并记录（store 工厂留待另立单元） ([aa4e9b6](https://github.com/baiwumm/margin-app/commit/aa4e9b6ea36d555fdba35dd76fc8c8046ca1429d))
* 修复计划状态置为执行中 ([f44ccb5](https://github.com/baiwumm/margin-app/commit/f44ccb596386f1d6c7b275740689eb17e7690333))
* 修正状态行被 shell 吞掉的 series 一词 ([d6f0621](https://github.com/baiwumm/margin-app/commit/d6f06218372e63deba652252ac3f73625cb245c8))
* 全部真机项验收通过，P2 收尾勾选 ([8b3200d](https://github.com/baiwumm/margin-app/commit/8b3200d1b285c5a99f6417f441fa95ffe33fc596))
* 同步友链体积预算为 16KB ([c18693e](https://github.com/baiwumm/margin-app/commit/c18693e1dac0c50c3fe18fb9aed2f6c5d79c4f54))
* 契约文档与类型对齐线上产物 ([c3869c0](https://github.com/baiwumm/margin-app/commit/c3869c01315491d18beccb92d3b9a5db49da2137))
* 安全与依赖治理收口记档（D92） ([71280ae](https://github.com/baiwumm/margin-app/commit/71280aefecaa5620a15d88c28d2ee81a52a4c53c))
* 收录审计报告与修复计划 ([3385b9f](https://github.com/baiwumm/margin-app/commit/3385b9f6d59965582652041fd7c027b7d8dcf0ae))
* 校正 AssetRef.format/bytes 与 pinyin 的真实口径 ([7ed8bc5](https://github.com/baiwumm/margin-app/commit/7ed8bc5d33adf6494cb6fca92bfc2fbde0ff099b))
* 治理收尾记档（D93） ([adb17c3](https://github.com/baiwumm/margin-app/commit/adb17c381cc54a2d4cdb3cf9dbdca33446f561b6))
* 真机冒烟通过，P0 + P1 前八项验收补勾 ([acae79b](https://github.com/baiwumm/margin-app/commit/acae79bb0dc47f8d2b8ce2609c8adfffdc523de9))
* 补齐执行总进度表与真机验收尾巴，全文一致性收尾 ([03b72c6](https://github.com/baiwumm/margin-app/commit/03b72c664bfd988022301fb3f60eebfe8c8c586a))
* 计划状态行更新为 P2 收尾口径 ([23702f6](https://github.com/baiwumm/margin-app/commit/23702f63f08d4cfcfb2f1fa1f923555bb38605c4))

### 💄 Styles | 风格

* 同步站点语义色调色板（D81） ([c5ba610](https://github.com/baiwumm/margin-app/commit/c5ba6103a3c89f187c439e366322253e470862f9)), closes [#f5f5f3](https://github.com/baiwumm/margin-app/issues/f5f5f3)

### ♻ Code Refactoring | 代码重构

* LRU 写入串行化 + 字节口径 utf8Bytes（P1-10 步骤 d / D84） ([e2a6837](https://github.com/baiwumm/margin-app/commit/e2a6837d5ea1a94e1dfb13037c1cfeb8224bea74))
* useManifest 共享 bootstrap + 30s 最小间隔（P1-10 步骤 g / D84） ([c83ae60](https://github.com/baiwumm/margin-app/commit/c83ae60e95402e0d39f7be0c460ab730bf759550))
* 三处重复实现去重（P2-7 / L11） ([fce1959](https://github.com/baiwumm/margin-app/commit/fce1959b6e188f65e6cc84fe1ce5d98e2b846023))
* 离线快照不做，删除 KEY_SNAPSHOT（P1-10 步骤 c / D84） ([006962d](https://github.com/baiwumm/margin-app/commit/006962d3258a8db64921b03196ce8b7e1c161863))
* 统一站内跳转封装（P2-4 / L6） ([bd0d2fb](https://github.com/baiwumm/margin-app/commit/bd0d2fbb940cf6c6ee7cd40e9f23e418b604f82a))
* 驱逐时序改为新键写成功后再删旧键（P1-10 步骤 a / D84） ([08865d3](https://github.com/baiwumm/margin-app/commit/08865d3ef3e61b655ec30d9084c903fe3eb569e4))

### ⚡ Performance Improvements | 性能优化

* SWR 短 TTL 省流 + 邮箱口径定档（P2-14 / P2-8，D88+D89） ([28ce3a3](https://github.com/baiwumm/margin-app/commit/28ce3a3ff5c482e4b8c5d0059d7e5f12f9664684))
* 搜索结果分批渲染与输入防抖 ([52336df](https://github.com/baiwumm/margin-app/commit/52336df1f298e70bce8a92f3e8db982ad02863d1))

### ✅ Tests | 测试

* routes ↔ app.config 一致性单测（P2-3 / S5） ([c305c86](https://github.com/baiwumm/margin-app/commit/c305c86a481b30a811b41bb019cf1908160ef77e))
* WXSS 硬约束扫描固化为单测（P2-3 / S4） ([61e534c](https://github.com/baiwumm/margin-app/commit/61e534c97c75cbc0e5f06a245d1fe921dd12d452))

### 👷‍ Build System | 构建

* @tarojs/webpack5-runner 只保留 devDependencies（P1-8 步骤 2） ([44cbf25](https://github.com/baiwumm/margin-app/commit/44cbf25b6fef8392e3c150e0af2b3f1e2cb9b8be))
* babel preset 回到 ^7 对齐 babel-preset-taro peer（P1-8 步骤 1） ([0ac2749](https://github.com/baiwumm/margin-app/commit/0ac27490c683cf8c7d613967000e92660b27410b))
* basic-ftp 钉到 6.2.4（剩余 moderate 里唯一便宜的补丁） ([26ec913](https://github.com/baiwumm/margin-app/commit/26ec91389274b8fb56d8d9f81fdace04c1411f53))
* **deps-dev:** bump @babel/core from 7.29.7 to 7.29.16 ([#5](https://github.com/baiwumm/margin-app/issues/5)) ([dc165f2](https://github.com/baiwumm/margin-app/commit/dc165f2654c03ddf5db97679d61b914d09940305))
* **deps-dev:** bump the minor-and-patch group with 4 updates ([#10](https://github.com/baiwumm/margin-app/issues/10)) ([73c7364](https://github.com/baiwumm/margin-app/commit/73c7364b92816e7a6f7903e92f6e72546c97c073))
* **deps-dev:** bump weapp-tailwindcss ([#13](https://github.com/baiwumm/margin-app/issues/13)) ([cfaa029](https://github.com/baiwumm/margin-app/commit/cfaa029c99a065c534566047c28a9dd876777c97))
* pnpm audit 收口——overrides 钉修复版本（P1-8 步骤 3） ([23baf02](https://github.com/baiwumm/margin-app/commit/23baf02d1bfb339eba696bef269023bdbaf30abc))
* vitest 1.6 → 3.x 升级单元（连带 vite 6 / tinypool 2），audit 34 → 26 ([9d49673](https://github.com/baiwumm/margin-app/commit/9d49673c9961da0ea7e0e279cfb088f396f9abfb))
* 依赖统一刷新一轮，audit 54 → 34（安全更新收口） ([b6e3fac](https://github.com/baiwumm/margin-app/commit/b6e3fac8dcb18a538580572caeed37fb07efd2cc)), closes [#7](https://github.com/baiwumm/margin-app/issues/7)

### 🔧 Continuous Integration | CI 配置

* ci.yml 补最小权限声明（CodeQL actions/missing-workflow-permissions） ([543afe5](https://github.com/baiwumm/margin-app/commit/543afe523088918a88259563c2ad3375c1e0cd96))
* 主分支 Ruleset + 发版改走 RELEASE_TOKEN（D94） ([b452d08](https://github.com/baiwumm/margin-app/commit/b452d0874a1c94dc126a73638504f512a7d4173d))
* 修复 pnpm/action-setup 与 packageManager 版本冲突 ([8c63d22](https://github.com/baiwumm/margin-app/commit/8c63d2293cda2ac59bb48ce8e53f9c57f85de9c7))
* 发版链路补 token 守卫与凭证注入方式（D95 补记 D94） ([7e01a19](https://github.com/baiwumm/margin-app/commit/7e01a1977123c8802d753ced4b30d8b4abe8c65e))

## [2.1.0](https://github.com/baiwumm/margin-app/compare/v2.0.0...v2.1.0) (2026-10-20)

### ✨ Features | 新功能

* **theme:** 视觉基准同步 margin 终端风（D1）——暗 [#0b0b0b](https://github.com/baiwumm/margin-app/issues/0b0b0b) / 浅方格纸版 [#f5f5f3](https://github.com/baiwumm/margin-app/issues/f5f5f3)、墨水 [#303036](https://github.com/baiwumm/margin-app/issues/303036)，muted/surface/accent-mix 派生全量重算 ([f9b4130](https://github.com/baiwumm/margin-app/commit/f9b41303748fdd648cdfdf196993fd4d271728f5))
* **ui:** 代码块头部改 Mac 窗口风格——加红黄绿灯、语言/文件名弱化为 muted、复制按钮改 muted 胶囊；SHIKI_SURFACE 同步 Atom One 系实测值（浅 [#fff](https://github.com/baiwumm/margin-app/issues/fff)/[#383a42](https://github.com/baiwumm/margin-app/issues/383a42)、暗 [#121212](https://github.com/baiwumm/margin-app/issues/121212)/[#abb2bf](https://github.com/baiwumm/margin-app/issues/abb2bf)） ([7c42b88](https://github.com/baiwumm/margin-app/commit/7c42b88bc99c5e400d08ac193974fc4fb8f15e9c))

### 🔧 Continuous Integration | CI 配置

* **release:** 补 packageManager 字段（pnpm@12.6.0，对齐 margin）——release workflow 的 pnpm/action-setup 因缺版本号首跑失败 ([619ad7a](https://github.com/baiwumm/margin-app/commit/619ad7aba1da6954db8ffdda5aa96f16829d8cb0))
* **release:** 重新生成 pnpm-lock.yaml 对齐 package.json——frozen-lockfile 校验失败（本地开发用 npm，lock 久未同步） ([71a4bbc](https://github.com/baiwumm/margin-app/commit/71a4bbc17d717c247b75e05731c81a24dadf4d31))
* 发版自动化——release-it 对齐 margin 机制 + 版本两轴独立口径（D79） ([ada6a1c](https://github.com/baiwumm/margin-app/commit/ada6a1c0ccdf1818c68fce308867b8e2872fdcd0))
