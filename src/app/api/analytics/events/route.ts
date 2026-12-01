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
  const days = parseInt(sp.get("days") ?? "90");
  const from = startOfDay(subDays(new Date(), days));
  const orgId = session.organizationId;

  const [byStatus, byCategory, eventBreakdown, regByStatus] = await Promise.all([
    prisma.event.groupBy({ by: ["status"], where: { organizationId: orgId, createdAt: { gte: from } }, _count: true }),
    prisma.event.groupBy({ by: ["category"], where: { organizationId: orgId, createdAt: { gte: from } }, _count: true }),
    prisma.event.findMany({
      where: { organizationId: orgId, createdAt: { gte: from } },
      select: {
        id: true, title: true, startDate: true, status: true, maxCapacity: true,
        _count: { select: { registrations: true } },
      },
      orderBy: { startDate: "desc" },
      take: 20,
    }),
    prisma.eventRegistration.groupBy({
      by: ["status"],
      where: { event: { organizationId: orgId, createdAt: { gte: from } } },
      _count: true,
    }),
  ]);

  const totalRegistrations = regByStatus.reduce((s, r) => s + r._count, 0);
  const attended = regByStatus.find((r) => r.status === "ATTENDED")?._count ?? 0;
  const checkedIn = await prisma.eventRegistration.count({
    where: { checkedIn: true, event: { organizationId: orgId, createdAt: { gte: from } } },
  });

  return apiSuccess({
    summary: { totalRegistrations, attended, checkedIn },
    byStatus: byStatus.map((r) => ({ status: r.status, count: r._count })),
    byCategory: byCategory.map((r) => ({ category: r.category, count: r._count })),
    regByStatus: regByStatus.map((r) => ({ status: r.status, count: r._count })),
    eventBreakdown: eventBreakdown.map((e) => ({
      id: e.id,
      title: e.title,
      startDate: e.startDate,
      status: e.status,
      capacity: e.maxCapacity,
      registrations: e._count.registrations,
    })),
  });
}
