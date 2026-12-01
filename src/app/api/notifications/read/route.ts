import { NextRequest } from "next/server";
import { getApiSession } from "@/lib/session";
import { apiSuccess, apiUnauthorized, apiNotFound } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return apiUnauthorized();

  const notification = await prisma.notification.findFirst({
    where: { id: params.id, userId: session.userId },
  });
  if (!notification) return apiNotFound("Notification");

  await prisma.notification.update({
    where: { id: params.id },
    data: { read: true, readAt: new Date() },
  });

  return apiSuccess({ ok: true });
}
