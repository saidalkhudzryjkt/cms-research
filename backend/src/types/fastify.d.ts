import "@fastify/jwt";
import type { UserStatus } from "@prisma/client";

declare module "@fastify/jwt" {
  interface FastifyJWT {
    user: {
      sub: string;
      email: string;
      role: string;
      status: UserStatus;
      sessionId: string;
    };
  }
}

declare module "fastify" {
  interface FastifyInstance {
    authenticate: import("fastify").preHandlerHookHandler;
  }
}
