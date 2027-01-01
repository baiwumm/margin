import { POSTS_DETAIL_SEGMENT } from "../lib/content/paths.ts";

export type NavIconName =
  "file-text" | "folder-git-2" | "user-round" | "tags" | "archive";

export interface NavItem {
  label: string;
  path: string;
  icon: NavIconName;
}

export type PortalKey = "posts" | "projects" | "about";
export type PortalDotTone = "foreground" | "olive" | "soft";
export type PortalIconName = "file-text" | "folder-git-2" | "user-round";

export interface HomePortalItem extends NavItem {
  key: PortalKey;
  kindLabel: string;
  icon: PortalIconName;
  dotTone: PortalDotTone;
  description: string;
}

export const PRIMARY_NAV: readonly NavItem[] = [
  { label: "文章", path: "/posts", icon: "file-text" },
  { label: "项目", path: "/projects", icon: "folder-git-2" },
  { label: "关于", path: "/about", icon: "user-round" },
];

export const SECONDARY_NAV: readonly NavItem[] = [
  { label: "标签", path: "/tags", icon: "tags" },
  { label: "归档", path: "/archives", icon: "archive" },
];

export const HOME_PORTALS: readonly HomePortalItem[] = [
  {
    key: "posts",
    label: "文章",
    path: "/posts",
    kindLabel: "全部文章",
    icon: "file-text",
    dotTone: "foreground",
    description: "工程笔记、工具实践，以及偶尔的随笔。",
  },
  {
    key: "projects",
    label: "项目",
    path: "/projects",
    kindLabel: "开源",
    icon: "folder-git-2",
    dotTone: "olive",
    description: "做过的工具与库，记录实现与取舍。",
  },
  {
    key: "about",
    label: "关于",
    path: "/about",
    kindLabel: "个人简介",
    icon: "user-round",
    dotTone: "soft",
    description: "我是谁、在做什么，以及这个站为什么叫 Margin。",
  },
];

export function isNavActive(currentPath: string, targetPath: string): boolean {
  const segment = currentPath.split("/").filter(Boolean)[0] ?? "";
  if (!segment) return targetPath === "/";
  if (
    segment === "tags" ||
    segment === "archives" ||
    segment === POSTS_DETAIL_SEGMENT
  )
    return targetPath === "/posts";
  const targetSegment = targetPath.split("/").filter(Boolean)[0] ?? "";
  return segment === targetSegment;
}

/** 当前已实现的路由集合；未建路由的导航与入口卡不输出 href。 */
const BUILT_ROUTE_PATHS = new Set<string>(["/posts", "/tags", "/archives"]);

export function isRouteBuilt(path: string): boolean {
  const clean = path.replace(/\/+$/, "");
  return BUILT_ROUTE_PATHS.has(clean === "" ? "/" : clean);
}

/** 已建路由统一输出带尾斜杠的 href，未建路由返回 undefined（不输出 href）。 */
export function routeHref(path: string): string | undefined {
  if (!isRouteBuilt(path)) return undefined;
  const clean = path.replace(/\/+$/, "");
  return clean === "" ? "/" : `${clean}/`;
}
