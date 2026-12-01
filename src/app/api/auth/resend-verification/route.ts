import { NextRequest } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";
import { getApiSession } from "@/lib/session";
import { sendVerificationEmail } from "@/lib/email/mailer";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";
import { AUTH } from "@/config/constants";

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);

  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  if (!rateLimit(getRateLimitKey(session.userId, "resend-verification"), 3, 60 * 60 * 1000)) {
    return apiError("Too many requests. Try again in an hour.", 429);
  }

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user) return apiError("User not found", 404);
  if (user.emailVerified) return apiError("Email is already verified.", 400);

  // Delete existing tokens
  await prisma.verificationToken.deleteMany({ where: { identifier: user.email } });

  const token = crypto.randomBytes(32).toString("hex");
  await prisma.verificationToken.create({
    data: {
      identifier: user.email,
      token,
      expires: new Date(Date.now() + AUTH.verificationExpiryHours * 60 * 60 * 1000),
    },
  });

  sendVerificationEmail(user.email, user.name, token).catch((e) =>
    logger.error("Failed to resend verification email", e)
  );

  return apiSuccess({ message: "Verification email sent." });
}
