import nodemailer from "nodemailer";
import { env, features } from "@/config/env";
import { APP } from "@/config/constants";
import { logger } from "@/lib/logger";

function createTransport() {
  if (!features.emailEnabled) return null;
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: parseInt(env.SMTP_PORT ?? "587"),
    secure: parseInt(env.SMTP_PORT ?? "587") === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
}

export async function sendRawEmail(to: string, subject: string, html: string) {
  const transport = createTransport();
  if (!transport) {
    logger.info(`[email] dev-mode skip: ${subject} → ${to}`);
    return;
  }
  await transport.sendMail({
    from: `"${APP.name}" <${env.SMTP_FROM ?? env.SMTP_USER}>`,
    to,
    subject,
    html,
  });
}
