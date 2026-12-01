/**
 * 8Star Talent Module – Phase 08
 * Recruitment, candidate management, applications, interviews.
 */

import {
  JobCategory, JobType, JobStatus, WorkMode, ExperienceLevel,
  ApplicationStatus, InterviewType, InterviewStatus,
} from "@prisma/client";

export const JOB_CATEGORY_LABELS: Record<JobCategory, string> = {
  CUSTOMER_SERVICE: "Customer Service Representative",
  SALES_REPRESENTATIVE: "Sales Representative",
  APPOINTMENT_SETTER: "Appointment Setter",
  VIRTUAL_ASSISTANT: "Virtual Assistant",
  TECHNICAL_SUPPORT: "Technical Support Agent",
  TEAM_LEADER: "Team Leader",
  QUALITY_ASSURANCE: "Quality Assurance Specialist",
  OPERATIONS_SUPERVISOR: "Operations Supervisor",
  WORKFORCE_MANAGEMENT: "Workforce Management Specialist",
  OTHER: "Other",
};

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  FULL_TIME: "Full Time",
  PART_TIME: "Part Time",
  CONTRACT: "Contract",
  INTERNSHIP: "Internship",
  REMOTE: "Remote",
};

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  PAUSED: "Paused",
  CLOSED: "Closed",
};

export const JOB_STATUS_COLORS: Record<JobStatus, string> = {
  DRAFT: "bg-gray-100 text-gray-600",
  PUBLISHED: "bg-green-100 text-green-700",
  PAUSED: "bg-amber-100 text-amber-700",
  CLOSED: "bg-red-100 text-red-700",
};

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  ON_SITE: "On-site",
  REMOTE: "Remote",
  HYBRID: "Hybrid",
};

export const EXPERIENCE_LEVEL_LABELS: Record<ExperienceLevel, string> = {
  ENTRY: "Entry Level",
  MID: "Mid Level",
  SENIOR: "Senior Level",
  LEAD: "Lead",
  MANAGER: "Manager",
};

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under Review",
  SHORTLISTED: "Shortlisted",
  INTERVIEW_SCHEDULED: "Interview Scheduled",
  ASSESSMENT: "Assessment",
  SELECTED: "Selected",
  OFFER_SENT: "Offer Sent",
  HIRED: "Hired",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
};

export const APPLICATION_STATUS_COLORS: Record<ApplicationStatus, string> = {
  SUBMITTED: "bg-blue-100 text-blue-700",
  UNDER_REVIEW: "bg-amber-100 text-amber-700",
  SHORTLISTED: "bg-purple-100 text-purple-700",
  INTERVIEW_SCHEDULED: "bg-indigo-100 text-indigo-700",
  ASSESSMENT: "bg-orange-100 text-orange-700",
  SELECTED: "bg-teal-100 text-teal-700",
  OFFER_SENT: "bg-cyan-100 text-cyan-700",
  HIRED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  WITHDRAWN: "bg-gray-100 text-gray-600",
};

export const INTERVIEW_TYPE_LABELS: Record<InterviewType, string> = {
  PHONE: "Phone Screen",
  VIDEO: "Video Interview",
  ON_SITE: "On-site Interview",
  PANEL: "Panel Interview",
  ASSESSMENT: "Skills Assessment",
};

export const INTERVIEW_STATUS_LABELS: Record<InterviewStatus, string> = {
  SCHEDULED: "Scheduled",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No Show",
};

export const INTERVIEW_STATUS_COLORS: Record<InterviewStatus, string> = {
  SCHEDULED: "bg-blue-100 text-blue-700",
  CONFIRMED: "bg-green-100 text-green-700",
  COMPLETED: "bg-purple-100 text-purple-700",
  CANCELLED: "bg-red-100 text-red-700",
  NO_SHOW: "bg-gray-100 text-gray-600",
};

/** Active pipeline statuses (not terminal) */
export const ACTIVE_STATUSES: ApplicationStatus[] = [
  "SUBMITTED", "UNDER_REVIEW", "SHORTLISTED",
  "INTERVIEW_SCHEDULED", "ASSESSMENT", "SELECTED", "OFFER_SENT",
];

/** Terminal statuses */
export const TERMINAL_STATUSES: ApplicationStatus[] = ["HIRED", "REJECTED", "WITHDRAWN"];

export async function generateJobRef(prisma: any, organizationId: string): Promise<string> {
  const count = await prisma.job.count({ where: { organizationId } });
  return `JOB-${String(count + 1).padStart(4, "0")}`;
}

export async function generateCandidateRef(prisma: any): Promise<string> {
  const count = await prisma.candidate.count();
  return `CAN-${String(count + 1).padStart(5, "0")}`;
}

export async function generateApplicationRef(prisma: any): Promise<string> {
  const count = await prisma.application.count();
  return `APP-${String(count + 1).padStart(5, "0")}`;
}

export function slugifyJob(title: string, ref: string): string {
  const base = title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();
  return `${base}-${ref.toLowerCase()}`;
}
