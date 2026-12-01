import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { isAdmin } from "@/lib/rbac";
import { isPortalAdmin } from "@/modules/portal";
import { sendInvitationEmail } from "@/lib/email/mailer";
import { APP } from "@/config/constants";

function canManage(session: { role: any; organizationId: string }, orgId: string) {
  return isAdmin(session.role) || (isPortalAdmin(session.role) && session.organizationId === orgId);
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManage(session, params.id)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const members = await prisma.organizationMember.findMany({
    where: { organizationId: params.id },
    include: { user: { select: { id: true, name: true, email: true, role: true, avatar: true, title: true, active: true, lastLogin: true } } },
    orderBy: { joinedAt: "asc" },
  });

  const invitations = await prisma.invitation.findMany({
    where: { organizationId: params.id, acceptedAt: null, revokedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ members, invitations });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManage(session, params.id)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { email, role } = await req.json();
  if (!email || !role) return NextResponse.json({ error: "email and role required" }, { status: 400 });

  const org = await prisma.organization.findUnique({ where: { id: params.id } });
  if (!org) return NextResponse.json({ error: "Org not found" }, { status: 404 });

  // Check if already a member
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    const member = await prisma.organizationMember.findUnique({
      where: { organizationId_userId: { organizationId: params.id, userId: existing.id } },
    });
    if (member) return NextResponse.json({ error: "User is already a member." }, { status: 409 });
  }

  const invitation = await prisma.invitation.create({
    data: {
      organizationId: params.id,
      email,
      role,
      invitedById: session.userId,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  const inviter = await prisma.user.findUnique({ where: { id: session.userId }, select: { name: true } });
  sendInvitationEmail(email, inviter?.name ?? "TELECENTRIX", org.name, role, invitation.token).catch(() => {});

  return NextResponse.json({ invitation }, { status: 201 });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManage(session, params.id)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });

  await prisma.organizationMember.updateMany({
    where: { organizationId: params.id, userId },
    data: { active: false },
  });

  return NextResponse.json({ success: true });
}
