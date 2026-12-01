import { NextRequest } from "next/server";
import { getApiSession } from "@/lib/session";
import { apiSuccess, apiUnauthorized, apiForbidden, apiError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/rbac";
import { NOTIFICATION_EVENTS, ALL_EVENT_TYPES } from "@/lib/notifications/events";
import { z } from "zod";

export async function GET() {
  const session = await getApiSession();
  if (!session) return apiUnauthorized();
  if (!can(session.role, "settings:read")) return apiForbidden();

  const saved = await prisma.notificationSetting.findMany();
  const savedMap = Object.fromEntries(saved.map((s) => [s.eventType, s]));

  const settings = ALL_EVENT_TYPES.map((eventType) => {
    const meta = NOTIFICATION_EVENTS[eventType];
    return {
      eventType,
      label: meta.label,
      category: meta.category,
      enabled: savedMap[eventType]?.enabled ?? true,
    };
  });

  return apiSuccess({ settings });
}

const schema = z.object({
  eventType: z.string(),
  enabled: z.boolean(),
});

export async function PATCH(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiUnauthorized();
  if (!can(session.role, "settings:update")) return apiForbidden();

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Invalid input");

  const { eventType, enabled } = parsed.data;
  const meta = NOTIFICATION_EVENTS[eventType as keyof typeof NOTIFICATION_EVENTS];
  if (!meta) return apiError("Unknown event type");

  await prisma.notificationSetting.upsert({
    where: { eventType },
    create: { eventType, label: meta.label, category: meta.category, enabled },
    update: { enabled },
  });

  return apiSuccess({ ok: true });
}
