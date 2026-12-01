import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { reportFilterSchema } from "@/lib/validations/operations";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "ops:reports")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const parsed = reportFilterSchema.safeParse(Object.fromEntries(searchParams.entries()));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const f = parsed.data;

  const where: any = { campaign: { organizationId: session.organizationId } };
  if (f.campaignId) where.campaignId = f.campaignId;
  if (f.agentId) where.agentId = f.agentId;
  if (f.activityTypeId) where.activityTypeId = f.activityTypeId;
  if (f.dateFrom || f.dateTo) {
    where.recordedAt = {};
    if (f.dateFrom) where.recordedAt.gte = new Date(f.dateFrom);
    if (f.dateTo) where.recordedAt.lte = new Date(f.dateTo);
  }

  const [
    totalActivities,
    byActivityType,
    byAgent,
    byCampaign,
    byOutcome,
    qaAvgScore,
    openEscalations,
  ] = await Promise.all([
    prisma.agentActivity.count({ where }),

    prisma.agentActivity.groupBy({
      by: ["activityTypeId"],
      where,
      _count: true,
      orderBy: { _count: { activityTypeId: "desc" } },
    }),

    prisma.agentActivity.groupBy({
      by: ["agentId"],
      where,
      _count: true,
      orderBy: { _count: { agentId: "desc" } },
      take: 20,
    }),

    prisma.agentActivity.groupBy({
      by: ["campaignId"],
      where,
      _count: true,
    }),

    prisma.agentActivity.groupBy({
      by: ["outcome"],
      where: { ...where, outcome: { not: null } },
      _count: true,
    }),

    prisma.qAReview.aggregate({
      where: {
        campaign: { organizationId: session.organizationId },
        ...(f.campaignId ? { campaignId: f.campaignId } : {}),
        ...(f.agentId ? { agentId: f.agentId } : {}),
      },
      _avg: { score: true },
      _count: true,
    }),

    prisma.escalation.count({
      where: {
        campaign: { organizationId: session.organizationId },
        ...(f.campaignId ? { campaignId: f.campaignId } : {}),
        status: { in: ["OPEN", "IN_PROGRESS"] },
      },
    }),
  ]);

  // Enrich byActivityType with names
  const activityTypeIds = byActivityType.map((r) => r.activityTypeId);
  const activityTypes = await prisma.activityType.findMany({
    where: { id: { in: activityTypeIds } },
    select: { id: true, name: true, code: true, metricKey: true },
  });
  const typeMap = Object.fromEntries(activityTypes.map((t) => [t.id, t]));

  // Enrich byAgent with names
  const agentIds = byAgent.map((r) => r.agentId);
  const agents = await prisma.agentProfile.findMany({
    where: { id: { in: agentIds } },
    select: { id: true, firstName: true, lastName: true, refNumber: true },
  });
  const agentMap = Object.fromEntries(agents.map((a) => [a.id, a]));

  return NextResponse.json({
    totalActivities,
    byActivityType: byActivityType.map((r) => ({ ...r, activityType: typeMap[r.activityTypeId] })),
    byAgent: byAgent.map((r) => ({ ...r, agent: agentMap[r.agentId] })),
    byCampaign,
    byOutcome,
    qaAvgScore: qaAvgScore._avg.score,
    qaReviewCount: qaAvgScore._count,
    openEscalations,
    filters: f,
  });
}
