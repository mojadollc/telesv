import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { isPortalUser } from "@/modules/portal";
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS, SUPPORT_STATUS_COLORS, SUPPORT_STATUS_LABELS } from "@/modules/portal";
import { StatCard } from "@/components/shared/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Briefcase, FolderOpen, Calendar, LifeBuoy, Bell, FileText, ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default async function PortalDashboardPage() {
  const session = await getSession();
  if (!session || !isPortalUser(session.user.role)) redirect("/login");

  const orgId = session.user.organizationId;
  const now = new Date();
  const weekEnd = new Date(now); weekEnd.setDate(weekEnd.getDate() + 7);

  const [org, services, projects, openSupport, recentUpdates, recentDocs, upcomingApts] = await Promise.all([
    prisma.organization.findUnique({ where: { id: orgId } }),
    prisma.portalServiceAssignment.findMany({ where: { organizationId: orgId, status: "ACTIVE" }, take: 5 }),
    prisma.project.findMany({
      where: { organizationId: orgId },
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { _count: { select: { updates: true } } },
    }),
    prisma.supportRequest.findMany({
      where: { organizationId: orgId, status: { in: ["OPEN", "IN_PROGRESS"] } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.projectUpdate.findMany({
      where: { project: { organizationId: orgId }, visibleToClient: true },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { project: { select: { name: true, id: true } } },
    }),
    prisma.portalDocument.findMany({
      where: { organizationId: orgId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.appointment.findMany({
      where: {
        bookerEmail: session.user.email,
        status: { in: ["PENDING", "CONFIRMED"] },
        startTime: { gte: now, lte: weekEnd },
      },
      orderBy: { startTime: "asc" },
      take: 3,
    }),
  ]);

  const activeProjects = projects.filter((p) => p.status === "ACTIVE").length;

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="page-title">Welcome, {session.user.name.split(" ")[0]} 👋</h1>
        <p className="page-subtitle">{org?.name} Portal — here&apos;s your overview.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Active Services" value={services.length} icon={Briefcase} color="blue" />
        <StatCard title="Active Projects" value={activeProjects} icon={FolderOpen} color="green" />
        <StatCard title="Upcoming Meetings" value={upcomingApts.length} icon={Calendar} color="purple" />
        <StatCard title="Open Support" value={openSupport.length} icon={LifeBuoy} color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Projects */}
        <div className="lg:col-span-2 space-y-6">
          <Widget title="Active Projects" href="/portal/projects" count={projects.length}>
            {projects.length === 0 ? (
              <EmptyState icon={FolderOpen} title="No projects yet" />
            ) : (
              <div className="divide-y divide-border">
                {projects.map((p) => (
                  <Link key={p.id} href={`/portal/projects/${p.id}`} className="flex items-center justify-between py-3 px-4 hover:bg-brand-bg/50 transition-colors">
                    <div>
                      <p className="font-medium text-sm text-brand-primary">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p._count.updates} update{p._count.updates !== 1 ? "s" : ""}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-gray-100 rounded-full h-1.5">
                        <div className="bg-brand-secondary h-1.5 rounded-full" style={{ width: `${p.progress}%` }} />
                      </div>
                      <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium", PROJECT_STATUS_COLORS[p.status])}>
                        {PROJECT_STATUS_LABELS[p.status]}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Widget>

          {/* Recent Updates */}
          <Widget title="Recent Updates" href="/portal/projects" count={recentUpdates.length}>
            {recentUpdates.length === 0 ? (
              <EmptyState icon={Bell} title="No recent updates" />
            ) : (
              <div className="divide-y divide-border">
                {recentUpdates.map((u) => (
                  <Link key={u.id} href={`/portal/projects/${u.project.id}`} className="block py-3 px-4 hover:bg-brand-bg/50 transition-colors">
                    <p className="font-medium text-sm text-brand-primary">{u.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{u.project.name} · {new Date(u.createdAt).toLocaleDateString("en-AU", { dateStyle: "medium" })}</p>
                  </Link>
                ))}
              </div>
            )}
          </Widget>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Upcoming appointments */}
          <Widget title="Upcoming Meetings" href="/portal/appointments" count={upcomingApts.length}>
            {upcomingApts.length === 0 ? (
              <div className="px-4 py-6 text-center">
                <p className="text-sm text-muted-foreground">No upcoming meetings.</p>
                <Link href="/book" className="text-xs text-brand-secondary underline mt-1 block">Book a meeting →</Link>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {upcomingApts.map((a) => (
                  <div key={a.id} className="py-3 px-4">
                    <p className="font-medium text-sm text-brand-primary">{a.bookingType.replace(/_/g, " ")}</p>
                    <p className="text-xs text-muted-foreground">{new Date(a.startTime).toLocaleString("en-AU", { dateStyle: "medium", timeStyle: "short" })}</p>
                  </div>
                ))}
              </div>
            )}
          </Widget>

          {/* Support */}
          <Widget title="Open Support" href="/portal/support" count={openSupport.length}>
            {openSupport.length === 0 ? (
              <div className="px-4 py-6 text-center">
                <p className="text-sm text-muted-foreground">No open requests.</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {openSupport.map((s) => (
                  <Link key={s.id} href={`/portal/support/${s.id}`} className="block py-3 px-4 hover:bg-brand-bg/50 transition-colors">
                    <p className="font-medium text-sm text-brand-primary truncate">{s.subject}</p>
                    <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", SUPPORT_STATUS_COLORS[s.status])}>
                      {SUPPORT_STATUS_LABELS[s.status]}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </Widget>

          {/* Recent Documents */}
          <Widget title="Recent Documents" href="/portal/documents" count={recentDocs.length}>
            {recentDocs.length === 0 ? (
              <EmptyState icon={FileText} title="No documents yet" />
            ) : (
              <div className="divide-y divide-border">
                {recentDocs.map((d) => (
                  <a key={d.id} href={d.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 py-3 px-4 hover:bg-brand-bg/50 transition-colors">
                    <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-brand-primary truncate">{d.name}</p>
                      <p className="text-xs text-muted-foreground">{d.category}</p>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </Widget>
        </div>
      </div>
    </div>
  );
}

function Widget({ title, href, count, children }: { title: string; href: string; count: number; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h2 className="font-semibold text-sm text-brand-primary">{title}</h2>
        <Link href={href} className="text-xs text-brand-secondary flex items-center gap-1 hover:underline">
          View all <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
      {children}
    </div>
  );
}
