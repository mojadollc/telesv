import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { qaReviewSchema } from "@/lib/validations/operations";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "ops:qa")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const campaignId = searchParams.get("campaignId");
  const agentId = searchParams.get("agentId");

  const reviews = await prisma.qAReview.findMany({
    where: {
      ...(campaignId ? { campaignId } : {}),
      ...(agentId ? { agentId } : {}),
    },
    include: {
      agent: { select: { id: true, firstName: true, lastName: true, refNumber: true } },
      campaign: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json(reviews);
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "ops:qa")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = qaReviewSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const data = parsed.data;

  const review = await prisma.qAReview.create({
    data: {
      campaignId: data.campaignId,
      agentId: data.agentId,
      reviewerId: session.userId,
      activityRef: data.activityRef,
      score: data.score,
      criteria: data.criteria as any,
      feedback: data.feedback,
    },
  });

  return NextResponse.json(review, { status: 201 });
}
