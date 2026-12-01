import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { OnboardingOverviewClient } from "@/components/modules/employees/onboarding-overview-client";

export default async function OnboardingPage() {
  await requirePermission("onboarding:manage");

  const employees = await prisma.employee.findMany({
    where: { status: { in: ["PRE_EMPLOYMENT", "ONBOARDING"] } },
    include: {
      department: { select: { name: true } },
      position: { select: { title: true } },
      onboardingTasks: true,
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Onboarding Pipeline"
        subtitle="Track new employee onboarding progress"
        backHref="/dashboard/employees"
      />
      <OnboardingOverviewClient employees={employees as any} />
    </div>
  );
}
