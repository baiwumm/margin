import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatChineseDate,
  formatDottedDate,
} from "../../src/lib/content/datetime.ts";

describe("日期格式化", () => {
  const instant = new Date("2026-01-01T16:30:00.000Z");

  it("formatChineseDate 按指定时区输出 YYYY年MM月DD日", () => {
    assert.equal(formatChineseDate(instant, "Asia/Shanghai"), "2026年01月02日");
    assert.equal(formatChineseDate(instant, "UTC"), "2026年01月01日");
  });

  it("formatDottedDate 按指定时区输出 YYYY.MM.DD 且补零", () => {
    assert.equal(formatDottedDate(instant, "Asia/Shanghai"), "2026.01.02");
    assert.equal(formatDottedDate(instant, "UTC"), "2026.01.01");
  });
});
