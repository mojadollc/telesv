import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { positionSchema } from "@/lib/validations/employees";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const departmentId = searchParams.get("departmentId");

  const positions = await prisma.position.findMany({
    where: { ...(departmentId ? { departmentId } : {}), active: true },
    include: { department: { select: { name: true } } },
    orderBy: { title: "asc" },
  });

  return NextResponse.json(positions);
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "departments:manage")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = positionSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const position = await prisma.position.create({ data: parsed.data });
  return NextResponse.json(position, { status: 201 });
}
