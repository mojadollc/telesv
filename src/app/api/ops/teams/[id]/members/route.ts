import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { teamMemberSchema } from "@/lib/validations/operations";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "teams:manage")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = teamMemberSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const member = await prisma.opsTeamMember.upsert({
    where: { teamId_agentId: { teamId: params.id, agentId: parsed.data.agentId } },
    create: { teamId: params.id, agentId: parsed.data.agentId, role: parsed.data.role, active: true },
    update: { active: true, role: parsed.data.role },
    include: { agent: true },
  });

  return NextResponse.json(member, { status: 201 });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "teams:manage")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { agentId } = await req.json();
  await prisma.opsTeamMember.updateMany({
    where: { teamId: params.id, agentId },
    data: { active: false },
  });

  return NextResponse.json({ ok: true });
}
