import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { agentStatusSchema } from "@/lib/validations/operations";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // Agents can update their own status; supervisors can update any
  if (!can(session.role, "agents:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = agentStatusSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const agent = await prisma.agentProfile.update({
    where: { id: params.id },
    data: { status: parsed.data.status },
  });

  return NextResponse.json(agent);
}
