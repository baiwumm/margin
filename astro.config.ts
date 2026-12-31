import { defineConfig, envField } from "astro/config";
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
import { remarkRemoveTocMarker } from "./src/lib/markdown/remarkRemoveTocMarker.ts";
import { transformerFileName } from "./src/lib/markdown/transformerFileName.ts";

export default defineConfig({
  site: "https://www.baiwumm.com",
  trailingSlash: "always",
  prefetch: false,
  integrations: [sitemap()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkRemoveTocMarker],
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
    },
  },
});
