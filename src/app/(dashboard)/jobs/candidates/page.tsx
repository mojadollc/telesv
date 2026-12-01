import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { TalentPoolClient } from "@/components/modules/talent/talent-pool-client";

export const metadata = { title: "Talent Pool – 8Star Talent" };

export default async function CandidatesPage() {
  const session = await requirePermission("applications:read");

  const candidates = await prisma.candidate.findMany({
    where: { applications: { some: { job: { organizationId: session.user.organizationId } } } },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true, refNumber: true, firstName: true, lastName: true,
      email: true, phone: true, currentTitle: true, currentCompany: true,
      experienceYears: true, skills: true, location: true, languages: true,
      linkedinUrl: true, createdAt: true,
      _count: { select: { applications: true } },
      applications: {
        where: { job: { organizationId: session.user.organizationId } },
        select: { id: true, refNumber: true, status: true, job: { select: { title: true } } },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  return (
    <div>
      <PageHeader title="Talent Pool" subtitle="All candidates who have applied to your job postings." backHref="/dashboard/jobs" />
      <TalentPoolClient candidates={candidates as any} />
    </div>
  );
}
