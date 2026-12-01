import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api";
import { getApiSession } from "@/lib/session";
import { changePasswordSchema } from "@/lib/validations/auth";
import { logger } from "@/lib/logger";

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json().catch(() => null);
  if (!body) return apiError("Invalid request body", 400);

  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) return apiValidationError(parsed.error);

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user) return apiError("User not found", 404);

  const valid = await bcrypt.compare(parsed.data.currentPassword, user.password);
  if (!valid) return apiError("Current password is incorrect.", 400);

  const hashed = await bcrypt.hash(parsed.data.newPassword, 12);
  await prisma.user.update({ where: { id: session.userId }, data: { password: hashed } });

  await prisma.activityLog.create({
    data: {
      userId: session.userId,
      action: "PASSWORD_CHANGED",
      entity: "User",
      entityId: session.userId,
      ip: req.headers.get("x-forwarded-for"),
      userAgent: req.headers.get("user-agent"),
    },
  });

  logger.info("Password changed", { userId: session.userId });
  return apiSuccess({ message: "Password changed successfully." });
}
