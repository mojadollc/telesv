import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateSlots } from "@/modules/bookings";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");       // YYYY-MM-DD
  const staffId = searchParams.get("staffId");
  const duration = parseInt(searchParams.get("duration") ?? "30");

  if (!date) return NextResponse.json({ error: "date required" }, { status: 400 });

  // Get default org for public booking
  const org = await prisma.organization.findFirst({ where: { active: true }, orderBy: { createdAt: "asc" } });
  if (!org) return NextResponse.json({ slots: [] });

  const targetDate = new Date(date + "T00:00:00");
  const dayOfWeek = targetDate.getDay();

  // Check org-wide or staff-specific blocks
  const blockWhere: any = {
    organizationId: org.id,
    date: targetDate,
  };
  if (staffId) blockWhere.OR = [{ staffId }, { staffId: null }];
  else blockWhere.staffId = null;

  const [availability, blocks, existing] = await Promise.all([
    staffId
      ? prisma.staffAvailability.findFirst({ where: { organizationId: org.id, staffId, active: true } })
      : prisma.staffAvailability.findFirst({ where: { organizationId: org.id, active: true } }),
    prisma.availabilityBlock.findMany({ where: blockWhere }),
    prisma.appointment.findMany({
      where: {
        organizationId: org.id,
        ...(staffId ? { staffId } : {}),
        status: { notIn: ["CANCELLED"] },
        startTime: {
          gte: new Date(date + "T00:00:00"),
          lt: new Date(date + "T23:59:59"),
        },
      },
      select: { startTime: true, endTime: true },
    }),
  ]);

  // All-day block = no slots
  if (blocks.some((b) => b.allDay)) return NextResponse.json({ slots: [] });

  if (!availability) {
    // Default: 9am–5pm, 30min slots, Mon–Fri
    if (![1, 2, 3, 4, 5].includes(dayOfWeek)) return NextResponse.json({ slots: [] });
    const slots = generateSlots(targetDate, "09:00", "17:00", duration, 15, null, null, existing);
    return NextResponse.json({ slots: slots.map((s) => ({ start: s.start.toISOString(), end: s.end.toISOString() })) });
  }

  if (!availability.workingDays.includes(dayOfWeek)) return NextResponse.json({ slots: [] });

  const slots = generateSlots(
    targetDate,
    availability.startTime,
    availability.endTime,
    duration,
    availability.bufferMinutes,
    availability.breakStart,
    availability.breakEnd,
    existing
  );

  // Respect maxPerDay
  const bookedToday = existing.length;
  const available = slots.slice(0, Math.max(0, availability.maxPerDay - bookedToday));

  return NextResponse.json({
    slots: available.map((s) => ({ start: s.start.toISOString(), end: s.end.toISOString() })),
  });
}
