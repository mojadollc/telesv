import { Queue, Worker, Job } from "bullmq";
import { env, features } from "@/config/env";
import { logger } from "@/lib/logger";

// Only create queues when Redis is available
function getConnection() {
  if (!features.redisEnabled || !env.REDIS_URL) return null;
  return { url: env.REDIS_URL };
}

const connection = getConnection();

// ─── Queues ───────────────────────────────────────────────────────────────────

export const notificationQueue = connection
  ? new Queue("notifications", {
      connection,
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
        removeOnComplete: { count: 500 },
        removeOnFail: { count: 200 },
      },
    })
  : null;

export const reminderQueue = connection
  ? new Queue("reminders", {
      connection,
      defaultJobOptions: {
        attempts: 2,
        backoff: { type: "fixed", delay: 60000 },
        removeOnComplete: { count: 200 },
        removeOnFail: { count: 100 },
      },
    })
  : null;

// ─── Job payload types ────────────────────────────────────────────────────────

export interface NotificationJobData {
  eventType: string;
  organizationId?: string;
  // Internal user recipients
  userIds?: string[];
  // External recipient (candidate, booker — not a system user)
  externalEmail?: string;
  externalName?: string;
  // Notification content
  title: string;
  message: string;
  link?: string;
  // Email-specific
  emailSubject?: string;
  emailHtml?: string;
  // Dedup key — prevents duplicate sends
  dedupKey: string;
}

export interface ReminderJobData {
  type: "BOOKING_REMINDER" | "LEAD_FOLLOW_UP" | "EVENT_REMINDER";
  refId: string;
  organizationId: string;
  scheduledFor: string; // ISO string
}

// ─── Enqueue helpers ──────────────────────────────────────────────────────────

export async function enqueueNotification(data: NotificationJobData, delayMs = 0) {
  if (!notificationQueue) {
    // Fallback: process inline in dev when Redis is unavailable
    logger.info(`[notifications] Redis unavailable — skipping queue for ${data.eventType}`);
    return;
  }
  await notificationQueue.add(data.eventType, data, { delay: delayMs });
}

export async function enqueueReminder(data: ReminderJobData, runAt: Date) {
  if (!reminderQueue) return;
  const delay = Math.max(0, runAt.getTime() - Date.now());
  await reminderQueue.add(data.type, data, { delay, jobId: `${data.type}:${data.refId}` });
}

export async function cancelReminder(type: ReminderJobData["type"], refId: string) {
  if (!reminderQueue) return;
  const job = await reminderQueue.getJob(`${type}:${refId}`);
  if (job) await job.remove();
}

export { connection };
