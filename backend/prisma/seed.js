import argon2 from "argon2";
import { PrismaClient } from "@prisma/client";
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
    const passwordHash = await argon2.hash("ChangeMe123!");
    await prisma.user.upsert({
        where: { email: "admin@cmd-research.dev" },
        update: {},
        create: {
            username: "admin",
            email: "admin@cmd-research.dev",
            passwordHash,
            roleId: adminRole.id,
        },
    });
    await prisma.user.upsert({
        where: { email: "editor@cmd-research.dev" },
        update: {},
        create: {
            username: "editor",
            email: "editor@cmd-research.dev",
            passwordHash,
            roleId: editorRole.id,
        },
    });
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
