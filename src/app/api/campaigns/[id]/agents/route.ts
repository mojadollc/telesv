import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { campaignAgentSchema } from "@/lib/validations/operations";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "agents:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const agents = await prisma.campaignAgent.findMany({
    where: { campaignId: params.id },
    include: { agent: true },
    orderBy: { assignedAt: "desc" },
  });

  return NextResponse.json(agents);
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "agents:manage")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = campaignAgentSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const existing = await prisma.campaignAgent.findUnique({
    where: { campaignId_agentId: { campaignId: params.id, agentId: parsed.data.agentId } },
  });

  if (existing) {
    const updated = await prisma.campaignAgent.update({
      where: { id: existing.id },
      data: { active: true, role: parsed.data.role, removedAt: null },
      include: { agent: true },
    });
    return NextResponse.json(updated);
  }

  const assignment = await prisma.campaignAgent.create({
    data: { campaignId: params.id, agentId: parsed.data.agentId, role: parsed.data.role },
    include: { agent: true },
  });

  return NextResponse.json(assignment, { status: 201 });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "agents:manage")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { agentId } = await req.json();
  await prisma.campaignAgent.updateMany({
    where: { campaignId: params.id, agentId },
    data: { active: false, removedAt: new Date() },
  });

  return NextResponse.json({ ok: true });
}
