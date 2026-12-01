import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { employeeStatusSchema } from "@/lib/validations/employees";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = employeeStatusSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { status, reason } = parsed.data;

  const current = await prisma.employee.findUnique({ where: { id: params.id }, select: { status: true } });
  if (!current) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const [employee] = await prisma.$transaction([
    prisma.employee.update({ where: { id: params.id }, data: { status: status as any } }),
    prisma.employeeStatusHistory.create({
      data: {
        employeeId: params.id,
        fromStatus: current.status,
        toStatus: status as any,
        reason,
        changedBy: session.userId,
      },
    }),
  ]);

  return NextResponse.json(employee);
}
