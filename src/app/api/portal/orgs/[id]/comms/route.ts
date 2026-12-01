import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { isAdmin } from "@/lib/rbac";
import { isPortalUser } from "@/modules/portal";
import { communicationLogSchema } from "@/lib/validations/portal";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const isPortal = isPortalUser(session.role) && session.organizationId === params.id;
  const allowed = isAdmin(session.role) || isPortal;
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const logs = await prisma.communicationLog.findMany({
    where: {
      organizationId: params.id,
      // Portal users only see non-internal logs
      ...(isPortal ? { internal: false } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  // Enrich with author name
  const authorIds = [...new Set(logs.map((l) => l.authorId))];
  const authors = await prisma.user.findMany({
    where: { id: { in: authorIds } },
    select: { id: true, name: true },
  });
  const authorMap = Object.fromEntries(authors.map((a) => [a.id, a.name]));

  return NextResponse.json({ logs: logs.map((l) => ({ ...l, authorName: authorMap[l.authorId] ?? "Unknown" })) });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const allowed = isAdmin(session.role) || (isPortalUser(session.role) && session.organizationId === params.id);
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const data = communicationLogSchema.parse(body);

    // Portal users cannot create internal logs
    const internal = isAdmin(session.role) ? (data.internal ?? false) : false;

    const log = await prisma.communicationLog.create({
      data: {
        organizationId: params.id,
        authorId: session.userId,
        channel: data.channel,
        subject: data.subject,
        body: data.body,
        internal,
      },
    });

    return NextResponse.json({ log }, { status: 201 });
  } catch (err: any) {
    if (err.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.errors }, { status: 422 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
