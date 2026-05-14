import type { FastifyReply, FastifyRequest, preHandlerHookHandler } from "fastify";

export const authenticate: preHandlerHookHandler = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    await request.jwtVerify();
  } catch {
    return reply.unauthorized("Unauthorized");
  }
};

export function authorize(roles: string[]): preHandlerHookHandler {
  return async (request, reply) => {
    if (!request.user || !roles.includes(request.user.role)) {
      return reply.forbidden("Forbidden");
    }
  };
}
