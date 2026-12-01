import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";

export async function GET(_req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const orgId = session.organizationId;

  const [totalJobs, published, totalApplications, pipeline, hired, interviews] = await Promise.all([
    prisma.job.count({ where: { organizationId: orgId } }),
    prisma.job.count({ where: { organizationId: orgId, status: "PUBLISHED" } }),
    prisma.application.count({ where: { job: { organizationId: orgId } } }),
    prisma.application.count({ where: { job: { organizationId: orgId }, status: { in: ["SUBMITTED","UNDER_REVIEW","SHORTLISTED","INTERVIEW_SCHEDULED","ASSESSMENT","SELECTED","OFFER_SENT"] } } }),
    prisma.application.count({ where: { job: { organizationId: orgId }, status: "HIRED" } }),
    prisma.interviewSchedule.count({ where: { application: { job: { organizationId: orgId } }, status: { in: ["SCHEDULED","CONFIRMED"] } } }),
  ]);

  return NextResponse.json({ totalJobs, published, totalApplications, pipeline, hired, interviews });
}
