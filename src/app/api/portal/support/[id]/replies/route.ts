import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { isAdmin } from "@/lib/rbac";
import { isPortalUser } from "@/modules/portal";
import { supportReplySchema } from "@/lib/validations/portal";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const request = await prisma.supportRequest.findUnique({ where: { id: params.id } });
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Portal users can only reply to their own org's requests
  if (isPortalUser(session.role) && request.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const data = supportReplySchema.parse(body);

    // Portal users cannot post internal replies
    const internal = isAdmin(session.role) ? (data.internal ?? false) : false;

    const reply = await prisma.supportReply.create({
      data: { requestId: params.id, authorId: session.userId, body: data.body, internal },
    });

    // Auto-update status to IN_PROGRESS when staff replies
    if (isAdmin(session.role) && request.status === "OPEN") {
      await prisma.supportRequest.update({ where: { id: params.id }, data: { status: "IN_PROGRESS" } });
    }
    // Auto-update to WAITING_CLIENT when portal user replies
    if (isPortalUser(session.role) && request.status === "WAITING_CLIENT") {
      await prisma.supportRequest.update({ where: { id: params.id }, data: { status: "IN_PROGRESS" } });
    }

    return NextResponse.json({ reply }, { status: 201 });
  } catch (err: any) {
    if (err.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.errors }, { status: 422 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
