import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { TeamsClient } from "@/components/modules/campaigns/teams-client";

export default async function TeamsPage() {
  await requirePermission("agents:read");

  const [teams, agents, campaigns] = await Promise.all([
    prisma.opsTeam.findMany({
      include: {
        members: {
          where: { active: true },
          include: { agent: { select: { id: true, firstName: true, lastName: true, refNumber: true, status: true } } },
        },
        campaign: { select: { id: true, name: true } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.agentProfile.findMany({
      where: { status: { not: "SUSPENDED" } },
      select: { id: true, firstName: true, lastName: true, refNumber: true },
      orderBy: { firstName: "asc" },
    }),
    prisma.campaign.findMany({
      where: { status: { in: ["SETUP", "ACTIVE"] } },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations Teams"
        subtitle="Manage team structure, leaders and members"
        backHref="/dashboard/campaigns"
      />
      <TeamsClient teams={teams as any} agents={agents} campaigns={campaigns} />
    </div>
  );
}
