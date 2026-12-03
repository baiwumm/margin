import { randomUUID } from "node:crypto";
import { existsSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";

/** 同目录临时文件 + rename，避免并发读写时留下半截 JSON。 */
export function writeJsonAtomic(filePath: string, value: unknown): void {
  const tempPath = join(
    dirname(filePath),
    `.${basename(filePath)}.${process.pid}.${randomUUID()}.tmp`
  );

  try {
    writeFileSync(tempPath, `${JSON.stringify(value, null, 2)}\n`, {
      encoding: "utf-8",
      flag: "wx",
    });
    renameSync(tempPath, filePath);
  } finally {
    try {
      if (existsSync(tempPath)) unlinkSync(tempPath);
    } catch {
      // 清理失败不遮蔽原始写盘错误
    }
  }
}
