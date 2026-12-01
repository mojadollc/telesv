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

  const [byStatus, byType, byStaff, total, confirmed, completed, cancelled, noShow] = await Promise.all([
    prisma.appointment.groupBy({ by: ["status"], where, _count: true }),
    prisma.appointment.groupBy({ by: ["bookingType"], where, _count: true }),
    prisma.appointment.groupBy({
      by: ["staffId"],
      where: { ...where, staffId: { not: null } },
      _count: true,
    }),
    prisma.appointment.count({ where }),
    prisma.appointment.count({ where: { ...where, status: "CONFIRMED" } }),
    prisma.appointment.count({ where: { ...where, status: "COMPLETED" } }),
    prisma.appointment.count({ where: { ...where, status: "CANCELLED" } }),
    prisma.appointment.count({ where: { ...where, status: "NO_SHOW" } }),
  ]);

  const staffIds = byStaff.map((r) => r.staffId).filter(Boolean) as string[];
  const users = staffIds.length
    ? await prisma.user.findMany({ where: { id: { in: staffIds } }, select: { id: true, name: true } })
    : [];
  const userMap = Object.fromEntries(users.map((u) => [u.id, u.name]));

  return apiSuccess({
    summary: { total, confirmed, completed, cancelled, noShow },
    byStatus: byStatus.map((r) => ({ status: r.status, count: r._count })),
    byType: byType.map((r) => ({ type: r.bookingType, count: r._count })),
    byStaff: byStaff.map((r) => ({ staffId: r.staffId, name: userMap[r.staffId!] ?? "Unknown", count: r._count })),
  });
}
