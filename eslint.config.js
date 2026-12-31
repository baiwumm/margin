import eslintPluginAstro from "eslint-plugin-astro";
import globals from "globals";
import tseslint from "typescript-eslint";

export default [
  {
    ignores: [
      "node_modules/**",
      "dist/**",
      ".astro/**",
      ".agents/**",
      "bohrium/**",
      "public/pagefind/**",
    ],
  },
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs["flat/recommended"],
  {
    files: [
      "src/**/*.{ts,js}",
      "tests/**/*.ts",
      "*.config.{ts,js,mjs}",
      ".prettierrc.mjs",
    ],
    languageOptions: {
      globals: { ...globals.node, ...globals.browser },
    },
  },
  {
    rules: {
      "no-console": "error",
    },
  },
];
