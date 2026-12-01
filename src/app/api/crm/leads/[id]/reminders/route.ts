import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { reminderSchema } from "@/lib/validations/crm";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requirePermission("leads:read");
    const reminders = await prisma.reminder.findMany({
      where: { leadId: params.id },
      orderBy: { dueAt: "asc" },
    });
    return NextResponse.json(reminders);
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requirePermission("leads:update");
    const body = await req.json();
    const { title, dueAt } = reminderSchema.parse(body);

    const reminder = await prisma.reminder.create({
      data: { leadId: params.id, userId: session.user.id, title, dueAt: new Date(dueAt) },
    });

    await prisma.leadActivity.create({
      data: {
        leadId: params.id,
        userId: session.user.id,
        type: "FOLLOW_UP_SET",
        title: "Reminder set",
        body: `"${title}" due ${new Date(dueAt).toLocaleDateString()}`,
      },
    });

    return NextResponse.json(reminder, { status: 201 });
  } catch (err: any) {
    if (err?.name === "ZodError") return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to create reminder" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requirePermission("leads:update");
    const { reminderId, done } = await req.json();
    const reminder = await prisma.reminder.update({
      where: { id: reminderId },
      data: { done, doneAt: done ? new Date() : null },
    });
    return NextResponse.json(reminder);
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
