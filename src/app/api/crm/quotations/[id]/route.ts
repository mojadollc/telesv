import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requirePermission("quotations:update");
    const data = await req.json();
    const lineItems = data.lineItems ?? undefined;
    const subtotal = lineItems ? lineItems.reduce((s: number, i: any) => s + i.total, 0) : undefined;
    const total = subtotal !== undefined ? subtotal + (subtotal * (data.tax ?? 0)) / 100 : undefined;

    const quotation = await prisma.quotation.update({
      where: { id: params.id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.status && { status: data.status }),
        ...(lineItems && { lineItems, subtotal, total }),
        ...(data.validUntil && { validUntil: new Date(data.validUntil) }),
        ...(data.notes !== undefined && { notes: data.notes }),
        ...(data.status === "SENT" && { sentAt: new Date() }),
      },
    });
    return NextResponse.json(quotation);
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requirePermission("quotations:delete");
    await prisma.quotation.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
