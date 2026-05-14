import { prisma } from "@/lib/prisma.js";
import { toPaginated } from "@/utils/http.js";
import { pickSortField, pickSortOrder } from "@/utils/sort.js";
import { listQuerySchema } from "@/validators/common-entities.js";
import type { FastifyReply, FastifyRequest } from "fastify";

export const auditController = {
  async list(request: FastifyRequest, reply: FastifyReply) {
    const query = listQuerySchema.parse(request.query);
    const where = {
      ...(query.search
        ? {
            OR: [
              { entity: { contains: query.search, mode: "insensitive" as const } },
              { user: { email: { contains: query.search, mode: "insensitive" as const } } },
              { user: { username: { contains: query.search, mode: "insensitive" as const } } },
            ],
          }
        : {}),
    };
    const safeSortBy = pickSortField(query.sortBy, ["createdAt", "entity", "action"] as const, "createdAt");
    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: { user: { select: { id: true, username: true, email: true } } },
        orderBy: { [safeSortBy]: pickSortOrder(query.sortOrder) },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.auditLog.count({ where }),
    ]);
    return reply.send(
      toPaginated(
        items.map((item) => ({
          id: item.id,
          entity: item.entity,
          entityId: item.entityId ?? undefined,
          action: item.action.toLowerCase(),
          metadata: item.metadata,
          createdAt: item.createdAt.toISOString(),
          user: item.user,
        })),
        total,
        query.page,
        query.limit,
      ),
    );
  },
};
