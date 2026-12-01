import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "appointments:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const orgId = session.organizationId;
  const now = new Date();
  const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(now); todayEnd.setHours(23, 59, 59, 999);
  const weekEnd = new Date(now); weekEnd.setDate(weekEnd.getDate() + 7);

  const [total, pending, confirmed, today, upcoming, completed, cancelled, noShow] = await Promise.all([
    prisma.appointment.count({ where: { organizationId: orgId } }),
    prisma.appointment.count({ where: { organizationId: orgId, status: "PENDING" } }),
    prisma.appointment.count({ where: { organizationId: orgId, status: "CONFIRMED" } }),
    prisma.appointment.count({ where: { organizationId: orgId, startTime: { gte: todayStart, lte: todayEnd } } }),
    prisma.appointment.count({ where: { organizationId: orgId, status: { in: ["PENDING", "CONFIRMED"] }, startTime: { gte: now, lte: weekEnd } } }),
    prisma.appointment.count({ where: { organizationId: orgId, status: "COMPLETED" } }),
    prisma.appointment.count({ where: { organizationId: orgId, status: "CANCELLED" } }),
    prisma.appointment.count({ where: { organizationId: orgId, status: "NO_SHOW" } }),
  ]);

  return NextResponse.json({ total, pending, confirmed, today, upcoming, completed, cancelled, noShow });
}
