import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { isAdmin } from "@/lib/rbac";
import { isPortalUser } from "@/modules/portal";
import { portalDocumentSchema } from "@/lib/validations/portal";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("orgId");
  const category = searchParams.get("category") ?? undefined;
  const projectId = searchParams.get("projectId") ?? undefined;

  const targetOrgId = isPortalUser(session.role) ? session.organizationId : (orgId ?? undefined);
  if (!targetOrgId) return NextResponse.json({ error: "orgId required" }, { status: 400 });

  if (isPortalUser(session.role) && targetOrgId !== session.organizationId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const where: any = { organizationId: targetOrgId };
  if (category) where.category = category;
  if (projectId) where.projectId = projectId;

  const documents = await prisma.portalDocument.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ documents });
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Admins can upload to any org; portal admins can upload to their own
  const allowed = isAdmin(session.role) || session.role === "CLIENT_ADMIN" || session.role === "PARTNER_ADMIN";
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const { organizationId, ...rest } = body;
    const targetOrgId = isAdmin(session.role) ? (organizationId ?? session.organizationId) : session.organizationId;
    const data = portalDocumentSchema.parse(rest);

    const doc = await prisma.portalDocument.create({
      data: {
        organizationId: targetOrgId,
        uploadedById: session.userId,
        name: data.name,
        category: data.category,
        url: data.url,
        size: data.size,
        mimeType: data.mimeType,
        version: data.version,
        description: data.description,
        projectId: data.projectId ?? null,
      },
    });

    return NextResponse.json({ document: doc }, { status: 201 });
  } catch (err: any) {
    if (err.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.errors }, { status: 422 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
