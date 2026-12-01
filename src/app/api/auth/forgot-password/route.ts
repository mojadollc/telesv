import { NextRequest } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { sendPasswordResetEmail } from "@/lib/email/mailer";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";
import { AUTH } from "@/config/constants";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  if (!rateLimit(getRateLimitKey(ip, "forgot-password"), 5, 15 * 60 * 1000)) {
    return apiError("Too many requests. Try again in 15 minutes.", 429);
  }

  const body = await req.json().catch(() => null);
  if (!body) return apiError("Invalid request body", 400);

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) return apiValidationError(parsed.error);

  const email = parsed.data.email.toLowerCase().trim();

  // Always return success to prevent email enumeration
  const user = await prisma.user.findUnique({ where: { email } });
  if (user && user.active) {
    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + AUTH.passwordResetExpiryHours * 60 * 60 * 1000);

    // Invalidate previous tokens
    await prisma.passwordReset.updateMany({
      where: { userId: user.id, used: false },
      data: { used: true },
    });

    await prisma.passwordReset.create({
      data: { userId: user.id, token, expires },
    });

    sendPasswordResetEmail(email, user.name, token).catch((e) =>
      logger.error("Failed to send password reset email", "forgot-password", e)
    );
  }

  return apiSuccess({ message: "If an account exists with that email, a reset link has been sent." });
}
