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

async function sendMail(to: string, subject: string, html: string) {
  const transport = createTransport();
  if (!transport) {
    logger.info("Email (dev — not sent)", { to, subject });
    return;
  }
  await transport.sendMail({
    from: `"${APP.name}" <${env.SMTP_FROM ?? env.SMTP_USER}>`,
    to,
    subject,
    html,
  });
}

const base = (content: string) => `
<!DOCTYPE html><html><body style="font-family:Inter,sans-serif;background:#F5F8FC;margin:0;padding:32px">
<div style="max-width:520px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08)">
  <div style="background:#102B50;padding:24px 32px">
    <h1 style="color:#fff;margin:0;font-size:20px;font-weight:700">${APP.name}</h1>
    <p style="color:rgba(255,255,255,.5);margin:4px 0 0;font-size:12px">Connecting Businesses. Empowering People.</p>
  </div>
  <div style="padding:32px">${content}</div>
  <div style="padding:16px 32px;border-top:1px solid #eee;font-size:11px;color:#999">
    © ${new Date().getFullYear()} ${APP.name} · <a href="${APP.url}" style="color:#2475C5">${APP.domain}</a>
  </div>
</div></body></html>`;

export async function sendVerificationEmail(to: string, name: string, token: string) {
  const url = `${APP.url}/verify-email?token=${token}`;
  await sendMail(to, `Verify your ${APP.name} email`, base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 24px">Please verify your email address to activate your account.</p>
    <a href="${url}" style="display:inline-block;background:#2475C5;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600">Verify Email</a>
    <p style="color:#999;font-size:12px;margin:24px 0 0">Link expires in 24 hours. If you didn't create an account, ignore this email.</p>`));
}

export async function sendPasswordResetEmail(to: string, name: string, token: string) {
  const url = `${APP.url}/reset-password?token=${token}`;
  await sendMail(to, `Reset your ${APP.name} password`, base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 24px">We received a request to reset your password.</p>
    <a href="${url}" style="display:inline-block;background:#2475C5;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600">Reset Password</a>
    <p style="color:#999;font-size:12px;margin:24px 0 0">Link expires in 1 hour. If you didn't request this, ignore this email.</p>`));
}

export async function sendInvitationEmail(to: string, inviterName: string, orgName: string, role: string, token: string) {
  const url = `${APP.url}/accept-invite?token=${token}`;
  const roleLabel = role.replace(/_/g, " ");
  await sendMail(to, `You've been invited to ${orgName}`, base(`
    <h2 style="color:#102B50;margin:0 0 8px">You're invited!</h2>
    <p style="color:#555;margin:0 0 24px"><strong>${inviterName}</strong> has invited you to join <strong>${orgName}</strong> as <strong>${roleLabel}</strong>.</p>
    <a href="${url}" style="display:inline-block;background:#2475C5;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600">Accept Invitation</a>
    <p style="color:#999;font-size:12px;margin:24px 0 0">Invitation expires in 7 days.</p>`));
}

export async function sendBookingConfirmation(
  to: string,
  name: string,
  ref: string,
  bookingType: string,
  startTime: Date,
  staffName: string,
  manageUrl: string
) {
  const dateStr = startTime.toLocaleString("en-AU", { dateStyle: "full", timeStyle: "short" });
  await sendMail(to, `Booking Confirmed – ${ref}`, base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 16px">Your appointment has been confirmed.</p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
      <tr><td style="padding:8px 0;color:#999;font-size:13px;width:140px">Reference</td><td style="padding:8px 0;font-weight:600;color:#102B50">${ref}</td></tr>
      <tr><td style="padding:8px 0;color:#999;font-size:13px">Type</td><td style="padding:8px 0;color:#333">${bookingType}</td></tr>
      <tr><td style="padding:8px 0;color:#999;font-size:13px">Date & Time</td><td style="padding:8px 0;color:#333">${dateStr}</td></tr>
      <tr><td style="padding:8px 0;color:#999;font-size:13px">With</td><td style="padding:8px 0;color:#333">${staffName}</td></tr>
    </table>
    <a href="${manageUrl}" style="display:inline-block;background:#2475C5;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600">Manage Appointment</a>
    <p style="color:#999;font-size:12px;margin:24px 0 0">Need to reschedule or cancel? Use the link above.</p>`));
}

export async function sendBookingReminder(
  to: string,
  name: string,
  ref: string,
  bookingType: string,
  startTime: Date,
  manageUrl: string
) {
  const dateStr = startTime.toLocaleString("en-AU", { dateStyle: "full", timeStyle: "short" });
  await sendMail(to, `Reminder: Your appointment tomorrow – ${ref}`, base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 16px">This is a reminder about your upcoming appointment.</p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
      <tr><td style="padding:8px 0;color:#999;font-size:13px;width:140px">Reference</td><td style="padding:8px 0;font-weight:600;color:#102B50">${ref}</td></tr>
      <tr><td style="padding:8px 0;color:#999;font-size:13px">Type</td><td style="padding:8px 0;color:#333">${bookingType}</td></tr>
      <tr><td style="padding:8px 0;color:#999;font-size:13px">Date & Time</td><td style="padding:8px 0;color:#333">${dateStr}</td></tr>
    </table>
    <a href="${manageUrl}" style="display:inline-block;background:#2475C5;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600">View Appointment</a>`));
}

export async function sendBookingCancellation(
  to: string,
  name: string,
  ref: string,
  reason?: string
) {
  await sendMail(to, `Appointment Cancelled – ${ref}`, base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 16px">Your appointment <strong>${ref}</strong> has been cancelled.</p>
    ${reason ? `<p style="color:#555;margin:0 0 24px">Reason: ${reason}</p>` : ""}
    <p style="color:#555;margin:0 0 24px">To book a new appointment, visit our booking page.</p>
    <a href="${APP.url}/book" style="display:inline-block;background:#2475C5;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600">Book Again</a>`));
}

export async function sendEventRegistrationConfirmation(
  to: string,
  name: string,
  eventTitle: string,
  eventDate: string,
  venue: string | null,
  ticketCode: string,
  ticketUrl: string
) {
  await sendMail(to, `Registration Confirmed – ${eventTitle}`, base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 16px">You're registered for <strong>${eventTitle}</strong>.</p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
      <tr><td style="padding:8px 0;color:#999;font-size:13px;width:140px">Event</td><td style="padding:8px 0;font-weight:600;color:#102B50">${eventTitle}</td></tr>
      <tr><td style="padding:8px 0;color:#999;font-size:13px">Date</td><td style="padding:8px 0;color:#333">${eventDate}</td></tr>
      ${venue ? `<tr><td style="padding:8px 0;color:#999;font-size:13px">Venue</td><td style="padding:8px 0;color:#333">${venue}</td></tr>` : ""}
      <tr><td style="padding:8px 0;color:#999;font-size:13px">Ticket</td><td style="padding:8px 0;font-family:monospace;font-weight:600;color:#2475C5">${ticketCode}</td></tr>
    </table>
    <a href="${ticketUrl}" style="display:inline-block;background:#2475C5;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600">View My Ticket</a>
    <p style="color:#999;font-size:12px;margin:24px 0 0">Present your QR ticket at the event entrance for check-in.</p>`));
}

export async function sendEventReminder(
  to: string,
  name: string,
  eventTitle: string,
  eventDate: string,
  venue: string | null,
  ticketUrl: string
) {
  await sendMail(to, `Reminder: ${eventTitle} is coming up!`, base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 16px">This is a reminder that <strong>${eventTitle}</strong> is coming up soon.</p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
      <tr><td style="padding:8px 0;color:#999;font-size:13px;width:140px">Date</td><td style="padding:8px 0;color:#333">${eventDate}</td></tr>
      ${venue ? `<tr><td style="padding:8px 0;color:#999;font-size:13px">Venue</td><td style="padding:8px 0;color:#333">${venue}</td></tr>` : ""}
    </table>
    <a href="${ticketUrl}" style="display:inline-block;background:#2475C5;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600">View My Ticket</a>`));
}

export async function sendApplicationConfirmation(
  to: string,
  name: string,
  jobTitle: string,
  refNumber: string,
  statusUrl: string
) {
  await sendMail(to, `Application Received – ${jobTitle}`, base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 16px">Thank you for applying for <strong>${jobTitle}</strong> at TELECENTRIX 8Star Talent.</p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
      <tr><td style="padding:8px 0;color:#999;font-size:13px;width:160px">Application Ref</td><td style="padding:8px 0;font-weight:600;color:#102B50;font-family:monospace">${refNumber}</td></tr>
      <tr><td style="padding:8px 0;color:#999;font-size:13px">Position</td><td style="padding:8px 0;color:#333">${jobTitle}</td></tr>
      <tr><td style="padding:8px 0;color:#999;font-size:13px">Status</td><td style="padding:8px 0;color:#333">Submitted – Under Review</td></tr>
    </table>
    <a href="${statusUrl}" style="display:inline-block;background:#2475C5;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600">Track My Application</a>
    <p style="color:#999;font-size:12px;margin:24px 0 0">We review all applications carefully. You will be contacted if you are shortlisted. Please do not reply to this email.</p>`))
}

export async function sendInterviewInvitation(
  to: string,
  name: string,
  jobTitle: string,
  interviewType: string,
  scheduledAt: Date,
  location: string | null,
  meetingUrl: string | null,
  statusUrl: string
) {
  const dateStr = scheduledAt.toLocaleString("en-AU", { dateStyle: "full", timeStyle: "short" });
  await sendMail(to, `Interview Invitation – ${jobTitle}`, base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 16px">Congratulations! You have been invited to an interview for <strong>${jobTitle}</strong>.</p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
      <tr><td style="padding:8px 0;color:#999;font-size:13px;width:160px">Interview Type</td><td style="padding:8px 0;color:#333">${interviewType}</td></tr>
      <tr><td style="padding:8px 0;color:#999;font-size:13px">Date & Time</td><td style="padding:8px 0;font-weight:600;color:#102B50">${dateStr}</td></tr>
      ${location ? `<tr><td style="padding:8px 0;color:#999;font-size:13px">Location</td><td style="padding:8px 0;color:#333">${location}</td></tr>` : ""}
      ${meetingUrl ? `<tr><td style="padding:8px 0;color:#999;font-size:13px">Meeting Link</td><td style="padding:8px 0"><a href="${meetingUrl}" style="color:#2475C5">${meetingUrl}</a></td></tr>` : ""}
    </table>
    <a href="${statusUrl}" style="display:inline-block;background:#2475C5;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600">View Application Status</a>
    <p style="color:#999;font-size:12px;margin:24px 0 0">Please confirm your attendance by replying to your recruiter. We look forward to speaking with you.</p>`))
}

export async function sendApplicationStatusUpdate(
  to: string,
  name: string,
  jobTitle: string,
  newStatus: string,
  statusUrl: string
) {
  await sendMail(to, `Application Update – ${jobTitle}`, base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 16px">There is an update on your application for <strong>${jobTitle}</strong>.</p>
    <div style="background:#F5F8FC;border-radius:8px;padding:16px 20px;margin-bottom:24px">
      <p style="margin:0;font-size:14px;color:#555">New Status: <strong style="color:#102B50">${newStatus}</strong></p>
    </div>
    <a href="${statusUrl}" style="display:inline-block;background:#2475C5;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600">View Application</a>`))
}

export async function sendOnboardingWelcome(
  to: string,
  name: string,
  refNumber: string,
  position: string,
  startDate: string,
  portalUrl: string
) {
  await sendMail(to, `Welcome to TELECENTRIX – ${name}`, base(`
    <h2 style="color:#102B50;margin:0 0 8px">Welcome, ${name}!</h2>
    <p style="color:#555;margin:0 0 16px">We're excited to have you join the TELECENTRIX team. Your employee record has been created and your onboarding has begun.</p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
      <tr><td style="padding:8px 0;color:#999;font-size:13px;width:160px">Employee ID</td><td style="padding:8px 0;font-weight:600;color:#102B50;font-family:monospace">${refNumber}</td></tr>
      <tr><td style="padding:8px 0;color:#999;font-size:13px">Position</td><td style="padding:8px 0;color:#333">${position}</td></tr>
      <tr><td style="padding:8px 0;color:#999;font-size:13px">Start Date</td><td style="padding:8px 0;color:#333">${startDate}</td></tr>
    </table>
    <a href="${portalUrl}" style="display:inline-block;background:#2475C5;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600">View Onboarding Checklist</a>
    <p style="color:#999;font-size:12px;margin:24px 0 0">Your HR team will guide you through each step. Please complete all required tasks before your start date.</p>`));
}

export async function sendDocumentExpiryReminder(
  to: string,
  name: string,
  documentName: string,
  expiryDate: string,
  employeeRef: string
) {
  await sendMail(to, `Document Expiry Reminder – ${documentName}`, base(`
    <h2 style="color:#102B50;margin:0 0 8px">Document Expiry Notice</h2>
    <p style="color:#555;margin:0 0 16px">The following document for employee <strong>${name}</strong> (${employeeRef}) is expiring soon.</p>
    <div style="background:#FFF3CD;border-radius:8px;padding:16px 20px;margin-bottom:24px;border-left:4px solid #F59E0B">
      <p style="margin:0;font-size:14px;color:#92400E"><strong>${documentName}</strong> expires on <strong>${expiryDate}</strong></p>
    </div>
    <p style="color:#555;margin:0 0 24px">Please ensure the document is renewed and uploaded before the expiry date.</p>`));
}

export async function sendLeaveApproval(
  to: string,
  name: string,
  leaveType: string,
  startDate: string,
  endDate: string,
  approved: boolean
) {
  const status = approved ? "Approved" : "Rejected";
  const color = approved ? "#16A34A" : "#DC2626";
  await sendMail(to, `Leave Request ${status}`, base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 16px">Your leave request has been <strong style="color:${color}">${status.toLowerCase()}</strong>.</p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
      <tr><td style="padding:8px 0;color:#999;font-size:13px;width:140px">Leave Type</td><td style="padding:8px 0;color:#333">${leaveType}</td></tr>
      <tr><td style="padding:8px 0;color:#999;font-size:13px">From</td><td style="padding:8px 0;color:#333">${startDate}</td></tr>
      <tr><td style="padding:8px 0;color:#999;font-size:13px">To</td><td style="padding:8px 0;color:#333">${endDate}</td></tr>
    </table>`))
}

export async function sendRescheduleNotification(
  to: string,
  name: string,
  ref: string,
  newStartTime: Date
) {
  const dateStr = newStartTime.toLocaleString("en-AU", { dateStyle: "full", timeStyle: "short" });
  await sendMail(to, `Appointment Rescheduled – ${ref}`, base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 16px">Your appointment <strong>${ref}</strong> has been rescheduled.</p>
    <p style="color:#555;margin:0 0 24px">New date & time: <strong>${dateStr}</strong></p>
    <a href="${APP.url}/book/${ref}" style="display:inline-block;background:#2475C5;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600">View Appointment</a>`));
}
