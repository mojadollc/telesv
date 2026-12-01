import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { isAdmin } from "@/lib/rbac";
import { isPortalUser } from "@/modules/portal";
import { projectSchema } from "@/lib/validations/portal";
import { generateProjectRef } from "@/modules/portal";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("orgId");

  // Portal users can only see their own org's projects
  const targetOrgId = isPortalUser(session.role) ? session.organizationId : (orgId ?? session.organizationId);

  if (isPortalUser(session.role) && targetOrgId !== session.organizationId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const projects = await prisma.project.findMany({
    where: { organizationId: targetOrgId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { milestones: true, updates: true, documents: true } },
      updates: {
        where: { visibleToClient: true },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  return NextResponse.json({ projects });
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session || !isAdmin(session.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const { organizationId, ...rest } = body;
    if (!organizationId) return NextResponse.json({ error: "organizationId required" }, { status: 400 });

    const data = projectSchema.parse(rest);
    const refNumber = await generateProjectRef(prisma, organizationId);

    const project = await prisma.project.create({
      data: {
        organizationId,
        refNumber,
        name: data.name,
        description: data.description,
        projectManagerId: data.projectManagerId,
        serviceId: data.serviceId,
        status: data.status,
        progress: data.progress,
        startDate: data.startDate ? new Date(data.startDate) : null,
        targetDate: data.targetDate ? new Date(data.targetDate) : null,
        tags: data.tags,
      },
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (err: any) {
    if (err.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.errors }, { status: 422 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
