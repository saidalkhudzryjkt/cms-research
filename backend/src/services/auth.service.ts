import argon2 from "argon2";
import { env } from "@/config/env.js";
import { sessionRepository } from "@/repositories/session.repository.js";
import { userRepository } from "@/repositories/user.repository.js";
import { prisma } from "@/lib/prisma.js";
import type { FastifyReply, FastifyRequest } from "fastify";
import jwt from "jsonwebtoken";
import { auditService } from "./audit.service.js";

function parseExpiryToDate(ttl: string): Date {
  const num = Number.parseInt(ttl.slice(0, -1), 10);
  const unit = ttl.at(-1);
  const date = new Date();
  if (unit === "d") date.setDate(date.getDate() + num);
  else if (unit === "h") date.setHours(date.getHours() + num);
  else date.setMinutes(date.getMinutes() + num);
  return date;
}

function verifyRefreshTokenOrThrow(
  token: string,
  request: FastifyRequest,
): { sub: string; sessionId: string } {
  try {
    return jwt.verify(token, env.JWT_REFRESH_SECRET) as {
      sub: string;
      sessionId: string;
    };
  } catch {
    throw request.server.httpErrors.unauthorized("Invalid refresh token");
  }
}

export const authService = {
  async register(
    request: FastifyRequest,
    payload: { username: string; email: string; password: string },
  ) {
    // Check if user already exists
    const existingUserByEmail = await userRepository.findByEmail(payload.email);
    if (existingUserByEmail) {
      throw request.server.httpErrors.badRequest("Email already registered");
    }

    const existingUserByUsername = await userRepository.findByUsername(payload.username);
    if (existingUserByUsername) {
      throw request.server.httpErrors.badRequest("Username already taken");
    }

    // Get default role (editor) - you might want to make this configurable
    const defaultRole = await prisma.role.findFirst({
      where: { name: "editor" },
    });
    
    if (!defaultRole) {
      throw request.server.httpErrors.internalServerError("Default role not found");
    }

    // Create new user
    const user = await userRepository.create({
      username: payload.username,
      email: payload.email,
      password: payload.password,
      roleId: defaultRole.id,
    });

    await auditService.log({
      userId: user.id,
      entity: "user",
      entityId: user.id,
      action: "CREATE",
      metadata: { registrationMethod: "email" },
    });

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role.name,
        avatar: user.avatar,
        createdAt: user.createdAt.toISOString(),
      },
    };
  },

  async issueSession(user: {
    id: string;
    email: string;
    role: { name: string };
    status: string;
  }, request: FastifyRequest) {
    const session = await sessionRepository.create({
      userId: user.id,
      refreshTokenHash: "",
      userAgent: request.headers["user-agent"],
      ipAddress: request.ip,
      expiresAt: parseExpiryToDate(env.JWT_REFRESH_TTL),
    });
    const refreshToken = jwt.sign(
      {
        sub: user.id,
        role: user.role.name,
        email: user.email,
        status: user.status,
        sessionId: session.id,
      },
      env.JWT_REFRESH_SECRET,
      { expiresIn: env.JWT_REFRESH_TTL as jwt.SignOptions["expiresIn"] },
    );
    await sessionRepository.updateTokenHash(session.id, await argon2.hash(refreshToken));
    return { session, refreshToken };
  },
  async login(
    request: FastifyRequest,
    reply: FastifyReply,
    payload: { email: string; password: string },
  ) {
    const user = await userRepository.findByEmail(payload.email);
    if (!user) throw request.server.httpErrors.unauthorized("Invalid credentials");

    const valid = await argon2.verify(user.passwordHash, payload.password);
    if (!valid) throw request.server.httpErrors.unauthorized("Invalid credentials");

    const { session, refreshToken } = await this.issueSession(user, request);

    const accessToken = request.server.jwt.sign({
      sub: user.id,
      role: user.role.name,
      email: user.email,
      status: user.status,
      sessionId: session.id,
    });

    reply.setCookie(env.REFRESH_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/api/v1/auth",
      secure: env.COOKIE_SECURE,
    });
    await auditService.log({
      userId: user.id,
      entity: "auth",
      entityId: session.id,
      action: "LOGIN",
      metadata: { ipAddress: request.ip, userAgent: request.headers["user-agent"] },
    });

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role.name,
        avatar: user.avatar,
        createdAt: user.createdAt.toISOString(),
      },
      token: accessToken,
    };
  },

  async refresh(request: FastifyRequest, reply: FastifyReply) {
    const refreshToken = request.cookies[env.REFRESH_COOKIE_NAME];
    if (!refreshToken) throw request.server.httpErrors.unauthorized("Missing refresh token");

    const decoded = verifyRefreshTokenOrThrow(refreshToken, request);
    const existingSession = await sessionRepository.findActiveById(decoded.sessionId);
    if (!existingSession) {
      // Reuse-detection hardening: valid token references revoked/expired session.
      await sessionRepository.revokeByUser(decoded.sub);
      await auditService.log({
        userId: decoded.sub,
        entity: "auth",
        entityId: decoded.sessionId,
        action: "ACCESS",
        metadata: { type: "refresh-reuse-detected" },
      });
      throw request.server.httpErrors.unauthorized("Session revoked");
    }
    const validRefresh = await argon2.verify(existingSession.refreshTokenHash, refreshToken);
    if (!validRefresh) {
      await sessionRepository.revokeByUser(decoded.sub);
      await auditService.log({
        userId: decoded.sub,
        entity: "auth",
        entityId: existingSession.id,
        action: "ACCESS",
        metadata: { type: "refresh-hash-mismatch" },
      });
      throw request.server.httpErrors.unauthorized("Invalid refresh token");
    }
    const user = await userRepository.findById(decoded.sub);
    if (!user) throw request.server.httpErrors.unauthorized("Invalid refresh token");

    const { session: nextSession, refreshToken: newRefreshToken } = await this.issueSession(
      user,
      request,
    );
    await sessionRepository.rotate(existingSession.id, nextSession.id);

    reply.setCookie(env.REFRESH_COOKIE_NAME, newRefreshToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/api/v1/auth",
      secure: env.COOKIE_SECURE,
    });
    const token = request.server.jwt.sign({
      sub: user.id,
      role: user.role.name,
      email: user.email,
      status: user.status,
      sessionId: nextSession.id,
    });
    await auditService.log({
      userId: user.id,
      entity: "auth",
      entityId: nextSession.id,
      action: "ACCESS",
      metadata: { type: "refresh" },
    });
    return { token };
  },
  async logout(request: FastifyRequest) {
    const refreshToken = request.cookies[env.REFRESH_COOKIE_NAME];
    if (refreshToken) {
      try {
        const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as {
          sub: string;
          sessionId?: string;
        };
        if (decoded.sessionId) {
          await sessionRepository.revoke(decoded.sessionId);
        } else {
          await sessionRepository.revokeByUser(decoded.sub);
        }
        await auditService.log({
          userId: decoded.sub,
          entity: "auth",
          entityId: decoded.sessionId,
          action: "LOGOUT",
        });
      } catch {
        // Invalid/expired refresh token should not break logout path.
      }
    }
  },
};
