import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { ApplicationDetailClient } from "@/components/modules/talent/application-detail-client";

type Props = { params: { id: string } };

export async function generateMetadata({ params }: Props) {
  const app = await prisma.application.findUnique({
    where: { id: params.id },
    include: { candidate: { select: { firstName: true, lastName: true } } },
  });
  return { title: app ? `${app.candidate.firstName} ${app.candidate.lastName}` : "Application" };
}

export default async function ApplicationDetailPage({ params }: Props) {
  const session = await requirePermission("applications:read");

  const application = await prisma.application.findFirst({
    where: { id: params.id, job: { organizationId: session.user.organizationId } },
    include: {
      job: { select: { id: true, title: true, refNumber: true, category: true } },
      candidate: true,
      notes: { orderBy: { createdAt: "desc" } },
      interviews: { orderBy: { scheduledAt: "asc" } },
    },
  });

  if (!application) notFound();

  // Get recruiter list for assignment
  const recruiters = await prisma.user.findMany({
    where: {
      organizationId: session.user.organizationId,
      role: { in: ["SUPER_ADMIN", "ADMIN", "TALENT_ADMIN", "RECRUITER", "HR_MANAGER"] },
      active: true,
    },
    select: { id: true, name: true, role: true },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <PageHeader
        title={`${application.candidate.firstName} ${application.candidate.lastName}`}
        subtitle={`${application.refNumber} · ${application.job.title}`}
        backHref="/dashboard/jobs"
      />
      <ApplicationDetailClient application={application as any} recruiters={recruiters} />
    </div>
  );
}
