import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { activityTypeSchema } from "@/lib/validations/operations";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "campaigns:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const types = await prisma.activityType.findMany({
    where: { campaignId: params.id, active: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return NextResponse.json(types);
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "campaigns:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = activityTypeSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const type = await prisma.activityType.create({
    data: { ...parsed.data, campaignId: params.id },
  });

  return NextResponse.json(type, { status: 201 });
}
