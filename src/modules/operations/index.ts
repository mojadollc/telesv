import { CampaignStatus, CampaignType, AgentStatus, OpsTeamStatus, EscalationStatus } from "@prisma/client";

export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  SETUP: "Setup",
  ACTIVE: "Active",
  PAUSED: "Paused",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const CAMPAIGN_STATUS_COLORS: Record<CampaignStatus, string> = {
  SETUP: "bg-gray-100 text-gray-700",
  ACTIVE: "bg-green-100 text-green-700",
  PAUSED: "bg-yellow-100 text-yellow-700",
  COMPLETED: "bg-blue-100 text-blue-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export const CAMPAIGN_TYPE_LABELS: Record<CampaignType, string> = {
  INBOUND: "Inbound",
  OUTBOUND: "Outbound",
  BLENDED: "Blended",
  CHAT: "Chat",
  EMAIL: "Email",
  SOCIAL_MEDIA: "Social Media",
};

export const AGENT_STATUS_LABELS: Record<AgentStatus, string> = {
  AVAILABLE: "Available",
  ON_CALL: "On Call",
  IN_BREAK: "On Break",
  OFFLINE: "Offline",
  TRAINING: "Training",
  SUSPENDED: "Suspended",
};

export const AGENT_STATUS_COLORS: Record<AgentStatus, string> = {
  AVAILABLE: "bg-green-100 text-green-700",
  ON_CALL: "bg-blue-100 text-blue-700",
  IN_BREAK: "bg-yellow-100 text-yellow-700",
  OFFLINE: "bg-gray-100 text-gray-600",
  TRAINING: "bg-purple-100 text-purple-700",
  SUSPENDED: "bg-red-100 text-red-700",
};

export const TEAM_STATUS_LABELS: Record<OpsTeamStatus, string> = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  DISBANDED: "Disbanded",
};

export const ESCALATION_STATUS_LABELS: Record<EscalationStatus, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

export const ESCALATION_STATUS_COLORS: Record<EscalationStatus, string> = {
  OPEN: "bg-red-100 text-red-700",
  IN_PROGRESS: "bg-yellow-100 text-yellow-700",
  RESOLVED: "bg-green-100 text-green-700",
  CLOSED: "bg-gray-100 text-gray-600",
};

export const METRIC_KEYS = [
  { key: "CALLS_HANDLED", label: "Calls Handled" },
  { key: "CALLS_COMPLETED", label: "Calls Completed" },
  { key: "QUALIFIED_LEADS", label: "Qualified Leads" },
  { key: "APPOINTMENTS_BOOKED", label: "Appointments Booked" },
  { key: "SALES_CONVERSIONS", label: "Sales Conversions" },
  { key: "TASKS_COMPLETED", label: "Tasks Completed" },
  { key: "ESCALATIONS_RAISED", label: "Escalations Raised" },
  { key: "FOLLOW_UPS", label: "Follow-ups" },
] as const;

export const DEFAULT_ACTIVITY_TYPES = [
  { name: "Call Handled", code: "CALL_HANDLED", metricKey: "CALLS_HANDLED", requiresOutcome: true },
  { name: "Call Completed", code: "CALL_COMPLETED", metricKey: "CALLS_COMPLETED", requiresOutcome: false },
  { name: "Qualified Lead", code: "QUALIFIED_LEAD", metricKey: "QUALIFIED_LEADS", requiresOutcome: false },
  { name: "Appointment Booked", code: "APPOINTMENT_BOOKED", metricKey: "APPOINTMENTS_BOOKED", requiresOutcome: false },
  { name: "Sale Converted", code: "SALE_CONVERTED", metricKey: "SALES_CONVERSIONS", requiresOutcome: false },
  { name: "Task Completed", code: "TASK_COMPLETED", metricKey: "TASKS_COMPLETED", requiresOutcome: false },
  { name: "Follow-up Logged", code: "FOLLOW_UP", metricKey: "FOLLOW_UPS", requiresOutcome: false },
  { name: "Customer Support Interaction", code: "SUPPORT_INTERACTION", metricKey: null, requiresOutcome: true },
];

export const CALL_OUTCOMES = ["CONNECTED", "NO_ANSWER", "VOICEMAIL", "BUSY", "WRONG_NUMBER", "CALLBACK_REQUESTED"];

export function generateCampaignRef(seq: number): string {
  return `CAM-${String(seq).padStart(4, "0")}`;
}

export function generateAgentRef(seq: number): string {
  return `AGT-${String(seq).padStart(4, "0")}`;
}
