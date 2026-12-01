import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { isAdmin } from "@/lib/rbac";
import { isPortalUser } from "@/modules/portal";

async function getRequest(id: string, session: { organizationId: string; role: any }) {
  const req = await prisma.supportRequest.findUnique({
    where: { id },
    include: {
      replies: {
        where: isPortalUser(session.role) ? { internal: false } : {},
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!req) return null;
  if (isPortalUser(session.role) && req.organizationId !== session.organizationId) return null;
  return req;
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const request = await getRequest(params.id, session);
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Enrich reply authors
  const authorIds = [...new Set(request.replies.map((r) => r.authorId))];
  const authors = await prisma.user.findMany({ where: { id: { in: authorIds } }, select: { id: true, name: true, avatar: true } });
  const authorMap = Object.fromEntries(authors.map((a) => [a.id, a]));

  return NextResponse.json({
    request: {
      ...request,
      replies: request.replies.map((r) => ({ ...r, author: authorMap[r.authorId] })),
    },
  });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session || !isAdmin(session.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { status, assignedToId } = body;

  const updated = await prisma.supportRequest.update({
    where: { id: params.id },
    data: {
      status,
      assignedToId,
      resolvedAt: status === "RESOLVED" ? new Date() : undefined,
    },
  });

  return NextResponse.json({ request: updated });
}
