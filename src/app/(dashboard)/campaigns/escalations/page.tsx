import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { EscalationsClient } from "@/components/modules/campaigns/escalations-client";

export default async function EscalationsPage() {
  await requirePermission("campaigns:read");

  const escalations = await prisma.escalation.findMany({
    include: {
      campaign: { select: { id: true, name: true } },
      raisedBy: { select: { id: true, firstName: true, lastName: true, refNumber: true } },
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Escalations"
        subtitle="Review and resolve agent-raised escalations"
        backHref="/dashboard/campaigns"
      />
      <EscalationsClient escalations={escalations as any} />
    </div>
  );
}
