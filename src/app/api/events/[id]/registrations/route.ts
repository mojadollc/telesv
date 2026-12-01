import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { registrationSchema, registrationUpdateSchema } from "@/lib/validations/events";
import { canRegister, generateQRPayload } from "@/modules/events";
import { sendEventRegistrationConfirmation } from "@/lib/email/mailer";
import { APP } from "@/config/constants";

type Params = { params: { id: string } };

export async function GET(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "events:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const search = searchParams.get("search");
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "50");

  const event = await prisma.event.findFirst({
    where: { id: params.id, organizationId: session.organizationId },
  });
  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const where: any = { eventId: params.id };
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { company: { contains: search, mode: "insensitive" } },
    ];
  }

  const [registrations, total] = await Promise.all([
    prisma.eventRegistration.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.eventRegistration.count({ where }),
  ]);

  return NextResponse.json({ registrations, total });
}

export async function POST(req: NextRequest, { params }: Params) {
  // Public registration — no auth required
  const body = await req.json();
  const parsed = registrationSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const event = await prisma.event.findFirst({
    where: { id: params.id, published: true },
    include: { _count: { select: { registrations: { where: { status: { not: "CANCELLED" } } } } } },
  });
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  // Check registration eligibility
  const eligibility = canRegister({
    registrationOpen: event.registrationOpen,
    registrationDeadline: event.registrationDeadline,
    maxCapacity: event.maxCapacity,
    status: event.status,
    _count: event._count,
  });

  if (!eligibility.allowed) {
    return NextResponse.json({ error: eligibility.reason }, { status: 409 });
  }

  // Prevent duplicate registration
  const duplicate = await prisma.eventRegistration.findFirst({
    where: { eventId: params.id, email: parsed.data.email, status: { not: "CANCELLED" } },
  });
  if (duplicate) {
    return NextResponse.json({ error: "You are already registered for this event" }, { status: 409 });
  }

  // Check if at capacity — put on waitlist
  const activeCount = await prisma.eventRegistration.count({
    where: { eventId: params.id, status: { in: ["REGISTERED", "CONFIRMED"] } },
  });
  const isWaitlisted = event.maxCapacity !== null && activeCount >= event.maxCapacity;

  const registration = await prisma.eventRegistration.create({
    data: {
      eventId: params.id,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      company: parsed.data.company,
      jobTitle: parsed.data.jobTitle,
      notes: parsed.data.notes,
      status: isWaitlisted ? "WAITLISTED" : "REGISTERED",
    },
  });

  // Send confirmation email (non-blocking)
  const qrPayload = generateQRPayload(registration.ticketCode, registration.qrToken);
  const ticketUrl = `${APP.url}/events/ticket/${registration.ticketCode}`;
  const eventDate = event.startDate.toLocaleString("en-AU", { dateStyle: "full", timeStyle: "short" });

  sendEventRegistrationConfirmation(
    registration.email,
    registration.name,
    event.title,
    eventDate,
    event.venue,
    registration.ticketCode,
    ticketUrl
  ).catch(() => {});

  return NextResponse.json({ registration, qrPayload, isWaitlisted }, { status: 201 });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "events:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const registrationId = searchParams.get("registrationId");
  if (!registrationId) return NextResponse.json({ error: "registrationId required" }, { status: 400 });

  const body = await req.json();
  const parsed = registrationUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const updated = await prisma.eventRegistration.update({
    where: { id: registrationId },
    data: parsed.data,
  });
  return NextResponse.json(updated);
}
