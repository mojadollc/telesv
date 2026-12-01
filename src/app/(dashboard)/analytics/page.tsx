import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { AnalyticsTabs } from "@/components/modules/analytics/analytics-tabs";

export const metadata = { title: "Reports & Analytics – TELECENTRIX" };

export default async function AnalyticsPage() {
  const session = await requirePermission("analytics:read");

  const campaigns = await prisma.campaign.findMany({
    where: { organizationId: session.user.organizationId },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Business intelligence dashboards across all platform modules"
      />
      <AnalyticsTabs campaigns={campaigns} userRole={session.user.role} />
    </div>
  );
}
