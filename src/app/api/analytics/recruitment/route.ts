import { NextRequest } from "next/server";
import { getApiSession } from "@/lib/session";
import { apiSuccess, apiUnauthorized, apiForbidden } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/rbac";
import { subDays, startOfDay } from "date-fns";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiUnauthorized();
  if (!can(session.role, "analytics:read")) return apiForbidden();

  const sp = req.nextUrl.searchParams;
  const days = parseInt(sp.get("days") ?? "30");
  const from = startOfDay(subDays(new Date(), days));
  const orgId = session.organizationId;

  const [byStatus, byJob, jobStats, interviews] = await Promise.all([
    prisma.application.groupBy({
      by: ["status"],
      where: { job: { organizationId: orgId }, createdAt: { gte: from } },
      _count: true,
    }),
    prisma.application.groupBy({
      by: ["jobId"],
      where: { job: { organizationId: orgId }, createdAt: { gte: from } },
      _count: true,
    }),
    prisma.job.findMany({
      where: { organizationId: orgId },
      select: { id: true, title: true, refNumber: true, status: true, _count: { select: { applications: true } } },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.interviewSchedule.count({
      where: { application: { job: { organizationId: orgId } }, scheduledAt: { gte: from } },
    }),
  ]);

  const jobIds = byJob.map((r) => r.jobId);
  const jobs = jobIds.length
    ? await prisma.job.findMany({ where: { id: { in: jobIds } }, select: { id: true, title: true } })
    : [];
  const jobMap = Object.fromEntries(jobs.map((j) => [j.id, j.title]));

  const total = byStatus.reduce((s, r) => s + r._count, 0);
  const shortlisted = byStatus.find((r) => r.status === "SHORTLISTED")?._count ?? 0;
  const hired = byStatus.find((r) => r.status === "HIRED")?._count ?? 0;
  const offerSent = byStatus.find((r) => r.status === "OFFER_SENT")?._count ?? 0;

  return apiSuccess({
    summary: { total, shortlisted, interviews, offerSent, hired },
    byStatus: byStatus.map((r) => ({ status: r.status, count: r._count })),
    byJob: byJob.map((r) => ({ jobId: r.jobId, title: jobMap[r.jobId] ?? "Unknown", count: r._count })),
    jobStats: jobStats.map((j) => ({ id: j.id, title: j.title, refNumber: j.refNumber, status: j.status, applications: j._count.applications })),
  });
}
