import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({
    pattern: "**/[^_]*.{md,mdx}",
    base: "./src/content/blog",
    // 目录式文章取目录名作为 slug，平铺文章取去掉扩展名的文件名，保证 URL 稳定。
    generateId: ({ entry }) =>
      entry.replace(/\/index\.mdx?$/, "").replace(/\.mdx?$/, ""),
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      pubDatetime: z.coerce.date(),
      modDatetime: z.coerce.date().optional().nullable(),
      tags: z.array(z.string()).default(["others"]),
      featured: z.boolean().optional(),
      draft: z.boolean().optional(),
      series: z.string().optional(),
      ogImage: z.union([image(), z.string()]).optional(),
      coverImage: image().optional(),
      canonicalURL: z.string().optional(),
      timezone: z.string().optional(),
    }),
});

export const collections = { blog };
