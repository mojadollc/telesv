import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { isPortalUser } from "@/modules/portal";
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS } from "@/modules/portal";
import { EmptyState } from "@/components/shared/empty-state";
import { FolderOpen, ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default async function PortalProjectsPage() {
  const session = await getSession();
  if (!session || !isPortalUser(session.user.role)) redirect("/login");

  const projects = await prisma.project.findMany({
    where: { organizationId: session.user.organizationId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { milestones: true, updates: true, documents: true } },
      updates: { where: { visibleToClient: true }, orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="page-title">Projects</h1>
        <p className="page-subtitle">Track the progress of your active and completed projects.</p>
      </div>

      {projects.length === 0 ? (
        <EmptyState icon={FolderOpen} title="No projects yet" description="Your project manager will add projects here once work begins." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((p) => (
            <Link key={p.id} href={`/portal/projects/${p.id}`} className="bg-white rounded-2xl border border-border shadow-sm p-5 hover:shadow-md transition-shadow block">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-mono text-xs text-muted-foreground">{p.refNumber}</p>
                  <h3 className="font-semibold text-brand-primary mt-0.5">{p.name}</h3>
                </div>
                <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold shrink-0", PROJECT_STATUS_COLORS[p.status])}>
                  {PROJECT_STATUS_LABELS[p.status]}
                </span>
              </div>

              {p.description && <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{p.description}</p>}

              {/* Progress bar */}
              <div className="mb-3">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Progress</span>
                  <span>{p.progress}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-brand-secondary h-2 rounded-full transition-all" style={{ width: `${p.progress}%` }} />
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>{p._count.milestones} milestone{p._count.milestones !== 1 ? "s" : ""}</span>
                <span>{p._count.updates} update{p._count.updates !== 1 ? "s" : ""}</span>
                <span>{p._count.documents} doc{p._count.documents !== 1 ? "s" : ""}</span>
                {p.targetDate && <span>Due {new Date(p.targetDate).toLocaleDateString("en-AU", { dateStyle: "medium" })}</span>}
              </div>

              {p.updates[0] && (
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-xs text-muted-foreground">Latest: <span className="font-medium text-brand-primary">{p.updates[0].title}</span></p>
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
