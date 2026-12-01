import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { appointmentUpdateSchema } from "@/lib/validations/scheduling";

async function getAppointment(id: string, organizationId: string) {
  return prisma.appointment.findFirst({
    where: { id, organizationId },
    include: {
      staff: { select: { id: true, name: true, email: true, avatar: true } },
      client: { select: { id: true, companyName: true } },
    },
  });
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "appointments:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const appointment = await getAppointment(params.id, session.organizationId);
  if (!appointment) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ appointment });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "appointments:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const appointment = await getAppointment(params.id, session.organizationId);
  if (!appointment) return NextResponse.json({ error: "Not found" }, { status: 404 });

  try {
    const body = await req.json();
    const data = appointmentUpdateSchema.parse(body);

    const updated = await prisma.appointment.update({
      where: { id: params.id },
      data,
      include: { staff: { select: { id: true, name: true } } },
    });

    return NextResponse.json({ appointment: updated });
  } catch (err: any) {
    if (err.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.errors }, { status: 422 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "appointments:delete")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const appointment = await getAppointment(params.id, session.organizationId);
  if (!appointment) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.appointment.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
