import { prisma } from "@/lib/prisma.js";
import { serializeTag } from "@/lib/serializers.js";
import { auditService } from "@/services/audit.service.js";
import { toPaginated } from "@/utils/http.js";
import { pickSortField, pickSortOrder } from "@/utils/sort.js";
import { listQuerySchema, tagSchema, tagUpdateSchema } from "@/validators/common-entities.js";
import type { FastifyReply, FastifyRequest } from "fastify";

export const tagController = {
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
      prisma.tag.findMany({
        where,
        orderBy: { [safeSortBy]: pickSortOrder(query.sortOrder) },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.tag.count({ where }),
    ]);
    return reply.send(toPaginated(items.map(serializeTag), total, query.page, query.limit));
  },
  async create(request: FastifyRequest, reply: FastifyReply) {
    const body = tagSchema.parse(request.body);
    const created = await prisma.tag.create({ data: body });
    await auditService.log({
      userId: request.user.sub,
      entity: "tag",
      entityId: created.id,
      action: "CREATE",
      metadata: body,
    });
    return reply.code(201).send({ data: serializeTag(created) });
  },
  async update(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const body = tagUpdateSchema.parse(request.body);
    const updated = await prisma.tag.update({
      where: { id: params.id },
      data: body,
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "tag",
      entityId: updated.id,
      action: "UPDATE",
      metadata: body,
    });
    return reply.send({ data: serializeTag(updated) });
  },
  async remove(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    await prisma.tag.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "tag",
      entityId: params.id,
      action: "DELETE",
    });
    return reply.send({ message: "deleted" });
  },
};
