import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const metadata = z.object({
  title: z.string().max(60),
  description: z.string().max(160),
  heading: z.string(),
});
const article = metadata.extend({ resources: z.array(z.string()).default([]) });

export const collections = {
  sections: defineCollection({
    loader: glob({ pattern: "*.md", base: "./src/sections" }),
    schema: z.object({ heading: z.string() }),
  }),
  categories: defineCollection({
    loader: glob({ pattern: "*.md", base: "./src/categories" }),
    schema: metadata.extend({ topic: z.string() }),
  }),
  guides: defineCollection({ loader: glob({ pattern: "*.md", base: "./src/guides" }), schema: article }),
  comparisons: defineCollection({ loader: glob({ pattern: "*.md", base: "./src/comparisons" }), schema: article }),
  documents: defineCollection({ loader: glob({ pattern: "*.md", base: "./src/documents" }), schema: article }),
};
