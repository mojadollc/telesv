import { prisma } from "@/lib/prisma";
import { features, env } from "@/config/env";
import { logger } from "@/lib/logger";
import { APP } from "@/config/constants";
import type { NotificationJobData } from "./queue";
import type { NotificationEventType } from "./events";

// ─── Web Push ─────────────────────────────────────────────────────────────────

async function sendWebPush(userId: string, title: string, body: string, url?: string) {
  if (!features.pushEnabled) return;
  const webpush = (await import("web-push")).default;
  webpush.setVapidDetails(
    `mailto:${APP.email}`,
    env.VAPID_PUBLIC_KEY!,
    env.VAPID_PRIVATE_KEY!
  );
  const subs = await prisma.pushSubscription.findMany({ where: { userId } });
  await Promise.allSettled(
    subs.map((s) =>
      webpush.sendNotification(
        { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify({ title, body, url })
      ).catch(async (err: { statusCode?: number }) => {
        // Remove expired/invalid subscriptions
        if (err.statusCode === 410 || err.statusCode === 404) {
          await prisma.pushSubscription.delete({ where: { endpoint: s.endpoint } });
        }
      })
    )
  );
}

// ─── Preference check ─────────────────────────────────────────────────────────

async function getUserPreference(userId: string, eventType: string) {
  const pref = await prisma.notificationPreference.findUnique({
    where: { userId_eventType: { userId, eventType } },
  });
  // Default: all channels on
  return { inApp: pref?.inApp ?? true, email: pref?.email ?? true, push: pref?.push ?? true };
}

// ─── Global setting check ─────────────────────────────────────────────────────

async function isEventEnabled(eventType: string): Promise<boolean> {
  const setting = await prisma.notificationSetting.findUnique({ where: { eventType } });
  return setting?.enabled ?? true; // default enabled if no row exists
}

// ─── Main dispatcher ──────────────────────────────────────────────────────────

export async function dispatchNotification(data: NotificationJobData) {
  const { eventType, dedupKey, title, message, link, emailSubject, emailHtml,
          organizationId, userIds, externalEmail, externalName } = data;

  // 1. Check global admin toggle
  if (!(await isEventEnabled(eventType))) {
    await upsertLog(dedupKey, null, null, eventType, "IN_APP", "SKIPPED");
    return;
  }

  // 2. Dedup — skip if already sent
  const existing = await prisma.notificationLog.findUnique({ where: { dedupKey } });
  if (existing && existing.status === "SENT") return;

  const errors: string[] = [];

  // 3. In-app + push for each internal user
  if (userIds?.length && organizationId) {
    for (const userId of userIds) {
      const pref = await getUserPreference(userId, eventType);

      if (pref.inApp) {
        try {
          await prisma.notification.create({
            data: { organizationId, userId, type: eventType, title, message, link: link ?? null },
          });
        } catch (e) {
          errors.push(`in-app:${userId}: ${String(e)}`);
        }
      }

      if (pref.push) {
        try {
          await sendWebPush(userId, title, message, link);
        } catch (e) {
          errors.push(`push:${userId}: ${String(e)}`);
        }
      }

      if (pref.email && emailHtml && emailSubject) {
        const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
        if (user) {
          try {
            const { sendRawEmail } = await import("./email");
            await sendRawEmail(user.email, emailSubject, emailHtml);
          } catch (e) {
            errors.push(`email:${userId}: ${String(e)}`);
          }
        }
      }
    }
  }

  // 4. External email (candidate, booker — not a system user)
  if (externalEmail && emailHtml && emailSubject) {
    try {
      const { sendRawEmail } = await import("./email");
      await sendRawEmail(externalEmail, emailSubject, emailHtml);
    } catch (e) {
      errors.push(`external-email:${externalEmail}: ${String(e)}`);
    }
  }

  // 5. Record delivery log
  const status = errors.length === 0 ? "SENT" : "FAILED";
  await upsertLog(dedupKey, userIds?.[0] ?? null, externalEmail ?? null, eventType, "MULTI", status, errors.join("; "));

  if (errors.length) {
    logger.warn(`[notifications] Partial failure for ${eventType}`, "dispatcher", errors);
    throw new Error(errors.join("; ")); // triggers BullMQ retry
  }
}

async function upsertLog(
  dedupKey: string, userId: string | null, email: string | null,
  eventType: string, channel: string, status: string, lastError?: string
) {
  await prisma.notificationLog.upsert({
    where: { dedupKey },
    create: { dedupKey, userId, email, eventType, channel, status, attempts: 1, sentAt: status === "SENT" ? new Date() : null, lastError },
    update: { status, attempts: { increment: 1 }, lastError, sentAt: status === "SENT" ? new Date() : undefined, updatedAt: new Date() },
  });
}
