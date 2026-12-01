import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { cancelSchema } from "@/lib/validations/scheduling";
import { sendBookingCancellation } from "@/lib/email/mailer";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  const body = await req.json();

  // Public cancel: verify via bookerEmail
  let appointment = session
    ? await prisma.appointment.findFirst({ where: { id: params.id, organizationId: session.organizationId } })
    : await prisma.appointment.findFirst({ where: { id: params.id, bookerEmail: body.bookerEmail } });

  if (!appointment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (appointment.status === "CANCELLED") return NextResponse.json({ error: "Already cancelled." }, { status: 400 });
  if (appointment.status === "COMPLETED") return NextResponse.json({ error: "Cannot cancel a completed appointment." }, { status: 400 });

  try {
    const data = cancelSchema.parse(body);

    const updated = await prisma.appointment.update({
      where: { id: appointment.id },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
        cancelledBy: data.cancelledBy,
        cancelReason: data.reason,
      },
    });

    sendBookingCancellation(
      updated.bookerEmail,
      updated.bookerName,
      updated.refNumber,
      data.reason
    ).catch(() => {});

    return NextResponse.json({ appointment: updated });
  } catch (err: any) {
    if (err.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.errors }, { status: 422 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
