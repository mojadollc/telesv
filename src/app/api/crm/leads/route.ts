import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { leadSchema } from "@/lib/validations/crm";
import { buildLeadScope, generateLeadRef } from "@/modules/crm";
import { LeadStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const session = await requirePermission("leads:read");
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
    const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get("pageSize") ?? "20")));
    const search = searchParams.get("search") ?? "";
    const status = searchParams.get("status") ?? "";
    const source = searchParams.get("source") ?? "";
    const assignedToId = searchParams.get("assignedToId") ?? "";
    const priority = searchParams.get("priority") ?? "";

    const scope = buildLeadScope(
      session.user.organizationId,
      session.user.id,
      session.user.role
    );

    const where = {
      ...scope,
      ...(status ? { status: status as LeadStatus } : {}),
      ...(source ? { source: source as any } : {}),
      ...(assignedToId ? { assignedToId } : {}),
      ...(priority ? { priority: priority as any } : {}),
      ...(search ? {
        OR: [
          { firstName: { contains: search, mode: "insensitive" as const } },
          { lastName: { contains: search, mode: "insensitive" as const } },
          { email: { contains: search, mode: "insensitive" as const } },
          { company: { contains: search, mode: "insensitive" as const } },
          { refNumber: { contains: search, mode: "insensitive" as const } },
        ],
      } : {}),
    };

    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        include: {
          assignedTo: { select: { id: true, name: true, avatar: true } },
          _count: { select: { activities: true, notes: true, reminders: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.lead.count({ where }),
    ]);

    return NextResponse.json({ leads, total, page, pageSize });
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to fetch leads" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requirePermission("leads:create");
    const body = await req.json();
    const data = leadSchema.parse(body);

    // Duplicate detection – same email in same org
    const duplicate = await prisma.lead.findFirst({
      where: { organizationId: session.user.organizationId, email: data.email },
      select: { id: true, refNumber: true, status: true },
    });

    const refNumber = await generateLeadRef(prisma, session.user.organizationId);

    const lead = await prisma.lead.create({
      data: {
        organizationId: session.user.organizationId,
        refNumber,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        company: data.company,
        jobTitle: data.jobTitle,
        source: data.source,
        status: data.status,
        priority: data.priority,
        requestedService: data.requestedService,
        assignedToId: data.assignedToId || session.user.id,
        dealValue: data.dealValue,
        expectedClose: data.expectedClose ? new Date(data.expectedClose) : null,
        followUpDate: data.followUpDate ? new Date(data.followUpDate) : null,
        createdById: session.user.id,
        duplicateOfId: duplicate?.id ?? null,
      },
    });

    // Log creation activity
    await prisma.leadActivity.create({
      data: {
        leadId: lead.id,
        userId: session.user.id,
        type: "CREATED",
        title: "Lead created",
        body: `Lead ${refNumber} created by ${session.user.name}`,
      },
    });

    return NextResponse.json({
      lead,
      duplicate: duplicate ? { id: duplicate.id, refNumber: duplicate.refNumber, status: duplicate.status } : null,
    }, { status: 201 });
  } catch (err: any) {
    if (err?.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.issues }, { status: 400 });
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to create lead" }, { status: 500 });
  }
}
