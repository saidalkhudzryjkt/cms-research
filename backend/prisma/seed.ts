import argon2 from "argon2";
import { PrismaClient } from "@prisma/client";
import { config } from "dotenv";

config();

const prisma = new PrismaClient();

async function main() {
  const [adminRole, editorRole] = await Promise.all([
    prisma.role.upsert({
      where: { name: "admin" },
      update: {},
      create: { name: "admin", description: "Full access" },
    }),
    prisma.role.upsert({
      where: { name: "editor" },
      update: {},
      create: { name: "editor", description: "Content management access" },
    }),
  ]);

  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@cmd-research.dev";
  const editorPassword = process.env.SEED_EDITOR_PASSWORD || "ChangeMe123!";
  const editorEmail = process.env.SEED_EDITOR_EMAIL || "editor@cmd-research.dev";

  const passwordHash = await argon2.hash(adminPassword);

  // Update or create admin user
  const adminUser = await prisma.user.findUnique({
    where: { username: "admin" },
  });

  if (adminUser) {
    await prisma.user.update({
      where: { username: "admin" },
      data: { email: adminEmail, passwordHash },
    });
  } else {
    await prisma.user.create({
      data: {
        username: "admin",
        email: adminEmail,
        passwordHash,
        roleId: adminRole.id,
      },
    });
  }

  // Update or create editor user
  const editorPasswordHash = await argon2.hash(editorPassword);
  const editorUser = await prisma.user.findUnique({
    where: { username: "editor" },
  });

  if (editorUser) {
    await prisma.user.update({
      where: { username: "editor" },
      data: { email: editorEmail, passwordHash: editorPasswordHash },
    });
  } else {
    await prisma.user.create({
      data: {
        username: "editor",
        email: editorEmail,
        passwordHash: editorPasswordHash,
        roleId: editorRole.id,
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
