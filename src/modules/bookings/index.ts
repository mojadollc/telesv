/**
 * Bookings Module – Phase 05
 * Appointment scheduling, availability management, booking engine.
 */

import { BookingType, BookingStatus, UserRole } from "@prisma/client";

export const BOOKING_TYPE_LABELS: Record<BookingType, string> = {
  GENERAL_CONSULTATION: "General Business Consultation",
  BPO_SERVICE_CONSULTATION: "BPO Service Consultation",
  SALES_CONSULTATION: "Sales Consultation",
  APPOINTMENT_SETTING_CONSULTATION: "Appointment Setting Consultation",
  EXISTING_CLIENT_MEETING: "Existing Client Meeting",
  PARTNER_MEETING: "Partner Meeting",
  RECRUITMENT_CONSULTATION: "Recruitment Consultation",
  EVENT_RELATED_MEETING: "Event-related Meeting",
};

export const BOOKING_TYPE_DESCRIPTIONS: Record<BookingType, string> = {
  GENERAL_CONSULTATION: "Discuss your business needs and how we can help.",
  BPO_SERVICE_CONSULTATION: "Explore our BPO services and outsourcing solutions.",
  SALES_CONSULTATION: "Connect with our sales team for a tailored proposal.",
  APPOINTMENT_SETTING_CONSULTATION: "Learn about our appointment setting services.",
  EXISTING_CLIENT_MEETING: "Schedule a meeting with your dedicated account manager.",
  PARTNER_MEETING: "Discuss partnership opportunities and collaboration.",
  RECRUITMENT_CONSULTATION: "Talk to our talent team about hiring solutions.",
  EVENT_RELATED_MEETING: "Plan or discuss an upcoming event.",
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  RESCHEDULED: "Rescheduled",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No Show",
};

export const BOOKING_STATUS_COLORS: Record<BookingStatus, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  CONFIRMED: "bg-blue-100 text-blue-700",
  RESCHEDULED: "bg-purple-100 text-purple-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
  NO_SHOW: "bg-gray-100 text-gray-600",
};

export const TIMEZONES = [
  { value: "Pacific/Auckland", label: "Auckland (NZST, UTC+12)" },
  { value: "Australia/Sydney", label: "Sydney (AEST, UTC+10/11)" },
  { value: "Asia/Tokyo", label: "Tokyo (JST, UTC+9)" },
  { value: "Asia/Singapore", label: "Singapore (SGT, UTC+8)" },
  { value: "Asia/Manila", label: "Manila (PHT, UTC+8)" },
  { value: "Asia/Dubai", label: "Dubai (GST, UTC+4)" },
  { value: "Europe/London", label: "London (GMT/BST, UTC+0/1)" },
  { value: "America/New_York", label: "New York (EST/EDT, UTC-5/4)" },
  { value: "America/Chicago", label: "Chicago (CST/CDT, UTC-6/5)" },
  { value: "America/Los_Angeles", label: "Los Angeles (PST/PDT, UTC-8/7)" },
  { value: "UTC", label: "UTC" },
];

export const DAYS_OF_WEEK = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
];

export const SLOT_DURATIONS = [
  { value: 15, label: "15 minutes" },
  { value: 30, label: "30 minutes" },
  { value: 45, label: "45 minutes" },
  { value: 60, label: "1 hour" },
  { value: 90, label: "1.5 hours" },
  { value: 120, label: "2 hours" },
];

/** Generate next appointment reference */
export async function generateBookingRef(prisma: any, organizationId: string): Promise<string> {
  const count = await prisma.appointment.count({ where: { organizationId } });
  return `APT-${String(count + 1).padStart(4, "0")}`;
}

/**
 * Generate available time slots for a given date and staff member.
 * Returns array of { start: Date, end: Date } objects.
 */
export function generateSlots(
  date: Date,
  startTime: string,   // "09:00"
  endTime: string,     // "17:00"
  slotDuration: number, // minutes
  bufferMinutes: number,
  breakStart?: string | null,
  breakEnd?: string | null,
  existingAppointments: { startTime: Date; endTime: Date }[] = []
): { start: Date; end: Date }[] {
  const slots: { start: Date; end: Date }[] = [];

  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);

  const dayStart = new Date(date);
  dayStart.setHours(sh, sm, 0, 0);
  const dayEnd = new Date(date);
  dayEnd.setHours(eh, em, 0, 0);

  let breakStartMs: number | null = null;
  let breakEndMs: number | null = null;
  if (breakStart && breakEnd) {
    const [bsh, bsm] = breakStart.split(":").map(Number);
    const [beh, bem] = breakEnd.split(":").map(Number);
    const bs = new Date(date); bs.setHours(bsh, bsm, 0, 0);
    const be = new Date(date); be.setHours(beh, bem, 0, 0);
    breakStartMs = bs.getTime();
    breakEndMs = be.getTime();
  }

  const stepMs = (slotDuration + bufferMinutes) * 60 * 1000;
  const slotMs = slotDuration * 60 * 1000;
  let cursor = dayStart.getTime();

  while (cursor + slotMs <= dayEnd.getTime()) {
    const slotStart = cursor;
    const slotEnd = cursor + slotMs;

    // Skip break period
    if (breakStartMs && breakEndMs) {
      if (slotStart < breakEndMs && slotEnd > breakStartMs) {
        cursor = breakEndMs;
        continue;
      }
    }

    // Skip if overlaps existing appointment (including buffer)
    const overlaps = existingAppointments.some((apt) => {
      const aptStart = apt.startTime.getTime();
      const aptEnd = apt.endTime.getTime() + bufferMinutes * 60 * 1000;
      return slotStart < aptEnd && slotEnd > aptStart;
    });

    if (!overlaps) {
      slots.push({ start: new Date(slotStart), end: new Date(slotEnd) });
    }

    cursor += stepMs;
  }

  return slots;
}

/** Check if a staff member can accept bookings (role-based) */
export function isBookableStaff(role: UserRole): boolean {
  return ["SUPER_ADMIN", "ADMIN", "BDM", "SALES_REP", "OPS_MANAGER", "RECRUITER"].includes(role);
}
