# Phase 01 – Authentication & Permissions
# TELECENTRIX Development Prompt

## Context
You are building Phase 01 of the TELECENTRIX platform.
- Stack: Next.js 14 App Router, TypeScript, Prisma, PostgreSQL, NextAuth.js, Tailwind CSS
- Design: Primary #102B50, Secondary #2475C5, Accent #55A9E8, Background #F5F8FC, Font: Inter
- All routes under `/dashboard/*` are protected. Auth pages are under `/(auth)/`.
- Prisma schema is already defined in `prisma/schema.prisma`
- Base UI components exist in `src/components/ui/`
- Shared components: `PageHeader`, `EmptyState`, `Skeleton`, `StatCard` in `src/components/shared/`

## Phase 01 Tasks

### 1. Registration Page (`/register`)
- Form: name, email, password, confirm password
- Zod validation using `src/lib/validations/auth.ts` registerSchema
- POST to `/api/auth/register`
- On success → redirect to `/login` with success message

### 2. API: Register (`/api/auth/register`)
- Validate input with Zod
- Check email uniqueness
- Hash password with bcrypt (12 rounds)
- Create user in default tenant (tenantId from env or first tenant)
- Return 201 on success

### 3. Forgot Password (`/forgot-password`)
- Email input form
- POST to `/api/auth/forgot-password`
- Generate token, store in VerificationToken table
- Send reset email (use `src/lib/email/`)

### 4. Reset Password (`/reset-password?token=xxx`)
- New password + confirm form
- Validate token from VerificationToken table
- Update user password, delete token

### 5. Email Service (`src/lib/email/index.ts`)
- Nodemailer setup using SMTP env vars
- `sendPasswordReset(email, token)` function
- `sendWelcome(email, name)` function
- HTML email templates (branded TELECENTRIX style)

### 6. User Management (`/dashboard/settings/team`)
- Table: list all users in tenant (name, email, role, status, last login)
- Actions: invite user, edit role, deactivate/activate
- Invite: sends welcome email with temp password
- Role selector: ADMIN, MANAGER, STAFF, AGENT

### 7. Profile Page (`/dashboard/settings/profile`)
- Edit: name, phone, title, department
- Change password section
- Avatar upload (base64 or URL for now)
- Save via PATCH `/api/users/[id]`

### 8. Security Settings (`/dashboard/settings/security`)
- Active sessions list (from Session table)
- Revoke individual sessions
- "Logout all devices" button
- Audit log: last 20 activity entries for current user

### 9. RBAC Middleware Enhancement
- Update `src/middleware.ts` to check roles for admin-only routes
- `/dashboard/settings/team` → ADMIN+ only
- `/dashboard/analytics` → MANAGER+ only
- Return 403 page for insufficient permissions

### 10. API Routes
- `GET/POST /api/users` — list users, create/invite user
- `GET/PATCH/DELETE /api/users/[id]` — get, update, deactivate user
- `POST /api/auth/register` — public registration
- `POST /api/auth/forgot-password` — request reset
- `POST /api/auth/reset-password` — confirm reset

## Completion Requirements
- [ ] User can register with email/password
- [ ] User can log in and is redirected to dashboard
- [ ] User can reset password via email
- [ ] Admin can invite, edit and deactivate team members
- [ ] User can update their profile
- [ ] Role-based route protection works
- [ ] All forms have validation and error states
- [ ] All API routes return consistent JSON (use `src/lib/api.ts` helpers)
