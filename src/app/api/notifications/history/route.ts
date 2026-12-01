import { NextRequest } from "next/server";
import { getApiSession } from "@/lib/session";
import { apiSuccess, apiUnauthorized, apiForbidden, buildPaginationMeta, getPaginationParams } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiUnauthorized();
  if (!can(session.role, "audit:read")) return apiForbidden();

  const sp = req.nextUrl.searchParams;
  const { page, pageSize, skip } = getPaginationParams(sp);
  const status = sp.get("status") ?? undefined;
  const eventType = sp.get("eventType") ?? undefined;

  const where = {
    ...(status ? { status } : {}),
    ...(eventType ? { eventType } : {}),
  };

  const [logs, total] = await Promise.all([
    prisma.notificationLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.notificationLog.count({ where }),
  ]);

  return apiSuccess({ logs, meta: buildPaginationMeta(total, page, pageSize) });
}
