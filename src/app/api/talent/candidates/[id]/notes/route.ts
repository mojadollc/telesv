import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { candidateNoteSchema } from "@/lib/validations/talent";

type Params = { params: { id: string } };

export async function POST(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "applications:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // Verify candidate belongs to this org
  const candidate = await prisma.candidate.findFirst({
    where: { id: params.id, applications: { some: { job: { organizationId: session.organizationId } } } },
  });
  if (!candidate) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const parsed = candidateNoteSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const note = await prisma.candidateNote.create({
    data: {
      candidateId: params.id,
      applicationId: parsed.data.applicationId ?? null,
      authorId: session.userId,
      content: parsed.data.content,
      private: parsed.data.private,
    },
  });

  return NextResponse.json(note, { status: 201 });
}
