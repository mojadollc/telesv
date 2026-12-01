import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { AgentsListClient } from "@/components/modules/campaigns/agents-list-client";

export default async function AgentsPage() {
  await requirePermission("agents:read");

  const agents = await prisma.agentProfile.findMany({
    include: {
      campaignAgents: {
        where: { active: true },
        include: { campaign: { select: { id: true, name: true, status: true } } },
      },
      teamMemberships: {
        where: { active: true },
        include: { team: { select: { id: true, name: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Agent Management"
        subtitle="Manage agent profiles, assignments and status"
        backHref="/dashboard/campaigns"
      />
      <AgentsListClient agents={agents as any} />
    </div>
  );
}
