import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { rescheduleSchema } from "@/lib/validations/scheduling";
import { sendRescheduleNotification } from "@/lib/email/mailer";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  // Allow both authenticated staff and public bookers (via refNumber lookup)
  const session = await getApiSession();
  const body = await req.json();

  // Public reschedule: body must include bookerEmail for verification
  let appointment = session
    ? await prisma.appointment.findFirst({ where: { id: params.id, organizationId: session.organizationId } })
    : await prisma.appointment.findFirst({ where: { id: params.id, bookerEmail: body.bookerEmail } });

  if (!appointment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (appointment.status === "CANCELLED" || appointment.status === "COMPLETED") {
    return NextResponse.json({ error: "Cannot reschedule a completed or cancelled appointment." }, { status: 400 });
  }

  try {
    const data = rescheduleSchema.parse(body);
    const newStart = new Date(data.startTime);
    const newEnd = new Date(newStart.getTime() + appointment.durationMinutes * 60 * 1000);

    const updated = await prisma.$transaction(async (tx) => {
      if (appointment!.staffId) {
        const conflict = await tx.appointment.findFirst({
          where: {
            id: { not: appointment!.id },
            staffId: appointment!.staffId,
            status: { notIn: ["CANCELLED"] },
            startTime: { lt: newEnd },
            endTime: { gt: newStart },
          },
        });
        if (conflict) throw new Error("SLOT_TAKEN");
      }

      return tx.appointment.update({
        where: { id: appointment!.id },
        data: {
          startTime: newStart,
          endTime: newEnd,
          status: "RESCHEDULED",
          rescheduledFrom: appointment!.startTime,
          rescheduledCount: { increment: 1 },
        },
      });
    });

    sendRescheduleNotification(
      updated.bookerEmail,
      updated.bookerName,
      updated.refNumber,
      updated.startTime
    ).catch(() => {});

    return NextResponse.json({ appointment: updated });
  } catch (err: any) {
    if (err.message === "SLOT_TAKEN") return NextResponse.json({ error: "That slot is no longer available." }, { status: 409 });
    if (err.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.errors }, { status: 422 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
