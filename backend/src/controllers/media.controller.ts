import type { FastifyReply, FastifyRequest } from "fastify";
import { r2Service } from "@/services/r2.service.js";
import { prisma } from "@/lib/prisma.js";
import { randomUUID } from "node:crypto";
import { serializeMedia } from "@/lib/serializers.js";
import { auditService } from "@/services/audit.service.js";

const allowedMime = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export const mediaController = {
  async list(request: FastifyRequest, reply: FastifyReply) {
    const items = await prisma.media.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return reply.send({
      data: items.map(serializeMedia),
      total: items.length,
      page: 1,
      limit: 100,
      hasMore: false,
    });
  },
  async upload(request: FastifyRequest, reply: FastifyReply) {
    const part = await request.file();
    if (!part) throw request.server.httpErrors.badRequest("File is required");
    if (!allowedMime.has(part.mimetype)) {
      throw request.server.httpErrors.unsupportedMediaType("Invalid image mime type");
    }

    const buffer = await part.toBuffer();
    const key = `media/${new Date().getFullYear()}/${randomUUID()}-${part.filename}`;
    const url = await r2Service.upload({
      key,
      body: buffer,
      contentType: part.mimetype,
    });

    const altField = (part.fields as Record<string, { value?: unknown }>).alt;
    const media = await prisma.media.create({
      data: {
        filename: part.filename,
        key,
        url,
        mimeType: part.mimetype,
        size: buffer.length,
        alt: typeof altField?.value === "string" ? altField.value : undefined,
        uploaderId: request.user.sub,
      },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "media",
      entityId: media.id,
      action: "CREATE",
      metadata: { filename: media.filename, mimeType: media.mimeType },
    });
    return reply.code(201).send({ data: serializeMedia(media) });
  },
  async remove(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    await prisma.media.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "media",
      entityId: params.id,
      action: "DELETE",
    });
    return reply.send({ message: "deleted" });
  },
};
