import { prisma } from "@/lib/prisma.js";
import argon2 from "argon2";

export const userRepository = {
  findByEmail(email: string) {
    return prisma.user.findFirst({
      where: { email, deletedAt: null },
      include: { role: true },
    });
  },
  findByUsername(username: string) {
    return prisma.user.findFirst({
      where: { username, deletedAt: null },
      include: { role: true },
    });
  },
  findById(id: string) {
    return prisma.user.findFirst({
      where: { id, deletedAt: null },
      include: { role: true },
    });
  },
  async create(data: {
    username: string;
    email: string;
    password: string;
    roleId: string;
  }) {
    const passwordHash = await argon2.hash(data.password);
    return prisma.user.create({
      data: {
        username: data.username,
        email: data.email,
        passwordHash,
        roleId: data.roleId,
      },
      include: { role: true },
    });
  },
  async update(id: string, data: {
    username?: string;
    email?: string;
    avatar?: string;
  }) {
    return prisma.user.update({
      where: { id, deletedAt: null },
      data,
      include: { role: true },
    });
  },
  async updatePassword(id: string, newPassword: string) {
    const passwordHash = await argon2.hash(newPassword);
    return prisma.user.update({
      where: { id, deletedAt: null },
      data: { passwordHash },
      include: { role: true },
    });
  },
};
