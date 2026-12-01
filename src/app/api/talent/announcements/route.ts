import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { announcementSchema } from "@/lib/validations/talent";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const publicOnly = searchParams.get("public") === "true";

  if (publicOnly) {
    const announcements = await prisma.recruitmentAnnouncement.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      take: 10,
      include: { job: { select: { title: true, slug: true, category: true } } },
    });
    return NextResponse.json(announcements);
  }

  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "jobs:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const announcements = await prisma.recruitmentAnnouncement.findMany({
    where: { organizationId: session.organizationId },
    orderBy: { createdAt: "desc" },
    include: { job: { select: { title: true, slug: true } } },
  });
  return NextResponse.json(announcements);
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "jobs:create")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = announcementSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const announcement = await prisma.recruitmentAnnouncement.create({
    data: {
      organizationId: session.organizationId,
      title: parsed.data.title,
      body: parsed.data.body,
      jobId: parsed.data.jobId ?? null,
      published: parsed.data.published,
      publishedAt: parsed.data.published ? new Date() : null,
      createdById: session.userId,
    },
  });
  return NextResponse.json(announcement, { status: 201 });
}
