import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api";
import { getApiSession } from "@/lib/session";
import { can, isAtLeast, ROLE_LEVEL } from "@/lib/rbac";
import { updateUserSchema } from "@/lib/validations/auth";
import { UserRole } from "@prisma/client";

type Params = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);
  if (!can(session.role, "users:read")) return apiError("Forbidden", 403);

  const user = await prisma.user.findFirst({
    where: { id: params.id, organizationId: session.organizationId },
    select: {
      id: true, name: true, email: true, role: true, avatar: true,
      active: true, emailVerified: true, lastLogin: true,
      title: true, department: true, phone: true, createdAt: true,
    },
  });

  if (!user) return apiError("User not found", 404);
  return apiSuccess(user);
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);
  if (!can(session.role, "users:update")) return apiError("Forbidden", 403);

  const body = await req.json().catch(() => null);
  if (!body) return apiError("Invalid request body", 400);

  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) return apiValidationError(parsed.error);

  // Prevent privilege escalation — cannot assign role higher than own
  if (parsed.data.role) {
    const targetLevel = ROLE_LEVEL[parsed.data.role as UserRole] ?? 0;
    const actorLevel = ROLE_LEVEL[session.role] ?? 0;
    if (targetLevel >= actorLevel) return apiError("Cannot assign a role equal to or higher than your own.", 403);
  }

  const target = await prisma.user.findFirst({
    where: { id: params.id, organizationId: session.organizationId },
  });
  if (!target) return apiError("User not found", 404);

  // Cannot modify a user with higher role
  if (ROLE_LEVEL[target.role] >= ROLE_LEVEL[session.role]) {
    return apiError("Cannot modify a user with equal or higher privileges.", 403);
  }

  const user = await prisma.user.update({
    where: { id: params.id },
    data: {
      ...(parsed.data.name && { name: parsed.data.name }),
      ...(parsed.data.role && { role: parsed.data.role as UserRole }),
      ...(parsed.data.active !== undefined && { active: parsed.data.active }),
      ...(parsed.data.title !== undefined && { title: parsed.data.title }),
      ...(parsed.data.department !== undefined && { department: parsed.data.department }),
      ...(parsed.data.phone !== undefined && { phone: parsed.data.phone }),
    },
    select: { id: true, name: true, email: true, role: true, active: true },
  });

  await prisma.activityLog.create({
    data: {
      userId: session.userId,
      action: "USER_UPDATED",
      entity: "User",
      entityId: params.id,
      metadata: parsed.data,
    },
  });

  return apiSuccess(user);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);
  if (!can(session.role, "users:delete")) return apiError("Forbidden", 403);

  if (params.id === session.userId) return apiError("Cannot delete your own account.", 400);

  const target = await prisma.user.findFirst({
    where: { id: params.id, organizationId: session.organizationId },
  });
  if (!target) return apiError("User not found", 404);

  if (ROLE_LEVEL[target.role] >= ROLE_LEVEL[session.role]) {
    return apiError("Cannot delete a user with equal or higher privileges.", 403);
  }

  // Soft delete — deactivate instead of hard delete
  await prisma.user.update({
    where: { id: params.id },
    data: { active: false },
  });

  await prisma.activityLog.create({
    data: {
      userId: session.userId,
      action: "USER_DEACTIVATED",
      entity: "User",
      entityId: params.id,
    },
  });

  return apiSuccess({ message: "User deactivated." });
}
