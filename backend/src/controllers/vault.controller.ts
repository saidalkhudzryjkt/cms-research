import { prisma } from "@/lib/prisma.js";
import { asJson, serializeVault } from "@/lib/serializers.js";
import { auditService } from "@/services/audit.service.js";
import { toPaginated } from "@/utils/http.js";
import { pickSortField, pickSortOrder } from "@/utils/sort.js";
import { listQuerySchema, vaultSchema, vaultUpdateSchema } from "@/validators/common-entities.js";
import type { FastifyReply, FastifyRequest } from "fastify";

export const vaultController = {
  async list(request: FastifyRequest, reply: FastifyReply) {
    const query = listQuerySchema
      .extend({
        tier: listQuerySchema.shape.search.optional(),
      })
      .parse(request.query);
    const where = {
      deletedAt: null as null,
      ...(query.tier ? { tier: query.tier } : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: "insensitive" as const } },
              { summary: { contains: query.search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };
    const safeSortBy = pickSortField(query.sortBy, ["createdAt", "updatedAt", "title", "tier"] as const, "createdAt");
    const [items, total] = await Promise.all([
      prisma.vaultContent.findMany({
        where,
        orderBy: { [safeSortBy]: pickSortOrder(query.sortOrder) },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.vaultContent.count({ where }),
    ]);
    return reply.send(toPaginated(items.map(serializeVault), total, query.page, query.limit));
  },
  async bySlug(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { slug: string };
    const item = await prisma.vaultContent.findFirst({
      where: { slug: params.slug, deletedAt: null },
    });
    if (!item) throw request.server.httpErrors.notFound("Vault content not found");
    return reply.send({ data: serializeVault(item) });
  },
  async create(request: FastifyRequest, reply: FastifyReply) {
    const body = vaultSchema.parse(request.body);
    const item = await prisma.vaultContent.create({
      data: {
        title: body.title,
        slug: body.slug,
        summary: body.summary,
        content: asJson(body.content),
        tier: body.tier,
      },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "vaultContent",
      entityId: item.id,
      action: "CREATE",
      metadata: { title: body.title, slug: body.slug, tier: body.tier },
    });
    return reply.code(201).send({ data: serializeVault(item) });
  },
  async update(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const body = vaultUpdateSchema.parse(request.body);
    const item = await prisma.vaultContent.update({
      where: { id: params.id },
      data: {
        title: body.title,
        slug: body.slug,
        summary: body.summary,
        tier: body.tier,
        content: body.content ? asJson(body.content) : undefined,
      },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "vaultContent",
      entityId: item.id,
      action: "UPDATE",
      metadata: asJson(body),
    });
    return reply.send({ data: serializeVault(item) });
  },
  async remove(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    await prisma.vaultContent.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "vaultContent",
      entityId: params.id,
      action: "DELETE",
    });
    return reply.send({ message: "deleted" });
  },
};
