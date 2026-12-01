import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { staffAvailabilitySchema, availabilityBlockSchema } from "@/lib/validations/scheduling";

// GET: fetch availability config + blocks for a staff member
export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "appointments:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const staffId = searchParams.get("staffId") ?? session.userId;

  const [availability, blocks] = await Promise.all([
    prisma.staffAvailability.findFirst({ where: { organizationId: session.organizationId, staffId } }),
    prisma.availabilityBlock.findMany({
      where: { organizationId: session.organizationId, staffId },
      orderBy: { date: "asc" },
    }),
  ]);

  return NextResponse.json({ availability, blocks });
}

// POST: upsert staff availability config
export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "appointments:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const { staffId, ...rest } = body;
    const targetStaffId = staffId ?? session.userId;
    const data = staffAvailabilitySchema.parse(rest);

    const availability = await prisma.staffAvailability.upsert({
      where: { organizationId_staffId: { organizationId: session.organizationId, staffId: targetStaffId } },
      create: { organizationId: session.organizationId, staffId: targetStaffId, ...data },
      update: data,
    });

    return NextResponse.json({ availability });
  } catch (err: any) {
    if (err.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.errors }, { status: 422 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// PUT: add an availability block (blocked date / holiday)
export async function PUT(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "appointments:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const data = availabilityBlockSchema.parse(body);

    const block = await prisma.availabilityBlock.create({
      data: {
        organizationId: session.organizationId,
        staffId: data.staffId ?? null,
        date: new Date(data.date),
        reason: data.reason,
        allDay: data.allDay,
        startTime: data.startTime,
        endTime: data.endTime,
      },
    });

    return NextResponse.json({ block }, { status: 201 });
  } catch (err: any) {
    if (err.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.errors }, { status: 422 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// DELETE: remove a block by id
export async function DELETE(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "appointments:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const blockId = searchParams.get("blockId");
  if (!blockId) return NextResponse.json({ error: "blockId required" }, { status: 400 });

  await prisma.availabilityBlock.deleteMany({
    where: { id: blockId, organizationId: session.organizationId },
  });

  return NextResponse.json({ success: true });
}
