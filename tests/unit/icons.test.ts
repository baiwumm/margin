import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getIconData } from "@iconify/utils";
import lucideJson from "@iconify-json/lucide/icons.json" with { type: "json" };
import {
  HOME_PORTALS,
  PRIMARY_NAV,
  SECONDARY_NAV,
} from "../../src/config/navigation.ts";

describe("图标数据", () => {
  it("所有入口卡与导航项配置的 icon 在本地 Lucide 数据中均可解析", () => {
    for (const portal of HOME_PORTALS) {
      assert.ok(
        getIconData(lucideJson, portal.icon),
        `缺少入口卡图标 ${portal.icon}`,
      );
    }
    for (const item of [...PRIMARY_NAV, ...SECONDARY_NAV]) {
      assert.ok(
        getIconData(lucideJson, item.icon),
        `缺少导航图标 ${item.icon}`,
      );
    }
  });

  it("界面固定引用的 Lucide 图标键全部存在（防图标包改名静默失效）", () => {
    const requiredIcons = [
      "book-open",
      "user-round",
      "arrow-right",
      "calendar-days",
      "clock",
      "sparkles",
    ];
    for (const name of requiredIcons) {
      assert.ok(getIconData(lucideJson, name), `缺少界面图标 ${name}`);
    }
  });
});
