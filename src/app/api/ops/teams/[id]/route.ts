import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { opsTeamSchema } from "@/lib/validations/operations";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "teams:manage")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = opsTeamSchema.partial().safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const team = await prisma.opsTeam.update({ where: { id: params.id }, data: parsed.data as any });
  return NextResponse.json(team);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "teams:manage")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await prisma.opsTeam.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
