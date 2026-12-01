import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { OpsReportsClient } from "@/components/modules/campaigns/ops-reports-client";

export default async function OpsReportsPage() {
  await requirePermission("ops:reports");

  const [campaigns, agents] = await Promise.all([
    prisma.campaign.findMany({ select: { id: true, name: true, refNumber: true }, orderBy: { name: "asc" } }),
    prisma.agentProfile.findMany({ select: { id: true, firstName: true, lastName: true, refNumber: true }, orderBy: { firstName: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations Reports"
        subtitle="Daily, weekly and monthly performance reports based on recorded activity data"
        backHref="/dashboard/campaigns"
      />
      <OpsReportsClient campaigns={campaigns} agents={agents} />
    </div>
  );
}
