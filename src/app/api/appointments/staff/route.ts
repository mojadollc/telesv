import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isBookableStaff } from "@/modules/bookings";

// Public endpoint — returns staff who can accept bookings (no private details)
export async function GET(req: NextRequest) {
  const org = await prisma.organization.findFirst({ where: { active: true }, orderBy: { createdAt: "asc" } });
  if (!org) return NextResponse.json({ staff: [] });

  const users = await prisma.user.findMany({
    where: { organizationId: org.id, active: true },
    select: { id: true, name: true, title: true, avatar: true, role: true },
  });

  const bookable = users.filter((u) => isBookableStaff(u.role));

  return NextResponse.json({
    staff: bookable.map((u) => ({
      id: u.id,
      name: u.name,
      title: u.title,
      avatar: u.avatar,
    })),
  });
}
