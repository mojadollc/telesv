import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { interviewSchema, interviewUpdateSchema } from "@/lib/validations/talent";
import { INTERVIEW_TYPE_LABELS } from "@/modules/talent";
import { sendInterviewInvitation } from "@/lib/email/mailer";
import { APP } from "@/config/constants";

type Params = { params: { id: string } };

export async function POST(req: NextRequest, { params }: Params) {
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
  if (!application) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const parsed = interviewSchema.safeParse({ ...body, applicationId: params.id });
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const interview = await prisma.interviewSchedule.create({
    data: {
      applicationId: params.id,
      scheduledById: session.userId,
      type: parsed.data.type,
      scheduledAt: new Date(parsed.data.scheduledAt),
      durationMins: parsed.data.durationMins,
      location: parsed.data.location,
      meetingUrl: parsed.data.meetingUrl || null,
      interviewers: parsed.data.interviewers,
      notes: parsed.data.notes,
    },
  });

  // Update application status to INTERVIEW_SCHEDULED
  await prisma.application.update({
    where: { id: params.id },
    data: { status: "INTERVIEW_SCHEDULED" },
  });

  // Send interview invitation email (non-blocking)
  const statusUrl = `${APP.url}/8star-talent/application/${application.candidate.accessToken}`;
  sendInterviewInvitation(
    application.candidate.email,
    `${application.candidate.firstName} ${application.candidate.lastName}`,
    application.job.title,
    INTERVIEW_TYPE_LABELS[parsed.data.type],
    new Date(parsed.data.scheduledAt),
    parsed.data.location ?? null,
    parsed.data.meetingUrl || null,
    statusUrl
  ).catch(() => {});

  return NextResponse.json(interview, { status: 201 });
}

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "applications:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const interviews = await prisma.interviewSchedule.findMany({
    where: { applicationId: params.id },
    orderBy: { scheduledAt: "asc" },
  });
  return NextResponse.json(interviews);
}
