import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { redirect } from "next/navigation";
import { PORTAL_ORG_TYPE_LABELS } from "@/modules/portal";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Building2, Plus, Users, FolderOpen, LifeBuoy } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { NewPortalOrgButton } from "@/components/modules/portal/new-portal-org-button";

export default async function AdminPortalPage() {
  try { await requireAdmin(); } catch { redirect("/forbidden"); }

  const orgs = await prisma.organization.findMany({
    where: { portalType: { not: null } },
    orderBy: { name: "asc" },
    include: {
      _count: { select: { members: true, projects: true, supportRequests: true } },
    },
  });

  return (
    <div>
      <PageHeader
        title="Client & Partner Portal"
        subtitle="Manage client and partner organisations."
        actions={<NewPortalOrgButton />}
      />

      {orgs.length === 0 ? (
        <EmptyState icon={Building2} title="No portal organisations" description="Create a client or partner organisation to get started." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {orgs.map((org) => (
            <Link key={org.id} href={`/dashboard/portal/${org.id}`} className="bg-white rounded-2xl border border-border shadow-sm p-5 hover:shadow-md transition-shadow block">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 bg-brand-bg rounded-xl flex items-center justify-center border border-border">
                  <Building2 className="w-5 h-5 text-brand-secondary" />
                </div>
                <span className={cn(
                  "px-2.5 py-1 rounded-full text-xs font-semibold",
                  org.portalType === "CLIENT" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"
                )}>
                  {PORTAL_ORG_TYPE_LABELS[org.portalType!]}
                </span>
              </div>
              <h3 className="font-semibold text-brand-primary">{org.name}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{org.slug}</p>
              <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Users className="w-3 h-3" />{org._count.members}</span>
                <span className="flex items-center gap-1"><FolderOpen className="w-3 h-3" />{org._count.projects}</span>
                <span className="flex items-center gap-1"><LifeBuoy className="w-3 h-3" />{org._count.supportRequests}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
