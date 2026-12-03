/**
 * 友链健康巡检（手动运行，不接入 `pnpm build` 与 CI，避免外站波动卡发布）：
 * `node scripts/check-links.mjs`
 *
 * 并发请求 `src/data/friends.ts` 里全部站点 URL 与头像，输出可达性清单；
 * 有异常时以退出码 1 结束，方便本地或临时流水线判断。
 */
/* eslint-disable no-console -- CLI 报表输出 */
import { allFriends } from "../src/data/friends.ts";

const CONCURRENCY = 6;
const TIMEOUT_MS = 10_000;

/**
 * 先 HEAD，405/501 等方法不支持时退回 GET（部分站点拒绝 HEAD）。
 * 跟随重定向，只关心最终状态码与网络错误。
 */
async function probe(url) {
  const attempt = async method => {
    const response = await fetch(url, {
      method,
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "user-agent": "margin-link-check/1.0" },
    });
    if (method === "HEAD" && [405, 501].includes(response.status)) {
      return null;
    }
    return response;
  };

  try {
    const response = (await attempt("HEAD")) ?? (await attempt("GET"));
    return response.ok
      ? { ok: true, status: response.status }
      : { ok: false, status: response.status };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

const targets = [];
for (const friend of allFriends) {
  targets.push({ label: `${friend.name} 站点`, url: friend.url });
  if (friend.avatar) {
    targets.push({ label: `${friend.name} 头像`, url: friend.avatar });
  }
}

const results = [];
let cursor = 0;
async function worker() {
  while (cursor < targets.length) {
    const target = targets[cursor++];
    const result = await probe(target.url);
    results.push({ ...target, ...result });
  }
}

console.log(`开始巡检 ${targets.length} 个地址（并发 ${CONCURRENCY}）…`);
await Promise.all(
  Array.from({ length: Math.min(CONCURRENCY, targets.length) }, worker)
);

const failures = results.filter(result => !result.ok);
console.log(`\n通过 ${results.length - failures.length} / ${results.length}`);
for (const failure of failures) {
  const detail = failure.error
    ? `网络错误：${failure.error}`
    : `HTTP ${failure.status}`;
  console.log(`✗ ${failure.label} — ${failure.url}（${detail}）`);
}

if (failures.length > 0) {
  console.log("\n请逐条确认：站点已下线、拒绝爬虫，还是地址写错。");
  process.exitCode = 1;
} else {
  console.log("全部可达。");
}
