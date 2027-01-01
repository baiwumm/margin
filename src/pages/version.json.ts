import { readFileSync } from "node:fs";
import path from "node:path";
import type { APIRoute } from "astro";

const PACKAGE_JSON_PATH = path.resolve(process.cwd(), "package.json");

export const GET: APIRoute = () => {
  const pkg = JSON.parse(readFileSync(PACKAGE_JSON_PATH, "utf8")) as {
    version: string;
  };
  return new Response(`${JSON.stringify({ version: pkg.version })}\n`, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
