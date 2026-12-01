import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { isAdmin } from "@/lib/rbac";
import { isPortalUser } from "@/modules/portal";

// Shared scope helper — admins see all portal orgs; portal users see only their own
async function resolveOrg(id: string, session: { userId: string; organizationId: string; role: any }) {
  if (isAdmin(session.role)) {
    return prisma.organization.findFirst({ where: { id, portalType: { not: null } } });
  }
  if (isPortalUser(session.role) && session.organizationId === id) {
    return prisma.organization.findUnique({ where: { id } });
  }
  return null;
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const org = await resolveOrg(params.id, session);
  if (!org) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const [members, services, projects, supportCount, docCount] = await Promise.all([
    prisma.organizationMember.findMany({
      where: { organizationId: org.id, active: true },
      include: { user: { select: { id: true, name: true, email: true, role: true, avatar: true, title: true } } },
    }),
    prisma.portalServiceAssignment.findMany({ where: { organizationId: org.id }, orderBy: { createdAt: "desc" } }),
    prisma.project.findMany({
      where: { organizationId: org.id },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { milestones: true, updates: true } } },
    }),
    prisma.supportRequest.count({ where: { organizationId: org.id, status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    prisma.portalDocument.count({ where: { organizationId: org.id } }),
  ]);

  return NextResponse.json({ org, members, services, projects, supportCount, docCount });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Portal admins can update their own org profile; Telecentrix admins can update any
  const canEdit = isAdmin(session.role) || (isPortalUser(session.role) && session.organizationId === params.id && (session.role === "CLIENT_ADMIN" || session.role === "PARTNER_ADMIN"));
  if (!canEdit) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { name, email, phone, logo, address, settings } = body;

  const org = await prisma.organization.update({
    where: { id: params.id },
    data: { name, email, phone, logo, address, settings },
  });

  return NextResponse.json({ org });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session || !isAdmin(session.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await prisma.organization.update({ where: { id: params.id }, data: { active: false } });
  return NextResponse.json({ success: true });
}
