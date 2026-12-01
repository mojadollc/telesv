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
  const from = startOfDay(subDays(new Date(), days));
  const orgId = session.organizationId;

  const where = { organizationId: orgId, createdAt: { gte: from } };

  const [bySource, byStatus, repPerformance, followUpActivity, wonDeals, lostDeals] = await Promise.all([
    prisma.lead.groupBy({ by: ["source"], where, _count: true }),
    prisma.lead.groupBy({ by: ["status"], where, _count: true }),
    prisma.lead.groupBy({
      by: ["assignedToId"],
      where: { ...where, assignedToId: { not: null } },
      _count: true,
      _sum: { dealValue: true },
    }),
    prisma.leadActivity.count({ where: { lead: { organizationId: orgId }, createdAt: { gte: from } } }),
    prisma.lead.count({ where: { organizationId: orgId, status: "WON", convertedAt: { gte: from } } }),
    prisma.lead.count({ where: { organizationId: orgId, status: "LOST", updatedAt: { gte: from } } }),
  ]);

  // Enrich rep performance with user names
  const repIds = repPerformance.map((r) => r.assignedToId).filter(Boolean) as string[];
  const users = repIds.length
    ? await prisma.user.findMany({ where: { id: { in: repIds } }, select: { id: true, name: true } })
    : [];
  const userMap = Object.fromEntries(users.map((u) => [u.id, u.name]));

  return apiSuccess({
    bySource: bySource.map((r) => ({ source: r.source, count: r._count })),
    byStatus: byStatus.map((r) => ({ status: r.status, count: r._count })),
    repPerformance: repPerformance.map((r) => ({
      repId: r.assignedToId,
      repName: userMap[r.assignedToId!] ?? "Unknown",
      leads: r._count,
      dealValue: r._sum.dealValue ?? 0,
    })),
    summary: { followUpActivity, wonDeals, lostDeals },
  });
}
