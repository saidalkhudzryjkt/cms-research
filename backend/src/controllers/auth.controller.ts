import type { FastifyReply, FastifyRequest } from "fastify";
import { loginSchema, registerSchema } from "@/validators/auth.js";
import { authService } from "@/services/auth.service.js";
import { env } from "@/config/env.js";
import { userRepository } from "@/repositories/user.repository.js";

export const authController = {
  async register(request: FastifyRequest, reply: FastifyReply) {
    const payload = registerSchema.parse(request.body);
    const data = await authService.register(request, payload);
    return reply.status(201).send({ data });
  },
  async login(request: FastifyRequest, reply: FastifyReply) {
    const payload = loginSchema.parse(request.body);
    const data = await authService.login(request, reply, payload);
    return reply.send({ data });
  },
  async me(request: FastifyRequest, reply: FastifyReply) {
    const user = await userRepository.findById(request.user.sub);
    if (!user) throw request.server.httpErrors.unauthorized("Unauthorized");
    return reply.send({
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role.name,
        avatar: user.avatar,
        createdAt: user.createdAt.toISOString(),
      },
    });
  },
  async refresh(request: FastifyRequest, reply: FastifyReply) {
    const data = await authService.refresh(request, reply);
    return reply.send({ data });
  },
  async logout(request: FastifyRequest, reply: FastifyReply) {
    await authService.logout(request);
    reply.clearCookie(env.REFRESH_COOKIE_NAME, { path: "/api/v1/auth" });
    return reply.send({ message: "logged out" });
  },
};
