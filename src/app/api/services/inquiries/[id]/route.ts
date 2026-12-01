import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requirePermission("inquiries:update");
    const { status, assignedToId } = await req.json();
    const inquiry = await prisma.serviceInquiry.update({
      where: { id: params.id },
      data: { ...(status && { status }), ...(assignedToId && { assignedToId }) },
    });
    return NextResponse.json(inquiry);
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
