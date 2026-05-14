import nodemailer from "nodemailer";
import { env } from "@/config/env.js";
import { prisma } from "@/lib/prisma.js";

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }

  async sendPasswordResetEmail(email: string, resetToken: string) {
    const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    
    const mailOptions = {
      from: env.EMAIL_FROM,
      to: email,
      subject: "Password Reset - CMD Research Portal",
      html: this.getPasswordResetTemplate(resetUrl),
    };

    try {
      await this.transporter.sendMail(mailOptions);
      return true;
    } catch (error) {
      console.error("Failed to send password reset email:", error);
      return false;
    }
  }

  private getPasswordResetTemplate(resetUrl: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
        <style>
          body {
            font-family: 'Courier New', monospace;
            background-color: #000;
            color: #00ff00;
            margin: 0;
            padding: 20px;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            border: 1px solid #00ff00;
            padding: 20px;
            background-color: #0a0a0a;
          }
          .header {
            border-bottom: 1px solid #00ff00;
            padding-bottom: 10px;
            margin-bottom: 20px;
          }
          .button {
            display: inline-block;
            background-color: #00ff00;
            color: #000;
            padding: 10px 20px;
            text-decoration: none;
            border: none;
            cursor: pointer;
            font-family: 'Courier New', monospace;
            font-weight: bold;
          }
          .button:hover {
            background-color: #00cc00;
          }
          .footer {
            border-top: 1px solid #00ff00;
            padding-top: 10px;
            margin-top: 20px;
            font-size: 12px;
            color: #666;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>$ pwd_reset</h1>
            <p>CMD Research Portal - Password Reset Request</p>
          </div>
          
          <main>
            <p>Hello,</p>
            <p>We received a request to reset your password for your CMD Research Portal account.</p>
            <p>Click the button below to reset your password:</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" class="button">Reset Password</a>
            </div>
            
            <p>Or copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #00cc00;">${resetUrl}</p>
            
            <p><strong>Important:</strong></p>
            <ul>
              <li>This link will expire in 1 hour</li>
              <li>If you didn't request this password reset, please ignore this email</li>
              <li>For security reasons, never share this link with anyone</li>
            </ul>
          </main>
          
          <div class="footer">
            <p>CMD Research Portal</p>
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  async sendWelcomeEmail(email: string, username: string) {
    const mailOptions = {
      from: env.EMAIL_FROM,
      to: email,
      subject: "Welcome to CMD Research Portal",
      html: this.getWelcomeTemplate(username),
    };

    try {
      await this.transporter.sendMail(mailOptions);
      return true;
    } catch (error) {
      console.error("Failed to send welcome email:", error);
      return false;
    }
  }

  private getWelcomeTemplate(username: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome</title>
        <style>
          body {
            font-family: 'Courier New', monospace;
            background-color: #000;
            color: #00ff00;
            margin: 0;
            padding: 20px;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            border: 1px solid #00ff00;
            padding: 20px;
            background-color: #0a0a0a;
          }
          .header {
            border-bottom: 1px solid #00ff00;
            padding-bottom: 10px;
            margin-bottom: 20px;
          }
          .button {
            display: inline-block;
            background-color: #00ff00;
            color: #000;
            padding: 10px 20px;
            text-decoration: none;
            border: none;
            cursor: pointer;
            font-family: 'Courier New', monospace;
            font-weight: bold;
          }
          .button:hover {
            background-color: #00cc00;
          }
          .footer {
            border-top: 1px solid #00ff00;
            padding-top: 10px;
            margin-top: 20px;
            font-size: 12px;
            color: #666;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>$ welcome_${username}</h1>
            <p>Welcome to CMD Research Portal</p>
          </div>
          
          <main>
            <p>Hello ${username},</p>
            <p>Welcome to the CMD Research Portal! Your account has been successfully created.</p>
            
            <p>You can now:</p>
            <ul>
              <li>Access private research content</li>
              <li>Manage your profile settings</li>
              <li>Contribute to the knowledge base</li>
            </ul>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${env.FRONTEND_URL}/login" class="button">Login to Your Account</a>
            </div>
            
            <p>If you have any questions or need assistance, please don't hesitate to contact our support team.</p>
          </main>
          
          <div class="footer">
            <p>CMD Research Portal</p>
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

export const emailService = new EmailService();
