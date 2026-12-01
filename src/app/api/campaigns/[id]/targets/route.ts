import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { campaignTargetSchema } from "@/lib/validations/operations";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "campaigns:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const targets = await prisma.campaignTarget.findMany({
    where: { campaignId: params.id },
    orderBy: { metricKey: "asc" },
  });

  return NextResponse.json(targets);
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "campaigns:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = campaignTargetSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const data = parsed.data;

  const target = await prisma.campaignTarget.upsert({
    where: { campaignId_metricKey_period: { campaignId: params.id, metricKey: data.metricKey, period: data.period } },
    create: { campaignId: params.id, ...data },
    update: { targetValue: data.targetValue },
  });

  return NextResponse.json(target, { status: 201 });
}
