import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateQRPayload } from "@/modules/events";

type Params = { params: { code: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  const registration = await prisma.eventRegistration.findUnique({
    where: { ticketCode: params.code },
    include: {
      event: {
        select: {
          title: true,
          startDate: true,
          endDate: true,
          venue: true,
          onlineMeetingUrl: true,
          bannerImage: true,
          organizerName: true,
          timezone: true,
          status: true,
        },
      },
    },
  });

  if (!registration) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });

  const qrPayload = generateQRPayload(registration.ticketCode, registration.qrToken);

  return NextResponse.json({
    registration: {
      id: registration.id,
      name: registration.name,
      email: registration.email,
      company: registration.company,
      ticketCode: registration.ticketCode,
      status: registration.status,
      checkedIn: registration.checkedIn,
      checkedInAt: registration.checkedInAt,
      createdAt: registration.createdAt,
    },
    event: registration.event,
    qrPayload,
  });
}
