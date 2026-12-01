import { UserRole } from "@prisma/client";

export type Permission =
  // Users
  | "users:read" | "users:create" | "users:update" | "users:delete" | "users:invite"
  // Organization
  | "org:read" | "org:update" | "org:manage"
  // CRM – Leads
  | "leads:read" | "leads:create" | "leads:update" | "leads:delete" | "leads:assign" | "leads:convert"
  // CRM – Clients & Contacts
  | "clients:read" | "clients:create" | "clients:update" | "clients:delete"
  | "contacts:read" | "contacts:create" | "contacts:update" | "contacts:delete"
  // CRM – Proposals & Quotations
  | "proposals:read" | "proposals:create" | "proposals:update" | "proposals:delete"
  | "quotations:read" | "quotations:create" | "quotations:update" | "quotations:delete"
  // Appointments
  | "appointments:read" | "appointments:create" | "appointments:update" | "appointments:delete"
  // Events
  | "events:read" | "events:create" | "events:update" | "events:delete" | "events:checkin"
  // Solar
  | "solar:read" | "solar:create" | "solar:update" | "solar:assign"
  // Jobs & Recruitment
  | "jobs:read" | "jobs:create" | "jobs:update" | "jobs:delete"
  | "applications:read" | "applications:update"
  // Employees
  | "employees:read" | "employees:create" | "employees:update" | "employees:delete"
  | "hr:confidential"
  | "departments:manage"
  | "onboarding:manage"
  | "attendance:read" | "attendance:manage"
  | "leaves:read" | "leaves:approve"
  // Campaigns & Operations
  | "campaigns:read" | "campaigns:create" | "campaigns:update" | "campaigns:delete"
  | "teams:manage"
  | "agents:read" | "agents:manage"
  | "ops:activity"       // record own activities
  | "ops:activity:all"   // view all agent activities
  | "ops:qa"             // create/view QA reviews
  | "ops:escalate"       // raise escalations
  | "ops:reports"        // generate ops reports
  // Analytics
  | "analytics:read" | "analytics:export"
  // Services Marketplace
  | "services:read" | "services:create" | "services:update" | "services:delete"
  | "inquiries:read" | "inquiries:update"
  // CMS
  | "cms:read" | "cms:create" | "cms:update" | "cms:delete" | "cms:publish"
  // Documents
  | "documents:read" | "documents:upload" | "documents:delete"
  // AI Assistant
  | "ai:use" | "ai:manage"
  // System
  | "audit:read" | "settings:read" | "settings:update" | "system:admin";

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  SUPER_ADMIN: [
    "users:read", "users:create", "users:update", "users:delete", "users:invite",
    "org:read", "org:update", "org:manage",
    "leads:read", "leads:create", "leads:update", "leads:delete", "leads:assign", "leads:convert",
    "clients:read", "clients:create", "clients:update", "clients:delete",
    "contacts:read", "contacts:create", "contacts:update", "contacts:delete",
    "proposals:read", "proposals:create", "proposals:update", "proposals:delete",
    "quotations:read", "quotations:create", "quotations:update", "quotations:delete",
    "appointments:read", "appointments:create", "appointments:update", "appointments:delete",
    "events:read", "events:create", "events:update", "events:delete", "events:checkin",
    "solar:read", "solar:create", "solar:update", "solar:assign",
    "jobs:read", "jobs:create", "jobs:update", "jobs:delete",
    "applications:read", "applications:update",
    "employees:read", "employees:create", "employees:update", "employees:delete",
    "hr:confidential", "departments:manage", "onboarding:manage",
    "attendance:read", "attendance:manage",
    "leaves:read", "leaves:approve",
    "campaigns:read", "campaigns:create", "campaigns:update", "campaigns:delete",
    "teams:manage", "agents:read", "agents:manage",
    "ops:activity", "ops:activity:all", "ops:qa", "ops:escalate", "ops:reports",
    "analytics:read", "analytics:export",
    "services:read", "services:create", "services:update", "services:delete",
    "inquiries:read", "inquiries:update",
    "cms:read", "cms:create", "cms:update", "cms:delete", "cms:publish",
    "documents:read", "documents:upload", "documents:delete",
    "audit:read", "settings:read", "settings:update", "system:admin",
    "ai:use", "ai:manage",
  ],

  ADMIN: [
    "users:read", "users:create", "users:update", "users:invite",
    "org:read", "org:update",
    "leads:read", "leads:create", "leads:update", "leads:delete", "leads:assign", "leads:convert",
    "clients:read", "clients:create", "clients:update", "clients:delete",
    "contacts:read", "contacts:create", "contacts:update", "contacts:delete",
    "proposals:read", "proposals:create", "proposals:update", "proposals:delete",
    "quotations:read", "quotations:create", "quotations:update", "quotations:delete",
    "appointments:read", "appointments:create", "appointments:update", "appointments:delete",
    "events:read", "events:create", "events:update", "events:delete", "events:checkin",
    "solar:read", "solar:create", "solar:update", "solar:assign",
    "jobs:read", "jobs:create", "jobs:update", "jobs:delete",
    "applications:read", "applications:update",
    "employees:read", "employees:create", "employees:update", "employees:delete",
    "hr:confidential", "departments:manage", "onboarding:manage",
    "attendance:read", "attendance:manage",
    "leaves:read", "leaves:approve",
    "campaigns:read", "campaigns:create", "campaigns:update", "campaigns:delete",
    "teams:manage", "agents:read", "agents:manage",
    "ops:activity", "ops:activity:all", "ops:qa", "ops:escalate", "ops:reports",
    "analytics:read", "analytics:export",
    "services:read", "services:create", "services:update", "services:delete",
    "inquiries:read", "inquiries:update",
    "cms:read", "cms:create", "cms:update", "cms:delete", "cms:publish",
    "documents:read", "documents:upload", "documents:delete",
    "audit:read", "settings:read", "settings:update",
    "ai:use", "ai:manage",
  ],

  BDM: [
    "leads:read", "leads:create", "leads:update", "leads:assign", "leads:convert",
    "clients:read", "clients:create", "clients:update",
    "contacts:read", "contacts:create", "contacts:update",
    "proposals:read", "proposals:create", "proposals:update",
    "quotations:read", "quotations:create", "quotations:update",
    "appointments:read", "appointments:create", "appointments:update",
    "solar:read", "solar:create", "solar:update",
    "services:read", "services:create", "services:update",
    "inquiries:read", "inquiries:update",
    "analytics:read",
    "documents:read", "documents:upload",
    "settings:read",
    "ai:use",
  ],

  SALES_REP: [
    "leads:read", "leads:create", "leads:update",
    "clients:read", "clients:create", "clients:update",
    "contacts:read", "contacts:create", "contacts:update",
    "proposals:read", "proposals:create",
    "quotations:read", "quotations:create",
    "appointments:read", "appointments:create", "appointments:update",
    "solar:read", "solar:create",
    "services:read",
    "inquiries:read", "inquiries:update",
    "documents:read", "documents:upload",
    "settings:read",
    "ai:use",
  ],

  CLIENT_ADMIN: [
    "clients:read",
    "contacts:read", "contacts:create", "contacts:update",
    "appointments:read", "appointments:create",
    "documents:read",
    "settings:read",
    "ai:use",
  ],

  CLIENT_MEMBER: [
    "clients:read",
    "appointments:read",
    "documents:read",
    "settings:read",
    "ai:use",
  ],

  PARTNER_ADMIN: [
    "clients:read",
    "solar:read", "solar:create", "solar:update",
    "appointments:read", "appointments:create",
    "documents:read", "documents:upload",
    "settings:read",
    "ai:use",
  ],

  PARTNER_MEMBER: [
    "solar:read",
    "appointments:read",
    "documents:read",
    "settings:read",
    "ai:use",
  ],

  EVENT_MANAGER: [
    "events:read", "events:create", "events:update", "events:delete", "events:checkin",
    "analytics:read",
    "documents:read", "documents:upload",
    "settings:read",
    "ai:use",
  ],

  TALENT_ADMIN: [
    "jobs:read", "jobs:create", "jobs:update", "jobs:delete",
    "applications:read", "applications:update",
    "employees:read", "employees:create", "employees:update",
    "onboarding:manage",
    "analytics:read",
    "documents:read", "documents:upload",
    "settings:read",
    "ai:use",
  ],

  RECRUITER: [
    "jobs:read", "jobs:create", "jobs:update",
    "applications:read", "applications:update",
    "employees:read",
    "documents:read", "documents:upload",
    "settings:read",
    "ai:use",
  ],

  HR_MANAGER: [
    "employees:read", "employees:create", "employees:update", "employees:delete",
    "hr:confidential", "departments:manage", "onboarding:manage",
    "attendance:read", "attendance:manage",
    "leaves:read", "leaves:approve",
    "analytics:read",
    "documents:read", "documents:upload",
    "settings:read",
    "ai:use",
  ],

  OPS_MANAGER: [
    "campaigns:read", "campaigns:create", "campaigns:update", "campaigns:delete",
    "teams:manage", "agents:read", "agents:manage",
    "ops:activity", "ops:activity:all", "ops:qa", "ops:escalate", "ops:reports",
    "employees:read",
    "attendance:read",
    "analytics:read", "analytics:export",
    "documents:read", "documents:upload",
    "settings:read",
    "ai:use",
  ],

  OPS_SUPERVISOR: [
    "campaigns:read", "campaigns:update",
    "teams:manage", "agents:read", "agents:manage",
    "ops:activity", "ops:activity:all", "ops:qa", "ops:escalate", "ops:reports",
    "attendance:read",
    "analytics:read",
    "documents:read",
    "settings:read",
    "ai:use",
  ],

  TEAM_LEADER: [
    "campaigns:read",
    "agents:read",
    "ops:activity", "ops:activity:all", "ops:escalate",
    "attendance:read",
    "analytics:read",
    "documents:read",
    "settings:read",
    "ai:use",
  ],

  AGENT: [
    "campaigns:read",
    "appointments:read",
    "ops:activity", "ops:escalate",
    "documents:read",
    "settings:read",
    "ai:use",
  ],
};

export function can(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function canAll(role: UserRole, permissions: Permission[]): boolean {
  return permissions.every((p) => can(role, p));
}

export function canAny(role: UserRole, permissions: Permission[]): boolean {
  return permissions.some((p) => can(role, p));
}

export function getPermissions(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export const ROLE_LEVEL: Record<UserRole, number> = {
  SUPER_ADMIN: 100,
  ADMIN: 90,
  BDM: 70,
  OPS_MANAGER: 70,
  HR_MANAGER: 70,
  TALENT_ADMIN: 70,
  EVENT_MANAGER: 65,
  SALES_REP: 60,
  RECRUITER: 60,
  OPS_SUPERVISOR: 55,
  TEAM_LEADER: 50,
  CLIENT_ADMIN: 40,
  PARTNER_ADMIN: 40,
  CLIENT_MEMBER: 20,
  PARTNER_MEMBER: 20,
  AGENT: 10,
};

export function isAtLeast(role: UserRole, minRole: UserRole): boolean {
  return (ROLE_LEVEL[role] ?? 0) >= (ROLE_LEVEL[minRole] ?? 0);
}

export function isAdmin(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export function isStaff(role: UserRole): boolean {
  return ROLE_LEVEL[role] >= ROLE_LEVEL.AGENT && ROLE_LEVEL[role] <= ROLE_LEVEL.OPS_MANAGER;
}

export function isClientOrPartner(role: UserRole): boolean {
  return ["CLIENT_ADMIN", "CLIENT_MEMBER", "PARTNER_ADMIN", "PARTNER_MEMBER"].includes(role);
}

export const ROUTE_PERMISSIONS: Record<string, Permission[]> = {
  "/dashboard/settings/team": ["users:read"],
  "/dashboard/settings/security": ["settings:read"],
  "/dashboard/analytics": ["analytics:read"],
  "/dashboard/ai": ["ai:use"],
  "/dashboard/cms": ["cms:read"],
  "/dashboard/campaigns": ["campaigns:read"],
  "/dashboard/employees": ["employees:read"],
  "/dashboard/jobs": ["jobs:read"],
  "/dashboard/solar": ["solar:read"],
  "/dashboard/events": ["events:read"],
  "/dashboard/crm": ["leads:read"],
  "/dashboard/appointments": ["appointments:read"],
  "/dashboard/services": ["services:read"],
};
