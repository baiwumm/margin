export type NavIconName =
  | "file-text"
  | "folder-git-2"
  | "images"
  | "user-round"
  | "tags"
  | "archive"
  | "users"
  | "coffee";

export interface NavItem {
  label: string;
  path: string;
  icon: NavIconName;
}

export type PortalKey = "posts" | "galleries" | "projects" | "about";
export type PortalDotTone = "foreground" | "accent" | "olive" | "soft";
export type PortalIconName =
  "file-text" | "images" | "folder-git-2" | "user-round";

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
  { label: "画廊", path: "/galleries", icon: "images" },
  { label: "关于", path: "/about", icon: "user-round" },
];

export const SECONDARY_NAV: readonly NavItem[] = [
  { label: "标签", path: "/tags", icon: "tags" },
  { label: "归档", path: "/archives", icon: "archive" },
  { label: "友链", path: "/friends", icon: "users" },
  { label: "瞬间", path: "/moments", icon: "coffee" },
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
    key: "galleries",
    label: "画廊",
    path: "/galleries",
    kindLabel: "影像",
    icon: "images",
    dotTone: "accent",
    description: "照片与旅途影像，偶尔离开屏幕。",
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
  if (segment === "tags" || segment === "archives")
    return targetPath === "/posts";
  const targetSegment = targetPath.split("/").filter(Boolean)[0] ?? "";
  return segment === targetSegment;
}
