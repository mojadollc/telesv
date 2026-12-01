import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { interviewUpdateSchema } from "@/lib/validations/talent";

type Params = { params: { id: string } };

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "applications:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // Verify interview belongs to this org
  const interview = await prisma.interviewSchedule.findFirst({
    where: { id: params.id, application: { job: { organizationId: session.organizationId } } },
  });
  if (!interview) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const parsed = interviewUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const updateData: any = { ...parsed.data };
  if (parsed.data.scheduledAt) updateData.scheduledAt = new Date(parsed.data.scheduledAt);
  if (parsed.data.meetingUrl === "") updateData.meetingUrl = null;

  const updated = await prisma.interviewSchedule.update({ where: { id: params.id }, data: updateData });
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "applications:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const interview = await prisma.interviewSchedule.findFirst({
    where: { id: params.id, application: { job: { organizationId: session.organizationId } } },
  });
  if (!interview) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.interviewSchedule.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
