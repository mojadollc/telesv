import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { leadSchema } from "@/lib/validations/crm";
import { buildLeadScope } from "@/modules/crm";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requirePermission("leads:read");
    const scope = buildLeadScope(session.user.organizationId, session.user.id, session.user.role);

    const lead = await prisma.lead.findFirst({
      where: { id: params.id, ...scope },
      include: {
        assignedTo: { select: { id: true, name: true, email: true, avatar: true, title: true } },
        activities: { orderBy: { createdAt: "desc" }, take: 50 },
        notes: { orderBy: { createdAt: "desc" } },
        reminders: { where: { done: false }, orderBy: { dueAt: "asc" } },
        proposals: { orderBy: { createdAt: "desc" } },
        quotations: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    return NextResponse.json(lead);
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to fetch lead" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requirePermission("leads:update");
    const body = await req.json();

    // Get current lead to detect status change
    const current = await prisma.lead.findUnique({ where: { id: params.id }, select: { status: true, assignedToId: true } });
    if (!current) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

    const data = leadSchema.partial().parse(body);

    const lead = await prisma.lead.update({
      where: { id: params.id },
      data: {
        ...data,
        expectedClose: data.expectedClose ? new Date(data.expectedClose) : undefined,
        followUpDate: data.followUpDate ? new Date(data.followUpDate) : undefined,
      },
    });

    // Log status change
    if (data.status && data.status !== current.status) {
      await prisma.leadActivity.create({
        data: {
          leadId: lead.id,
          userId: session.user.id,
          type: "STATUS_CHANGED",
          title: "Status updated",
          body: `Status changed from ${current.status} to ${data.status}`,
          metadata: { from: current.status, to: data.status },
        },
      });
    }

    // Log follow-up set
    if (data.followUpDate) {
      await prisma.leadActivity.create({
        data: {
          leadId: lead.id,
          userId: session.user.id,
          type: "FOLLOW_UP_SET",
          title: "Follow-up scheduled",
          body: `Follow-up set for ${new Date(data.followUpDate).toLocaleDateString()}`,
        },
      });
    }

    return NextResponse.json(lead);
  } catch (err: any) {
    if (err?.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.issues }, { status: 400 });
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requirePermission("leads:delete");
    await prisma.lead.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to delete lead" }, { status: 500 });
  }
}
