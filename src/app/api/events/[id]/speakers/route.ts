import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { speakerSchema } from "@/lib/validations/events";

type Params = { params: { id: string } };

export async function POST(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "events:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const event = await prisma.event.findFirst({ where: { id: params.id, organizationId: session.organizationId } });
  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const parsed = speakerSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const speaker = await prisma.eventSpeaker.create({
    data: { eventId: params.id, ...parsed.data, avatar: parsed.data.avatar || null },
  });
  return NextResponse.json(speaker, { status: 201 });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "events:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const speakerId = searchParams.get("speakerId");
  if (!speakerId) return NextResponse.json({ error: "speakerId required" }, { status: 400 });

  await prisma.eventSpeaker.deleteMany({ where: { id: speakerId, eventId: params.id } });
  return NextResponse.json({ success: true });
}
