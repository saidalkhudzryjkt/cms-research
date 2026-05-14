import { prisma } from "@/lib/prisma.js";
import { toPaginated } from "@/utils/http.js";
import { pickSortField, pickSortOrder } from "@/utils/sort.js";
import { listQuerySchema } from "@/validators/common-entities.js";
import type { FastifyReply, FastifyRequest } from "fastify";

export const sessionController = {
  async list(request: FastifyRequest, reply: FastifyReply) {
    const query = listQuerySchema.parse(request.query);
    const where = {
      ...(query.search
        ? {
            OR: [
              { user: { email: { contains: query.search, mode: "insensitive" as const } } },
              { user: { username: { contains: query.search, mode: "insensitive" as const } } },
            ],
          }
        : {}),
    };
    const safeSortBy = pickSortField(
      query.sortBy,
      ["createdAt", "expiresAt", "revokedAt", "updatedAt"] as const,
      "createdAt",
    );
    const [items, total] = await Promise.all([
      prisma.session.findMany({
        where,
        include: { user: { select: { id: true, username: true, email: true } } },
        orderBy: { [safeSortBy]: pickSortOrder(query.sortOrder) },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.session.count({ where }),
    ]);
    return reply.send(
      toPaginated(
        items.map((item) => ({
          id: item.id,
          user: item.user,
          userAgent: item.userAgent,
          ipAddress: item.ipAddress,
          expiresAt: item.expiresAt.toISOString(),
          revokedAt: item.revokedAt?.toISOString(),
          replacedByTokenId: item.replacedByTokenId ?? undefined,
          createdAt: item.createdAt.toISOString(),
        })),
        total,
        query.page,
        query.limit,
      ),
    );
  },
  async revoke(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    await prisma.session.update({
      where: { id: params.id },
      data: { revokedAt: new Date() },
    });
    return reply.send({ message: "revoked" });
  },
};
