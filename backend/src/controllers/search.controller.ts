import type { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { prisma } from "@/lib/prisma.js";

const searchSchema = z.object({
  q: z.string().min(1).max(100),
  type: z.enum(["articles", "portfolio", "all"]).default("all"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const searchController = {
  async search(request: FastifyRequest, reply: FastifyReply) {
    const { q, type, page, limit } = searchSchema.parse(request.query);
    const offset = (page - 1) * limit;

    const results: any = {
      articles: [],
      portfolio: [],
      total: 0,
      page,
      limit,
      hasMore: false,
    };

    // Search articles
    if (type === "articles" || type === "all") {
      const articles = await prisma.article.findMany({
        where: {
          AND: [
            { deletedAt: null },
            {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { excerpt: { contains: q, mode: "insensitive" } },
                { category: { name: { contains: q, mode: "insensitive" } } },
                { tags: { some: { tag: { name: { contains: q, mode: "insensitive" } } } } },
              ],
            },
          ],
        },
        include: {
          author: { select: { id: true, username: true, avatar: true } },
          category: { select: { id: true, name: true, slug: true } },
          tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
          _count: { select: { tags: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: type === "articles" ? offset : 0,
        take: type === "articles" ? limit : 5,
      });

      results.articles = articles.map(article => ({
        ...article,
        tags: article.tags.map(t => t.tag),
      }));
    }

    // Search portfolio
    if (type === "portfolio" || type === "all") {
      const portfolio = await prisma.portfolio.findMany({
        where: {
          AND: [
            { deletedAt: null },
            {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { description: { contains: q, mode: "insensitive" } },
                { type: { contains: q, mode: "insensitive" } },
                { tags: { has: q } },
              ],
            },
          ],
        },
        include: {
          author: { select: { id: true, username: true, avatar: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: type === "portfolio" ? offset : 0,
        take: type === "portfolio" ? limit : 5,
      });

      results.portfolio = portfolio;
    }

    // Calculate total and hasMore
    const articleCount = type === "portfolio" ? 0 : await prisma.article.count({
      where: {
        AND: [
          { deletedAt: null },
          {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { excerpt: { contains: q, mode: "insensitive" } },
              { category: { name: { contains: q, mode: "insensitive" } } },
              { tags: { some: { tag: { name: { contains: q, mode: "insensitive" } } } } },
            ],
          },
        ],
      },
    });

    const portfolioCount = type === "articles" ? 0 : await prisma.portfolio.count({
      where: {
        AND: [
          { deletedAt: null },
          {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
              { type: { contains: q, mode: "insensitive" } },
              { tags: { has: q } },
            ],
          },
        ],
      },
    });

    results.total = type === "articles" ? articleCount : type === "portfolio" ? portfolioCount : articleCount + portfolioCount;
    results.hasMore = offset + limit < results.total;

    return reply.send({ data: results });
  },
};
