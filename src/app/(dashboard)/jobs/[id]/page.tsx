import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { JobDetailClient } from "@/components/modules/talent/job-detail-client";

type Props = { params: { id: string } };

export async function generateMetadata({ params }: Props) {
  const job = await prisma.job.findUnique({ where: { id: params.id }, select: { title: true } });
  return { title: job?.title ?? "Job" };
}

export default async function JobDetailPage({ params }: Props) {
  const session = await requirePermission("jobs:read");

  const job = await prisma.job.findFirst({
    where: { id: params.id, organizationId: session.user.organizationId },
    include: {
      _count: { select: { applications: true } },
      applications: {
        orderBy: { createdAt: "desc" },
        take: 100,
        include: {
          candidate: {
            select: {
              id: true, firstName: true, lastName: true, email: true,
              currentTitle: true, experienceYears: true, skills: true,
            },
          },
          _count: { select: { interviews: true } },
        },
      },
    },
  });

  if (!job) notFound();

  return (
    <div>
      <PageHeader
        title={job.title}
        subtitle={`${job.refNumber} · ${job.category.replace(/_/g, " ")}`}
        backHref="/dashboard/jobs"
      />
      <JobDetailClient job={job as any} />
    </div>
  );
}
