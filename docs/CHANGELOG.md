# CHANGELOG

All notable changes to TELECENTRIX are documented here.

---

## [Phase 01] – Authentication & Organization Management
**Date:** 2024  
**Status:** ✅ Complete — 54/54 tests passing

### Added
- **Registration** — full registration flow with password strength validation, invite token support, auto sign-in
- **Forgot/Reset Password** — secure token-based reset (1-hour expiry), email enumeration prevention
- **Email Verification** — token-based verification (24-hour expiry), resend with rate limiting
- **Accept Invite** — public page showing org/role preview, routes to register or login
- **Profile Settings** — edit name, phone, title, department; email verification banner with resend
- **Security Settings** — change password with strength indicator; MFA architecture placeholder
- **Team Management** — list users, invite modal, edit role/status, pending invitations list
- **Organization Settings** — edit org name, email, phone, logo (admin-only)
- **API: /api/auth/register** — POST, rate-limited (5/hour), bcrypt hash, verification email
- **API: /api/auth/forgot-password** — POST, rate-limited (5/15min), email enumeration safe
- **API: /api/auth/reset-password** — POST, token validation, invalidates previous tokens
- **API: /api/auth/verify-email** — GET, token validation, marks emailVerified
- **API: /api/auth/resend-verification** — POST, rate-limited (3/hour)
- **API: /api/users/me** — GET profile, PATCH update
- **API: /api/users/me/password** — POST change password
- **API: /api/users/me/avatar** — POST set, DELETE remove
- **API: /api/users** — GET paginated list (users:read)
- **API: /api/users/[id]** — GET, PATCH, DELETE with privilege escalation prevention
- **API: /api/invitations** — GET list, POST send (users:invite)
- **API: /api/invitations/accept** — GET validate token (public)
- **API: /api/organizations** — GET details, PATCH update (org:read/update)
- **Email: mailer.ts** — sendVerificationEmail, sendPasswordResetEmail, sendInvitationEmail
- **Rate limiter: rate-limit.ts** — in-memory sliding window, Redis-ready interface
- **Schema: OrganizationMember** — multi-org membership model
- **Schema: Invitation** — token, role, expiry, acceptedAt, revokedAt
- **Tests: auth.test.ts** — 21 validation schema tests
- **Tests: rbac.test.ts** — 23 RBAC permission and hierarchy tests

### Changed
- `prisma/schema.prisma` — added OrganizationMember, Invitation; linked sentInvitations to User
- `src/lib/validations/auth.ts` — complete rewrite with all Phase 01 schemas
- `src/lib/rbac.ts` — exported ROLE_LEVEL constant
- `src/middleware.ts` — added verify-email, accept-invite, new API auth routes to PUBLIC_PATHS
- `src/app/(auth)/login/page.tsx` — ACCOUNT_LOCKED error message
- `src/app/(dashboard)/settings/page.tsx` — redirect to /profile
- `src/components/layout/sidebar.tsx` — settings link points to /profile
- `package.json` — removed non-existent next-rate-limit, upgraded nodemailer to ^7.0.0
- `tests/unit/utils.test.ts` — fixed getInitials single-name test

---

## [Phase 00] – Project Foundation
**Status:** ✅ Complete

### Added
- Next.js 14 App Router project with TypeScript, Tailwind CSS, shadcn/ui
- PostgreSQL + Prisma ORM schema (30+ models)
- NextAuth.js with JWT, account lockout, audit logging
- RBAC engine with 16 roles and 50+ permissions
- Environment validation (Zod), structured logger, health-check API
- Logo component, full UI library (Button, Card, Input, Badge, Avatar, Select, Dialog, Tabs, Switch, Toast)
- Shared components: StatCard, EmptyState, Skeleton, Pagination, SearchInput, PageHeader, ComingSoon
- Dashboard layout with permission-filtered sidebar
- Public homepage, auth layout, login page
- Database seed (org, admin, 5 demo users, 4 categories, 6 services)
- ESLint, Vitest, Playwright configs
- Deployment: nginx.conf, PM2 ecosystem, deploy.sh
- Full documentation suite (9 docs)
