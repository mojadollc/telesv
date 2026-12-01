// All notification event types across the platform.
// Single source of truth — used by dispatcher, preferences UI, and admin settings.

export const NOTIFICATION_EVENTS = {
  // CRM
  LEAD_NEW_INQUIRY:       { label: "New Inquiry",              category: "CRM" },
  LEAD_ASSIGNED:          { label: "Lead Assigned",            category: "CRM" },
  LEAD_FOLLOW_UP_DUE:     { label: "Follow-up Due",            category: "CRM" },
  LEAD_PROPOSAL_SENT:     { label: "Proposal Sent",            category: "CRM" },
  LEAD_CONVERTED:         { label: "Deal Converted",           category: "CRM" },
  // Bookings
  BOOKING_SUBMITTED:      { label: "Booking Submitted",        category: "BOOKINGS" },
  BOOKING_CONFIRMED:      { label: "Booking Confirmed",        category: "BOOKINGS" },
  BOOKING_RESCHEDULED:    { label: "Booking Rescheduled",      category: "BOOKINGS" },
  BOOKING_CANCELLED:      { label: "Booking Cancelled",        category: "BOOKINGS" },
  BOOKING_REMINDER:       { label: "Appointment Reminder",     category: "BOOKINGS" },
  BOOKING_NO_SHOW:        { label: "Missed Appointment",       category: "BOOKINGS" },
  // Clients / Portal
  CLIENT_INVITATION:      { label: "Client Invitation",        category: "CLIENTS" },
  PROJECT_UPDATE:         { label: "Project Update",           category: "CLIENTS" },
  DOCUMENT_SHARED:        { label: "Document Shared",          category: "CLIENTS" },
  SUPPORT_REQUEST_NEW:    { label: "New Support Request",      category: "CLIENTS" },
  SUPPORT_REQUEST_UPDATE: { label: "Support Request Update",   category: "CLIENTS" },
  // Events
  EVENT_REGISTRATION:     { label: "Registration Confirmed",   category: "EVENTS" },
  EVENT_REMINDER:         { label: "Event Reminder",           category: "EVENTS" },
  EVENT_UPDATE:           { label: "Event Update",             category: "EVENTS" },
  EVENT_CANCELLED:        { label: "Event Cancelled",          category: "EVENTS" },
  // Recruitment
  APPLICATION_RECEIVED:   { label: "Application Received",     category: "RECRUITMENT" },
  APPLICATION_STATUS:     { label: "Application Status Update",category: "RECRUITMENT" },
  INTERVIEW_INVITATION:   { label: "Interview Invitation",     category: "RECRUITMENT" },
  OFFER_ISSUED:           { label: "Offer Issued",             category: "RECRUITMENT" },
  // Operations
  CAMPAIGN_ASSIGNED:      { label: "Campaign Assigned",        category: "OPERATIONS" },
  AGENT_ASSIGNED:         { label: "Agent Assigned",           category: "OPERATIONS" },
  TASK_ASSIGNED:          { label: "Task Assigned",            category: "OPERATIONS" },
  ESCALATION_CREATED:     { label: "Escalation Created",       category: "OPERATIONS" },
} as const;

export type NotificationEventType = keyof typeof NOTIFICATION_EVENTS;

export const ALL_EVENT_TYPES = Object.keys(NOTIFICATION_EVENTS) as NotificationEventType[];

export const NOTIFICATION_CATEGORIES = [
  "CRM", "BOOKINGS", "CLIENTS", "EVENTS", "RECRUITMENT", "OPERATIONS",
] as const;

export type NotificationCategory = typeof NOTIFICATION_CATEGORIES[number];
