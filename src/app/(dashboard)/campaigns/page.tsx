import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { CampaignsDashboardClient } from "@/components/modules/campaigns/campaigns-dashboard-client";
import { NewCampaignButton } from "@/components/modules/campaigns/new-campaign-button";

export default async function CampaignsPage() {
  await requirePermission("campaigns:read");

  const [campaigns, stats] = await Promise.all([
    prisma.campaign.findMany({
      include: {
        _count: { select: { agents: true, teams: true, activities: true, escalations: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.campaign.groupBy({ by: ["status"], _count: true }),
  ]);

  const statusMap = Object.fromEntries(stats.map((s) => [s.status, s._count]));

  return (
    <div className="space-y-6">
      <PageHeader
        title="BPO Campaign Operations"
        subtitle="Manage campaigns, teams, agents and performance"
        actions={<NewCampaignButton />}
      />
      <CampaignsDashboardClient campaigns={campaigns as any} statusMap={statusMap} />
    </div>
  );
}
