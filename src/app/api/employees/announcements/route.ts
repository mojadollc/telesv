import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { announcementSchema } from "@/lib/validations/employees";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const published = searchParams.get("published");

  const announcements = await prisma.employeeAnnouncement.findMany({
    where: {
      ...(published === "true"
        ? { published: true, OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }] }
        : {}),
    },
    orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
    take: 20,
  });

  return NextResponse.json(announcements);
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:create")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = announcementSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const data = parsed.data;

  const announcement = await prisma.employeeAnnouncement.create({
    data: {
      title: data.title,
      body: data.body,
      audience: data.audience,
      pinned: data.pinned,
      published: data.published,
      publishedAt: data.published ? new Date() : undefined,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
      createdById: session.userId,
    },
  });

  return NextResponse.json(announcement, { status: 201 });
}
