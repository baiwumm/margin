import eslintPluginAstro from "eslint-plugin-astro";
import globals from "globals";
import tseslint from "typescript-eslint";

export default [
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  { rules: { "no-console": "error" } },
  // apps/** = 小程序子项目（apps/weapp），自带 legacy .eslintrc（eslint 8），根 flat config 不扫
  { ignores: ["dist/**", ".astro", "public/pagefind/**", "apps/**"] },
];
