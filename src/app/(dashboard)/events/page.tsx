import { Suspense } from "react";
import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { EventsTableClient } from "@/components/modules/events/events-table-client";
import { NewEventButton } from "@/components/modules/events/new-event-button";
import { Calendar, Zap, CheckCircle, Users } from "lucide-react";

export const metadata = { title: "Events Management" };

async function getStats(organizationId: string) {
  const now = new Date();
  const [total, upcoming, ongoing, completed, totalRegistrations] = await Promise.all([
    prisma.event.count({ where: { organizationId } }),
    prisma.event.count({ where: { organizationId, status: "PUBLISHED", startDate: { gt: now } } }),
    prisma.event.count({ where: { organizationId, startDate: { lte: now }, endDate: { gte: now }, status: { in: ["PUBLISHED", "ONGOING"] } } }),
    prisma.event.count({ where: { organizationId, status: "COMPLETED" } }),
    prisma.eventRegistration.count({ where: { event: { organizationId }, status: { not: "CANCELLED" } } }),
  ]);
  return { total, upcoming, ongoing, completed, totalRegistrations };
}

async function getEvents(organizationId: string) {
  return prisma.event.findMany({
    where: { organizationId },
    orderBy: { startDate: "desc" },
    include: { _count: { select: { registrations: true } } },
  });
}

export default async function EventsDashboardPage() {
  const session = await requirePermission("events:read");
  const [stats, events] = await Promise.all([
    getStats(session.user.organizationId),
    getEvents(session.user.organizationId),
  ]);

  return (
    <div>
      <PageHeader
        title="Events Management"
        subtitle="Create events, manage registrations and track attendance."
        actions={<NewEventButton />}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Events" value={stats.total} icon={Calendar} color="blue" />
        <StatCard title="Upcoming" value={stats.upcoming} icon={Zap} color="amber" />
        <StatCard title="Ongoing" value={stats.ongoing} icon={Zap} color="green" />
        <StatCard title="Registrations" value={stats.totalRegistrations} icon={Users} color="purple" />
      </div>

      <EventsTableClient events={events as any} />
    </div>
  );
}
