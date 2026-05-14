import { prisma } from "@/lib/prisma.js";
import { randomBytes } from "crypto";

export const passwordResetRepository = {
  async create(email: string) {
    // Clean up any existing unused tokens for this email
    await prisma.passwordReset.deleteMany({
      where: {
        email,
        used: false,
        expiresAt: { lt: new Date() },
      },
    });

    // Generate secure token
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now

    return prisma.passwordReset.create({
      data: {
        email,
        token,
        expiresAt,
      },
    });
  },

  async findByToken(token: string) {
    return prisma.passwordReset.findFirst({
      where: {
        token,
        used: false,
        expiresAt: { gt: new Date() },
      },
    });
  },

  async markAsUsed(token: string) {
    return prisma.passwordReset.update({
      where: { token },
      data: { used: true },
    });
  },

  async cleanupExpired() {
    return prisma.passwordReset.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: new Date() } },
          { used: true },
        ],
      },
    });
  },
};
