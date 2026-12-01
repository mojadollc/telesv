import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { applicationStatusSchema } from "@/lib/validations/talent";
import { APPLICATION_STATUS_LABELS } from "@/modules/talent";
import { sendApplicationStatusUpdate, sendInterviewInvitation } from "@/lib/email/mailer";
import { APP } from "@/config/constants";

type Params = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "applications:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const application = await prisma.application.findFirst({
    where: { id: params.id, job: { organizationId: session.organizationId } },
    include: {
      job: { select: { id: true, title: true, refNumber: true, category: true, organizationId: true } },
      candidate: true, // full candidate record for recruiter
      notes: { orderBy: { createdAt: "desc" } },
      interviews: { orderBy: { scheduledAt: "asc" } },
    },
  });

  if (!application) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(application);
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "applications:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const application = await prisma.application.findFirst({
    where: { id: params.id, job: { organizationId: session.organizationId } },
    include: {
      candidate: { select: { email: true, firstName: true, lastName: true, accessToken: true } },
      job: { select: { title: true } },
    },
  });
  if (!application) return NextResponse.json({ error: "Not found" }, { status: 403 });

  const body = await req.json();
  const parsed = applicationStatusSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const updateData: any = { ...parsed.data };
  if (parsed.data.status === "SHORTLISTED" && !application.shortlistedAt) {
    updateData.shortlistedAt = new Date();
  }
  if (parsed.data.status === "UNDER_REVIEW" && !application.reviewedAt) {
    updateData.reviewedAt = new Date();
  }

  const updated = await prisma.application.update({ where: { id: params.id }, data: updateData });

  // Notify candidate of status change (non-blocking)
  const statusUrl = `${APP.url}/8star-talent/application/${application.candidate.accessToken}`;
  const statusLabel = APPLICATION_STATUS_LABELS[parsed.data.status];
  sendApplicationStatusUpdate(
    application.candidate.email,
    `${application.candidate.firstName} ${application.candidate.lastName}`,
    application.job.title,
    statusLabel,
    statusUrl
  ).catch(() => {});

  return NextResponse.json(updated);
}
