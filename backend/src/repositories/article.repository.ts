import { prisma } from "@/lib/prisma.js";
import type { Prisma } from "@prisma/client";

export const articleRepository = {
  async list(params: {
    where: Prisma.ArticleWhereInput;
    orderBy: Prisma.ArticleOrderByWithRelationInput;
    skip: number;
    take: number;
  }) {
    const [items, total] = await Promise.all([
      prisma.article.findMany({
        where: params.where,
        orderBy: params.orderBy,
        skip: params.skip,
        take: params.take,
        include: {
          author: { select: { id: true, username: true, avatar: true } },
          category: true,
          tags: { include: { tag: true } },
        },
      }),
      prisma.article.count({ where: params.where }),
    ]);
    return { items, total };
  },
  findBySlug(slug: string) {
    return prisma.article.findFirst({
      where: { slug, deletedAt: null },
      include: {
        author: { select: { id: true, username: true, avatar: true } },
        category: true,
        tags: { include: { tag: true } },
      },
    });
  },
  findById(id: string) {
    return prisma.article.findFirst({
      where: { id, deletedAt: null },
      include: {
        author: { select: { id: true, username: true, avatar: true } },
        category: true,
        tags: { include: { tag: true } },
      },
    });
  },
  create(data: Prisma.ArticleCreateInput) {
    return prisma.article.create({
      data,
      include: {
        author: { select: { id: true, username: true, avatar: true } },
        category: true,
        tags: { include: { tag: true } },
      },
    });
  },
  update(id: string, data: Prisma.ArticleUpdateInput) {
    return prisma.article.update({
      where: { id },
      data,
      include: {
        author: { select: { id: true, username: true, avatar: true } },
        category: true,
        tags: { include: { tag: true } },
      },
    });
  },
  softDelete(id: string) {
    return prisma.article.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  },
};
