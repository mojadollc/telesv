import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { checkinSchema } from "@/lib/validations/events";
import { verifyQRPayload } from "@/modules/events";

type Params = { params: { id: string } };

export async function POST(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "events:checkin")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = checkinSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  // Verify QR signature
  const { valid, ticketCode, qrToken } = verifyQRPayload(parsed.data.qrPayload);
  if (!valid || !ticketCode || !qrToken) {
    return NextResponse.json({ error: "Invalid QR code", code: "INVALID_QR" }, { status: 400 });
  }

  // Find registration
  const registration = await prisma.eventRegistration.findFirst({
    where: { ticketCode, qrToken, eventId: params.id },
    include: { event: { select: { title: true, organizationId: true } } },
  });

  if (!registration) {
    return NextResponse.json({ error: "Ticket not found for this event", code: "NOT_FOUND" }, { status: 404 });
  }

  // Verify event belongs to org
  if (registration.event.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Check registration status
  if (registration.status === "CANCELLED") {
    return NextResponse.json({ error: "Registration is cancelled", code: "CANCELLED" }, { status: 409 });
  }
  if (registration.status === "WAITLISTED") {
    return NextResponse.json({ error: "Attendee is on the waitlist", code: "WAITLISTED" }, { status: 409 });
  }

  // Prevent re-use unless explicitly allowed
  if (registration.checkedIn && !parsed.data.allowReEntry) {
    return NextResponse.json({
      error: "Ticket already used",
      code: "ALREADY_CHECKED_IN",
      checkedInAt: registration.checkedInAt,
    }, { status: 409 });
  }

  // Perform check-in
  const updated = await prisma.eventRegistration.update({
    where: { id: registration.id },
    data: {
      checkedIn: true,
      checkedInAt: new Date(),
      checkedInById: session.userId,
      status: "ATTENDED",
    },
  });

  return NextResponse.json({
    success: true,
    registration: {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      company: updated.company,
      ticketCode: updated.ticketCode,
      checkedInAt: updated.checkedInAt,
    },
  });
}
