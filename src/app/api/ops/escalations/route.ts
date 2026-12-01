import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { escalationSchema } from "@/lib/validations/operations";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "campaigns:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const campaignId = searchParams.get("campaignId");
  const status = searchParams.get("status");

  const escalations = await prisma.escalation.findMany({
    where: {
      campaign: { organizationId: session.organizationId },
      ...(campaignId ? { campaignId } : {}),
      ...(status ? { status: status as any } : {}),
    },
    include: {
      campaign: { select: { id: true, name: true } },
      raisedBy: { select: { id: true, firstName: true, lastName: true, refNumber: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json(escalations);
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "ops:escalate")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = escalationSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const agentId = body.agentId as string;
  if (!agentId) return NextResponse.json({ error: "agentId required" }, { status: 400 });

  const escalation = await prisma.escalation.create({
    data: {
      campaignId: parsed.data.campaignId,
      raisedById: agentId,
      subject: parsed.data.subject,
      description: parsed.data.description,
      priority: parsed.data.priority as any,
    },
  });

  return NextResponse.json(escalation, { status: 201 });
}
