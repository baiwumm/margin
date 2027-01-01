#!/usr/bin/env node
/**
 * 构建第 0 步（development.md §3）：删除上次构建拷回 public/pagefind 的索引。
 * 否则 astro build 会把旧分片当静态文件拷进新的 dist/pagefind，与新生成的分片混在一起导致搜索结果引用过期页面。
 */
import { rm } from "node:fs/promises";
import path from "node:path";

const target = path.resolve("public/pagefind");

try {
  await rm(target, { recursive: true, force: true });
  process.stdout.write("已清理 public/pagefind\n");
} catch (error) {
  process.stderr.write(
    `清理 public/pagefind 失败：${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
}
