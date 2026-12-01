/**
 * Notifications Module – Phase 12
 *
 * Channels:   In-app · Email · Web Push
 * Queue:      BullMQ + Redis (falls back to inline dispatch when Redis unavailable)
 * Worker:     src/lib/notifications/worker.ts (standalone Node process)
 *
 * Usage from any module:
 *   import { triggerNotification } from "@/lib/notifications/trigger";
 *   await triggerNotification({ eventType: "LEAD_ASSIGNED", ... });
 */

export { triggerNotification } from "@/lib/notifications/trigger";
export { enqueueReminder, cancelReminder } from "@/lib/notifications/queue";
export type { NotificationEventType } from "@/lib/notifications/events";
export { NOTIFICATION_EVENTS, ALL_EVENT_TYPES } from "@/lib/notifications/events";
