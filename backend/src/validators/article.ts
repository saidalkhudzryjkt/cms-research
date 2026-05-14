import { z } from "zod";
import { paginationQuerySchema } from "./common.js";

export const articleListQuerySchema = paginationQuerySchema.extend({
  status: z.enum(["draft", "published", "archived"]).optional(),
  visibility: z.enum(["public", "private"]).optional(),
  categorySlug: z.string().optional(),
  category: z.string().optional(),
  tag: z.string().optional(),
});

export const articleCreateSchema = z.object({
  title: z.string().min(3).max(200),
  slug: z.string().min(3).max(240),
  excerpt: z.string().min(10).max(500),
  contentJson: z.unknown(),
  coverImage: z.string().url().optional(),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  visibility: z.enum(["public", "private"]).default("public"),
  categoryId: z.string().cuid().optional(),
  category: z.string().optional(),
  tagIds: z.array(z.string().cuid()).optional(),
  tags: z.array(z.string()).optional(),
  readingTime: z.number().int().positive().max(180).default(1),
});

export const articleUpdateSchema = articleCreateSchema.partial();
