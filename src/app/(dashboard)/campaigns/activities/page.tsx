import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { ActivitiesLogClient } from "@/components/modules/campaigns/activities-log-client";

export default async function ActivitiesPage() {
  await requirePermission("ops:activity:all");

  const [activities, campaigns, agents] = await Promise.all([
    prisma.agentActivity.findMany({
      include: {
        agent: { select: { id: true, firstName: true, lastName: true, refNumber: true } },
        activityType: { select: { id: true, name: true, code: true } },
        campaign: { select: { id: true, name: true } },
      },
      orderBy: { recordedAt: "desc" },
      take: 100,
    }),
    prisma.campaign.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.agentProfile.findMany({ select: { id: true, firstName: true, lastName: true, refNumber: true }, orderBy: { firstName: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity Log"
        subtitle="All recorded agent activities across campaigns"
        backHref="/dashboard/campaigns"
      />
      <ActivitiesLogClient activities={activities as any} campaigns={campaigns} agents={agents} />
    </div>
  );
}
