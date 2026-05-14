import type { FastifyReply, FastifyRequest } from "fastify";
import { Visibility } from "@prisma/client";
import { prisma } from "@/lib/prisma.js";
import { asJson, normalizeVisibility, serializePortfolio } from "@/lib/serializers.js";
import { auditService } from "@/services/audit.service.js";

export const portfolioController = {
  async list(request: FastifyRequest<{ Querystring: { visibility?: string } }>, reply: FastifyReply) {
    const visibility: Visibility | undefined =
      request.query.visibility?.toUpperCase() === "PRIVATE"
        ? Visibility.PRIVATE
        : request.query.visibility
          ? Visibility.PUBLIC
          : undefined;
    const where = {
      deletedAt: null as null,
      ...(visibility ? { visibility } : {}),
    };
    const items = await prisma.portfolio.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { author: { select: { id: true, username: true, avatar: true } } },
    });
    return reply.send({
      data: items.map(serializePortfolio),
      total: items.length,
      page: 1,
      limit: 100,
      hasMore: false,
    });
  },
  async bySlug(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { slug: string };
    const item = await prisma.portfolio.findFirst({
      where: { slug: params.slug, deletedAt: null },
      include: { author: { select: { id: true, username: true, avatar: true } } },
    });
    if (!item) throw request.server.httpErrors.notFound("Portfolio item not found");
    return reply.send({ data: serializePortfolio(item) });
  },
  async create(request: FastifyRequest, reply: FastifyReply) {
    const body = request.body as Record<string, unknown>;
    const item = await prisma.portfolio.create({
      data: {
        title: String(body.title ?? ""),
        slug: String(body.slug ?? ""),
        description: String(body.description ?? ""),
        coverImage: typeof body.coverImage === "string" ? body.coverImage : undefined,
        type: String(body.type ?? "project"),
        tags: Array.isArray(body.tags) ? body.tags.map(String) : [],
        links: Array.isArray(body.links) ? body.links : [],
        visibility: normalizeVisibility(String(body.visibility ?? "public").toLowerCase()),
        featured: Boolean(body.featured),
        year: Number(body.year ?? new Date().getFullYear()),
        authorId: request.user.sub,
      },
      include: { author: { select: { id: true, username: true, avatar: true } } },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "portfolio",
      entityId: item.id,
      action: "CREATE",
      metadata: asJson(body),
    });
    return reply.code(201).send({ data: serializePortfolio(item) });
  },
  async update(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const body = request.body as Record<string, unknown>;
    const item = await prisma.portfolio.update({
      where: { id: params.id },
      data: {
        title: typeof body.title === "string" ? body.title : undefined,
        slug: typeof body.slug === "string" ? body.slug : undefined,
        description: typeof body.description === "string" ? body.description : undefined,
        coverImage: typeof body.coverImage === "string" ? body.coverImage : undefined,
        type: typeof body.type === "string" ? body.type : undefined,
        tags: Array.isArray(body.tags) ? body.tags.map(String) : undefined,
        links: Array.isArray(body.links) ? body.links : undefined,
        visibility:
          typeof body.visibility === "string"
            ? normalizeVisibility(String(body.visibility).toLowerCase())
            : undefined,
        featured: typeof body.featured === "boolean" ? body.featured : undefined,
        year: typeof body.year === "number" ? body.year : undefined,
      },
      include: { author: { select: { id: true, username: true, avatar: true } } },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "portfolio",
      entityId: item.id,
      action: "UPDATE",
      metadata: asJson(body),
    });
    return reply.send({ data: serializePortfolio(item) });
  },
  async remove(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    await prisma.portfolio.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "portfolio",
      entityId: params.id,
      action: "DELETE",
    });
    return reply.send({ message: "deleted" });
  },
};
