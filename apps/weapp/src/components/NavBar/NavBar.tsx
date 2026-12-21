/**
 * 顶栏（margin Header.astro 同族，design.md §3 / §10 步骤 6）：
 * 居左 logo lockup（mark 56rpx + 字标 40rpx，明暗两版 PNG），
 * 居右搜索（步 7 接真 → pagesA/search 双层检索页）与主题切换（轻/暗直接翻转偏好，
 * 恢复跟随系统走 M2 偏好页）；滚动态 bg → surface + 底部发丝线，
 * 透明度随 navAlpha 渐显（页面 usePageScroll 传入，0.05 档量化控制重渲染）。
 * 高度 = 状态栏 + 88rpx。
 */
import { View, Image, Text } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { useEffect, useState } from "react";

import { changeTheme, useTheme } from "@/hooks/useTheme";
import { searchUrl } from "@/utils/routes";

import markLight from "@/assets/logo/mark-light.png";
import markDark from "@/assets/logo/mark-dark.png";
import wordmarkLight from "@/assets/logo/wordmark-light.png";
import wordmarkDark from "@/assets/logo/wordmark-dark.png";
import searchLight from "@/assets/deco/icon-search-light.png";
import searchDark from "@/assets/deco/icon-search-dark.png";
import moonLight from "@/assets/deco/icon-moon-light.png";
import sunDark from "@/assets/deco/icon-sun-dark.png";
import { navigatePage } from "@/utils/nav";

import "./NavBar.scss";

/** 读一次顶栏几何（px）：状态栏高度 + 右上角胶囊占掉的右侧宽度 */
function readMetrics(): { statusBar: number; capRight: number } {
  let statusBar = 44;
  let capRight = 0;
  try {
    // 状态栏高度；取不到时回落 44（iPhone 基准，不破坏原几何）
    statusBar = Taro.getWindowInfo().statusBarHeight ?? 44;
  } catch {
    statusBar = 44;
  }
  try {
    // 微信右上角胶囊按钮占宽（+8px 呼吸位）；实测 iPhone 12/13 档
    // cap.left=296 / windowWidth=390 ⇒ 102px；取不到时回落 0
    const cap = Taro.getMenuButtonBoundingClientRect();
    const win = Taro.getWindowInfo().windowWidth;
    capRight = cap && cap.left ? Math.max(0, win - cap.left + 8) : 0;
  } catch {
    capRight = 0;
  }
  return { statusBar, capRight };
}

/** 初始快照（非 hook 消费方用：detail 的 SPY_LINE 等模块级常量）。
 *  shortcut: 非 hook 消费方在折叠屏 / 分屏切换后仍是首帧值，升级时机 =
 *  真机上发现锚点偏差时改为随 useNavMetrics 派生。 */
const INITIAL_METRICS = readMetrics();
/** 状态栏高度（px）——SubNavBar 复用同一套顶栏几何 */
export const STATUS_BAR = INITIAL_METRICS.statusBar;
/** 右上角胶囊占宽（px）——NavBar 与 SubNavBar 共用这一份 */
export const CAP_RIGHT = INITIAL_METRICS.capRight;

/** 顶栏几何 hook（L16）：折叠屏 / 分屏 / PC 微信窗口变化时跟随更新。
 *  窗口尺寸不变时不触发重渲染（readMetrics 返回同值 ⇒ 对象新建但数值同）。 */
export function useNavMetrics(): { statusBar: number; capRight: number } {
  const [metrics, setMetrics] = useState(INITIAL_METRICS);
  useEffect(() => {
    const onChange = () => setMetrics(readMetrics());
    Taro.onWindowResize(onChange);
    return () => Taro.offWindowResize(onChange);
  }, []);
  return metrics;
}

/** 滚动渐显 alpha（scrollY/360 封顶 1），量化到 0.05 档 */
export function navAlpha(scrollTop: number): number {
  const a = Math.min(scrollTop / 360, 1);
  return Math.round(a * 20) / 20;
}

interface NavBarProps {
  /** navAlpha(scrollTop) 的返回值（页面 usePageScroll 里 setState） */
  alpha?: number;
}

export default function NavBar({ alpha = 0 }: NavBarProps) {
  const theme = useTheme();
  const dark = theme === "dark";
  const { statusBar, capRight } = useNavMetrics();

  const onSearch = () => {
    // 步 7 接真：双层检索页（titles 后台预热已由首页 mount 发起）
    navigatePage(searchUrl());
  };
  const onToggleTheme = () => {
    // M7：写运行时单例 + 落 prefs，与偏好页同一状态源（杀进程重进仍是新主题）
    changeTheme(dark ? "light" : "dark");
  };

  return (
    <>
      <View className='nav-root'>
        <View className='nav-bg' style={{ opacity: alpha }} />
        <View
          className='nav-row'
          style={{
            paddingTop: `${statusBar}px`,
            paddingRight: `${capRight}px`,
          }}
        >
          <View className='nav-logo'>
            <Image className='nav-mark' src={dark ? markDark : markLight} />
            <Image
              className='nav-wordmark'
              src={dark ? wordmarkDark : wordmarkLight}
            />
          </View>
          <View className='nav-actions'>
            <View
              className='nav-action'
              hoverClass='row-press'
              aria-label='搜索'
              onClick={onSearch}
            >
              <Image
                className='nav-action-icon'
                src={dark ? searchDark : searchLight}
              />
              <Text className='a11y-text'>搜索</Text>
            </View>
            <View
              className='nav-action'
              hoverClass='row-press'
              aria-label={dark ? "切换到浅色主题" : "切换到深色主题"}
              onClick={onToggleTheme}
            >
              <Image
                className='nav-action-icon'
                src={dark ? sunDark : moonLight}
              />
              <Text className='a11y-text'>{dark ? "切换到浅色主题" : "切换到深色主题"}</Text>
            </View>
          </View>
        </View>
      </View>
      <View
        className='nav-spacer'
        style={{ height: `calc(${statusBar}px + 88rpx)` }}
      />
    </>
  );
}
