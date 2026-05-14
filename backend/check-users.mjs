import { prisma } from "./src/lib/prisma.js";
import argon2 from "argon2";

async function resetPasswords() {
    const passwords = {
        admin: "ChangeMe123!",
        editor: "ChangeMe123!",
        saidworkdsuccess: "M@taion123"
    };

    for (const [username, password] of Object.entries(passwords)) {
        const hash = await argon2.hash(password);
        await prisma.user.update({
            where: { username },
            data: { passwordHash: hash }
        });
        console.log(`✓ Updated ${username} password`);
    }

    await prisma.$disconnect();
}

resetPasswords().catch(console.error);