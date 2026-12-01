import { NextRequest } from "next/server";
import { getApiSession } from "@/lib/session";
import { apiSuccess, apiUnauthorized, apiError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  endpoint: z.string().url(),
  keys: z.object({ p256dh: z.string(), auth: z.string() }),
});

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiUnauthorized();

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Invalid subscription");

  const { endpoint, keys } = parsed.data;

  await prisma.pushSubscription.upsert({
    where: { endpoint },
    create: { userId: session.userId, endpoint, p256dh: keys.p256dh, auth: keys.auth },
    update: { userId: session.userId, p256dh: keys.p256dh, auth: keys.auth },
  });

  return apiSuccess({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiUnauthorized();

  const { endpoint } = await req.json();
  if (!endpoint) return apiError("endpoint required");

  await prisma.pushSubscription.deleteMany({
    where: { endpoint, userId: session.userId },
  });

  return apiSuccess({ ok: true });
}
