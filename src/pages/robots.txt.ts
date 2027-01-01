import type { APIRoute } from "astro";
import { SITE } from "../config/site.ts";
import { SEARCH_PATH } from "../lib/content/paths.ts";

const SEARCH_DISALLOW_PATH = SEARCH_PATH.replace(/\/+$/, "");

export const GET: APIRoute = () => {
  const body = [
    "User-agent: *",
    "Allow: /",
    `Disallow: ${SEARCH_DISALLOW_PATH}`,
    "Disallow: /pagefind/",
    "",
    `Sitemap: ${SITE.domain}/sitemap-index.xml`,
    "",
  ].join("\n");
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
