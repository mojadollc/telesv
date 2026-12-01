/**
 * CRM Module – Phase 04
 * Lead management, pipeline, proposals, quotations.
 */

import { LeadStatus, LeadSource, Priority, UserRole } from "@prisma/client";

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  NEW_INQUIRY: "New Inquiry",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
  APPOINTMENT_SCHEDULED: "Appointment Scheduled",
  MEETING_COMPLETED: "Meeting Completed",
  PROPOSAL_SENT: "Proposal Sent",
  NEGOTIATION: "Negotiation",
  WON: "Won",
  LOST: "Lost",
};

export const LEAD_STATUS_COLORS: Record<LeadStatus, string> = {
  NEW_INQUIRY: "bg-blue-100 text-blue-700",
  CONTACTED: "bg-cyan-100 text-cyan-700",
  QUALIFIED: "bg-purple-100 text-purple-700",
  APPOINTMENT_SCHEDULED: "bg-indigo-100 text-indigo-700",
  MEETING_COMPLETED: "bg-teal-100 text-teal-700",
  PROPOSAL_SENT: "bg-orange-100 text-orange-700",
  NEGOTIATION: "bg-amber-100 text-amber-700",
  WON: "bg-green-100 text-green-700",
  LOST: "bg-red-100 text-red-700",
};

export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  WEBSITE: "Corporate Website",
  SERVICES_MARKETPLACE: "Services Marketplace",
  FACEBOOK: "Facebook",
  SOCIAL_MEDIA: "Social Media",
  REFERRAL: "Referral",
  EVENTS: "Events",
  MANUAL: "Manual Entry",
  OTHER: "Other",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  LOW: "bg-gray-100 text-gray-600",
  MEDIUM: "bg-blue-100 text-blue-600",
  HIGH: "bg-orange-100 text-orange-600",
  URGENT: "bg-red-100 text-red-700",
};

export const PIPELINE_STAGES: LeadStatus[] = [
  "NEW_INQUIRY",
  "CONTACTED",
  "QUALIFIED",
  "APPOINTMENT_SCHEDULED",
  "MEETING_COMPLETED",
  "PROPOSAL_SENT",
  "NEGOTIATION",
  "WON",
  "LOST",
];

export const ACTIVE_PIPELINE_STAGES: LeadStatus[] = [
  "NEW_INQUIRY",
  "CONTACTED",
  "QUALIFIED",
  "APPOINTMENT_SCHEDULED",
  "MEETING_COMPLETED",
  "PROPOSAL_SENT",
  "NEGOTIATION",
];

export const INDUSTRIES = [
  "E-commerce", "Financial Services", "Healthcare", "Insurance",
  "Legal", "Logistics", "Manufacturing", "Marketing & Advertising",
  "Real Estate", "Retail", "SaaS / Technology", "Telecommunications",
  "Travel & Hospitality", "Education", "Government", "Other",
];

/** Build a Prisma where clause scoped to the user's role */
export function buildLeadScope(
  organizationId: string,
  userId: string,
  role: UserRole,
  extra: Record<string, any> = {}
) {
  const isManager =
    role === "SUPER_ADMIN" ||
    role === "ADMIN" ||
    role === "BDM";

  return {
    organizationId,
    ...(isManager ? {} : { assignedToId: userId }),
    ...extra,
  };
}

/** Generate next lead reference number */
export async function generateLeadRef(prisma: any, organizationId: string): Promise<string> {
  const count = await prisma.lead.count({ where: { organizationId } });
  return `LEAD-${String(count + 1).padStart(4, "0")}`;
}
