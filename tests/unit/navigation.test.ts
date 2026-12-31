import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  HOME_PORTALS,
  PRIMARY_NAV,
  SECONDARY_NAV,
} from "../../src/config/navigation.ts";

describe("导航与入口配置文案", () => {
  it("桌面主导航与移动菜单标签为中文并各自带图标名", () => {
    assert.deepEqual(
      PRIMARY_NAV.map((item) => item.label),
      ["文章", "项目", "画廊", "关于"],
    );
    assert.deepEqual(
      SECONDARY_NAV.map((item) => item.label),
      ["标签", "归档", "友链", "瞬间"],
    );
    for (const item of [...PRIMARY_NAV, ...SECONDARY_NAV]) {
      assert.ok(item.icon.length > 0);
    }
  });

  it("四处走走入口卡标题与主导航中文名称一致", () => {
    assert.deepEqual(
      HOME_PORTALS.map((item) => item.label),
      ["文章", "画廊", "项目", "关于"],
    );
  });
});
