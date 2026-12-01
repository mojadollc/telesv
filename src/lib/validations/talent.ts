import { z } from "zod";

export const jobSchema = z.object({
  title: z.string().min(3).max(200),
  category: z.enum(["CUSTOMER_SERVICE","SALES_REPRESENTATIVE","APPOINTMENT_SETTER","VIRTUAL_ASSISTANT","TECHNICAL_SUPPORT","TEAM_LEADER","QUALITY_ASSURANCE","OPERATIONS_SUPERVISOR","WORKFORCE_MANAGEMENT","OTHER"]),
  department: z.string().optional(),
  location: z.string().optional(),
  workMode: z.enum(["ON_SITE","REMOTE","HYBRID"]).default("ON_SITE"),
  type: z.enum(["FULL_TIME","PART_TIME","CONTRACT","INTERNSHIP","REMOTE"]).default("FULL_TIME"),
  experienceLevel: z.enum(["ENTRY","MID","SENIOR","LEAD","MANAGER"]).default("MID"),
  description: z.string().min(10),
  requirements: z.array(z.string()).default([]),
  responsibilities: z.array(z.string()).default([]),
  benefits: z.array(z.string()).default([]),
  skills: z.array(z.string()).default([]),
  salaryMin: z.number().positive().optional().nullable(),
  salaryMax: z.number().positive().optional().nullable(),
  salaryCurrency: z.string().default("USD"),
  headcount: z.number().int().positive().default(1),
  closingDate: z.string().datetime().optional().nullable(),
  published: z.boolean().default(false),
});

export const jobUpdateSchema = jobSchema.partial().extend({
  status: z.enum(["DRAFT","PUBLISHED","PAUSED","CLOSED"]).optional(),
});

export const applicationSchema = z.object({
  jobId: z.string().min(1),
  // Candidate info
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email(),
  phone: z.string().optional(),
  location: z.string().optional(),
  currentTitle: z.string().optional(),
  currentCompany: z.string().optional(),
  experienceYears: z.number().int().min(0).max(50).optional(),
  skills: z.array(z.string()).default([]),
  education: z.array(z.object({
    degree: z.string(),
    institution: z.string(),
    year: z.number().optional(),
  })).default([]),
  languages: z.array(z.string()).default([]),
  linkedinUrl: z.string().url().optional().or(z.literal("")),
  portfolioUrl: z.string().url().optional().or(z.literal("")),
  summary: z.string().optional(),
  coverLetter: z.string().optional(),
  // Resume
  resumeUrl: z.string().url().optional().or(z.literal("")),
  resumeName: z.string().optional(),
  resumeSize: z.number().optional(),
  // Consent
  consentGiven: z.literal(true, { errorMap: () => ({ message: "You must consent to data processing to apply." }) }),
});

export const applicationStatusSchema = z.object({
  status: z.enum(["SUBMITTED","UNDER_REVIEW","SHORTLISTED","INTERVIEW_SCHEDULED","ASSESSMENT","SELECTED","OFFER_SENT","HIRED","REJECTED","WITHDRAWN"]),
  assignedToId: z.string().optional().nullable(),
  score: z.number().int().min(1).max(10).optional().nullable(),
});

export const candidateNoteSchema = z.object({
  content: z.string().min(1),
  applicationId: z.string().optional(),
  private: z.boolean().default(true),
});

export const interviewSchema = z.object({
  applicationId: z.string().min(1),
  type: z.enum(["PHONE","VIDEO","ON_SITE","PANEL","ASSESSMENT"]),
  scheduledAt: z.string().datetime(),
  durationMins: z.number().int().positive().default(60),
  location: z.string().optional(),
  meetingUrl: z.string().url().optional().or(z.literal("")),
  interviewers: z.array(z.string()).default([]),
  notes: z.string().optional(),
});

export const interviewUpdateSchema = z.object({
  status: z.enum(["SCHEDULED","CONFIRMED","COMPLETED","CANCELLED","NO_SHOW"]).optional(),
  outcome: z.enum(["PASS","FAIL","HOLD"]).optional().nullable(),
  outcomeNotes: z.string().optional(),
  scheduledAt: z.string().datetime().optional(),
  meetingUrl: z.string().url().optional().or(z.literal("")),
  notes: z.string().optional(),
});

export const announcementSchema = z.object({
  title: z.string().min(3).max(200),
  body: z.string().min(10),
  jobId: z.string().optional().nullable(),
  published: z.boolean().default(false),
});
