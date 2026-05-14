import argon2 from "argon2";
import { prisma } from "@/lib/prisma.js";
import { serializeUser } from "@/lib/serializers.js";
import { auditService } from "@/services/audit.service.js";
import { toPaginated } from "@/utils/http.js";
import { pickSortField, pickSortOrder } from "@/utils/sort.js";
import { listQuerySchema, userCreateSchema, userUpdateSchema } from "@/validators/common-entities.js";
import { updateProfileSchema, updatePasswordSchema } from "@/validators/user.js";
import { userRepository } from "@/repositories/user.repository.js";
import type { FastifyReply, FastifyRequest } from "fastify";

export const userController = {
  async list(request: FastifyRequest, reply: FastifyReply) {
    const query = listQuerySchema.parse(request.query);
    const where = {
      deletedAt: null as null,
      ...(query.search
        ? {
            OR: [
              { username: { contains: query.search, mode: "insensitive" as const } },
              { email: { contains: query.search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };
    const safeSortBy = pickSortField(query.sortBy, ["createdAt", "updatedAt", "username", "email", "status"] as const, "createdAt");
    const [items, total] = await Promise.all([
      prisma.user.findMany({
        where,
        include: { role: { select: { name: true } } },
        orderBy: { [safeSortBy]: pickSortOrder(query.sortOrder) },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.user.count({ where }),
    ]);
    return reply.send(toPaginated(items.map(serializeUser), total, query.page, query.limit));
  },
  async create(request: FastifyRequest, reply: FastifyReply) {
    const body = userCreateSchema.parse(request.body);
    const passwordHash = await argon2.hash(body.password);
    const created = await prisma.user.create({
      data: {
        username: body.username,
        email: body.email,
        roleId: body.roleId,
        avatar: body.avatar,
        passwordHash,
      },
      include: { role: { select: { name: true } } },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "user",
      entityId: created.id,
      action: "CREATE",
      metadata: { username: body.username, email: body.email, roleId: body.roleId },
    });
    return reply.code(201).send({ data: serializeUser(created) });
  },
  async update(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    const body = userUpdateSchema.parse(request.body);
    const passwordHash = body.password ? await argon2.hash(body.password) : undefined;
    const updated = await prisma.user.update({
      where: { id: params.id },
      data: {
        username: body.username,
        email: body.email,
        roleId: body.roleId,
        avatar: body.avatar,
        status: body.status,
        ...(passwordHash ? { passwordHash } : {}),
      },
      include: { role: { select: { name: true } } },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "user",
      entityId: updated.id,
      action: "UPDATE",
      metadata: { ...body, password: undefined },
    });
    return reply.send({ data: serializeUser(updated) });
  },
  async remove(request: FastifyRequest, reply: FastifyReply) {
    const params = request.params as { id: string };
    await prisma.user.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });
    await auditService.log({
      userId: request.user.sub,
      entity: "user",
      entityId: params.id,
      action: "DELETE",
    });
    return reply.send({ message: "deleted" });
  },

  // Profile management endpoints
  async updateProfile(request: FastifyRequest, reply: FastifyReply) {
    const userId = request.user.sub;
    const body = updateProfileSchema.parse(request.body);

    // Check if username/email already taken by another user
    if (body.username) {
      const existingUser = await userRepository.findByUsername(body.username);
      if (existingUser && existingUser.id !== userId) {
        throw request.server.httpErrors.badRequest("Username already taken");
      }
    }

    if (body.email) {
      const existingUser = await userRepository.findByEmail(body.email);
      if (existingUser && existingUser.id !== userId) {
        throw request.server.httpErrors.badRequest("Email already registered");
      }
    }

    const updatedUser = await userRepository.update(userId, body);
    
    await auditService.log({
      userId,
      entity: "user",
      entityId: userId,
      action: "UPDATE",
      metadata: { fields: Object.keys(body) },
    });

    return reply.send({
      data: {
        id: updatedUser.id,
        username: updatedUser.username,
        email: updatedUser.email,
        role: updatedUser.role.name,
        avatar: updatedUser.avatar,
        createdAt: updatedUser.createdAt.toISOString(),
      },
    });
  },

  async updatePassword(request: FastifyRequest, reply: FastifyReply) {
    const userId = request.user.sub;
    const { currentPassword, newPassword } = updatePasswordSchema.parse(request.body);

    // Get current user with password
    const currentUser = await prisma.user.findUnique({
      where: { id: userId, deletedAt: null },
      select: { passwordHash: true },
    });

    if (!currentUser) {
      throw request.server.httpErrors.unauthorized("User not found");
    }

    // Verify current password
    const isValid = await argon2.verify(currentUser.passwordHash, currentPassword);
    if (!isValid) {
      throw request.server.httpErrors.unauthorized("Current password is incorrect");
    }

    // Update password
    await userRepository.updatePassword(userId, newPassword);

    await auditService.log({
      userId,
      entity: "user",
      entityId: userId,
      action: "UPDATE",
      metadata: { field: "password" },
    });

    return reply.send({ message: "Password updated successfully" });
  },
};
