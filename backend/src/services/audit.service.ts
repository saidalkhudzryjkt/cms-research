import { prisma } from "@/lib/prisma.js";
import type { AuditAction } from "@prisma/client";
import type { Prisma } from "@prisma/client";

const SENSITIVE_KEYS = new Set([
  "password",
  "passwordhash",
  "token",
  "accesstoken",
  "refreshtoken",
  "secret",
  "apikey",
  "authorization",
  "cookie",
]);

function redactMetadata(value: unknown): Prisma.InputJsonValue | undefined {
  if (value === undefined) return undefined;
  if (value === null) return undefined;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  if (Array.isArray(value)) {
    return value
      .map((item) => redactMetadata(item))
      .filter((item): item is Prisma.InputJsonValue => item !== undefined);
  }
  if (typeof value === "object") {
    const output: Record<string, Prisma.InputJsonValue> = {};
    for (const [rawKey, rawValue] of Object.entries(value as Record<string, unknown>)) {
      const normalizedKey = rawKey.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (SENSITIVE_KEYS.has(normalizedKey)) {
        output[rawKey] = "[REDACTED]";
        continue;
      }
      const sanitized = redactMetadata(rawValue);
      if (sanitized !== undefined) {
        output[rawKey] = sanitized;
      }
    }
    return output;
  }
  return String(value);
}

export const auditService = {
  async log(params: {
    userId?: string;
    entity: string;
    entityId?: string;
    action: AuditAction;
    metadata?: Prisma.InputJsonValue;
  }) {
    await prisma.auditLog.create({
      data: {
        userId: params.userId,
        entity: params.entity,
        entityId: params.entityId,
        action: params.action,
        metadata: redactMetadata(params.metadata),
      },
    });
  },
};
