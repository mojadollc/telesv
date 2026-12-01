/**
 * Events Module – Phase 07
 * Event management, registration, QR tickets, check-in, gallery, certificates.
 */

import { EventStatus, EventCategory, EventVisibility, RegistrationStatus } from "@prisma/client";
import crypto from "crypto";

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  ONGOING: "Ongoing",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const EVENT_STATUS_COLORS: Record<EventStatus, string> = {
  DRAFT: "bg-gray-100 text-gray-600",
  PUBLISHED: "bg-blue-100 text-blue-700",
  ONGOING: "bg-green-100 text-green-700",
  COMPLETED: "bg-purple-100 text-purple-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export const EVENT_CATEGORY_LABELS: Record<EventCategory, string> = {
  CONFERENCE: "Conference",
  WORKSHOP: "Workshop",
  WEBINAR: "Webinar",
  NETWORKING: "Networking",
  TRAINING: "Training",
  SEMINAR: "Seminar",
  PRODUCT_LAUNCH: "Product Launch",
  SOCIAL: "Social",
  OTHER: "Other",
};

export const EVENT_VISIBILITY_LABELS: Record<EventVisibility, string> = {
  PUBLIC: "Public",
  REGISTERED_USERS: "Registered Users",
  SELECTED_ORGS: "Selected Organizations",
  INVITATION_ONLY: "Invitation Only",
};

export const REGISTRATION_STATUS_LABELS: Record<RegistrationStatus, string> = {
  REGISTERED: "Registered",
  CONFIRMED: "Confirmed",
  WAITLISTED: "Waitlisted",
  CANCELLED: "Cancelled",
  ATTENDED: "Attended",
  NO_SHOW: "No Show",
};

export const REGISTRATION_STATUS_COLORS: Record<RegistrationStatus, string> = {
  REGISTERED: "bg-blue-100 text-blue-700",
  CONFIRMED: "bg-green-100 text-green-700",
  WAITLISTED: "bg-amber-100 text-amber-700",
  CANCELLED: "bg-red-100 text-red-700",
  ATTENDED: "bg-purple-100 text-purple-700",
  NO_SHOW: "bg-gray-100 text-gray-600",
};

export const SPONSOR_TIERS = ["PLATINUM", "GOLD", "SILVER", "BRONZE", "GENERAL"] as const;

export const SPONSOR_TIER_COLORS: Record<string, string> = {
  PLATINUM: "bg-slate-100 text-slate-700",
  GOLD: "bg-amber-100 text-amber-700",
  SILVER: "bg-gray-100 text-gray-600",
  BRONZE: "bg-orange-100 text-orange-700",
  GENERAL: "bg-blue-50 text-blue-600",
};

/** Generate next event reference */
export async function generateEventRef(prisma: any, organizationId: string): Promise<string> {
  const count = await prisma.event.count({ where: { organizationId } });
  return `EVT-${String(count + 1).padStart(4, "0")}`;
}

/** Generate a URL-safe slug from a title */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

/** Determine computed event state from dates and status */
export function getEventState(event: { startDate: Date; endDate: Date; status: EventStatus }): "upcoming" | "ongoing" | "completed" | "draft" | "cancelled" {
  if (event.status === "CANCELLED") return "cancelled";
  if (event.status === "DRAFT") return "draft";
  if (event.status === "COMPLETED") return "completed";
  const now = new Date();
  if (now >= event.startDate && now <= event.endDate) return "ongoing";
  if (now > event.endDate) return "completed";
  return "upcoming";
}

/** Check if registration is available */
export function canRegister(event: {
  registrationOpen: boolean;
  registrationDeadline: Date | null;
  maxCapacity: number | null;
  status: EventStatus;
  _count?: { registrations: number };
  registrationCount?: number;
}): { allowed: boolean; reason?: string } {
  if (event.status === "CANCELLED") return { allowed: false, reason: "Event cancelled" };
  if (event.status === "COMPLETED") return { allowed: false, reason: "Event has ended" };
  if (!event.registrationOpen) return { allowed: false, reason: "Registration is closed" };
  if (event.registrationDeadline && new Date() > event.registrationDeadline) {
    return { allowed: false, reason: "Registration deadline has passed" };
  }
  const count = event._count?.registrations ?? event.registrationCount ?? 0;
  if (event.maxCapacity && count >= event.maxCapacity) {
    return { allowed: false, reason: "Event is at full capacity" };
  }
  return { allowed: true };
}

/** Generate a secure QR payload (HMAC-signed) */
export function generateQRPayload(ticketCode: string, qrToken: string): string {
  const secret = process.env.NEXTAUTH_SECRET ?? "telecentrix-qr-secret";
  const sig = crypto.createHmac("sha256", secret).update(`${ticketCode}:${qrToken}`).digest("hex").slice(0, 16);
  return `${ticketCode}:${qrToken}:${sig}`;
}

/** Verify a QR payload */
export function verifyQRPayload(payload: string): { valid: boolean; ticketCode?: string; qrToken?: string } {
  const parts = payload.split(":");
  if (parts.length !== 3) return { valid: false };
  const [ticketCode, qrToken, sig] = parts;
  const secret = process.env.NEXTAUTH_SECRET ?? "telecentrix-qr-secret";
  const expected = crypto.createHmac("sha256", secret).update(`${ticketCode}:${qrToken}`).digest("hex").slice(0, 16);
  if (sig !== expected) return { valid: false };
  return { valid: true, ticketCode, qrToken };
}
