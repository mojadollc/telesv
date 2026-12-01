/**
 * Auth Module
 * Handles user authentication, session management, password reset and MFA.
 * Built on NextAuth.js with JWT strategy.
 *
 * Key files:
 *   src/lib/auth.ts          — NextAuth configuration
 *   src/lib/session.ts       — Session helpers
 *   src/lib/rbac.ts          — Permission engine
 *   src/app/(auth)/          — Login, register, password reset pages
 *   src/app/api/auth/        — NextAuth API routes
 *   src/lib/validations/auth.ts — Zod schemas
 */

export * from "@/lib/auth";
export * from "@/lib/session";
export * from "@/lib/rbac";
