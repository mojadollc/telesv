import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { eventUpdateSchema } from "@/lib/validations/events";
import { slugify } from "@/modules/events";

type Params = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const event = await prisma.event.findFirst({
    where: { id: params.id, organizationId: session.organizationId },
    include: {
      speakers: { orderBy: { sortOrder: "asc" } },
      sponsors: { orderBy: { sortOrder: "asc" } },
      gallery: { orderBy: { sortOrder: "asc" } },
      _count: { select: { registrations: true } },
    },
  });

  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(event);
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "events:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const event = await prisma.event.findFirst({
    where: { id: params.id, organizationId: session.organizationId },
  });
  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const parsed = eventUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = parsed.data;
  const updateData: any = { ...data };

  if (data.startDate) updateData.startDate = new Date(data.startDate);
  if (data.endDate) updateData.endDate = new Date(data.endDate);
  if (data.registrationDeadline) updateData.registrationDeadline = new Date(data.registrationDeadline);
  if (data.bannerImage === "") updateData.bannerImage = null;
  if (data.onlineMeetingUrl === "") updateData.onlineMeetingUrl = null;
  if (data.organizerEmail === "") updateData.organizerEmail = null;

  // Auto-set status when publishing
  if (data.published === true && event.status === "DRAFT") {
    updateData.status = "PUBLISHED";
  }

  // Regenerate slug if title changed
  if (data.title && data.title !== event.title) {
    let slug = slugify(data.title);
    const existing = await prisma.event.findFirst({ where: { slug, id: { not: params.id } } });
    if (existing) slug = `${slug}-${Date.now()}`;
    updateData.slug = slug;
  }

  const updated = await prisma.event.update({ where: { id: params.id }, data: updateData });
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "events:delete")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const event = await prisma.event.findFirst({
    where: { id: params.id, organizationId: session.organizationId },
  });
  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.event.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
