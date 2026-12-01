import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { APPLICATION_STATUS_LABELS } from "@/modules/talent";

type Params = { params: { token: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  const candidate = await prisma.candidate.findUnique({
    where: { accessToken: params.token },
    select: {
      id: true,
      refNumber: true,
      firstName: true,
      lastName: true,
      email: true,
      currentTitle: true,
      skills: true,
      // resumeUrl intentionally excluded — not needed for status page
      applications: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          refNumber: true,
          status: true,
          coverLetter: true,
          submittedAt: true,
          reviewedAt: true,
          shortlistedAt: true,
          job: {
            select: {
              id: true,
              title: true,
              refNumber: true,
              category: true,
              location: true,
              type: true,
              workMode: true,
            },
          },
          interviews: {
            where: { status: { in: ["SCHEDULED", "CONFIRMED"] } },
            orderBy: { scheduledAt: "asc" },
            select: {
              id: true,
              type: true,
              scheduledAt: true,
              durationMins: true,
              location: true,
              meetingUrl: true,
              status: true,
            },
          },
        },
      },
    },
  });

  if (!candidate) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(candidate);
}
