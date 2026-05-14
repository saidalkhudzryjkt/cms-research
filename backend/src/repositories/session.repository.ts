import { prisma } from "@/lib/prisma.js";

export const sessionRepository = {
  create(params: { userId: string; refreshTokenHash: string; userAgent?: string; ipAddress?: string; expiresAt: Date }) {
    return prisma.session.create({ data: params });
  },
  findActiveById(id: string) {
    return prisma.session.findFirst({
      where: { id, revokedAt: null, expiresAt: { gt: new Date() } },
    });
  },
  revoke(id: string) {
    return prisma.session.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  },
  rotate(id: string, nextId: string) {
    return prisma.session.update({
      where: { id },
      data: { revokedAt: new Date(), replacedByTokenId: nextId },
    });
  },
  updateTokenHash(id: string, refreshTokenHash: string) {
    return prisma.session.update({
      where: { id },
      data: { refreshTokenHash },
    });
  },
  revokeByUser(userId: string) {
    return prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  },
};
