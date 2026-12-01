import { EmployeeStatus, EmploymentType, OnboardingStep, TrainingStatus, DocCategory } from "@prisma/client";

export const EMPLOYEE_STATUS_LABELS: Record<EmployeeStatus, string> = {
  APPLICANT: "Applicant",
  PRE_EMPLOYMENT: "Pre-Employment",
  ONBOARDING: "Onboarding",
  ACTIVE: "Active",
  PROBATIONARY: "Probationary",
  ON_LEAVE: "On Leave",
  RESIGNED: "Resigned",
  TERMINATED: "Terminated",
};

export const EMPLOYEE_STATUS_COLORS: Record<EmployeeStatus, string> = {
  APPLICANT: "bg-gray-100 text-gray-700",
  PRE_EMPLOYMENT: "bg-yellow-100 text-yellow-700",
  ONBOARDING: "bg-blue-100 text-blue-700",
  ACTIVE: "bg-green-100 text-green-700",
  PROBATIONARY: "bg-orange-100 text-orange-700",
  ON_LEAVE: "bg-purple-100 text-purple-700",
  RESIGNED: "bg-red-100 text-red-700",
  TERMINATED: "bg-red-200 text-red-800",
};

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  FULL_TIME: "Full Time",
  PART_TIME: "Part Time",
  CONTRACT: "Contract",
  CASUAL: "Casual",
  INTERNSHIP: "Internship",
};

export const ONBOARDING_STEP_LABELS: Record<OnboardingStep, string> = {
  OFFER_ACCEPTED: "Offer Accepted",
  RECORD_CREATED: "Record Created",
  DOCUMENTS_COLLECTED: "Documents Collected",
  ORIENTATION: "Orientation",
  TRAINING: "Training",
  TEAM_ASSIGNED: "Team Assigned",
  ACTIVE: "Active",
};

export const ONBOARDING_STEPS_ORDERED: OnboardingStep[] = [
  "OFFER_ACCEPTED",
  "RECORD_CREATED",
  "DOCUMENTS_COLLECTED",
  "ORIENTATION",
  "TRAINING",
  "TEAM_ASSIGNED",
  "ACTIVE",
];

export const TRAINING_STATUS_LABELS: Record<TrainingStatus, string> = {
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  EXPIRED: "Expired",
  WAIVED: "Waived",
};

export const DOC_CATEGORY_LABELS: Record<DocCategory, string> = {
  CONTRACT: "Contract",
  ID_DOCUMENT: "ID Document",
  TAX_FORM: "Tax Form",
  CERTIFICATE: "Certificate",
  MEDICAL: "Medical",
  POLICY_ACKNOWLEDGEMENT: "Policy Acknowledgement",
  TRAINING: "Training",
  GENERAL: "General",
};

export function generateEmpRef(seq: number): string {
  return `EMP-${String(seq).padStart(4, "0")}`;
}

export function getOnboardingProgress(step: OnboardingStep): number {
  const idx = ONBOARDING_STEPS_ORDERED.indexOf(step);
  return Math.round(((idx + 1) / ONBOARDING_STEPS_ORDERED.length) * 100);
}

export const DEFAULT_ONBOARDING_TASKS: { title: string; step: OnboardingStep; required: boolean }[] = [
  { title: "Sign employment contract", step: "OFFER_ACCEPTED", required: true },
  { title: "Complete pre-employment background check", step: "PRE_EMPLOYMENT" as any, required: true },
  { title: "Submit government ID", step: "DOCUMENTS_COLLECTED", required: true },
  { title: "Submit tax form", step: "DOCUMENTS_COLLECTED", required: true },
  { title: "Submit bank account details", step: "DOCUMENTS_COLLECTED", required: true },
  { title: "Complete company orientation", step: "ORIENTATION", required: true },
  { title: "Review and sign company policies", step: "ORIENTATION", required: true },
  { title: "Complete induction training", step: "TRAINING", required: true },
  { title: "Complete system access setup", step: "TRAINING", required: false },
  { title: "Meet team and manager", step: "TEAM_ASSIGNED", required: true },
];
