import { prisma } from "@/lib/prisma.js";
import { asJson, normalizeStatus, normalizeVisibility, serializeResearch } from "@/lib/serializers.js";
import { auditService } from "@/services/audit.service.js";
import { toPaginated } from "@/utils/http.js";
import { pickSortField, pickSortOrder } from "@/utils/sort.js";
import {
  contentStatusSchema,
  listQuerySchema,
  researchSchema,
  researchUpdateSchema,
  visibilitySchema,
} from "@/validators/common-entities.js";
import type { FastifyReply, FastifyRequest } from "fastify";

export const researchController = {
  async list(request: FastifyRequest, reply: FastifyReply) {
    const query = listQuerySchema
      .extend({
        status: contentStatusSchema.optional(),
        visibility: visibilitySchema.optional(),
      })
      .parse(request.query);
    const where = {
      deletedAt: null as null,
      ...(query.status ? { status: normalizeStatus(query.status) } : {}),
      ...(query.visibility ? { visibility: normalizeVisibility(query.visibility) } : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: "insensitive" as const } },
              { abstract: { contains: query.search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };
    const safeSortBy = pickSortField(
      query.sortBy,
      ["createdAt", "updatedAt", "publishedAt", "title", "status", "visibility"] as const,
      "createdAt",
    );
    const [items, total] = await Promise.all([
      prisma.research.findMany({
        where,
        include: { author: { select: { id: true, username: true } } },
        orderBy: { [safeSortBy]: pickSortOrder(query.sortOrder) },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.research.count({ where }),
    ]);
    return reply.send(toPaginated(items.map(serializeResearch), total, query.page, query.limit));
  },
  async bySlug(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { slug: string };
    const item = await prisma.research.findFirst({
      where: { slug: params.slug, deletedAt: null },
      include: { author: { select: { id: true, username: true } } },
    });
    if (!item) throw request.server.httpErrors.notFound("Research not found");
    return reply.send({ data: serializeResearch(item) });
  },
  async create(request: FastifyRequest, reply: FastifyReply) {
    const body = researchSchema.parse(request.body);
    const item = await prisma.research.create({
      data: {
        title: body.title,
        slug: body.slug,
        abstract: body.abstract,
        body: asJson(body.body),
        status: normalizeStatus(body.status),
        visibility: normalizeVisibility(body.visibility),
        authorId: request.user.sub,
      },
      include: { author: { select: { id: true, username: true } } },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "research",
      entityId: item.id,
      action: "CREATE",
      metadata: { title: body.title, slug: body.slug },
    });
    return reply.code(201).send({ data: serializeResearch(item) });
  },
  async update(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const body = researchUpdateSchema.parse(request.body);
    const item = await prisma.research.update({
      where: { id: params.id },
      data: {
        title: body.title,
        slug: body.slug,
        abstract: body.abstract,
        body: body.body ? asJson(body.body) : undefined,
        status: body.status ? normalizeStatus(body.status) : undefined,
        visibility: body.visibility ? normalizeVisibility(body.visibility) : undefined,
      },
      include: { author: { select: { id: true, username: true } } },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "research",
      entityId: item.id,
      action: "UPDATE",
      metadata: asJson(body),
    });
    return reply.send({ data: serializeResearch(item) });
  },
  async remove(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    await prisma.research.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "research",
      entityId: params.id,
      action: "DELETE",
    });
    return reply.send({ message: "deleted" });
  },
};
