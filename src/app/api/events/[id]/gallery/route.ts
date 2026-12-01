import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { galleryItemSchema } from "@/lib/validations/events";

type Params = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const event = await prisma.event.findFirst({ where: { id: params.id, organizationId: session.organizationId } });
  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const gallery = await prisma.eventGallery.findMany({
    where: { eventId: params.id },
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json(gallery);
}

export async function POST(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "events:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const event = await prisma.event.findFirst({ where: { id: params.id, organizationId: session.organizationId } });
  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const parsed = galleryItemSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const item = await prisma.eventGallery.create({
    data: { eventId: params.id, uploadedById: session.userId, ...parsed.data },
  });
  return NextResponse.json(item, { status: 201 });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "events:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const itemId = searchParams.get("itemId");
  if (!itemId) return NextResponse.json({ error: "itemId required" }, { status: 400 });

  await prisma.eventGallery.deleteMany({ where: { id: itemId, eventId: params.id } });
  return NextResponse.json({ success: true });
}
