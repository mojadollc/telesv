import { NextRequest } from "next/server";
import { getApiSession } from "@/lib/session";
import { apiSuccess, apiUnauthorized, buildPaginationMeta, getPaginationParams } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiUnauthorized();

  const { page, pageSize, skip } = getPaginationParams(req.nextUrl.searchParams);
  const unreadOnly = req.nextUrl.searchParams.get("unread") === "1";

  const where = {
    userId: session.userId,
    ...(unreadOnly ? { read: false } : {}),
  };

  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { userId: session.userId, read: false } }),
  ]);

  return apiSuccess({ notifications, unreadCount, meta: buildPaginationMeta(total, page, pageSize) });
}

// Mark all as read
export async function PATCH(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiUnauthorized();

  await prisma.notification.updateMany({
    where: { userId: session.userId, read: false },
    data: { read: true, readAt: new Date() },
  });

  return apiSuccess({ ok: true });
}
