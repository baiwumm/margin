import { slugifyStr } from "./slugify";

export function getViewTransitionName(scope: string, id: string): string {
  const suffix =
    slugifyStr(id)
      .replace(/\./g, "-")
      .replace(/^[-_]+|[-_]+$/g, "") || "item";
  return `vt-${scope}-${suffix}`;
}
