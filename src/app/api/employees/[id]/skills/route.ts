import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { employeeSkillSchema } from "@/lib/validations/employees";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const skills = await prisma.employeeSkill.findMany({
    where: { employeeId: params.id },
    orderBy: { skill: "asc" },
  });

  return NextResponse.json(skills);
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = employeeSkillSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const skill = await prisma.employeeSkill.create({
    data: { employeeId: params.id, ...parsed.data },
  });

  return NextResponse.json(skill, { status: 201 });
}
