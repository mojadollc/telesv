import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { updateOrgSchema } from "@/lib/validations/auth";

export async function GET() {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);
  if (!can(session.role, "org:read")) return apiError("Forbidden", 403);

  const org = await prisma.organization.findUnique({
    where: { id: session.organizationId },
    select: {
      id: true, name: true, slug: true, domain: true, logo: true,
      phone: true, email: true, address: true, plan: true,
      active: true, settings: true, createdAt: true,
      _count: { select: { users: true } },
    },
  });

  if (!org) return apiError("Organization not found", 404);
  return apiSuccess(org);
}

export async function PATCH(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);
  if (!can(session.role, "org:update")) return apiError("Forbidden", 403);

  const body = await req.json().catch(() => null);
  if (!body) return apiError("Invalid request body", 400);

  const parsed = updateOrgSchema.safeParse(body);
  if (!parsed.success) return apiValidationError(parsed.error);

  const org = await prisma.organization.update({
    where: { id: session.organizationId },
    data: {
      name: parsed.data.name,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      logo: parsed.data.logo || null,
    },
    select: { id: true, name: true, slug: true, logo: true, email: true, phone: true },
  });

  await prisma.activityLog.create({
    data: {
      userId: session.userId,
      action: "ORG_UPDATED",
      entity: "Organization",
      entityId: session.organizationId,
    },
  });

  return apiSuccess(org);
}
