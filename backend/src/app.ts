import fastify from "fastify";
import { registerPlugins } from "@/plugins/register.js";
import { v1Routes } from "@/routes/v1.js";
import { authenticate } from "@/middleware/auth.js";
import { prisma } from "@/lib/prisma.js";

export async function buildApp() {
  const app = fastify({
    logger: {
      level: process.env.NODE_ENV === "production" ? "info" : "debug",
    },
  });

  await registerPlugins(app);
  app.decorate("authenticate", authenticate);

  app.setErrorHandler((error: unknown, request, reply) => {
    const typedError = error as { statusCode?: number; message?: string };
    request.log.error({ err: error }, "Unhandled error");
    const statusCode =
      typeof typedError.statusCode === "number"
        ? typedError.statusCode
        : 500;
    return reply.code(statusCode).send({
      message: typedError.message || "Internal server error",
    });
  });

  app.get("/health", async () => ({ status: "ok" }));
  app.get("/ready", async (_request, reply) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return reply.send({
        status: "ready",
        checks: {
          database: "ok",
        },
      });
    } catch {
      return reply.code(503).send({
        status: "not_ready",
        checks: {
          database: "down",
        },
      });
    }
  });
  await app.register(v1Routes, { prefix: "/api/v1" });

  return app;
}
