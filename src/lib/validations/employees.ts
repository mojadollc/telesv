import { z } from "zod";

export const departmentSchema = z.object({
  name: z.string().min(2).max(100),
  code: z.string().min(2).max(20).toUpperCase(),
  description: z.string().optional(),
  managerId: z.string().optional(),
  active: z.boolean().default(true),
});

export const positionSchema = z.object({
  departmentId: z.string().min(1),
  title: z.string().min(2).max(100),
  code: z.string().min(2).max(20).toUpperCase(),
  description: z.string().optional(),
  level: z.enum(["STAFF", "SENIOR", "LEAD", "MANAGER", "DIRECTOR"]).default("STAFF"),
  active: z.boolean().default(true),
});

export const employeeSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email(),
  phone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.enum(["MALE", "FEMALE", "OTHER", "PREFER_NOT_TO_SAY"]).optional(),
  nationality: z.string().optional(),
  address: z.object({
    street: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    postcode: z.string().optional(),
    country: z.string().optional(),
  }).optional(),
  departmentId: z.string().optional(),
  positionId: z.string().optional(),
  managerId: z.string().optional(),
  teamId: z.string().optional(),
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "CASUAL", "INTERNSHIP"]).default("FULL_TIME"),
  workMode: z.enum(["ON_SITE", "REMOTE", "HYBRID"]).default("ON_SITE"),
  startDate: z.string().optional(),
  probationEnd: z.string().optional(),
  status: z.enum(["APPLICANT", "PRE_EMPLOYMENT", "ONBOARDING", "ACTIVE", "PROBATIONARY", "ON_LEAVE", "RESIGNED", "TERMINATED"]).default("ONBOARDING"),
  applicationId: z.string().optional(),
});

export const employeeUpdateSchema = employeeSchema.partial();

export const employeeStatusSchema = z.object({
  status: z.enum(["APPLICANT", "PRE_EMPLOYMENT", "ONBOARDING", "ACTIVE", "PROBATIONARY", "ON_LEAVE", "RESIGNED", "TERMINATED"]),
  reason: z.string().optional(),
});

export const employeeConfidentialSchema = z.object({
  taxId: z.string().optional(),
  bankAccount: z.object({
    bsb: z.string().optional(),
    account: z.string().optional(),
    name: z.string().optional(),
  }).optional(),
});

export const employeeDocumentSchema = z.object({
  name: z.string().min(1).max(200),
  category: z.enum(["CONTRACT", "ID_DOCUMENT", "TAX_FORM", "CERTIFICATE", "MEDICAL", "POLICY_ACKNOWLEDGEMENT", "TRAINING", "GENERAL"]).default("GENERAL"),
  url: z.string().url(),
  size: z.number().optional(),
  mimeType: z.string().optional(),
  expiryDate: z.string().optional(),
  confidential: z.boolean().default(false),
  notes: z.string().optional(),
});

export const onboardingTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  step: z.enum(["OFFER_ACCEPTED", "RECORD_CREATED", "DOCUMENTS_COLLECTED", "ORIENTATION", "TRAINING", "TEAM_ASSIGNED", "ACTIVE"]),
  required: z.boolean().default(true),
  dueDate: z.string().optional(),
  sortOrder: z.number().default(0),
});

export const onboardingTaskCompleteSchema = z.object({
  completed: z.boolean(),
});

export const trainingRecordSchema = z.object({
  title: z.string().min(1).max(200),
  provider: z.string().optional(),
  category: z.enum(["INDUCTION", "COMPLIANCE", "SKILLS", "LEADERSHIP", "GENERAL"]).default("GENERAL"),
  startDate: z.string().optional(),
  completedAt: z.string().optional(),
  expiryDate: z.string().optional(),
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED", "EXPIRED", "WAIVED"]).default("PENDING"),
  score: z.number().min(0).max(100).optional(),
  certificateUrl: z.string().url().optional(),
  notes: z.string().optional(),
});

export const employeeSkillSchema = z.object({
  skill: z.string().min(1).max(100),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]).default("INTERMEDIATE"),
  verified: z.boolean().default(false),
});

export const emergencyContactSchema = z.object({
  name: z.string().min(1).max(100),
  relationship: z.string().min(1).max(50),
  phone: z.string().min(1),
  email: z.string().email().optional(),
  primary: z.boolean().default(false),
});

export const leaveSchema = z.object({
  type: z.enum(["ANNUAL", "SICK", "PERSONAL", "MATERNITY", "PATERNITY", "UNPAID"]),
  startDate: z.string(),
  endDate: z.string(),
  days: z.number().min(1),
  reason: z.string().optional(),
});

export const leaveStatusSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED", "CANCELLED"]),
});

export const announcementSchema = z.object({
  title: z.string().min(1).max(200),
  body: z.string().min(1),
  audience: z.string().default("ALL"),
  pinned: z.boolean().default(false),
  published: z.boolean().default(false),
  expiresAt: z.string().optional(),
});

export const onboardingStepSchema = z.object({
  step: z.enum(["OFFER_ACCEPTED", "RECORD_CREATED", "DOCUMENTS_COLLECTED", "ORIENTATION", "TRAINING", "TEAM_ASSIGNED", "ACTIVE"]),
});
