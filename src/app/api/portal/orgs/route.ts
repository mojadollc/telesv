import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { isAdmin } from "@/lib/rbac";
import { portalOrgSchema } from "@/lib/validations/portal";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session || !isAdmin(session.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const orgs = await prisma.organization.findMany({
    where: { portalType: { not: null } },
    orderBy: { name: "asc" },
    include: {
      _count: { select: { members: true, projects: true, supportRequests: true } },
    },
  });

  return NextResponse.json({ orgs });
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session || !isAdmin(session.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const data = portalOrgSchema.parse(body);

    const existing = await prisma.organization.findUnique({ where: { slug: data.slug } });
    if (existing) return NextResponse.json({ error: "Slug already taken." }, { status: 409 });

    const org = await prisma.organization.create({
      data: {
        name: data.name,
        slug: data.slug,
        portalType: data.portalType,
        email: data.email,
        phone: data.phone,
        plan: data.plan,
        hostOrgId: session.organizationId,
        active: true,
      },
    });

    return NextResponse.json({ org }, { status: 201 });
  } catch (err: any) {
    if (err.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.errors }, { status: 422 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
