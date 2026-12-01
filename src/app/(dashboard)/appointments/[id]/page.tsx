import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { redirect, notFound } from "next/navigation";
import { AppointmentDetailClient } from "@/components/modules/appointments/appointment-detail-client";

export default async function AppointmentDetailPage({ params }: { params: { id: string } }) {
  let session;
  try {
    session = await requirePermission("appointments:read");
  } catch {
    redirect("/forbidden");
  }

  const appointment = await prisma.appointment.findFirst({
    where: { id: params.id, organizationId: session.user.organizationId },
    include: {
      staff: { select: { id: true, name: true, title: true, email: true, avatar: true } },
      client: { select: { id: true, companyName: true } },
    },
  });

  if (!appointment) notFound();

  const staff = await prisma.user.findMany({
    where: { organizationId: session.user.organizationId, active: true },
    select: { id: true, name: true, title: true },
  });

  return (
    <AppointmentDetailClient
      appointment={JSON.parse(JSON.stringify(appointment))}
      staffList={staff}
      role={session.user.role}
    />
  );
}
