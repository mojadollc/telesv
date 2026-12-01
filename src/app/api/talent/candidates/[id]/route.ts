import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";

type Params = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "applications:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // Verify candidate has applied to this org's jobs
  const candidate = await prisma.candidate.findFirst({
    where: {
      id: params.id,
      applications: { some: { job: { organizationId: session.organizationId } } },
    },
    include: {
      applications: {
        where: { job: { organizationId: session.organizationId } },
        include: {
          job: { select: { id: true, title: true, refNumber: true, category: true } },
          interviews: { orderBy: { scheduledAt: "asc" } },
          _count: { select: { notes: true } },
        },
        orderBy: { createdAt: "desc" },
      },
      notes: {
        where: { private: true },
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });

  if (!candidate) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // resumeUrl is included here — recruiter has authorized access
  return NextResponse.json(candidate);
}
