import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const [total, active, onboarding, onLeave, byStatus, recentHires, expiringDocs, pendingLeaves] =
    await Promise.all([
      prisma.employee.count(),
      prisma.employee.count({ where: { status: "ACTIVE" } }),
      prisma.employee.count({ where: { status: "ONBOARDING" } }),
      prisma.employee.count({ where: { status: "ON_LEAVE" } }),
      prisma.employee.groupBy({ by: ["status"], _count: true }),
      prisma.employee.findMany({
        where: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
        select: { id: true, firstName: true, lastName: true, refNumber: true, status: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.employeeDocument.findMany({
        where: { expiryDate: { lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), gte: new Date() } },
        include: { employee: { select: { id: true, firstName: true, lastName: true, refNumber: true } } },
        orderBy: { expiryDate: "asc" },
        take: 10,
      }),
      prisma.leave.count({ where: { status: "PENDING" } }),
    ]);

  return NextResponse.json({ total, active, onboarding, onLeave, byStatus, recentHires, expiringDocs, pendingLeaves });
}
