import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { AppointmentManageClient } from "@/components/modules/appointments/appointment-manage-client";

export const metadata: Metadata = { title: "Manage Appointment | TELECENTRIX" };

export default async function ManageAppointmentPage({ params }: { params: { ref: string } }) {
  const appointment = await prisma.appointment.findUnique({
    where: { refNumber: params.ref },
    include: { staff: { select: { name: true, title: true, avatar: true } } },
  });

  if (!appointment) notFound();

  // Don't expose internal notes or staff details beyond name/title
  const safe = {
    id: appointment.id,
    refNumber: appointment.refNumber,
    bookingType: appointment.bookingType,
    bookerName: appointment.bookerName,
    bookerEmail: appointment.bookerEmail,
    bookerPhone: appointment.bookerPhone,
    bookerCompany: appointment.bookerCompany,
    bookerTimezone: appointment.bookerTimezone,
    bookerNotes: appointment.bookerNotes,
    startTime: appointment.startTime.toISOString(),
    endTime: appointment.endTime.toISOString(),
    durationMinutes: appointment.durationMinutes,
    status: appointment.status,
    location: appointment.location,
    meetingUrl: appointment.meetingUrl,
    rescheduledCount: appointment.rescheduledCount,
    cancelReason: appointment.cancelReason,
    staff: appointment.staff ? { name: appointment.staff.name, title: appointment.staff.title } : null,
  };

  return (
    <div className="min-h-screen bg-brand-bg py-12 px-4">
      <div className="max-w-xl mx-auto">
        <AppointmentManageClient appointment={safe} />
      </div>
    </div>
  );
}
