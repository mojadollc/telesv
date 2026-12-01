import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { isAdmin } from "@/lib/rbac";

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session || !isAdmin(session.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await prisma.portalDocument.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
