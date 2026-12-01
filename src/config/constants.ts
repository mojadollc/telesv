// ─────────────────────────────────────────
// Application-wide constants
// ─────────────────────────────────────────

export const APP = {
  name: "TELECENTRIX",
  tagline: "Connecting Businesses. Empowering People.",
  description: "BPO · Business Solutions · Client Partnerships · Talent",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "https://telecntrx.payroo.xyz",
  domain: "telecntrx.payroo.xyz",
  email: "admin@telecntrx.payroo.xyz",
  version: "1.0.0",
} as const;

export const BRAND = {
  primary: "#102B50",
  secondary: "#2475C5",
  accent: "#55A9E8",
  background: "#F5F8FC",
  white: "#FFFFFF",
} as const;

export const PAGINATION = {
  defaultPageSize: 20,
  maxPageSize: 100,
} as const;

export const AUTH = {
  maxLoginAttempts: 5,
  lockoutMinutes: 15,
  sessionMaxAgeHours: 8,
  passwordResetExpiryHours: 1,
  verificationExpiryHours: 24,
} as const;

export const UPLOAD = {
  maxFileSizeMB: 10,
  allowedMimeTypes: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "text/plain",
    "text/csv",
  ],
} as const;

export const ROUTES = {
  home: "/home",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  dashboard: "/dashboard",
  careers: "/careers",
  solar: "/solar",
} as const;
