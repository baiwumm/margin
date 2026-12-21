/**
 * 统一版本轴（2026-12-21 仓库并入，apps/weapp/docs/decisions.md D100）：
 * 把根 package.json 的版本同步进 apps/weapp/package.json。
 *
 * 由根 .release-it.json 的 after:bump 钩子调用：release-it bump 完根版本后、
 * 构建发版提交前运行。改动会被显式暂存（release-it 的 git add --update 也会
 * 收走该已修改文件，这里显式 add 以保证行为不依赖插件内部实现），使发版提交
 * 同时包含两份 package.json。
 *
 * 只做 version 行的原位替换，不重排 JSON，保证 diff 只有版本号一行。
 * 用法：node scripts/sync-weapp-version.mjs（在仓库根运行）
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { execSync } from 'node:child_process'

const rootVersion = JSON.parse(readFileSync('package.json', 'utf8')).version
const weappPath = 'apps/weapp/package.json'
let weappPkg = readFileSync(weappPath, 'utf8')

const before = weappPkg
weappPkg = weappPkg.replace(/^ {2}"version": "[^"]+",/m, `  "version": "${rootVersion}",`)

if (weappPkg === before) {
  throw new Error('未匹配到 apps/weapp/package.json 顶层 version 行（文件格式变化？），中止')
}

if (JSON.parse(weappPkg).version !== rootVersion) {
  throw new Error('替换后版本校验失败，中止')
}

writeFileSync(weappPath, weappPkg)
execSync(`git add ${weappPath}`, { stdio: 'ignore' })
// 发版期的有意输出（发版日志），非调试残留：豁免 no-console 红线
// eslint-disable-next-line no-console
console.log(`sync-weapp-version: apps/weapp/package.json -> ${rootVersion}（已暂存）`)
