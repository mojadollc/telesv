import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requirePermission("leads:assign");
    const { assignedToId } = await req.json();
    if (!assignedToId) return NextResponse.json({ error: "assignedToId required" }, { status: 400 });

    const assignee = await prisma.user.findUnique({ where: { id: assignedToId }, select: { name: true } });
    if (!assignee) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const lead = await prisma.lead.update({
      where: { id: params.id },
      data: { assignedToId },
    });

    await prisma.leadActivity.create({
      data: {
        leadId: lead.id,
        userId: session.user.id,
        type: "ASSIGNED",
        title: "Lead assigned",
        body: `Assigned to ${assignee.name} by ${session.user.name}`,
        metadata: { assignedToId, assigneeName: assignee.name },
      },
    });

    return NextResponse.json(lead);
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to assign lead" }, { status: 500 });
  }
}
