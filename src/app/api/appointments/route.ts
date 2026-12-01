import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { bookingSchema } from "@/lib/validations/scheduling";
import { generateBookingRef } from "@/modules/bookings";
import { sendBookingConfirmation } from "@/lib/email/mailer";
import { APP } from "@/config/constants";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "appointments:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const pageSize = 20;
  const status = searchParams.get("status") ?? undefined;
  const staffId = searchParams.get("staffId") ?? undefined;
  const search = searchParams.get("search") ?? undefined;
  const from = searchParams.get("from") ?? undefined;
  const to = searchParams.get("to") ?? undefined;

  const where: any = { organizationId: session.organizationId };
  if (status) where.status = status;
  if (staffId) where.staffId = staffId;
  if (from || to) {
    where.startTime = {};
    if (from) where.startTime.gte = new Date(from);
    if (to) where.startTime.lte = new Date(to);
  }
  if (search) {
    where.OR = [
      { bookerName: { contains: search, mode: "insensitive" } },
      { bookerEmail: { contains: search, mode: "insensitive" } },
      { bookerCompany: { contains: search, mode: "insensitive" } },
      { refNumber: { contains: search, mode: "insensitive" } },
    ];
  }

  const [total, appointments] = await Promise.all([
    prisma.appointment.count({ where }),
    prisma.appointment.findMany({
      where,
      orderBy: { startTime: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        staff: { select: { id: true, name: true, avatar: true } },
      },
    }),
  ]);

  return NextResponse.json({ appointments, total, page, pageSize });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = bookingSchema.parse(body);

    // Resolve org — public booking uses default org
    const session = await getApiSession();
    const org = session
      ? await prisma.organization.findUnique({ where: { id: session.organizationId } })
      : await prisma.organization.findFirst({ where: { active: true }, orderBy: { createdAt: "asc" } });

    if (!org) return NextResponse.json({ error: "Organization not found" }, { status: 404 });

    const startTime = new Date(data.startTime);
    const endTime = new Date(startTime.getTime() + data.durationMinutes * 60 * 1000);

    // Double-booking prevention — check staff availability in a transaction
    const appointment = await prisma.$transaction(async (tx) => {
      if (data.staffId) {
        const conflict = await tx.appointment.findFirst({
          where: {
            staffId: data.staffId,
            status: { notIn: ["CANCELLED"] },
            startTime: { lt: endTime },
            endTime: { gt: startTime },
          },
        });
        if (conflict) throw new Error("SLOT_TAKEN");
      }

      const refNumber = await generateBookingRef(tx, org.id);

      return tx.appointment.create({
        data: {
          organizationId: org.id,
          refNumber,
          bookingType: data.bookingType,
          serviceId: data.serviceId,
          bookerName: data.bookerName,
          bookerEmail: data.bookerEmail,
          bookerPhone: data.bookerPhone,
          bookerCompany: data.bookerCompany,
          bookerTimezone: data.bookerTimezone,
          staffId: data.staffId,
          startTime,
          endTime,
          durationMinutes: data.durationMinutes,
          bookerNotes: data.bookerNotes,
          status: "PENDING",
        },
        include: { staff: { select: { id: true, name: true } } },
      });
    });

    // Send confirmation email (non-blocking)
    const staffName = (appointment.staff as any)?.name ?? "Our team";
    const manageUrl = `${APP.url}/book/${appointment.refNumber}`;
    sendBookingConfirmation(
      appointment.bookerEmail,
      appointment.bookerName,
      appointment.refNumber,
      appointment.bookingType.replace(/_/g, " "),
      appointment.startTime,
      staffName,
      manageUrl
    ).catch(() => {});

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (err: any) {
    if (err.message === "SLOT_TAKEN") {
      return NextResponse.json({ error: "This time slot is no longer available." }, { status: 409 });
    }
    if (err.name === "ZodError") {
      return NextResponse.json({ error: "Validation failed", issues: err.errors }, { status: 422 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
