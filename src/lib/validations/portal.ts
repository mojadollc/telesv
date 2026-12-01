import { z } from "zod";

export const projectSchema = z.object({
  name: z.string().min(1, "Project name required"),
  description: z.string().optional(),
  projectManagerId: z.string().optional(),
  serviceId: z.string().optional(),
  status: z.enum(["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "CANCELLED"]).default("PLANNING"),
  progress: z.number().min(0).max(100).default(0),
  startDate: z.string().optional(),
  targetDate: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export const projectUpdateSchema = z.object({
  title: z.string().min(1, "Title required"),
  body: z.string().min(1, "Body required"),
  visibleToClient: z.boolean().default(true),
});

export const milestoneSchema = z.object({
  title: z.string().min(1, "Title required"),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  sortOrder: z.number().default(0),
});

export const supportRequestSchema = z.object({
  subject: z.string().min(1, "Subject required"),
  body: z.string().min(1, "Description required"),
  category: z.enum(["GENERAL", "BILLING", "TECHNICAL", "SERVICE_REQUEST", "COMPLAINT", "OTHER"]).default("GENERAL"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
});

export const supportReplySchema = z.object({
  body: z.string().min(1, "Reply required"),
  internal: z.boolean().default(false),
});

export const portalDocumentSchema = z.object({
  name: z.string().min(1, "Name required"),
  category: z.string().default("GENERAL"),
  url: z.string().min(1, "URL required"),
  size: z.number().optional(),
  mimeType: z.string().optional(),
  version: z.string().optional(),
  description: z.string().optional(),
  projectId: z.string().optional(),
});

export const communicationLogSchema = z.object({
  channel: z.enum(["EMAIL", "CALL", "MEETING", "NOTE"]).default("NOTE"),
  subject: z.string().optional(),
  body: z.string().min(1, "Content required"),
  internal: z.boolean().default(false),
});

export const serviceAssignmentSchema = z.object({
  serviceId: z.string().min(1, "Service required"),
  serviceName: z.string().min(1, "Service name required"),
  status: z.string().default("ACTIVE"),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  notes: z.string().optional(),
});

export const portalOrgSchema = z.object({
  name: z.string().min(1, "Name required"),
  slug: z.string().min(1, "Slug required").regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and hyphens only"),
  portalType: z.enum(["CLIENT", "PARTNER"]),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  website: z.string().optional(),
  plan: z.enum(["STARTER", "PROFESSIONAL", "ENTERPRISE"]).default("STARTER"),
});

export type ProjectInput = z.infer<typeof projectSchema>;
export type SupportRequestInput = z.infer<typeof supportRequestSchema>;
export type PortalDocumentInput = z.infer<typeof portalDocumentSchema>;
