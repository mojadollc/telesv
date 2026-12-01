import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { agentProfileSchema } from "@/lib/validations/operations";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "agents:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const agent = await prisma.agentProfile.findUnique({
    where: { id: params.id },
    include: {
      campaignAgents: { include: { campaign: { select: { id: true, name: true, status: true, type: true } } } },
      teamMemberships: { include: { team: { select: { id: true, name: true, code: true } } } },
      activities: { orderBy: { recordedAt: "desc" }, take: 20, include: { activityType: true } },
      qaReviews: { orderBy: { createdAt: "desc" }, take: 5 },
    },
  });

  if (!agent) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(agent);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "agents:manage")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = agentProfileSchema.partial().safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const agent = await prisma.agentProfile.update({
    where: { id: params.id },
    data: parsed.data,
  });

  return NextResponse.json(agent);
}
