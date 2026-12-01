import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { isPortalUser } from "@/modules/portal";
import { BOOKING_TYPE_LABELS, BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS } from "@/modules/bookings";
import { EmptyState } from "@/components/shared/empty-state";
import { Calendar } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default async function PortalAppointmentsPage() {
  const session = await getSession();
  if (!session || !isPortalUser(session.user.role)) redirect("/login");

  const appointments = await prisma.appointment.findMany({
    where: { bookerEmail: session.user.email },
    orderBy: { startTime: "desc" },
    include: { staff: { select: { name: true, title: true } } },
  });

  const upcoming = appointments.filter((a) => new Date(a.startTime) >= new Date() && !["CANCELLED"].includes(a.status));
  const past = appointments.filter((a) => new Date(a.startTime) < new Date() || a.status === "CANCELLED");

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">Appointments</h1>
          <p className="page-subtitle">Your upcoming and past meetings.</p>
        </div>
        <Link href="/book" target="_blank" className="inline-flex items-center gap-2 px-4 py-2 bg-brand-secondary text-white text-sm font-medium rounded-lg hover:bg-brand-primary transition-colors">
          <Calendar className="w-4 h-4" /> Book a Meeting
        </Link>
      </div>

      {appointments.length === 0 ? (
        <EmptyState icon={Calendar} title="No appointments yet" description="Book a meeting with our team." action={{ label: "Book a Meeting", href: "/book" }} />
      ) : (
        <div className="space-y-8">
          {upcoming.length > 0 && (
            <section>
              <h2 className="font-semibold text-brand-primary mb-3">Upcoming</h2>
              <div className="space-y-3">
                {upcoming.map((a) => <AptCard key={a.id} apt={a} />)}
              </div>
            </section>
          )}
          {past.length > 0 && (
            <section>
              <h2 className="font-semibold text-brand-primary mb-3">History</h2>
              <div className="space-y-3">
                {past.map((a) => <AptCard key={a.id} apt={a} />)}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function AptCard({ apt }: { apt: any }) {
  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-5 flex items-start justify-between gap-4">
      <div>
        <p className="font-mono text-xs text-muted-foreground">{apt.refNumber}</p>
        <p className="font-semibold text-brand-primary mt-0.5">{BOOKING_TYPE_LABELS[apt.bookingType as keyof typeof BOOKING_TYPE_LABELS]}</p>
        <p className="text-sm text-muted-foreground mt-1">
          {new Date(apt.startTime).toLocaleString("en-AU", { dateStyle: "full", timeStyle: "short" })} · {apt.durationMinutes}min
        </p>
        {apt.staff && <p className="text-sm text-muted-foreground">With {apt.staff.name}{apt.staff.title ? ` – ${apt.staff.title}` : ""}</p>}
        {apt.meetingUrl && (
          <a href={apt.meetingUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-secondary underline mt-1 block">Join Meeting</a>
        )}
      </div>
      <div className="flex flex-col items-end gap-2 shrink-0">
        <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold", BOOKING_STATUS_COLORS[apt.status as keyof typeof BOOKING_STATUS_COLORS])}>
          {BOOKING_STATUS_LABELS[apt.status as keyof typeof BOOKING_STATUS_LABELS]}
        </span>
        {!["CANCELLED", "COMPLETED", "NO_SHOW"].includes(apt.status) && (
          <Link href={`/book/${apt.refNumber}`} className="text-xs text-muted-foreground hover:text-brand-secondary underline">Manage</Link>
        )}
      </div>
    </div>
  );
}
