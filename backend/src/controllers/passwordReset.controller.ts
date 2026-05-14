import type { FastifyReply, FastifyRequest } from "fastify";
import { forgotPasswordSchema, resetPasswordSchema } from "@/validators/passwordReset.js";
import { userRepository } from "@/repositories/user.repository.js";
import { passwordResetRepository } from "@/repositories/passwordReset.repository.js";
import { auditService } from "@/services/audit.service.js";
import { emailService } from "@/services/email.service.js";
import argon2 from "argon2";

export const passwordResetController = {
  async forgotPassword(request: FastifyRequest, reply: FastifyReply) {
    const { email } = forgotPasswordSchema.parse(request.body);

    // Check if user exists
    const user = await userRepository.findByEmail(email);
    if (!user) {
      // Don't reveal that email doesn't exist for security
      return reply.send({ message: "If an account with that email exists, a password reset link has been sent." });
    }

    try {
      // Create password reset token
      const resetRecord = await passwordResetRepository.create(email);
      
      // Send email
      const emailSent = await emailService.sendPasswordResetEmail(email, resetRecord.token);
      
      if (!emailSent) {
        throw request.server.httpErrors.internalServerError("Failed to send password reset email");
      }

      await auditService.log({
        userId: user.id,
        entity: "password_reset",
        entityId: resetRecord.id,
        action: "CREATE",
        metadata: { email },
      });

      return reply.send({ message: "If an account with that email exists, a password reset link has been sent." });
    } catch (error) {
      throw request.server.httpErrors.internalServerError("Failed to process password reset request");
    }
  },

  async resetPassword(request: FastifyRequest, reply: FastifyReply) {
    const { token, newPassword } = resetPasswordSchema.parse(request.body);

    // Find valid reset token
    const resetRecord = await passwordResetRepository.findByToken(token);
    if (!resetRecord) {
      throw request.server.httpErrors.badRequest("Invalid or expired reset token");
    }

    // Find user by email
    const user = await userRepository.findByEmail(resetRecord.email);
    if (!user) {
      throw request.server.httpErrors.badRequest("User not found");
    }

    try {
      // Update password
      await userRepository.updatePassword(user.id, newPassword);

      // Mark token as used
      await passwordResetRepository.markAsUsed(token);

      await auditService.log({
        userId: user.id,
        entity: "user",
        entityId: user.id,
        action: "UPDATE",
        metadata: { field: "password", method: "reset" },
      });

      return reply.send({ message: "Password has been reset successfully" });
    } catch (error) {
      throw request.server.httpErrors.internalServerError("Failed to reset password");
    }
  },

  async verifyToken(request: FastifyRequest, reply: FastifyReply) {
    const { token } = request.query as { token: string };

    if (!token) {
      throw request.server.httpErrors.badRequest("Token is required");
    }

    const resetRecord = await passwordResetRepository.findByToken(token);
    if (!resetRecord) {
      return reply.send({ valid: false, message: "Invalid or expired token" });
    }

    return reply.send({ 
      valid: true, 
      message: "Token is valid",
      email: resetRecord.email 
    });
  },
};
