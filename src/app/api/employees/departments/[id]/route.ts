import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { departmentSchema } from "@/lib/validations/employees";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "departments:manage")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = departmentSchema.partial().safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const dept = await prisma.department.update({ where: { id: params.id }, data: parsed.data });
  return NextResponse.json(dept);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "departments:manage")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await prisma.department.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
