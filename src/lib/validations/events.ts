import { z } from "zod";

export const eventSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().optional(),
  bannerImage: z.string().url().optional().or(z.literal("")),
  category: z.enum(["CONFERENCE", "WORKSHOP", "WEBINAR", "NETWORKING", "TRAINING", "SEMINAR", "PRODUCT_LAUNCH", "SOCIAL", "OTHER"]),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  timezone: z.string().default("UTC"),
  venue: z.string().optional(),
  address: z.any().optional(),
  onlineMeetingUrl: z.string().url().optional().or(z.literal("")),
  organizerName: z.string().optional(),
  organizerEmail: z.string().email().optional().or(z.literal("")),
  maxCapacity: z.number().int().positive().optional().nullable(),
  registrationDeadline: z.string().datetime().optional().nullable(),
  registrationOpen: z.boolean().default(true),
  visibility: z.enum(["PUBLIC", "REGISTERED_USERS", "SELECTED_ORGS", "INVITATION_ONLY"]).default("PUBLIC"),
  allowedOrgIds: z.array(z.string()).default([]),
  price: z.number().min(0).default(0),
  published: z.boolean().default(false),
  certificatesEnabled: z.boolean().default(false),
  certificateTemplate: z.string().optional(),
});

export const eventUpdateSchema = eventSchema.partial().extend({
  status: z.enum(["DRAFT", "PUBLISHED", "ONGOING", "COMPLETED", "CANCELLED"]).optional(),
});

export const registrationSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().optional(),
  company: z.string().optional(),
  jobTitle: z.string().optional(),
  notes: z.string().optional(),
});

export const registrationUpdateSchema = z.object({
  status: z.enum(["REGISTERED", "CONFIRMED", "WAITLISTED", "CANCELLED", "ATTENDED", "NO_SHOW"]),
  notes: z.string().optional(),
});

export const checkinSchema = z.object({
  qrPayload: z.string().min(1),
  allowReEntry: z.boolean().default(false),
});

export const speakerSchema = z.object({
  name: z.string().min(2).max(100),
  title: z.string().optional(),
  company: z.string().optional(),
  bio: z.string().optional(),
  avatar: z.string().url().optional().or(z.literal("")),
  sortOrder: z.number().int().default(0),
});

export const sponsorSchema = z.object({
  name: z.string().min(2).max(100),
  logo: z.string().url().optional().or(z.literal("")),
  website: z.string().url().optional().or(z.literal("")),
  tier: z.enum(["PLATINUM", "GOLD", "SILVER", "BRONZE", "GENERAL"]).default("GENERAL"),
  sortOrder: z.number().int().default(0),
});

export const galleryItemSchema = z.object({
  url: z.string().url(),
  type: z.enum(["IMAGE", "VIDEO"]).default("IMAGE"),
  caption: z.string().optional(),
  sortOrder: z.number().int().default(0),
});
