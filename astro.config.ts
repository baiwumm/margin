import { defineConfig, envField, fontProviders } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import {
  transformerNotationDiff,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers";
import { transformerFileName } from "./src/utils/transformers/fileName";
import { remarkRemoveTocMarker } from "./src/utils/remarkRemoveTocMarker";
import { remarkLinkCard } from "./src/utils/remarkLinkCard";
import { remarkMusic } from "./src/utils/remarkMusic";
import { remarkVideo } from "./src/utils/remarkVideo";
import { rehypeExternalLinks } from "./src/utils/rehypeExternalLinks";
import { SITE } from "./src/config";

// https://astro.build/config
export default defineConfig({
  site: SITE.website,
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "hover",
  },
  devToolbar: {
    enabled: false, // disable the Astro Dev Toolbar (dev-only UI)
  },
  integrations: [
    mdx({
      extendMarkdownConfig: true,
    }),
    sitemap({
      // page 是完整 URL 且带尾斜杠：搜索页不参与索引，功能页跟随各自开关。
      filter: page => {
        const pathname = new URL(page).pathname.replace(/\/+$/, "") || "/";
        if (pathname === "/search") return false;
        const gatedRoutes: Array<[boolean, string]> = [
          [SITE.showArchives, "/archives"],
          [SITE.showProjects, "/projects"],
          [SITE.showFriends, "/friends"],
          [SITE.showAiUsage, "/ai-usage"],
          [SITE.showGalleries, "/galleries"],
          [SITE.showMoments, "/moments"],
        ];
        return !gatedRoutes.some(
          ([enabled, route]) =>
            !enabled && (pathname === route || pathname.startsWith(`${route}/`))
        );
      },
    }),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [
        remarkRemoveTocMarker,
        remarkLinkCard,
        remarkMusic,
        remarkVideo,
      ],
      rehypePlugins: [rehypeExternalLinks],
    }),
    shikiConfig: {
      // For more themes, visit https://shiki.style/themes
      // Atom One 系：终端编辑器血统，呼应全站终端风（底色由 typography.css 对齐站点中性色）
      themes: { light: "one-light", dark: "one-dark-pro" },
      defaultColor: false,
      wrap: false,
      transformers: [
        transformerFileName({ style: "v2", hideDot: false }),
        transformerNotationHighlight(),
        transformerNotationWordHighlight(),
        transformerNotationDiff({ matchAlgorithm: "v3" }),
      ],
    },
  },
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      exclude: ["@resvg/resvg-js"],
    },
  },
  image: {
    responsiveStyles: true,
    layout: "constrained",
    // 变体档位收敛（2026-11-17）：Astro 默认 7 档（640→2560），正文内联图
    // 每张要落 6–7 份变体。这里只保留 4 档，且全部 ⊆ 导出层 TIERS
    // （src/utils/export/images.ts），导出直接复用站点已产出的变体。
    // 卡片 / 画廊等自带 widths 的组件不受此项影响。
    breakpoints: [640, 800, 1200, 1600],
  },
  env: {
    schema: {
      PUBLIC_GOOGLE_SITE_VERIFICATION: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
      // ── Personal / social links ──────────────────────────────────────────
      // Set these in .env (never commit personal data to the repo).
      // Any variable left unset will simply hide that social link.
      // See .env.example for the full list.
      PUBLIC_SOCIAL_GITHUB: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
      PUBLIC_SOCIAL_X: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
      PUBLIC_SOCIAL_LINKEDIN: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
      PUBLIC_SOCIAL_EMAIL: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
      // Giscus comments (GitHub Discussions). The repo must be public.
      PUBLIC_GISCUS_REPO: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
      PUBLIC_GISCUS_REPO_ID: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
      PUBLIC_GISCUS_CATEGORY: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
      PUBLIC_GISCUS_CATEGORY_ID: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
    },
  },

  fonts: [
    // 全站字体统一为 Maple Mono CN（经 Layout 内联的 /giscus/fonts CSS 加载），
    // Wotfard 仅作字体栈兜底；此前的 Sriracha / Fira Code 注册已被移除
    {
      name: "Wotfard",
      cssVariable: "--font-wotfard",
      fallbacks: ["sans-serif"],
      provider: fontProviders.local(),
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/wotfard.woff2"],
          },
        ],
      },
    },
  ],
});
