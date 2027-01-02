import { defineConfig, envField } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import {
  transformerNotationDiff,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers";
import tailwindcss from "@tailwindcss/vite";
import { rehypeExternalLinks } from "./src/lib/markdown/rehypeExternalLinks.ts";
import { rehypeFigure } from "./src/lib/markdown/rehypeFigure.ts";
import { rehypeTableWrap } from "./src/lib/markdown/rehypeTableWrap.ts";
import { remarkGallery } from "./src/lib/markdown/remarkGallery.ts";
import { remarkLinkCard } from "./src/lib/markdown/remarkLinkCard.ts";
import { remarkMusic } from "./src/lib/markdown/remarkMusic.ts";
import { remarkRemoveTocMarker } from "./src/lib/markdown/remarkRemoveTocMarker.ts";
import { remarkVideo } from "./src/lib/markdown/remarkVideo.ts";
import { transformerFileName } from "./src/lib/markdown/transformerFileName.ts";
import { SEARCH_PATH } from "./src/lib/content/paths.ts";

// /search 为 noindex、/404 为错误页，均不进入 sitemap。
const SITEMAP_EXCLUDED_PATHS = new Set([
  SEARCH_PATH.replace(/\/+$/, ""),
  "/404",
  "/404.html",
]);

export default defineConfig({
  site: "https://www.baiwumm.com",
  trailingSlash: "always",
  prefetch: false,
  integrations: [
    mdx({ extendMarkdownConfig: true }),
    sitemap({
      filter: (page) =>
        !SITEMAP_EXCLUDED_PATHS.has(new URL(page).pathname.replace(/\/+$/, "")),
    }),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [
        remarkRemoveTocMarker,
        remarkLinkCard,
        remarkMusic,
        remarkVideo,
        remarkGallery,
      ],
      rehypePlugins: [rehypeExternalLinks, rehypeFigure, rehypeTableWrap],
    }),
    shikiConfig: {
      themes: { light: "one-light", dark: "one-dark-pro" },
      defaultColor: false,
      wrap: false,
      transformers: [
        transformerFileName(),
        transformerNotationHighlight(),
        transformerNotationWordHighlight(),
        transformerNotationDiff({ matchAlgorithm: "v3" }),
      ],
    },
  },
  image: {
    breakpoints: [640, 800, 1200, 1600],
  },
  vite: {
    plugins: [tailwindcss()],
  },
  env: {
    schema: {
      PUBLIC_SOCIAL_GITHUB: envField.string({
        context: "client",
        access: "public",
        optional: true,
      }),
      PUBLIC_SOCIAL_X: envField.string({
        context: "client",
        access: "public",
        optional: true,
      }),
      PUBLIC_SOCIAL_LINKEDIN: envField.string({
        context: "client",
        access: "public",
        optional: true,
      }),
      PUBLIC_SOCIAL_EMAIL: envField.string({
        context: "client",
        access: "public",
        optional: true,
      }),
      PUBLIC_GISCUS_REPO: envField.string({
        context: "client",
        access: "public",
        optional: true,
      }),
      PUBLIC_GISCUS_REPO_ID: envField.string({
        context: "client",
        access: "public",
        optional: true,
      }),
      PUBLIC_GISCUS_CATEGORY: envField.string({
        context: "client",
        access: "public",
        optional: true,
      }),
      PUBLIC_GISCUS_CATEGORY_ID: envField.string({
        context: "client",
        access: "public",
        optional: true,
      }),
      PUBLIC_GOOGLE_SITE_VERIFICATION: envField.string({
        context: "client",
        access: "public",
        optional: true,
      }),
      GITHUB_TOKEN: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
    },
  },
});
