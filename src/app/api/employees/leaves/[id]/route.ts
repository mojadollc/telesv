import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { leaveStatusSchema } from "@/lib/validations/employees";
import { sendLeaveApproval } from "@/lib/email/mailer";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "leaves:approve")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = leaveStatusSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { status } = parsed.data;

  const leave = await prisma.leave.update({
    where: { id: params.id },
    data: { status: status as any, approvedBy: session.userId, approvedAt: new Date() },
    include: { employee: { select: { firstName: true, lastName: true, email: true } } },
  });

  try {
    await sendLeaveApproval(
      leave.employee.email,
      `${leave.employee.firstName} ${leave.employee.lastName}`,
      leave.type,
      leave.startDate.toLocaleDateString("en-AU"),
      leave.endDate.toLocaleDateString("en-AU"),
      status === "APPROVED"
    );
  } catch {}

  return NextResponse.json(leave);
}
