import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api";
import { getApiSession } from "@/lib/session";
import { updateProfileSchema } from "@/lib/validations/auth";

export async function GET() {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true, name: true, email: true, role: true, avatar: true,
      phone: true, title: true, department: true, active: true,
      emailVerified: true, lastLogin: true, mfaEnabled: true,
      createdAt: true,
      organization: { select: { id: true, name: true, slug: true, logo: true } },
    },
  });

  if (!user) return apiError("User not found", 404);
  return apiSuccess(user);
}

export async function PATCH(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json().catch(() => null);
  if (!body) return apiError("Invalid request body", 400);

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) return apiValidationError(parsed.error);

  const user = await prisma.user.update({
    where: { id: session.userId },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone || null,
      title: parsed.data.title || null,
      department: parsed.data.department || null,
    },
    select: {
      id: true, name: true, email: true, role: true, avatar: true,
      phone: true, title: true, department: true,
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: session.userId,
      action: "PROFILE_UPDATED",
      entity: "User",
      entityId: session.userId,
    },
  });

  return apiSuccess(user);
}
