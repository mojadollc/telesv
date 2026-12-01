import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { escalationUpdateSchema } from "@/lib/validations/operations";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "ops:escalate")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = escalationUpdateSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const data = parsed.data;

  const escalation = await prisma.escalation.update({
    where: { id: params.id },
    data: {
      status: data.status as any,
      assignedToId: data.assignedToId,
      resolution: data.resolution,
      resolvedAt: data.status === "RESOLVED" ? new Date() : undefined,
    },
  });

  return NextResponse.json(escalation);
}
