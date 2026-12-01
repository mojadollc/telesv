import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { sponsorSchema } from "@/lib/validations/events";

type Params = { params: { id: string } };

export async function POST(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "events:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const event = await prisma.event.findFirst({ where: { id: params.id, organizationId: session.organizationId } });
  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const parsed = sponsorSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const sponsor = await prisma.eventSponsor.create({
    data: {
      eventId: params.id,
      ...parsed.data,
      logo: parsed.data.logo || null,
      website: parsed.data.website || null,
    },
  });
  return NextResponse.json(sponsor, { status: 201 });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "events:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const sponsorId = searchParams.get("sponsorId");
  if (!sponsorId) return NextResponse.json({ error: "sponsorId required" }, { status: 400 });

  await prisma.eventSponsor.deleteMany({ where: { id: sponsorId, eventId: params.id } });
  return NextResponse.json({ success: true });
}
