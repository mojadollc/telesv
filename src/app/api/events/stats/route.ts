import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";

export async function GET(_req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const now = new Date();
  const orgId = session.organizationId;

  const [total, published, ongoing, completed, totalRegistrations, checkedIn] = await Promise.all([
    prisma.event.count({ where: { organizationId: orgId } }),
    prisma.event.count({ where: { organizationId: orgId, status: "PUBLISHED", startDate: { gte: now } } }),
    prisma.event.count({ where: { organizationId: orgId, status: { in: ["PUBLISHED", "ONGOING"] }, startDate: { lte: now }, endDate: { gte: now } } }),
    prisma.event.count({ where: { organizationId: orgId, status: "COMPLETED" } }),
    prisma.eventRegistration.count({
      where: { event: { organizationId: orgId }, status: { not: "CANCELLED" } },
    }),
    prisma.eventRegistration.count({
      where: { event: { organizationId: orgId }, checkedIn: true },
    }),
  ]);

  return NextResponse.json({ total, published, ongoing, completed, totalRegistrations, checkedIn });
}
