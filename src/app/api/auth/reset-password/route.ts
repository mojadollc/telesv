import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api";
import { resetPasswordSchema } from "@/lib/validations/auth";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  if (!rateLimit(getRateLimitKey(ip, "reset-password"), 10, 15 * 60 * 1000)) {
    return apiError("Too many requests. Try again later.", 429);
  }

  const body = await req.json().catch(() => null);
  if (!body) return apiError("Invalid request body", 400);

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) return apiValidationError(parsed.error);

  const { token, password } = parsed.data;

  const reset = await prisma.passwordReset.findUnique({
    where: { token },
    include: { user: true },
  });

  if (!reset || reset.used || reset.expires < new Date()) {
    return apiError("This reset link is invalid or has expired.", 400);
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: reset.userId },
      data: { password: hashedPassword, loginAttempts: 0, lockedUntil: null },
    }),
    prisma.passwordReset.update({
      where: { id: reset.id },
      data: { used: true },
    }),
    prisma.activityLog.create({
      data: {
        userId: reset.userId,
        action: "PASSWORD_RESET",
        entity: "User",
        entityId: reset.userId,
        ip,
        userAgent: req.headers.get("user-agent"),
      },
    }),
  ]);

  logger.info("Password reset", { userId: reset.userId });
  return apiSuccess({ message: "Password reset successfully. You can now sign in." });
}
