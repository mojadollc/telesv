import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { TalentDashboardClient } from "@/components/modules/talent/talent-dashboard-client";
import { Briefcase, Users, Calendar, TrendingUp } from "lucide-react";

export const metadata = { title: "8Star Talent – Recruitment" };

async function getData(organizationId: string) {
  const [jobs, applications, interviews, stats] = await Promise.all([
    prisma.job.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { applications: true } } },
    }),
    prisma.application.findMany({
      where: { job: { organizationId } },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        candidate: { select: { id: true, firstName: true, lastName: true, email: true, currentTitle: true, skills: true } },
        job: { select: { id: true, title: true, refNumber: true, category: true } },
        _count: { select: { interviews: true } },
      },
    }),
    prisma.interviewSchedule.findMany({
      where: { application: { job: { organizationId } }, status: { in: ["SCHEDULED", "CONFIRMED"] } },
      orderBy: { scheduledAt: "asc" },
      take: 10,
      include: {
        application: {
          include: {
            candidate: { select: { firstName: true, lastName: true } },
            job: { select: { title: true } },
          },
        },
      },
    }),
    Promise.all([
      prisma.job.count({ where: { organizationId, status: "PUBLISHED" } }),
      prisma.application.count({ where: { job: { organizationId } } }),
      prisma.application.count({ where: { job: { organizationId }, status: { in: ["SUBMITTED","UNDER_REVIEW","SHORTLISTED","INTERVIEW_SCHEDULED","ASSESSMENT","SELECTED","OFFER_SENT"] } } }),
      prisma.application.count({ where: { job: { organizationId }, status: "HIRED" } }),
    ]),
  ]);

  return { jobs, applications, interviews, stats };
}

export default async function JobsDashboardPage() {
  const session = await requirePermission("jobs:read");
  const { jobs, applications, interviews, stats } = await getData(session.user.organizationId);
  const [published, total, pipeline, hired] = stats;

  return (
    <div>
      <PageHeader
        title="8Star Talent"
        subtitle="Recruitment pipeline, job management and candidate tracking."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Active Jobs" value={published} icon={Briefcase} color="blue" />
        <StatCard title="Total Applications" value={total} icon={Users} color="purple" />
        <StatCard title="In Pipeline" value={pipeline} icon={TrendingUp} color="amber" />
        <StatCard title="Hired" value={hired} icon={Calendar} color="green" />
      </div>

      <TalentDashboardClient
        jobs={jobs as any}
        applications={applications as any}
        interviews={interviews as any}
      />
    </div>
  );
}
