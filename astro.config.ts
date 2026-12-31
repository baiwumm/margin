import { defineConfig, envField } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://www.baiwumm.com",
  trailingSlash: "always",
  prefetch: false,
  integrations: [sitemap()],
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
