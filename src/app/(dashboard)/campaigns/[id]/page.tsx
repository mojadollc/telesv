import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { CampaignDetailClient } from "@/components/modules/campaigns/campaign-detail-client";
import { CAMPAIGN_STATUS_LABELS } from "@/modules/operations";

export default async function CampaignDetailPage({ params }: { params: { id: string } }) {
  await requirePermission("campaigns:read");

  const campaign = await prisma.campaign.findUnique({
    where: { id: params.id },
    include: {
      teams: {
        include: {
          members: {
            where: { active: true },
            include: { agent: { select: { id: true, firstName: true, lastName: true, refNumber: true, status: true } } },
          },
        },
      },
      agents: {
        where: { active: true },
        include: { agent: { select: { id: true, firstName: true, lastName: true, refNumber: true, status: true, skills: true } } },
      },
      targets: { orderBy: { metricKey: "asc" } },
      documents: { orderBy: { createdAt: "desc" } },
      escalations: { orderBy: { createdAt: "desc" }, take: 20, include: { raisedBy: { select: { firstName: true, lastName: true } } } },
      _count: { select: { activities: true, qaReviews: true } },
    },
  });

  if (!campaign) notFound();

  const [activityTypes, allAgents] = await Promise.all([
    prisma.activityType.findMany({ where: { campaignId: params.id, active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.agentProfile.findMany({
      where: { status: { not: "SUSPENDED" } },
      select: { id: true, firstName: true, lastName: true, refNumber: true, status: true },
      orderBy: { firstName: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={campaign.name}
        subtitle={`${campaign.refNumber} · ${CAMPAIGN_STATUS_LABELS[campaign.status]}`}
        backHref="/dashboard/campaigns"
      />
      <CampaignDetailClient
        campaign={campaign as any}
        activityTypes={activityTypes}
        allAgents={allAgents}
      />
    </div>
  );
}
