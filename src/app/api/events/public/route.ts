import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const now = new Date();

  const baseWhere: any = { published: true, status: { in: ["PUBLISHED", "ONGOING"] }, visibility: "PUBLIC" };
  if (category) baseWhere.category = category;

  const [upcoming, ongoing, completed] = await Promise.all([
    prisma.event.findMany({
      where: { ...baseWhere, startDate: { gt: now } },
      orderBy: { startDate: "asc" },
      take: 12,
      include: { _count: { select: { registrations: { where: { status: { not: "CANCELLED" } } } } }, speakers: { take: 3, orderBy: { sortOrder: "asc" } } },
    }),
    prisma.event.findMany({
      where: { ...baseWhere, startDate: { lte: now }, endDate: { gte: now } },
      orderBy: { startDate: "asc" },
      include: { _count: { select: { registrations: { where: { status: { not: "CANCELLED" } } } } }, speakers: { take: 3, orderBy: { sortOrder: "asc" } } },
    }),
    prisma.event.findMany({
      where: { published: true, status: "COMPLETED", visibility: "PUBLIC" },
      orderBy: { startDate: "desc" },
      take: 9,
      include: { _count: { select: { registrations: true } }, gallery: { take: 4, orderBy: { sortOrder: "asc" } } },
    }),
  ]);

  return NextResponse.json({ upcoming, ongoing, completed });
}
