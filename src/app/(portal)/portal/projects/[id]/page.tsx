import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect, notFound } from "next/navigation";
import { isPortalUser } from "@/modules/portal";
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS } from "@/modules/portal";
import { cn } from "@/lib/utils";
import { CheckCircle2, Circle, FileText, Bell, Calendar } from "lucide-react";
import Link from "next/link";

export default async function PortalProjectDetailPage({ params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session || !isPortalUser(session.user.role)) redirect("/login");

  const project = await prisma.project.findFirst({
    where: { id: params.id, organizationId: session.user.organizationId },
    include: {
      milestones: { orderBy: { sortOrder: "asc" } },
      updates: { where: { visibleToClient: true }, orderBy: { createdAt: "desc" } },
      documents: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!project) notFound();

  const completedMilestones = project.milestones.filter((m) => m.completedAt).length;

  return (
    <div>
      <div className="mb-2">
        <Link href="/portal/projects" className="text-xs text-brand-secondary hover:underline">← Projects</Link>
      </div>

      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="font-mono text-xs text-muted-foreground">{project.refNumber}</p>
          <h1 className="page-title mt-0.5">{project.name}</h1>
          {project.description && <p className="page-subtitle">{project.description}</p>}
        </div>
        <span className={cn("px-3 py-1 rounded-full text-sm font-semibold shrink-0", PROJECT_STATUS_COLORS[project.status])}>
          {PROJECT_STATUS_LABELS[project.status]}
        </span>
      </div>

      {/* Progress */}
      <div className="bg-white rounded-2xl border border-border shadow-sm p-5 mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-medium text-brand-primary">Overall Progress</span>
          <span className="font-bold text-brand-secondary">{project.progress}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-3">
          <div className="bg-brand-secondary h-3 rounded-full transition-all" style={{ width: `${project.progress}%` }} />
        </div>
        <div className="flex gap-6 mt-4 text-sm text-muted-foreground">
          {project.startDate && <span>Started: {new Date(project.startDate).toLocaleDateString("en-AU", { dateStyle: "medium" })}</span>}
          {project.targetDate && <span>Target: {new Date(project.targetDate).toLocaleDateString("en-AU", { dateStyle: "medium" })}</span>}
          <span>{completedMilestones}/{project.milestones.length} milestones</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Updates */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-semibold text-brand-primary flex items-center gap-2"><Bell className="w-4 h-4" />Project Updates</h2>
          {project.updates.length === 0 ? (
            <div className="bg-white rounded-2xl border border-border p-8 text-center text-sm text-muted-foreground">No updates yet.</div>
          ) : (
            project.updates.map((u) => (
              <div key={u.id} className="bg-white rounded-2xl border border-border shadow-sm p-5">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-brand-primary">{u.title}</h3>
                  <span className="text-xs text-muted-foreground shrink-0 ml-4">{new Date(u.createdAt).toLocaleDateString("en-AU", { dateStyle: "medium" })}</span>
                </div>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{u.body}</p>
              </div>
            ))
          )}
        </div>

        {/* Right: Milestones + Documents */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
            <h2 className="font-semibold text-brand-primary mb-4 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />Milestones</h2>
            {project.milestones.length === 0 ? (
              <p className="text-sm text-muted-foreground">No milestones defined.</p>
            ) : (
              <div className="space-y-3">
                {project.milestones.map((m) => (
                  <div key={m.id} className="flex items-start gap-3">
                    {m.completedAt
                      ? <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                      : <Circle className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />}
                    <div>
                      <p className={cn("text-sm font-medium", m.completedAt ? "line-through text-muted-foreground" : "text-brand-primary")}>{m.title}</p>
                      {m.dueDate && <p className="text-xs text-muted-foreground">{new Date(m.dueDate).toLocaleDateString("en-AU", { dateStyle: "medium" })}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
            <h2 className="font-semibold text-brand-primary mb-4 flex items-center gap-2"><FileText className="w-4 h-4" />Documents</h2>
            {project.documents.length === 0 ? (
              <p className="text-sm text-muted-foreground">No documents.</p>
            ) : (
              <div className="space-y-2">
                {project.documents.map((d) => (
                  <a key={d.id} href={d.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-brand-secondary hover:underline">
                    <FileText className="w-3.5 h-3.5 shrink-0" />{d.name}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
