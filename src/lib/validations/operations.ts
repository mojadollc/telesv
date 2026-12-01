import { z } from "zod";

export const campaignSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().optional(),
  objectives: z.string().optional(),
  type: z.enum(["INBOUND", "OUTBOUND", "BLENDED", "CHAT", "EMAIL", "SOCIAL_MEDIA"]),
  status: z.enum(["SETUP", "ACTIVE", "PAUSED", "COMPLETED", "CANCELLED"]).default("SETUP"),
  clientOrgId: z.string().optional(),
  clientName: z.string().optional(),
  serviceId: z.string().optional(),
  serviceName: z.string().optional(),
  managerId: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  complianceNote: z.string().optional(),
  dataRetentionDays: z.number().min(1).max(3650).default(90),
});

export const campaignUpdateSchema = campaignSchema.partial();

export const campaignStatusSchema = z.object({
  status: z.enum(["SETUP", "ACTIVE", "PAUSED", "COMPLETED", "CANCELLED"]),
});

export const campaignTargetSchema = z.object({
  metricKey: z.string().min(1),
  targetValue: z.number().min(0),
  period: z.enum(["DAILY", "WEEKLY", "MONTHLY", "CAMPAIGN"]).default("DAILY"),
});

export const campaignDocumentSchema = z.object({
  name: z.string().min(1).max(200),
  category: z.enum(["SCRIPT", "SOP", "BRIEF", "REPORT", "GENERAL"]).default("GENERAL"),
  url: z.string().url(),
  size: z.number().optional(),
  mimeType: z.string().optional(),
});

export const opsTeamSchema = z.object({
  campaignId: z.string().optional(),
  name: z.string().min(2).max(100),
  code: z.string().min(2).max(20).toUpperCase(),
  description: z.string().optional(),
  leaderId: z.string().optional(),
  capacity: z.number().min(1).max(500).default(10),
  status: z.enum(["ACTIVE", "INACTIVE", "DISBANDED"]).default("ACTIVE"),
});

export const teamMemberSchema = z.object({
  agentId: z.string().min(1),
  role: z.enum(["AGENT", "SENIOR_AGENT", "TEAM_LEADER"]).default("AGENT"),
});

export const agentProfileSchema = z.object({
  employeeId: z.string().optional(),
  userId: z.string().optional(),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email(),
  phone: z.string().optional(),
  status: z.enum(["AVAILABLE", "ON_CALL", "IN_BREAK", "OFFLINE", "TRAINING", "SUSPENDED"]).default("AVAILABLE"),
  supervisorId: z.string().optional(),
  skills: z.array(z.string()).default([]),
  trainingStatus: z.enum(["PENDING", "IN_PROGRESS", "CERTIFIED"]).default("PENDING"),
  notes: z.string().optional(),
});

export const agentStatusSchema = z.object({
  status: z.enum(["AVAILABLE", "ON_CALL", "IN_BREAK", "OFFLINE", "TRAINING", "SUSPENDED"]),
});

export const campaignAgentSchema = z.object({
  agentId: z.string().min(1),
  role: z.enum(["AGENT", "SENIOR_AGENT", "TEAM_LEADER", "SUPERVISOR"]).default("AGENT"),
});

export const activityTypeSchema = z.object({
  campaignId: z.string().optional(),
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(50).toUpperCase(),
  description: z.string().optional(),
  metricKey: z.string().optional(),
  requiresOutcome: z.boolean().default(false),
  active: z.boolean().default(true),
  sortOrder: z.number().default(0),
});

export const agentActivitySchema = z.object({
  campaignId: z.string().min(1),
  activityTypeId: z.string().min(1),
  recordedAt: z.string().optional(),
  durationMins: z.number().min(0).optional(),
  outcome: z.string().optional(),
  notes: z.string().optional(),
  refId: z.string().optional(),
  refType: z.enum(["LEAD", "APPOINTMENT", "SUPPORT_TICKET"]).optional(),
});

export const qaReviewSchema = z.object({
  campaignId: z.string().min(1),
  agentId: z.string().min(1),
  activityRef: z.string().optional(),
  score: z.number().min(1).max(100),
  criteria: z.array(z.object({
    name: z.string(),
    score: z.number(),
    maxScore: z.number(),
    notes: z.string().optional(),
  })),
  feedback: z.string().optional(),
});

export const escalationSchema = z.object({
  campaignId: z.string().min(1),
  subject: z.string().min(1).max(200),
  description: z.string().min(1),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
});

export const escalationUpdateSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]),
  assignedToId: z.string().optional(),
  resolution: z.string().optional(),
});

export const reportFilterSchema = z.object({
  campaignId: z.string().optional(),
  teamId: z.string().optional(),
  agentId: z.string().optional(),
  activityTypeId: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  period: z.enum(["DAILY", "WEEKLY", "MONTHLY"]).default("DAILY"),
});
