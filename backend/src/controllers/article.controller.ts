import type { FastifyReply, FastifyRequest } from "fastify";
import { articleService } from "@/services/article.service.js";
import { articleCreateSchema, articleListQuerySchema, articleUpdateSchema } from "@/validators/article.js";
import { articleRepository } from "@/repositories/article.repository.js";
import { toPaginated } from "@/utils/http.js";
import { ContentStatus, Prisma } from "@prisma/client";
import { asJson, normalizeStatus, normalizeVisibility, serializeArticle } from "@/lib/serializers.js";
import { auditService } from "@/services/audit.service.js";

export const articleController = {
  async list(request: FastifyRequest, reply: FastifyReply) {
    const query = articleListQuerySchema.parse(request.query);
    const { items, total } = await articleService.list(query);
    return reply.send(toPaginated(items.map(serializeArticle), total, query.page, query.limit));
  },
  async bySlug(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { slug: string };
    const item = await articleRepository.findBySlug(params.slug);
    if (!item) throw request.server.httpErrors.notFound("Article not found");
    return reply.send({ data: serializeArticle(item) });
  },
  async byId(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const item = await articleRepository.findById(params.id);
    if (!item) throw request.server.httpErrors.notFound("Article not found");
    return reply.send({ data: serializeArticle(item) });
  },
  async create(request: FastifyRequest, reply: FastifyReply) {
    const body = articleCreateSchema.parse(request.body);
    const categoryId =
      body.categoryId ??
      (
        await articleService.findOrCreateCategoryBySlug(
          body.category ?? "note",
          request.user.sub,
        )
      ).id;
    const tagIds =
      body.tagIds ??
      (await articleService.findOrCreateTagsBySlugs(body.tags ?? [], request.user.sub)).map(
        (tag) => tag.id,
      );
    const item = await articleRepository.create({
      title: body.title,
      slug: body.slug,
      excerpt: body.excerpt,
      contentJson: asJson(body.contentJson),
      coverImage: body.coverImage,
      status: normalizeStatus(body.status.toLowerCase()),
      visibility: normalizeVisibility(body.visibility.toLowerCase()),
      readingTime: body.readingTime,
      category: { connect: { id: categoryId } },
      author: { connect: { id: request.user.sub } },
      tags: {
        create: tagIds.map((tagId) => ({ tag: { connect: { id: tagId } } })),
      },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "article",
      entityId: item.id,
      action: "CREATE",
      metadata: { title: body.title, slug: body.slug },
    });
    return reply.code(201).send({ data: serializeArticle(item) });
  },
  async update(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const body = articleUpdateSchema.parse(request.body);
    const computedCategoryId =
      body.categoryId ??
      (body.category
        ? (await articleService.findOrCreateCategoryBySlug(body.category, request.user.sub)).id
        : undefined);
    const computedTagIds =
      body.tagIds ??
      (body.tags
        ? (await articleService.findOrCreateTagsBySlugs(body.tags, request.user.sub)).map(
            (tag) => tag.id,
          )
        : undefined);
    const item = await articleRepository.update(params.id, {
      title: body.title,
      slug: body.slug,
      excerpt: body.excerpt,
      contentJson: body.contentJson ? asJson(body.contentJson) : undefined,
      coverImage: body.coverImage,
      status: body.status ? normalizeStatus(body.status.toLowerCase()) : undefined,
      visibility: body.visibility ? normalizeVisibility(body.visibility.toLowerCase()) : undefined,
      readingTime: body.readingTime,
      category: computedCategoryId ? { connect: { id: computedCategoryId } } : undefined,
      tags: computedTagIds
        ? {
            deleteMany: {},
            create: computedTagIds.map((tagId) => ({ tag: { connect: { id: tagId } } })),
          }
        : undefined,
      publishedAt: body.status === "published" ? new Date() : undefined,
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "article",
      entityId: item.id,
      action: "UPDATE",
      metadata: body as Prisma.InputJsonValue,
    });
    return reply.send({ data: serializeArticle(item) });
  },
  async remove(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    await articleRepository.softDelete(params.id);
    await auditService.log({
      userId: request.user.sub,
      entity: "article",
      entityId: params.id,
      action: "DELETE",
    });
    return reply.send({ message: "deleted" });
  },
  async publish(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const item = await articleRepository.update(params.id, {
      status: ContentStatus.PUBLISHED,
      publishedAt: new Date(),
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "article",
      entityId: item.id,
      action: "PUBLISH",
    });
    return reply.send({ data: serializeArticle(item) });
  },
  async unpublish(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const item = await articleRepository.update(params.id, {
      status: ContentStatus.DRAFT,
      publishedAt: null,
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "article",
      entityId: item.id,
      action: "UNPUBLISH",
    });
    return reply.send({ data: serializeArticle(item) });
  },
};
