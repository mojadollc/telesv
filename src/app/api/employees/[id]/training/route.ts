import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { trainingRecordSchema } from "@/lib/validations/employees";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const records = await prisma.trainingRecord.findMany({
    where: { employeeId: params.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(records);
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = trainingRecordSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const data = parsed.data;

  const record = await prisma.trainingRecord.create({
    data: {
      employeeId: params.id,
      title: data.title,
      provider: data.provider,
      category: data.category,
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      completedAt: data.completedAt ? new Date(data.completedAt) : undefined,
      expiryDate: data.expiryDate ? new Date(data.expiryDate) : undefined,
      status: data.status as any,
      score: data.score,
      certificateUrl: data.certificateUrl,
      notes: data.notes,
    },
  });

  return NextResponse.json(record, { status: 201 });
}
