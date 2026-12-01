import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requirePermission("leads:read");
    const activities = await prisma.leadActivity.findMany({
      where: { leadId: params.id },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(activities);
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requirePermission("leads:update");
    const { type, title, body } = await req.json();

    const activity = await prisma.leadActivity.create({
      data: { leadId: params.id, userId: session.user.id, type, title, body },
    });
    return NextResponse.json(activity, { status: 201 });
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
