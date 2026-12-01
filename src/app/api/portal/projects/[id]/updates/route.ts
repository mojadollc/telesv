import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { isAdmin } from "@/lib/rbac";
import { isPortalUser } from "@/modules/portal";
import { projectUpdateSchema } from "@/lib/validations/portal";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const project = await prisma.project.findUnique({ where: { id: params.id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (isPortalUser(session.role) && project.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updates = await prisma.projectUpdate.findMany({
    where: {
      projectId: params.id,
      ...(isPortalUser(session.role) ? { visibleToClient: true } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  const authorIds = [...new Set(updates.map((u) => u.authorId))];
  const authors = await prisma.user.findMany({ where: { id: { in: authorIds } }, select: { id: true, name: true, avatar: true } });
  const authorMap = Object.fromEntries(authors.map((a) => [a.id, a]));

  return NextResponse.json({ updates: updates.map((u) => ({ ...u, author: authorMap[u.authorId] })) });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session || !isAdmin(session.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const data = projectUpdateSchema.parse(body);

    const update = await prisma.projectUpdate.create({
      data: { projectId: params.id, authorId: session.userId, ...data },
    });

    return NextResponse.json({ update }, { status: 201 });
  } catch (err: any) {
    if (err.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.errors }, { status: 422 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
