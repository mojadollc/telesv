import { NextRequest, NextResponse } from "next/server";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session || !can(session.role as any, "ai:manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const module = searchParams.get("module");
  const flagged = searchParams.get("flagged");
  const limit = 50;

  const where = {
    organizationId: session.organizationId,
    ...(module ? { module } : {}),
    ...(flagged === "true" ? { flagged: true } : {}),
  };

  const [logs, total] = await Promise.all([
    prisma.aiAuditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.aiAuditLog.count({ where }),
  ]);

  return NextResponse.json({ logs, total, page, pages: Math.ceil(total / limit) });
}
