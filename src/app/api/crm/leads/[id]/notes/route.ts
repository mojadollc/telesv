import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { leadNoteSchema } from "@/lib/validations/crm";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requirePermission("leads:update");
    const body = await req.json();
    const { content } = leadNoteSchema.parse(body);

    const note = await prisma.leadNote.create({
      data: { leadId: params.id, authorId: session.user.id, content },
    });

    await prisma.leadActivity.create({
      data: {
        leadId: params.id,
        userId: session.user.id,
        type: "NOTE_ADDED",
        title: "Note added",
        body: content.slice(0, 120),
      },
    });

    return NextResponse.json(note, { status: 201 });
  } catch (err: any) {
    if (err?.name === "ZodError") return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to add note" }, { status: 500 });
  }
}
