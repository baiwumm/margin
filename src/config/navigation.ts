import {
  ABOUT_PATH,
  ARCHIVES_PATH,
  POSTS_DETAIL_SEGMENT,
  POSTS_LIST_PATH,
  PROJECTS_PATH,
  TAGS_LIST_PATH,
} from "../lib/content/paths.ts";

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
  { label: "文章", path: POSTS_LIST_PATH, icon: "file-text" },
  { label: "项目", path: PROJECTS_PATH, icon: "folder-git-2" },
  { label: "关于", path: ABOUT_PATH, icon: "user-round" },
];

export const SECONDARY_NAV: readonly NavItem[] = [
  { label: "标签", path: TAGS_LIST_PATH, icon: "tags" },
  { label: "归档", path: ARCHIVES_PATH, icon: "archive" },
];

export const HOME_PORTALS: readonly HomePortalItem[] = [
  {
    key: "posts",
    label: "文章",
    path: POSTS_LIST_PATH,
    kindLabel: "全部文章",
    icon: "file-text",
    dotTone: "foreground",
    description: "工程笔记、工具实践，以及偶尔的随笔。",
  },
  {
    key: "projects",
    label: "项目",
    path: PROJECTS_PATH,
    kindLabel: "开源",
    icon: "folder-git-2",
    dotTone: "olive",
    description: "做过的工具与库，记录实现与取舍。",
  },
  {
    key: "about",
    label: "关于",
    path: ABOUT_PATH,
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
    return targetPath === POSTS_LIST_PATH;
  const targetSegment = targetPath.split("/").filter(Boolean)[0] ?? "";
  return segment === targetSegment;
}
