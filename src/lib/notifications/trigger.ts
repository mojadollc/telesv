import { enqueueNotification, type NotificationJobData } from "./queue";
import { dispatchNotification } from "./dispatcher";
import { features } from "@/config/env";
import type { NotificationEventType } from "./events";

interface TriggerOptions {
  eventType: NotificationEventType;
  organizationId?: string;
  userIds?: string[];
  externalEmail?: string;
  externalName?: string;
  title: string;
  message: string;
  link?: string;
  emailSubject?: string;
  emailHtml?: string;
  // Unique business key for dedup — e.g. "BOOKING_CONFIRMED:apt-123"
  dedupKey: string;
}

/**
 * Trigger a notification event.
 * - If Redis is available: enqueues to BullMQ for async processing with retries.
 * - If Redis is unavailable: dispatches inline (dev/fallback).
 */
export async function triggerNotification(opts: TriggerOptions) {
  const data: NotificationJobData = {
    eventType: opts.eventType,
    organizationId: opts.organizationId,
    userIds: opts.userIds,
    externalEmail: opts.externalEmail,
    externalName: opts.externalName,
    title: opts.title,
    message: opts.message,
    link: opts.link,
    emailSubject: opts.emailSubject,
    emailHtml: opts.emailHtml,
    dedupKey: opts.dedupKey,
  };

  if (features.redisEnabled) {
    await enqueueNotification(data);
  } else {
    // Inline dispatch — no retry, but works without Redis
    await dispatchNotification(data).catch(() => {});
  }
}
