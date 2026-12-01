import { NextRequest } from "next/server";
import { getApiSession } from "@/lib/session";
import { apiSuccess, apiUnauthorized, apiError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { ALL_EVENT_TYPES } from "@/lib/notifications/events";
import { z } from "zod";

export async function GET() {
  const session = await getApiSession();
  if (!session) return apiUnauthorized();

  const saved = await prisma.notificationPreference.findMany({
    where: { userId: session.userId },
  });

  const savedMap = Object.fromEntries(saved.map((p) => [p.eventType, p]));

  // Return all event types with defaults for any not yet saved
  const preferences = ALL_EVENT_TYPES.map((eventType) => ({
    eventType,
    inApp: savedMap[eventType]?.inApp ?? true,
    email: savedMap[eventType]?.email ?? true,
    push: savedMap[eventType]?.push ?? true,
  }));

  return apiSuccess({ preferences });
}

const schema = z.object({
  eventType: z.string(),
  inApp: z.boolean(),
  email: z.boolean(),
  push: z.boolean(),
});

export async function PUT(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiUnauthorized();

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Invalid input");

  const { eventType, inApp, email, push } = parsed.data;

  await prisma.notificationPreference.upsert({
    where: { userId_eventType: { userId: session.userId, eventType } },
    create: { userId: session.userId, eventType, inApp, email, push },
    update: { inApp, email, push },
  });

  return apiSuccess({ ok: true });
}
