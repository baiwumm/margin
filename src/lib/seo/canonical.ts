import { SITE } from "../../config/site.ts";

/** 站内 pathname 转规范绝对 URL；站点 trailingSlash: "always"，调用方传入带尾斜杠的路径。 */
export function canonicalUrl(pathname: string): string {
  return new URL(pathname, SITE.domain).href;
}
