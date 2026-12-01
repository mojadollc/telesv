import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { isAdmin } from "@/lib/rbac";
import { isPortalUser } from "@/modules/portal";
import { serviceAssignmentSchema } from "@/lib/validations/portal";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const allowed = isAdmin(session.role) || (isPortalUser(session.role) && session.organizationId === params.id);
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const services = await prisma.portalServiceAssignment.findMany({
    where: { organizationId: params.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ services });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session || !isAdmin(session.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const data = serviceAssignmentSchema.parse(body);

    const assignment = await prisma.portalServiceAssignment.create({
      data: {
        organizationId: params.id,
        serviceId: data.serviceId,
        serviceName: data.serviceName,
        status: data.status,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        notes: data.notes,
      },
    });

    return NextResponse.json({ assignment }, { status: 201 });
  } catch (err: any) {
    if (err.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.errors }, { status: 422 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session || !isAdmin(session.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const assignmentId = searchParams.get("assignmentId");
  if (!assignmentId) return NextResponse.json({ error: "assignmentId required" }, { status: 400 });

  await prisma.portalServiceAssignment.deleteMany({ where: { id: assignmentId, organizationId: params.id } });
  return NextResponse.json({ success: true });
}
