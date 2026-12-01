import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { isAdmin } from "@/lib/rbac";
import { isPortalUser } from "@/modules/portal";
import { supportRequestSchema } from "@/lib/validations/portal";
import { generateSupportRef } from "@/modules/portal";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("orgId");
  const status = searchParams.get("status") ?? undefined;

  const targetOrgId = isPortalUser(session.role) ? session.organizationId : (orgId ?? undefined);

  const where: any = {};
  if (targetOrgId) where.organizationId = targetOrgId;
  if (status) where.status = status;

  const requests = await prisma.supportRequest.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { replies: true } } },
  });

  return NextResponse.json({ requests });
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const allowed = isAdmin(session.role) || isPortalUser(session.role);
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const data = supportRequestSchema.parse(body);
    const orgId = session.organizationId;
    const refNumber = await generateSupportRef(prisma, orgId);

    const request = await prisma.supportRequest.create({
      data: {
        organizationId: orgId,
        submittedById: session.userId,
        refNumber,
        subject: data.subject,
        body: data.body,
        category: data.category,
        priority: data.priority,
        status: "OPEN",
      },
    });

    return NextResponse.json({ request }, { status: 201 });
  } catch (err: any) {
    if (err.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.errors }, { status: 422 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
