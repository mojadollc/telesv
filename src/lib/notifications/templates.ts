import { APP } from "@/config/constants";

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
    <br>You are receiving this because it relates to your account activity. This is not a marketing email.
  </div>
</div></body></html>`;

const btn = (href: string, label: string) =>
  `<a href="${href}" style="display:inline-block;background:#2475C5;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600">${label}</a>`;

const row = (label: string, value: string) =>
  `<tr><td style="padding:8px 0;color:#999;font-size:13px;width:160px">${label}</td><td style="padding:8px 0;color:#333">${value}</td></tr>`;

const table = (rows: string) =>
  `<table style="width:100%;border-collapse:collapse;margin-bottom:24px">${rows}</table>`;

// ─── CRM ──────────────────────────────────────────────────────────────────────

export function leadAssignedEmail(repName: string, leadName: string, company: string, ref: string, link: string) {
  return base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${repName},</h2>
    <p style="color:#555;margin:0 0 16px">A lead has been assigned to you.</p>
    ${table(row("Lead", leadName) + row("Company", company) + row("Reference", ref))}
    ${btn(link, "View Lead")}`);
}

export function leadFollowUpEmail(repName: string, leadName: string, ref: string, dueDate: string, link: string) {
  return base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${repName},</h2>
    <p style="color:#555;margin:0 0 16px">A follow-up is due for one of your leads.</p>
    ${table(row("Lead", leadName) + row("Reference", ref) + row("Due", dueDate))}
    ${btn(link, "View Lead")}`);
}

export function leadConvertedEmail(repName: string, leadName: string, ref: string, link: string) {
  return base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${repName},</h2>
    <p style="color:#555;margin:0 0 16px">A lead has been converted to a client.</p>
    ${table(row("Lead", leadName) + row("Reference", ref))}
    ${btn(link, "View Client")}`);
}

// ─── Bookings ─────────────────────────────────────────────────────────────────

export function bookingSubmittedEmail(staffName: string, bookerName: string, ref: string, dateStr: string, type: string, link: string) {
  return base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${staffName},</h2>
    <p style="color:#555;margin:0 0 16px">A new appointment has been submitted.</p>
    ${table(row("Booker", bookerName) + row("Reference", ref) + row("Type", type) + row("Date", dateStr))}
    ${btn(link, "View Appointment")}`);
}

export function bookingReminderEmail(name: string, ref: string, type: string, dateStr: string, link: string) {
  return base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 16px">Reminder: you have an upcoming appointment.</p>
    ${table(row("Reference", ref) + row("Type", type) + row("Date & Time", dateStr))}
    ${btn(link, "View Appointment")}`);
}

// ─── Events ───────────────────────────────────────────────────────────────────

export function eventUpdateEmail(name: string, eventTitle: string, updateMessage: string, link: string) {
  return base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 16px">There is an update for <strong>${eventTitle}</strong>.</p>
    <div style="background:#F5F8FC;border-radius:8px;padding:16px 20px;margin-bottom:24px">
      <p style="margin:0;color:#333">${updateMessage}</p>
    </div>
    ${btn(link, "View Event")}`);
}

export function eventCancelledEmail(name: string, eventTitle: string, eventDate: string) {
  return base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 16px">We regret to inform you that <strong>${eventTitle}</strong> scheduled for <strong>${eventDate}</strong> has been cancelled.</p>
    <p style="color:#555;margin:0">If you have any questions, please contact us at <a href="mailto:${APP.email}" style="color:#2475C5">${APP.email}</a>.</p>`);
}

// ─── Recruitment ──────────────────────────────────────────────────────────────

export function offerIssuedEmail(name: string, jobTitle: string, statusUrl: string) {
  return base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 16px">Congratulations! An offer has been issued for the position of <strong>${jobTitle}</strong>.</p>
    <p style="color:#555;margin:0 0 24px">Please log in to your application portal to review and respond to the offer.</p>
    ${btn(statusUrl, "View Offer")}`);
}

// ─── Operations ───────────────────────────────────────────────────────────────

export function campaignAssignedEmail(agentName: string, campaignName: string, role: string, link: string) {
  return base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${agentName},</h2>
    <p style="color:#555;margin:0 0 16px">You have been assigned to a campaign.</p>
    ${table(row("Campaign", campaignName) + row("Role", role))}
    ${btn(link, "View Campaign")}`);
}

export function escalationCreatedEmail(managerName: string, subject: string, priority: string, campaignName: string, link: string) {
  return base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${managerName},</h2>
    <p style="color:#555;margin:0 0 16px">A new escalation requires your attention.</p>
    ${table(row("Subject", subject) + row("Priority", priority) + row("Campaign", campaignName))}
    ${btn(link, "View Escalation")}`);
}

// ─── Portal / Clients ─────────────────────────────────────────────────────────

export function supportRequestUpdateEmail(name: string, ref: string, newStatus: string, link: string) {
  return base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 16px">Your support request <strong>${ref}</strong> has been updated.</p>
    ${table(row("New Status", newStatus))}
    ${btn(link, "View Request")}`);
}

export function documentSharedEmail(name: string, docName: string, orgName: string, link: string) {
  return base(`
    <h2 style="color:#102B50;margin:0 0 8px">Hi ${name},</h2>
    <p style="color:#555;margin:0 0 16px">A new document has been shared with <strong>${orgName}</strong>.</p>
    ${table(row("Document", docName))}
    ${btn(link, "View Document")}`);
}
