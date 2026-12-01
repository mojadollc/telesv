import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { agentProfileSchema } from "@/lib/validations/operations";
import { generateAgentRef } from "@/modules/operations";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "agents:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const search = searchParams.get("search");

  const where: any = {};
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: "insensitive" } },
      { lastName: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { refNumber: { contains: search, mode: "insensitive" } },
    ];
  }

  const agents = await prisma.agentProfile.findMany({
    where,
    include: {
      campaignAgents: { where: { active: true }, include: { campaign: { select: { id: true, name: true, status: true } } } },
      teamMemberships: { where: { active: true }, include: { team: { select: { id: true, name: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(agents);
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "agents:manage")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = agentProfileSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const data = parsed.data;

  const count = await prisma.agentProfile.count();
  const refNumber = generateAgentRef(count + 1);

  const agent = await prisma.agentProfile.create({
    data: { refNumber, ...data, skills: data.skills ?? [] },
  });

  return NextResponse.json(agent, { status: 201 });
}
