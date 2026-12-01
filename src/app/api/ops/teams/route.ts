import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { opsTeamSchema } from "@/lib/validations/operations";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "agents:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const campaignId = searchParams.get("campaignId");

  const teams = await prisma.opsTeam.findMany({
    where: { ...(campaignId ? { campaignId } : {}) },
    include: {
      members: { where: { active: true }, include: { agent: { select: { id: true, firstName: true, lastName: true, status: true, refNumber: true } } } },
      campaign: { select: { id: true, name: true } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(teams);
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "teams:manage")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = opsTeamSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const team = await prisma.opsTeam.create({ data: parsed.data as any });
  return NextResponse.json(team, { status: 201 });
}
