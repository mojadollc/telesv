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

  const days = parseInt(req.nextUrl.searchParams.get("days") ?? "30");
  const from = startOfDay(subDays(new Date(), days));

  const [byStatus, byDepartment, byEmploymentType, leaveStats, newHires, trainingStats] = await Promise.all([
    prisma.employee.groupBy({ by: ["status"], _count: true }),
    prisma.employee.groupBy({ by: ["departmentId"], where: { departmentId: { not: null } }, _count: true }),
    prisma.employee.groupBy({ by: ["employmentType"], _count: true }),
    prisma.leave.groupBy({ by: ["status"], where: { createdAt: { gte: from } }, _count: true }),
    prisma.employee.count({ where: { createdAt: { gte: from } } }),
    prisma.trainingRecord.groupBy({ by: ["status"], _count: true }),
  ]);

  const deptIds = byDepartment.map((r) => r.departmentId).filter(Boolean) as string[];
  const depts = deptIds.length
    ? await prisma.department.findMany({ where: { id: { in: deptIds } }, select: { id: true, name: true } })
    : [];
  const deptMap = Object.fromEntries(depts.map((d) => [d.id, d.name]));

  const totalActive = byStatus.find((r) => r.status === "ACTIVE")?._count ?? 0;
  const onLeave = byStatus.find((r) => r.status === "ON_LEAVE")?._count ?? 0;

  return apiSuccess({
    summary: { totalActive, onLeave, newHires },
    byStatus: byStatus.map((r) => ({ status: r.status, count: r._count })),
    byDepartment: byDepartment.map((r) => ({ deptId: r.departmentId, name: deptMap[r.departmentId!] ?? "Unknown", count: r._count })),
    byEmploymentType: byEmploymentType.map((r) => ({ type: r.employmentType, count: r._count })),
    leaveStats: leaveStats.map((r) => ({ status: r.status, count: r._count })),
    trainingStats: trainingStats.map((r) => ({ status: r.status, count: r._count })),
  });
}
