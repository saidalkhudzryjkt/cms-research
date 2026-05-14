import { UserStatus } from "@prisma/client";
import { z } from "zod";
import { paginationQuerySchema } from "./common.js";

export const listQuerySchema = paginationQuerySchema;

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120),
  description: z.string().trim().max(400).optional(),
});

export const categoryUpdateSchema = categorySchema.partial();

export const tagSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120),
});

export const tagUpdateSchema = tagSchema.partial();

export const userCreateSchema = z.object({
  username: z.string().trim().min(3).max(80),
  email: z.email(),
  password: z.string().min(8).max(128),
  roleId: z.string().cuid(),
  avatar: z.string().url().optional(),
});

export const userUpdateSchema = z.object({
  username: z.string().trim().min(3).max(80).optional(),
  email: z.email().optional(),
  password: z.string().min(8).max(128).optional(),
  roleId: z.string().cuid().optional(),
  avatar: z.string().url().nullable().optional(),
  status: z.nativeEnum(UserStatus).optional(),
});

export const contentStatusSchema = z.enum(["draft", "published", "archived"]);
export const visibilitySchema = z.enum(["public", "private"]);

export const researchSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().min(3).max(240),
  abstract: z.string().trim().min(10).max(2000),
  body: z.unknown(),
  status: contentStatusSchema.default("draft"),
  visibility: visibilitySchema.default("private"),
});

export const researchUpdateSchema = researchSchema.partial();

export const vaultSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().min(3).max(240),
  summary: z.string().trim().min(10).max(500),
  content: z.unknown(),
  tier: z.string().trim().min(2).max(60),
});

export const vaultUpdateSchema = vaultSchema.partial();
