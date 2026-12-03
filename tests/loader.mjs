/**
 * node:test 用的极简解析器：让测试可以直接 import `src/` 下的 TS 模块。
 * - `@/xxx` → `src/xxx`
 * - 无扩展名的相对路径依次尝试 `.ts` / `.js` / `index.ts`
 * - 包内子路径（如 `dayjs/plugin/utc`，Vite 能解析、Node 不能）补 `.js` 兜底
 * 只用 Node 内置的 ESM hooks，零新增依赖。
 */
const SRC = new URL("../src/", import.meta.url).href;

async function resolveFirst(candidates, context, nextResolve) {
  let lastError;
  for (const candidate of candidates) {
    try {
      return await nextResolve(candidate, context);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const base = new URL(specifier.slice(2), SRC).href;
    return resolveFirst(
      [base, `${base}.ts`, `${base}.js`, `${base}/index.ts`],
      context,
      nextResolve
    );
  }

  if (specifier.startsWith("./") || specifier.startsWith("../")) {
    return resolveFirst(
      [
        specifier,
        `${specifier}.ts`,
        `${specifier}.js`,
        `${specifier}/index.ts`,
      ],
      context,
      nextResolve
    );
  }

  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    for (const suffix of [".js", ".ts"]) {
      try {
        return await nextResolve(specifier + suffix, context);
      } catch {
        // 继续尝试下一个后缀
      }
    }
    throw error;
  }
}
