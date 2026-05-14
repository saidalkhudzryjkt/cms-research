import { prisma } from "@/lib/prisma.js";
import { serializeCategory } from "@/lib/serializers.js";
import { auditService } from "@/services/audit.service.js";
import { toPaginated } from "@/utils/http.js";
import { pickSortField, pickSortOrder } from "@/utils/sort.js";
import { categorySchema, categoryUpdateSchema, listQuerySchema } from "@/validators/common-entities.js";
import type { FastifyReply, FastifyRequest } from "fastify";

export const categoryController = {
  async list(request: FastifyRequest, reply: FastifyReply) {
    const query = listQuerySchema.parse(request.query);
    const where = {
      deletedAt: null as null,
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: "insensitive" as const } },
              { slug: { contains: query.search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };
    const safeSortBy = pickSortField(query.sortBy, ["createdAt", "updatedAt", "name", "slug"] as const, "createdAt");
    const [items, total] = await Promise.all([
      prisma.category.findMany({
        where,
        orderBy: { [safeSortBy]: pickSortOrder(query.sortOrder) },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.category.count({ where }),
    ]);
    return reply.send(toPaginated(items.map(serializeCategory), total, query.page, query.limit));
  },
  async create(request: FastifyRequest, reply: FastifyReply) {
    const body = categorySchema.parse(request.body);
    const created = await prisma.category.create({ data: body });
    await auditService.log({
      userId: request.user.sub,
      entity: "category",
      entityId: created.id,
      action: "CREATE",
      metadata: body,
    });
    return reply.code(201).send({ data: serializeCategory(created) });
  },
  async update(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const body = categoryUpdateSchema.parse(request.body);
    const updated = await prisma.category.update({
      where: { id: params.id },
      data: body,
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "category",
      entityId: updated.id,
      action: "UPDATE",
      metadata: body,
    });
    return reply.send({ data: serializeCategory(updated) });
  },
  async remove(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    await prisma.category.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "category",
      entityId: params.id,
      action: "DELETE",
    });
    return reply.send({ message: "deleted" });
  },
};
