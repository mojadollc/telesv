import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { generateQRPayload, REGISTRATION_STATUS_LABELS, REGISTRATION_STATUS_COLORS } from "@/modules/events";
import { TicketQRDisplay } from "@/components/modules/events/ticket-qr-display";
import { Calendar, MapPin, Globe, CheckCircle } from "lucide-react";

type Props = { params: { code: string } };

export const metadata: Metadata = { title: "My Ticket" };

export default async function TicketPage({ params }: Props) {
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
          slug: true,
        },
      },
    },
  });

  if (!registration) notFound();

  const qrPayload = generateQRPayload(registration.ticketCode, registration.qrToken);

  return (
    <div className="min-h-screen bg-brand-bg py-12 px-4">
      <div className="max-w-md mx-auto">
        {/* Ticket card */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-lg border border-border">
          {/* Header */}
          <div className="bg-brand-primary px-6 py-5">
            <p className="text-brand-accent text-xs font-semibold uppercase tracking-widest mb-1">Event Ticket</p>
            <h1 className="text-white font-bold text-xl leading-tight">{registration.event.title}</h1>
          </div>

          {/* Attendee info */}
          <div className="px-6 py-4 border-b border-dashed border-border">
            <p className="font-semibold text-brand-primary text-lg">{registration.name}</p>
            <p className="text-sm text-muted-foreground">{registration.email}</p>
            {registration.company && <p className="text-sm text-muted-foreground">{registration.company}</p>}
          </div>

          {/* Event details */}
          <div className="px-6 py-4 space-y-2 border-b border-dashed border-border">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4 text-brand-secondary shrink-0" />
              {formatDate(new Date(registration.event.startDate))}
            </div>
            {registration.event.venue && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 text-brand-secondary shrink-0" />
                {registration.event.venue}
              </div>
            )}
            {registration.event.onlineMeetingUrl && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Globe className="w-4 h-4 text-brand-secondary shrink-0" />
                <a href={registration.event.onlineMeetingUrl} className="text-brand-secondary underline truncate">
                  Join Online
                </a>
              </div>
            )}
          </div>

          {/* QR Code */}
          <div className="px-6 py-6 flex flex-col items-center">
            {registration.checkedIn ? (
              <div className="flex flex-col items-center gap-2 py-4">
                <CheckCircle className="w-16 h-16 text-green-500" />
                <p className="font-semibold text-green-700">Checked In</p>
                {registration.checkedInAt && (
                  <p className="text-xs text-muted-foreground">{formatDate(new Date(registration.checkedInAt))}</p>
                )}
              </div>
            ) : (
              <TicketQRDisplay qrPayload={qrPayload} ticketCode={registration.ticketCode} />
            )}
          </div>

          {/* Status & ticket code */}
          <div className="px-6 pb-6 flex items-center justify-between">
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${REGISTRATION_STATUS_COLORS[registration.status]}`}>
              {REGISTRATION_STATUS_LABELS[registration.status]}
            </span>
            <span className="font-mono text-xs text-muted-foreground">{registration.ticketCode}</span>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4">
          Present this QR code at the event entrance for check-in.
        </p>
      </div>
    </div>
  );
}
