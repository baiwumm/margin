import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  HOME_PORTALS,
  PRIMARY_NAV,
  SECONDARY_NAV,
  isNavActive,
} from "../../src/config/navigation.ts";

describe("导航与入口配置文案", () => {
  it("桌面主导航与移动菜单标签为中文并各自带图标名", () => {
    assert.deepEqual(
      PRIMARY_NAV.map((item) => item.label),
      ["文章", "项目", "关于"],
    );
    assert.deepEqual(
      SECONDARY_NAV.map((item) => item.label),
      ["标签", "归档"],
    );
    for (const item of [...PRIMARY_NAV, ...SECONDARY_NAV]) {
      assert.ok(item.icon.length > 0);
    }
  });

  it("四处走走入口卡标题与主导航中文名称一致", () => {
    assert.deepEqual(
      HOME_PORTALS.map((item) => item.label),
      ["文章", "项目", "关于"],
    );
  });

  it("文章详情 /p/<slug>/ 与标签、归档都高亮一级导航「文章」", () => {
    assert.equal(isNavActive("/p/nestjs-filter/", "/posts/"), true);
    assert.equal(isNavActive("/posts/", "/posts/"), true);
    assert.equal(isNavActive("/tags/", "/posts/"), true);
    assert.equal(isNavActive("/archives/", "/posts/"), true);
    assert.equal(isNavActive("/p/nestjs-filter/", "/projects/"), false);
  });

  it("所有导航与入口路径都带前导与尾斜杠", () => {
    for (const item of [...PRIMARY_NAV, ...SECONDARY_NAV, ...HOME_PORTALS]) {
      assert.ok(item.path.startsWith("/"), `${item.label} 路径缺少前导斜杠`);
      assert.ok(item.path.endsWith("/"), `${item.label} 路径缺少尾斜杠`);
    }
  });
});
