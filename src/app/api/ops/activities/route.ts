import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { agentActivitySchema } from "@/lib/validations/operations";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const canViewAll = can(session.role, "ops:activity:all");
  const canViewOwn = can(session.role, "ops:activity");
  if (!canViewAll && !canViewOwn) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const campaignId = searchParams.get("campaignId");
  const agentId = searchParams.get("agentId");
  const dateFrom = searchParams.get("dateFrom");
  const dateTo = searchParams.get("dateTo");
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "50");

  const where: any = {};
  if (campaignId) where.campaignId = campaignId;
  if (agentId) where.agentId = agentId;
  if (dateFrom || dateTo) {
    where.recordedAt = {};
    if (dateFrom) where.recordedAt.gte = new Date(dateFrom);
    if (dateTo) where.recordedAt.lte = new Date(dateTo);
  }

  const [activities, total] = await Promise.all([
    prisma.agentActivity.findMany({
      where,
      include: {
        agent: { select: { id: true, firstName: true, lastName: true, refNumber: true } },
        activityType: { select: { id: true, name: true, code: true, metricKey: true } },
        campaign: { select: { id: true, name: true } },
      },
      orderBy: { recordedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.agentActivity.count({ where }),
  ]);

  return NextResponse.json({ activities, total, page, limit });
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "ops:activity")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = agentActivitySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const data = parsed.data;

  // agentId must be provided — agents record for themselves, supervisors can record for others
  const agentId = body.agentId as string;
  if (!agentId) return NextResponse.json({ error: "agentId required" }, { status: 400 });

  const activity = await prisma.agentActivity.create({
    data: {
      campaignId: data.campaignId,
      agentId,
      activityTypeId: data.activityTypeId,
      recordedAt: data.recordedAt ? new Date(data.recordedAt) : new Date(),
      durationMins: data.durationMins,
      outcome: data.outcome,
      notes: data.notes,
      refId: data.refId,
      refType: data.refType,
    },
    include: {
      activityType: { select: { name: true, code: true } },
    },
  });

  return NextResponse.json(activity, { status: 201 });
}
