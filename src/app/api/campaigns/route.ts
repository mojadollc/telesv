import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { campaignSchema } from "@/lib/validations/operations";
import { generateCampaignRef, DEFAULT_ACTIVITY_TYPES } from "@/modules/operations";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "campaigns:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const search = searchParams.get("search");

  const where: any = { organizationId: session.organizationId };
  if (status) where.status = status;
  if (search) where.name = { contains: search, mode: "insensitive" };

  const campaigns = await prisma.campaign.findMany({
    where,
    include: {
      _count: { select: { agents: true, teams: true, activities: true, escalations: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(campaigns);
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "campaigns:create")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = campaignSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const data = parsed.data;

  const count = await prisma.campaign.count({ where: { organizationId: session.organizationId } });
  const refNumber = generateCampaignRef(count + 1);

  const campaign = await prisma.$transaction(async (tx) => {
    const c = await tx.campaign.create({
      data: {
        organizationId: session.organizationId,
        refNumber,
        name: data.name,
        description: data.description,
        objectives: data.objectives,
        type: data.type,
        status: data.status as any,
        clientOrgId: data.clientOrgId,
        clientName: data.clientName,
        serviceId: data.serviceId,
        serviceName: data.serviceName,
        managerId: data.managerId,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
        complianceNote: data.complianceNote,
        dataRetentionDays: data.dataRetentionDays,
        createdById: session.userId,
      },
    });

    // Seed default activity types for this campaign
    await tx.activityType.createMany({
      data: DEFAULT_ACTIVITY_TYPES.map((t, i) => ({
        campaignId: c.id,
        name: t.name,
        code: t.code,
        metricKey: t.metricKey ?? undefined,
        requiresOutcome: t.requiresOutcome,
        sortOrder: i,
      })),
    });

    return c;
  });

  return NextResponse.json(campaign, { status: 201 });
}
