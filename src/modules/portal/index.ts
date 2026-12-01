/**
 * Portal Module – Phase 06
 * Client & Partner portal. Reusable for any org onboarded as CLIENT or PARTNER.
 */

import { ProjectStatus, SupportStatus, SupportCategory, PortalOrgType, UserRole } from "@prisma/client";

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  PLANNING: "Planning",
  ACTIVE: "Active",
  ON_HOLD: "On Hold",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const PROJECT_STATUS_COLORS: Record<ProjectStatus, string> = {
  PLANNING: "bg-blue-100 text-blue-700",
  ACTIVE: "bg-green-100 text-green-700",
  ON_HOLD: "bg-amber-100 text-amber-700",
  COMPLETED: "bg-teal-100 text-teal-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export const SUPPORT_STATUS_LABELS: Record<SupportStatus, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  WAITING_CLIENT: "Waiting on Client",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

export const SUPPORT_STATUS_COLORS: Record<SupportStatus, string> = {
  OPEN: "bg-red-100 text-red-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  WAITING_CLIENT: "bg-amber-100 text-amber-700",
  RESOLVED: "bg-green-100 text-green-700",
  CLOSED: "bg-gray-100 text-gray-600",
};

export const SUPPORT_CATEGORY_LABELS: Record<SupportCategory, string> = {
  GENERAL: "General Enquiry",
  BILLING: "Billing",
  TECHNICAL: "Technical",
  SERVICE_REQUEST: "Service Request",
  COMPLAINT: "Complaint",
  OTHER: "Other",
};

export const PORTAL_ORG_TYPE_LABELS: Record<PortalOrgType, string> = {
  CLIENT: "Client",
  PARTNER: "Partner",
};

export const DOCUMENT_CATEGORIES = [
  { value: "CONTRACT", label: "Contract" },
  { value: "AGREEMENT", label: "Agreement" },
  { value: "PROPOSAL", label: "Proposal" },
  { value: "REPORT", label: "Report" },
  { value: "INVOICE", label: "Invoice" },
  { value: "GENERAL", label: "General" },
];

export const COMMUNICATION_CHANNELS = [
  { value: "EMAIL", label: "Email" },
  { value: "CALL", label: "Phone Call" },
  { value: "MEETING", label: "Meeting" },
  { value: "NOTE", label: "Internal Note" },
];

/** Roles that belong to a portal org (client or partner) */
export const PORTAL_ROLES: UserRole[] = [
  "CLIENT_ADMIN", "CLIENT_MEMBER", "PARTNER_ADMIN", "PARTNER_MEMBER",
];

export function isPortalUser(role: UserRole): boolean {
  return PORTAL_ROLES.includes(role);
}

export function isPortalAdmin(role: UserRole): boolean {
  return role === "CLIENT_ADMIN" || role === "PARTNER_ADMIN";
}

/** Generate next project reference */
export async function generateProjectRef(prisma: any, organizationId: string): Promise<string> {
  const count = await prisma.project.count({ where: { organizationId } });
  return `PRJ-${String(count + 1).padStart(4, "0")}`;
}

/** Generate next support request reference */
export async function generateSupportRef(prisma: any, organizationId: string): Promise<string> {
  const count = await prisma.supportRequest.count({ where: { organizationId } });
  return `SUP-${String(count + 1).padStart(4, "0")}`;
}
