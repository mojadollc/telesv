/**
 * Notification Worker
 * Run with: node -r tsx/cjs src/lib/notifications/worker.ts
 * Or via PM2: see deployment/ecosystem.config.js
 *
 * This process must NOT be imported by Next.js — it runs standalone.
 */

import { Worker } from "bullmq";
import { connection } from "./queue";
import { dispatchNotification } from "./dispatcher";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { triggerNotification } from "./trigger";
import { bookingReminderEmail } from "./templates";
import { APP } from "@/config/constants";
import { format } from "date-fns";

if (!connection) {
  logger.error("[worker] Redis not configured — worker cannot start");
  process.exit(1);
}

// ─── Notification worker ──────────────────────────────────────────────────────

const notificationWorker = new Worker(
  "notifications",
  async (job) => {
    logger.info(`[worker] Processing notification job: ${job.name} (${job.id})`);
    await dispatchNotification(job.data);
  },
  { connection, concurrency: 5 }
);

notificationWorker.on("failed", (job, err) => {
  logger.error(`[worker] Notification job failed: ${job?.name}`, "worker", err.message);
});

notificationWorker.on("completed", (job) => {
  logger.info(`[worker] Notification job completed: ${job.name}`);
});

// ─── Reminder worker ──────────────────────────────────────────────────────────

const reminderWorker = new Worker(
  "reminders",
  async (job) => {
    const { type, refId, organizationId } = job.data;
    logger.info(`[worker] Processing reminder: ${type} for ${refId}`);

    if (type === "BOOKING_REMINDER") {
      const apt = await prisma.appointment.findUnique({
        where: { id: refId },
        include: { staff: { select: { id: true, name: true } } },
      });
      if (!apt || apt.status !== "CONFIRMED") return;

      const dateStr = format(apt.startTime, "EEEE d MMMM yyyy 'at' h:mm a");
      const link = `${APP.url}/dashboard/appointments/${apt.id}`;

      // Notify booker (external)
      await triggerNotification({
        eventType: "BOOKING_REMINDER",
        externalEmail: apt.bookerEmail,
        externalName: apt.bookerName,
        title: "Appointment Reminder",
        message: `Your appointment ${apt.refNumber} is tomorrow at ${dateStr}.`,
        emailSubject: `Reminder: Your appointment tomorrow – ${apt.refNumber}`,
        emailHtml: bookingReminderEmail(apt.bookerName, apt.refNumber, apt.bookingType.replace(/_/g, " "), dateStr, link),
        dedupKey: `BOOKING_REMINDER:${apt.id}:booker`,
      });

      // Notify staff (internal)
      if (apt.staffId) {
        await triggerNotification({
          eventType: "BOOKING_REMINDER",
          organizationId: apt.organizationId,
          userIds: [apt.staffId],
          title: "Appointment Tomorrow",
          message: `${apt.bookerName} has an appointment with you tomorrow (${apt.refNumber}).`,
          dedupKey: `BOOKING_REMINDER:${apt.id}:staff`,
        });
      }

      await prisma.appointment.update({ where: { id: refId }, data: { reminder24hSent: true } });
    }

    if (type === "LEAD_FOLLOW_UP") {
      const lead = await prisma.lead.findUnique({ where: { id: refId } });
      if (!lead || !lead.assignedToId || lead.status === "WON" || lead.status === "LOST") return;

      await triggerNotification({
        eventType: "LEAD_FOLLOW_UP_DUE",
        organizationId: lead.organizationId,
        userIds: [lead.assignedToId],
        title: "Follow-up Due",
        message: `Follow-up due for ${lead.firstName} ${lead.lastName} (${lead.refNumber}).`,
        link: `${APP.url}/dashboard/crm/${lead.id}`,
        dedupKey: `LEAD_FOLLOW_UP:${lead.id}:${lead.followUpDate?.toISOString()}`,
      });
    }

    if (type === "EVENT_REMINDER") {
      const event = await prisma.event.findUnique({
        where: { id: refId },
        include: { registrations: { where: { status: { in: ["REGISTERED", "CONFIRMED"] } } } },
      });
      if (!event || event.status === "CANCELLED") return;

      const dateStr = format(event.startDate, "EEEE d MMMM yyyy");
      for (const reg of event.registrations) {
        await triggerNotification({
          eventType: "EVENT_REMINDER",
          externalEmail: reg.email,
          externalName: reg.name,
          title: `Reminder: ${event.title}`,
          message: `${event.title} is coming up on ${dateStr}.`,
          emailSubject: `Reminder: ${event.title} is coming up!`,
          emailHtml: `<p>Hi ${reg.name}, this is a reminder that <strong>${event.title}</strong> is on <strong>${dateStr}</strong>.</p>`,
          dedupKey: `EVENT_REMINDER:${event.id}:${reg.id}`,
        });
      }
    }
  },
  { connection, concurrency: 2 }
);

reminderWorker.on("failed", (job, err) => {
  logger.error(`[worker] Reminder job failed: ${job?.name}`, "worker", err.message);
});

logger.info("[worker] Notification and reminder workers started");

// Graceful shutdown
process.on("SIGTERM", async () => {
  await notificationWorker.close();
  await reminderWorker.close();
  process.exit(0);
});
