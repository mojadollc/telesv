import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { employeeUpdateSchema } from "@/lib/validations/employees";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const employee = await prisma.employee.findUnique({
    where: { id: params.id },
    include: {
      department: true,
      position: true,
      documents: { where: { confidential: false }, orderBy: { createdAt: "desc" } },
      onboardingTasks: { orderBy: [{ step: "asc" }, { sortOrder: "asc" }] },
      trainingRecords: { orderBy: { createdAt: "desc" } },
      skills: { orderBy: { skill: "asc" } },
      emergencyContacts: { orderBy: { primary: "desc" } },
      statusHistory: { orderBy: { createdAt: "desc" }, take: 20 },
      leaves: { orderBy: { createdAt: "desc" }, take: 10 },
    },
  });

  if (!employee) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(employee);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = employeeUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const data = parsed.data;

  const employee = await prisma.employee.update({
    where: { id: params.id },
    data: {
      ...data,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      probationEnd: data.probationEnd ? new Date(data.probationEnd) : undefined,
      address: data.address as any,
    },
  });

  return NextResponse.json(employee);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:delete")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await prisma.employee.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
