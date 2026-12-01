import { z } from "zod";

export const bookingSchema = z.object({
  bookingType: z.enum([
    "GENERAL_CONSULTATION", "BPO_SERVICE_CONSULTATION", "SALES_CONSULTATION",
    "APPOINTMENT_SETTING_CONSULTATION", "EXISTING_CLIENT_MEETING",
    "PARTNER_MEETING", "RECRUITMENT_CONSULTATION", "EVENT_RELATED_MEETING",
  ]).default("GENERAL_CONSULTATION"),
  serviceId: z.string().optional(),
  bookerName: z.string().min(1, "Name required"),
  bookerEmail: z.string().email("Valid email required"),
  bookerPhone: z.string().optional(),
  bookerCompany: z.string().optional(),
  bookerTimezone: z.string().default("UTC"),
  staffId: z.string().optional(),
  startTime: z.string().min(1, "Start time required"),
  durationMinutes: z.number().default(30),
  bookerNotes: z.string().optional(),
});

export const rescheduleSchema = z.object({
  startTime: z.string().min(1, "New start time required"),
  reason: z.string().optional(),
});

export const cancelSchema = z.object({
  reason: z.string().optional(),
  cancelledBy: z.enum(["booker", "staff"]).default("staff"),
});

export const staffAvailabilitySchema = z.object({
  workingDays: z.array(z.number().min(0).max(6)).default([1, 2, 3, 4, 5]),
  startTime: z.string().default("09:00"),
  endTime: z.string().default("17:00"),
  breakStart: z.string().optional(),
  breakEnd: z.string().optional(),
  slotDuration: z.number().default(30),
  bufferMinutes: z.number().default(15),
  maxPerDay: z.number().default(8),
  timezone: z.string().default("UTC"),
});

export const availabilityBlockSchema = z.object({
  staffId: z.string().optional(),
  date: z.string().min(1, "Date required"),
  reason: z.string().optional(),
  allDay: z.boolean().default(true),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
});

export const appointmentUpdateSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "RESCHEDULED", "COMPLETED", "CANCELLED", "NO_SHOW"]).optional(),
  staffId: z.string().optional(),
  internalNotes: z.string().optional(),
  meetingUrl: z.string().optional(),
  location: z.string().optional(),
});

export const eventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  venue: z.string().optional(),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  capacity: z.number().optional(),
  price: z.number().optional(),
  published: z.boolean().default(false),
});

export const registrationSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().optional(),
  company: z.string().optional(),
});

export type BookingInput = z.infer<typeof bookingSchema>;
export type StaffAvailabilityInput = z.infer<typeof staffAvailabilitySchema>;
export type AvailabilityBlockInput = z.infer<typeof availabilityBlockSchema>;
export type AppointmentUpdateInput = z.infer<typeof appointmentUpdateSchema>;
export type EventInput = z.infer<typeof eventSchema>;
export type RegistrationInput = z.infer<typeof registrationSchema>;
