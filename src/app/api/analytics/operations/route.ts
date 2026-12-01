import { NextRequest } from "next/server";
import { getApiSession } from "@/lib/session";
import { apiSuccess, apiUnauthorized, apiForbidden } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/rbac";
import { subDays, startOfDay } from "date-fns";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiUnauthorized();
  if (!can(session.role, "analytics:read")) return apiForbidden();

  const sp = req.nextUrl.searchParams;
  const days = parseInt(sp.get("days") ?? "30");
  const campaignId = sp.get("campaignId") ?? undefined;
  const from = startOfDay(subDays(new Date(), days));
  const orgId = session.organizationId;

  const activityWhere = {
    campaign: { organizationId: orgId },
    recordedAt: { gte: from },
    ...(campaignId ? { campaignId } : {}),
  };

  const [activityByType, activityByAgent, activityByCampaign, qaStats, escalationStats, totalActivities] =
    await Promise.all([
      prisma.agentActivity.groupBy({ by: ["activityTypeId"], where: activityWhere, _count: true }),
      prisma.agentActivity.groupBy({ by: ["agentId"], where: activityWhere, _count: true }),
      prisma.agentActivity.groupBy({ by: ["campaignId"], where: activityWhere, _count: true }),
      prisma.qAReview.aggregate({
        where: { campaign: { organizationId: orgId }, createdAt: { gte: from }, ...(campaignId ? { campaignId } : {}) },
        _avg: { score: true },
        _count: true,
      }),
      prisma.escalation.groupBy({
        by: ["status"],
        where: { campaign: { organizationId: orgId }, createdAt: { gte: from }, ...(campaignId ? { campaignId } : {}) },
        _count: true,
      }),
      prisma.agentActivity.count({ where: activityWhere }),
    ]);

  // Enrich agent names
  const agentIds = activityByAgent.map((r) => r.agentId);
  const agents = agentIds.length
    ? await prisma.agentProfile.findMany({ where: { id: { in: agentIds } }, select: { id: true, firstName: true, lastName: true } })
    : [];
  const agentMap = Object.fromEntries(agents.map((a) => [a.id, `${a.firstName} ${a.lastName}`]));

  // Enrich activity type names
  const typeIds = activityByType.map((r) => r.activityTypeId);
  const types = typeIds.length
    ? await prisma.activityType.findMany({ where: { id: { in: typeIds } }, select: { id: true, name: true } })
    : [];
  const typeMap = Object.fromEntries(types.map((t) => [t.id, t.name]));

  // Enrich campaign names
  const campIds = activityByCampaign.map((r) => r.campaignId);
  const campaigns = campIds.length
    ? await prisma.campaign.findMany({ where: { id: { in: campIds } }, select: { id: true, name: true } })
    : [];
  const campMap = Object.fromEntries(campaigns.map((c) => [c.id, c.name]));

  return apiSuccess({
    summary: {
      totalActivities,
      avgQaScore: qaStats._avg.score ? Math.round(qaStats._avg.score) : null,
      qaReviews: qaStats._count,
    },
    activityByType: activityByType.map((r) => ({ typeId: r.activityTypeId, name: typeMap[r.activityTypeId] ?? r.activityTypeId, count: r._count })),
    activityByAgent: activityByAgent.map((r) => ({ agentId: r.agentId, name: agentMap[r.agentId] ?? "Unknown", count: r._count })),
    activityByCampaign: activityByCampaign.map((r) => ({ campaignId: r.campaignId, name: campMap[r.campaignId] ?? "Unknown", count: r._count })),
    escalationStats: escalationStats.map((r) => ({ status: r.status, count: r._count })),
  });
}
