import type { FastifyReply, FastifyRequest } from "fastify";
import { prisma } from "@/lib/prisma.js";
import { serializeArticle } from "@/lib/serializers.js";

export const statsController = {
  async dashboard(_request: FastifyRequest, reply: FastifyReply) {
    const now = new Date();
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [
      // Content stats
      totalArticles,
      publishedArticles,
      draftArticles,
      privateArticles,
      totalViews,
      totalPortfolioItems,
      totalResearch,
      totalVault,
      
      // User stats
      totalUsers,
      activeUsers,
      
      // Recent activity
      recentArticles,
      recentActivity,
      
      // Growth stats
      articlesLast7Days,
      articlesLast30Days,
      viewsLast7Days,
      viewsLast30Days,
      
      // Category distribution
      categoryStats,
      
      // Media stats
      totalMedia,
      mediaSize,
    ] = await Promise.all([
      // Content counts
      prisma.article.count({ where: { deletedAt: null } }),
      prisma.article.count({ where: { deletedAt: null, status: "PUBLISHED" } }),
      prisma.article.count({ where: { deletedAt: null, status: "DRAFT" } }),
      prisma.article.count({ where: { deletedAt: null, visibility: "PRIVATE" } }),
      prisma.article.aggregate({ _sum: { views: true }, where: { deletedAt: null } }),
      prisma.portfolio.count({ where: { deletedAt: null } }),
      prisma.research.count({ where: { deletedAt: null } }),
      prisma.vaultContent.count({ where: { deletedAt: null } }),
      
      // User counts
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.user.count({ 
        where: { 
          deletedAt: null,
          sessions: {
            some: {
              expiresAt: { gt: now }
            }
          }
        } 
      }),
      
      // Recent content
      prisma.article.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          author: { select: { id: true, username: true, avatar: true } },
          category: true,
          tags: { include: { tag: true } },
        },
      }),
      
      // Recent audit activity
      prisma.auditLog.findMany({
        where: {
          createdAt: { gte: last7Days }
        },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: {
          user: { select: { id: true, username: true } }
        }
      }),
      
      // Growth metrics
      prisma.article.count({ 
        where: { 
          deletedAt: null,
          createdAt: { gte: last7Days }
        } 
      }),
      prisma.article.count({ 
        where: { 
          deletedAt: null,
          createdAt: { gte: last30Days }
        } 
      }),
      prisma.article.aggregate({ 
        _sum: { views: true },
        where: { 
          deletedAt: null,
          createdAt: { gte: last7Days }
        } 
      }),
      prisma.article.aggregate({ 
        _sum: { views: true },
        where: { 
          deletedAt: null,
          createdAt: { gte: last30Days }
        } 
      }),
      
      // Category distribution
      prisma.category.findMany({
        where: { deletedAt: null },
        include: {
          _count: {
            select: { articles: true }
          }
        }
      }),
      
      // Media stats
      prisma.media.count({ where: { deletedAt: null } }),
      prisma.media.aggregate({ 
        _sum: { size: true },
        where: { deletedAt: null } 
      }),
    ]);

    return reply.send({
      data: {
        // Overview stats
        totalArticles,
        publishedArticles,
        draftArticles,
        privateArticles,
        totalViews: totalViews._sum.views ?? 0,
        totalPortfolioItems,
        totalResearch,
        totalVault,
        
        // User stats
        totalUsers,
        activeUsers,
        
        // Growth metrics
        growth: {
          articlesLast7Days,
          articlesLast30Days,
          viewsLast7Days: viewsLast7Days._sum.views ?? 0,
          viewsLast30Days: viewsLast30Days._sum.views ?? 0,
        },
        
        // Category distribution
        categories: categoryStats.map(cat => ({
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          articleCount: cat._count.articles,
        })).sort((a, b) => b.articleCount - a.articleCount),
        
        // Media stats
        media: {
          totalFiles: totalMedia,
          totalSize: mediaSize._sum.size ?? 0,
        },
        
        // Recent activity
        recentArticles: recentArticles.map(serializeArticle),
        recentActivity: recentActivity.map(log => ({
          id: log.id,
          action: log.action,
          entity: log.entity,
          metadata: log.metadata,
          createdAt: log.createdAt,
          user: log.user,
        })),
      },
    });
  },

  async detailed(request: FastifyRequest, reply: FastifyReply) {
    const { period = '30' } = request.query as { period?: string };
    const days = parseInt(period);
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [
      dailyViews,
      dailyArticles,
      topArticles,
      topCategories,
      userActivity,
    ] = await Promise.all([
      // Daily views trend
      prisma.$queryRaw`
        SELECT 
          DATE_TRUNC('day', created_at) as date,
          COALESCE(SUM(views), 0) as views
        FROM articles 
        WHERE deleted_at IS NULL 
          AND created_at >= ${startDate}
        GROUP BY DATE_TRUNC('day', created_at)
        ORDER BY date ASC
      `,
      
      // Daily articles created
      prisma.$queryRaw`
        SELECT 
          DATE_TRUNC('day', created_at) as date,
          COUNT(*) as articles
        FROM articles 
        WHERE deleted_at IS NULL 
          AND created_at >= ${startDate}
        GROUP BY DATE_TRUNC('day', created_at)
        ORDER BY date ASC
      `,
      
      // Top performing articles
      prisma.article.findMany({
        where: { deletedAt: null, status: "PUBLISHED" },
        orderBy: { views: "desc" },
        take: 10,
        select: {
          id: true,
          title: true,
          slug: true,
          views: true,
          createdAt: true,
          author: { select: { username: true } },
          category: { select: { name: true } },
        },
      }),
      
      // Top categories
      prisma.category.findMany({
        where: { deletedAt: null },
        include: {
          _count: {
            select: { 
              articles: {
                where: { status: "PUBLISHED" }
              } 
            }
          }
        },
        orderBy: {
          articles: {
            _count: "desc"
          }
        },
        take: 10,
      }),
      
      // User activity
      prisma.auditLog.groupBy({
        by: ['userId'],
        where: {
          createdAt: { gte: startDate }
        },
        _count: {
          id: true
        },
        orderBy: {
          _count: {
            id: "desc"
          }
        },
        take: 10,
      }),
    ]);

    return reply.send({
      data: {
        period: days,
        dailyViews: (dailyViews as any[]).map((item: any) => ({
          date: item.date,
          views: Number(item.views),
        })),
        dailyArticles: (dailyArticles as any[]).map((item: any) => ({
          date: item.date,
          articles: Number(item.articles),
        })),
        topArticles,
        topCategories: topCategories.map(cat => ({
          id: cat.id,
          name: cat.name,
          articleCount: cat._count.articles,
        })),
        userActivity,
      },
    });
  },
};
