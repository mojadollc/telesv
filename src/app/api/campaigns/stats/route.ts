import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "campaigns:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const orgId = session.organizationId;

  const [
    totalCampaigns, activeCampaigns, totalAgents, availableAgents,
    activeTeams, openEscalations, todayActivities, recentEscalations,
  ] = await Promise.all([
    prisma.campaign.count({ where: { organizationId: orgId } }),
    prisma.campaign.count({ where: { organizationId: orgId, status: "ACTIVE" } }),
    prisma.agentProfile.count(),
    prisma.agentProfile.count({ where: { status: "AVAILABLE" } }),
    prisma.opsTeam.count({ where: { status: "ACTIVE" } }),
    prisma.escalation.count({ where: { campaign: { organizationId: orgId }, status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    prisma.agentActivity.count({
      where: {
        campaign: { organizationId: orgId },
        recordedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      },
    }),
    prisma.escalation.findMany({
      where: { campaign: { organizationId: orgId }, status: { in: ["OPEN", "IN_PROGRESS"] } },
      include: { campaign: { select: { name: true } }, raisedBy: { select: { firstName: true, lastName: true } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return NextResponse.json({
    totalCampaigns, activeCampaigns, totalAgents, availableAgents,
    activeTeams, openEscalations, todayActivities, recentEscalations,
  });
}
