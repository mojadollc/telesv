import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { employeeConfidentialSchema } from "@/lib/validations/employees";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "hr:confidential")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // Org isolation: verify the employee's linked user belongs to this org
  const employee = await prisma.employee.findFirst({
    where: {
      id: params.id,
      OR: [
        { userId: { in: await prisma.user.findMany({ where: { organizationId: session.organizationId }, select: { id: true } }).then((u: { id: string }[]) => u.map((x) => x.id)) } },
        { userId: null },
      ],
    },
    select: { id: true, taxId: true, bankAccount: true },
  });

  if (!employee) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(employee);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "hr:confidential")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = employeeConfidentialSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  // Org isolation check before update
  const orgUserIds = await prisma.user.findMany({ where: { organizationId: session.organizationId }, select: { id: true } }).then((u: { id: string }[]) => u.map((x) => x.id));
  const exists = await prisma.employee.findFirst({
    where: { id: params.id, OR: [{ userId: { in: orgUserIds } }, { userId: null }] },
    select: { id: true },
  });
  if (!exists) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const employee = await prisma.employee.update({
    where: { id: params.id },
    data: { taxId: parsed.data.taxId, bankAccount: parsed.data.bankAccount as any },
    select: { id: true, taxId: true, bankAccount: true },
  });

  return NextResponse.json(employee);
}
