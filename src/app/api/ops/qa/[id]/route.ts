import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "ops:qa")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { acknowledged } = await req.json();

  const review = await prisma.qAReview.update({
    where: { id: params.id },
    data: { acknowledged, acknowledgedAt: acknowledged ? new Date() : null },
  });

  return NextResponse.json(review);
}
