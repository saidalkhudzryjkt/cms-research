import { buildApp } from "@/app.js";
import { env } from "@/config/env.js";
import { prisma } from "@/lib/prisma.js";

const bootstrap = async () => {
  const app = await buildApp();
  try {
    await prisma.$connect();
    await app.listen({ port: env.PORT, host: "0.0.0.0" });
    app.log.info(`CMD CMS API running on :${env.PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

void bootstrap();
