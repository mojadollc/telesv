import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { campaignDocumentSchema } from "@/lib/validations/operations";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "campaigns:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const docs = await prisma.campaignDocument.findMany({
    where: { campaignId: params.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(docs);
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "campaigns:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = campaignDocumentSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const doc = await prisma.campaignDocument.create({
    data: { campaignId: params.id, ...parsed.data, uploadedById: session.userId },
  });

  return NextResponse.json(doc, { status: 201 });
}
