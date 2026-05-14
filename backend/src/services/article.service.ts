import { articleRepository } from "@/repositories/article.repository.js";
import { normalizeStatus, normalizeVisibility } from "@/lib/serializers.js";
import { prisma } from "@/lib/prisma.js";
import { pickSortField, pickSortOrder } from "@/utils/sort.js";
import type { Prisma } from "@prisma/client";

export const articleService = {
  async list(query: {
    page: number;
    limit: number;
    search?: string;
    status?: "draft" | "published" | "archived";
    visibility?: "public" | "private";
    categorySlug?: string;
    category?: string;
    tag?: string;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
  }) {
    const where: Prisma.ArticleWhereInput = {
      deletedAt: null,
      ...(query.status ? { status: normalizeStatus(query.status) } : {}),
      ...(query.visibility ? { visibility: normalizeVisibility(query.visibility) } : {}),
      ...(query.categorySlug || query.category
        ? { category: { slug: query.categorySlug ?? query.category } }
        : {}),
      ...(query.tag ? { tags: { some: { tag: { slug: query.tag } } } } : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: "insensitive" } },
              { excerpt: { contains: query.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const safeSortBy = pickSortField(query.sortBy, ["createdAt", "updatedAt", "publishedAt", "views", "title"] as const, "createdAt");
    const orderBy: Prisma.ArticleOrderByWithRelationInput = {
      [safeSortBy]: pickSortOrder(query.sortOrder),
    };

    return articleRepository.list({
      where,
      orderBy,
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
  },
  async findOrCreateCategoryBySlug(slug: string, _userId: string) {
    const existing = await prisma.category.findFirst({
      where: { slug, deletedAt: null },
    });
    if (existing) return existing;
    return prisma.category.create({
      data: {
        slug,
        name: slug.replace(/-/g, " "),
      },
    });
  },
  async findOrCreateTagsBySlugs(slugs: string[], _userId: string) {
    const normalized = Array.from(
      new Set(
        slugs
          .map((slug) => slug.trim().toLowerCase())
          .filter(Boolean),
      ),
    );
    if (normalized.length === 0) return [];
    const existing = await prisma.tag.findMany({
      where: { slug: { in: normalized }, deletedAt: null },
    });
    const existingSet = new Set(existing.map((tag) => tag.slug));
    const missing = normalized.filter((slug) => !existingSet.has(slug));
    if (missing.length > 0) {
      await prisma.tag.createMany({
        data: missing.map((slug) => ({ slug, name: slug })),
        skipDuplicates: true,
      });
    }
    return prisma.tag.findMany({
      where: { slug: { in: normalized }, deletedAt: null },
    });
  },
};
