import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { AppointmentsTableClient } from "@/components/modules/appointments/appointments-table-client";
import { Calendar, Clock, CheckCircle, XCircle, AlertCircle, CalendarDays } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function AppointmentsPage() {
  let session;
  try {
    session = await requirePermission("appointments:read");
  } catch {
    redirect("/forbidden");
  }

  const orgId = session.user.organizationId;
  const now = new Date();
  const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(now); todayEnd.setHours(23, 59, 59, 999);
  const weekEnd = new Date(now); weekEnd.setDate(weekEnd.getDate() + 7);

  const [stats, appointments] = await Promise.all([
    Promise.all([
      prisma.appointment.count({ where: { organizationId: orgId } }),
      prisma.appointment.count({ where: { organizationId: orgId, status: "PENDING" } }),
      prisma.appointment.count({ where: { organizationId: orgId, status: "CONFIRMED" } }),
      prisma.appointment.count({ where: { organizationId: orgId, startTime: { gte: todayStart, lte: todayEnd } } }),
      prisma.appointment.count({ where: { organizationId: orgId, status: { in: ["PENDING", "CONFIRMED"] }, startTime: { gte: now, lte: weekEnd } } }),
      prisma.appointment.count({ where: { organizationId: orgId, status: "COMPLETED" } }),
    ]),
    prisma.appointment.findMany({
      where: { organizationId: orgId },
      orderBy: { startTime: "asc" },
      take: 50,
      include: { staff: { select: { id: true, name: true, avatar: true } } },
    }),
  ]);

  const [total, pending, confirmed, today, upcoming, completed] = stats;

  return (
    <div>
      <PageHeader
        title="Appointments"
        subtitle="Manage bookings, availability and scheduling."
        actions={
          <>
            <Link href="/dashboard/appointments/availability">
              <Button variant="outline" size="sm">Manage Availability</Button>
            </Link>
            <Link href="/book" target="_blank">
              <Button size="sm">
                <Calendar className="w-4 h-4 mr-1.5" />
                Booking Page
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <StatCard title="Total" value={total} icon={CalendarDays} color="blue" />
        <StatCard title="Today" value={today} icon={Clock} color="purple" />
        <StatCard title="Upcoming (7d)" value={upcoming} icon={Calendar} color="teal" />
        <StatCard title="Pending" value={pending} icon={AlertCircle} color="amber" />
        <StatCard title="Confirmed" value={confirmed} icon={CheckCircle} color="green" />
        <StatCard title="Completed" value={completed} icon={XCircle} color="pink" />
      </div>

      <AppointmentsTableClient
        appointments={JSON.parse(JSON.stringify(appointments))}
        role={session.user.role}
      />
    </div>
  );
}
