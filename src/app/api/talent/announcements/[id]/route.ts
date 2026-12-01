import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { announcementSchema } from "@/lib/validations/talent";

type Params = { params: { id: string } };

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "jobs:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const ann = await prisma.recruitmentAnnouncement.findFirst({
    where: { id: params.id, organizationId: session.organizationId },
  });
  if (!ann) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const parsed = announcementSchema.partial().safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const updateData: any = { ...parsed.data };
  if (parsed.data.published === true && !ann.publishedAt) updateData.publishedAt = new Date();

  const updated = await prisma.recruitmentAnnouncement.update({ where: { id: params.id }, data: updateData });
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "jobs:delete")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const ann = await prisma.recruitmentAnnouncement.findFirst({
    where: { id: params.id, organizationId: session.organizationId },
  });
  if (!ann) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.recruitmentAnnouncement.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
