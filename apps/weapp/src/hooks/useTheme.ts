/**
 * 主题 hook：系统暗色（onThemeChange）+ 偏好覆盖接口（偏好设置页已接入）。
 * - system：跟随系统（Taro.onThemeChange，app.json darkmode:true）
 * - preference：'system' | 'light' | 'dark'（app.ts 启动时从 prefs 水合注入）
 * 页面用法：root View 挂 `theme-dark` 类（tokens.css 的 .theme-dark 覆盖变量）。
 * 自定义 tabBar 在页面树内，变量自动继承；其自身的类切换由本 store 同步。
 */
import Taro, { onThemeChange } from "@tarojs/taro";
import { useEffect, useState } from "react";

import {
  getAccent,
  subscribeAccent,
  type AccentKey,
} from "@/config/accent";
import { setPrefs } from "@/utils/prefs";

export type Theme = "light" | "dark";
export type ThemePreference = "system" | Theme;

type Listener = (theme: Theme) => void;

let preference: ThemePreference = "system"; // app.ts 启动水合 + changeTheme 持久化
let system: Theme = "light";
const listeners = new Set<Listener>();
let bound = false;

function notify(): void {
  const t = resolved();
  for (const fn of listeners) fn(t);
}

function resolved(): Theme {
  return preference === "system" ? system : preference;
}

function bindSystem(): void {
  if (bound) return;
  bound = true;
  try {
    system = (Taro.getAppBaseInfo().theme as Theme) || "light";
  } catch {
    system = "light";
  }
  try {
    onThemeChange?.(res => {
      system = (res.theme as Theme) ?? "light";
      notify();
    });
  } catch {
    /* 不支持时不跟随 */
  }
}

/** 偏好设置页 / NavBar 快捷切换：强制浅/深（仅运行时，不落盘） */
export function setThemePreference(p: ThemePreference): void {
  preference = p;
  notify();
}

/**
 * 完整切换（M7 / P1-6）：写运行时单例 + 落 prefs 持久化，单一入口。
 * NavBar 快捷切换与偏好页都必须走这里，避免「切了不保存」的两个状态源。
 */
export function changeTheme(p: Exclude<ThemePreference, "system">): void {
  setThemePreference(p);
  setPrefs({ theme: p });
}

export function useTheme(): Theme {
  const [theme, setTheme] = useState<Theme>(resolved());

  useEffect(() => {
    bindSystem();
    setTheme(resolved());
    listeners.add(setTheme);
    return () => {
      listeners.delete(setTheme);
    };
  }, []);

  return theme;
}

/** 当前 accent（D5：模块级状态，默认 blue；偏好页 / app 启动水合负责持久化） */
export function useAccent(): AccentKey {
  const [accent, setAccentState] = useState<AccentKey>(getAccent());

  useEffect(() => subscribeAccent(setAccentState), []);

  return accent;
}

/** 页面 root 类名：`theme-dark`（偏好强制/系统暗色）+ `accent-<key>`（blue 免挂），
 * 对应 tokens.css 的变量组（design.md §10 步骤 9）。 */
export function useRootClass(): string {
  const theme = useTheme();
  const accent = useAccent();
  return `${theme === "dark" ? "theme-dark" : ""} ${
    accent === "blue" ? "" : `accent-${accent}`
  }`.trim();
}
