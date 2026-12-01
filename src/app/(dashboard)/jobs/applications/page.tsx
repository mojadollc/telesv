import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { ApplicationsListClient } from "@/components/modules/talent/applications-list-client";

export const metadata = { title: "Applications – 8Star Talent" };

export default async function ApplicationsPage() {
  const session = await requirePermission("applications:read");

  const applications = await prisma.application.findMany({
    where: { job: { organizationId: session.user.organizationId } },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      candidate: {
        select: {
          id: true, firstName: true, lastName: true, email: true,
          currentTitle: true, experienceYears: true, skills: true, location: true,
        },
      },
      job: { select: { id: true, title: true, refNumber: true, category: true } },
      _count: { select: { interviews: true, notes: true } },
    },
  });

  return (
    <div>
      <PageHeader title="Applications" subtitle="All candidate applications across all job postings." backHref="/dashboard/jobs" />
      <ApplicationsListClient applications={applications as any} />
    </div>
  );
}
