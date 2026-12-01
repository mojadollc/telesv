import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api";
import { getApiSession } from "@/lib/session";
import { can, ROLE_LEVEL } from "@/lib/rbac";
import { inviteUserSchema } from "@/lib/validations/auth";
import { sendInvitationEmail } from "@/lib/email/mailer";
import { logger } from "@/lib/logger";
import { UserRole } from "@prisma/client";

export async function GET() {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);
  if (!can(session.role, "users:invite")) return apiError("Forbidden", 403);

  const invitations = await prisma.invitation.findMany({
    where: { organizationId: session.organizationId },
    include: { invitedBy: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return apiSuccess(invitations);
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);
  if (!can(session.role, "users:invite")) return apiError("Forbidden", 403);

  const body = await req.json().catch(() => null);
  if (!body) return apiError("Invalid request body", 400);

  const parsed = inviteUserSchema.safeParse(body);
  if (!parsed.success) return apiValidationError(parsed.error);

  const { email, role } = parsed.data;

  // Prevent privilege escalation
  const targetLevel = ROLE_LEVEL[role as UserRole] ?? 0;
  if (targetLevel >= ROLE_LEVEL[session.role]) {
    return apiError("Cannot invite a user with equal or higher role than your own.", 403);
  }

  const normalizedEmail = email.toLowerCase().trim();

  // Check if user already exists in org
  const existing = await prisma.user.findFirst({
    where: { email: normalizedEmail, organizationId: session.organizationId },
  });
  if (existing) return apiError("A user with this email already exists in your organization.", 409);

  // Check for pending invitation
  const pending = await prisma.invitation.findFirst({
    where: {
      email: normalizedEmail,
      organizationId: session.organizationId,
      acceptedAt: null,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
  });
  if (pending) return apiError("An active invitation already exists for this email.", 409);

  const org = await prisma.organization.findUnique({
    where: { id: session.organizationId },
    select: { name: true },
  });

  const invitation = await prisma.invitation.create({
    data: {
      organizationId: session.organizationId,
      email: normalizedEmail,
      role: role as UserRole,
      invitedById: session.userId,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  });

  sendInvitationEmail(normalizedEmail, session.name, org?.name ?? "TELECENTRIX", role, invitation.token)
    .catch((e) => logger.error("Failed to send invitation email", e));

  await prisma.activityLog.create({
    data: {
      userId: session.userId,
      action: "USER_INVITED",
      entity: "Invitation",
      entityId: invitation.id,
      metadata: { email: normalizedEmail, role },
    },
  });

  return apiSuccess({ message: `Invitation sent to ${normalizedEmail}.` }, 201);
}
