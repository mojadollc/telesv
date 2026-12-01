import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { eventSchema } from "@/lib/validations/events";
import { generateEventRef, slugify } from "@/modules/events";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "20");

  const where: any = { organizationId: session.organizationId };
  if (status) where.status = status;
  if (category) where.category = category;
  if (search) where.title = { contains: search, mode: "insensitive" };

  const [events, total] = await Promise.all([
    prisma.event.findMany({
      where,
      orderBy: { startDate: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        _count: { select: { registrations: true, speakers: true, sponsors: true } },
      },
    }),
    prisma.event.count({ where }),
  ]);

  return NextResponse.json({ events, total, page, limit });
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "events:create")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = parsed.data;
  const refNumber = await generateEventRef(prisma, session.organizationId);

  // Ensure unique slug
  let slug = slugify(data.title);
  const existing = await prisma.event.findUnique({ where: { slug } });
  if (existing) slug = `${slug}-${Date.now()}`;

  const event = await prisma.event.create({
    data: {
      organizationId: session.organizationId,
      refNumber,
      slug,
      title: data.title,
      description: data.description,
      bannerImage: data.bannerImage || null,
      category: data.category,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      timezone: data.timezone,
      venue: data.venue,
      address: data.address,
      onlineMeetingUrl: data.onlineMeetingUrl || null,
      organizerName: data.organizerName,
      organizerEmail: data.organizerEmail || null,
      maxCapacity: data.maxCapacity,
      registrationDeadline: data.registrationDeadline ? new Date(data.registrationDeadline) : null,
      registrationOpen: data.registrationOpen,
      visibility: data.visibility,
      allowedOrgIds: data.allowedOrgIds,
      price: data.price,
      published: data.published,
      status: data.published ? "PUBLISHED" : "DRAFT",
      certificatesEnabled: data.certificatesEnabled,
      certificateTemplate: data.certificateTemplate,
      createdById: session.userId,
    },
  });

  return NextResponse.json(event, { status: 201 });
}
