# TELECENTRIX – Development Roadmap & Phase Tracker

Platform: https://telecntrx.payroo.xyz  
Stack: Next.js 14 · TypeScript · PostgreSQL · Prisma · Tailwind · NextAuth  
Architecture: Modular monolith, multi-tenant capable, shared auth + DB

---

## Phase Status

| # | Phase | Status | Key Deliverables |
|---|-------|--------|-----------------|
| 00 | Project Foundation | ✅ Complete | Next.js scaffold, Prisma schema, design system, base layout |
| 01 | Authentication & Permissions | 🔲 Next | Register, roles, org management, protected routes |
| 02 | Corporate Website & CMS | 🔲 Pending | Public site, page editor, blog, services CMS |
| 03 | BPO Services Marketplace | 🔲 Pending | Service catalog, packages, service requests |
| 04 | CRM & Sales Pipeline | 🔲 Pending | Leads, pipeline board, proposals, contacts |
| 05 | Appointment Booking | 🔲 Pending | Calendar, availability, booking flow, reminders |
| 06 | Solar Client Portal | 🔲 Pending | Lead intake, project tracking, partner portal |
| 07 | Events Management | 🔲 Pending | Event creation, registration, QR tickets |
| 08 | 8Star Talent | 🔲 Pending | Job board, applications, recruitment pipeline |
| 09 | Employee Management | 🔲 Pending | Employee records, attendance, leave, onboarding |
| 10 | BPO Operations | 🔲 Pending | Campaigns, teams, agent management, scripts |
| 11 | Reports & Analytics | 🔲 Pending | Dashboards, KPIs, charts, exports |
| 12 | Notifications & Automation | 🔲 Pending | Email, push, in-app, workflow triggers |
| 13 | PWA & Android TWA | 🔲 Pending | Manifest, service worker, TWA config, offline |
| 14 | AI Assistant | 🔲 Pending | AI chat, smart suggestions, workflow automation |
| 15 | Security & Testing | 🔲 Pending | RBAC audit, rate limiting, E2E tests, pen test |
| 16 | Production Deployment | 🔲 Pending | VPS setup, CI/CD, SSL, monitoring, launch |

---

## Phase Details

### Phase 00 – Project Foundation ✅
**Completed:**
- Next.js 14 App Router + TypeScript
- Tailwind CSS with TELECENTRIX design tokens
- Prisma schema covering all 13 modules
- NextAuth JWT authentication base
- Sidebar + mobile nav + topbar layout
- Public homepage shell
- Login page
- PWA manifest
- Nginx + PM2 deployment configs
- Database seed (admin user + services)

**Files:**
- `prisma/schema.prisma` — master DB schema
- `src/lib/auth.ts` — NextAuth config
- `src/lib/prisma.ts` — DB client
- `src/components/layout/` — Sidebar, Topbar, MobileNav
- `src/app/home/page.tsx` — Public homepage
- `src/app/(auth)/login/page.tsx` — Login
- `deployment/` — Nginx, PM2, deploy script

---

### Phase 01 – Authentication & Permissions 🔲
**To Build:**
- [ ] Registration page (invite-only or open)
- [ ] Email verification flow
- [ ] Password reset (forgot/reset pages + API)
- [ ] Role-based access control (RBAC) middleware
- [ ] User management UI (admin: list, invite, edit, deactivate)
- [ ] Profile page (edit name, avatar, password)
- [ ] Organization/tenant settings
- [ ] Session management (active sessions, logout all)
- [ ] Audit log viewer

**Routes:**
- `/register` — Registration
- `/forgot-password` — Request reset
- `/reset-password` — Set new password
- `/dashboard/settings/profile` — User profile
- `/dashboard/settings/team` — Team management
- `/dashboard/settings/security` — Security settings
- `/api/users` — User CRUD
- `/api/auth/register` — Registration endpoint
- `/api/auth/reset-password` — Password reset

---

### Phase 02 – Corporate Website & CMS 🔲
**To Build:**
- [ ] Full public homepage (hero, services, about, stats, testimonials, contact)
- [ ] CMS admin: page editor (rich text / JSON blocks)
- [ ] Blog management (create, edit, publish posts)
- [ ] Services management (add/edit/reorder services)
- [ ] Contact form with email notification
- [ ] SEO metadata management per page
- [ ] Image upload for pages/blog

**Routes:**
- `/home` — Public homepage (enhance)
- `/home/about` — About page
- `/home/services` — Services listing
- `/home/blog` — Blog index
- `/home/blog/[slug]` — Blog post
- `/home/contact` — Contact page
- `/dashboard/cms` — CMS dashboard
- `/dashboard/cms/pages` — Page management
- `/dashboard/cms/blog` — Blog management
- `/dashboard/cms/services` — Services management

---

### Phase 03 – BPO Services Marketplace 🔲
**To Build:**
- [ ] Service catalog with categories and filtering
- [ ] Service detail pages with pricing tiers
- [ ] Service request / inquiry form
- [ ] Request management dashboard (admin)
- [ ] Service packages builder
- [ ] Client-facing service portal

**Routes:**
- `/home/services/[slug]` — Public service detail
- `/dashboard/services` — Service management
- `/dashboard/services/requests` — Incoming requests
- `/api/services` — Services CRUD
- `/api/services/requests` — Request handling

---

### Phase 04 – CRM & Sales Pipeline 🔲
**To Build:**
- [ ] Client list with search, filter, pagination
- [ ] Client detail page (contacts, notes, history, appointments)
- [ ] Kanban pipeline board (drag-and-drop stages)
- [ ] Lead creation and qualification
- [ ] Proposal builder and PDF export
- [ ] Contact management
- [ ] Notes and activity timeline
- [ ] Task management with assignments
- [ ] Import clients (CSV)

**Routes:**
- `/dashboard/crm` — CRM overview
- `/dashboard/crm/clients` — Client list
- `/dashboard/crm/clients/[id]` — Client detail
- `/dashboard/crm/pipeline` — Kanban board
- `/dashboard/crm/contacts` — Contacts
- `/dashboard/crm/proposals` — Proposals
- `/api/clients` — Client CRUD
- `/api/clients/[id]/notes` — Notes
- `/api/clients/[id]/contacts` — Contacts

---

### Phase 05 – Appointment Booking 🔲
**To Build:**
- [ ] Calendar view (month/week/day)
- [ ] Appointment creation with client linking
- [ ] Staff availability management
- [ ] Public booking page (shareable link)
- [ ] Appointment reminders (email)
- [ ] Reschedule and cancellation flow
- [ ] Meeting types configuration

**Routes:**
- `/dashboard/appointments` — Appointments list
- `/dashboard/appointments/calendar` — Calendar view
- `/dashboard/appointments/new` — New appointment
- `/book/[staffSlug]` — Public booking page
- `/api/appointments` — Appointments CRUD
- `/api/appointments/availability` — Availability slots

---

### Phase 06 – Solar Client Portal 🔲
**To Build:**
- [ ] Lead intake form (public-facing)
- [ ] Lead management dashboard
- [ ] Lead qualification pipeline
- [ ] Project tracking (post-sale)
- [ ] Partner portal (partner login, assigned leads)
- [ ] Proposal/quote generation
- [ ] Installation milestone tracking
- [ ] Client portal (view their project status)

**Routes:**
- `/solar` — Public solar landing page
- `/solar/quote` — Lead intake form
- `/dashboard/solar` — Solar dashboard
- `/dashboard/solar/leads` — Lead management
- `/dashboard/solar/projects` — Active projects
- `/dashboard/solar/partners` — Partner management
- `/api/solar/leads` — Lead CRUD
- `/api/solar/projects` — Project CRUD

---

### Phase 07 – Events Management 🔲
**To Build:**
- [ ] Event creation with rich details
- [ ] Public event listing page
- [ ] Event registration form
- [ ] QR code ticket generation
- [ ] Attendee management (check-in)
- [ ] Event archive
- [ ] Email confirmation on registration

**Routes:**
- `/home/events` — Public events listing
- `/home/events/[slug]` — Event detail + registration
- `/dashboard/events` — Events management
- `/dashboard/events/new` — Create event
- `/dashboard/events/[id]` — Event detail + attendees
- `/api/events` — Events CRUD
- `/api/events/[id]/register` — Registration
- `/api/events/[id]/checkin` — QR check-in

---

### Phase 08 – 8Star Talent 🔲
**To Build:**
- [ ] Public careers page
- [ ] Job listing with filters (type, department, location)
- [ ] Job detail page with apply form
- [ ] Resume/CV upload
- [ ] Application tracking board (Kanban)
- [ ] Applicant detail page
- [ ] Interview scheduling integration
- [ ] Offer letter generation

**Routes:**
- `/careers` — Public careers page
- `/careers/[slug]` — Job detail + apply
- `/dashboard/jobs` — Jobs management
- `/dashboard/jobs/new` — Post a job
- `/dashboard/jobs/[id]` — Job detail + applications
- `/dashboard/jobs/[id]/applications` — Application board
- `/api/jobs` — Jobs CRUD
- `/api/jobs/[id]/apply` — Submit application

---

### Phase 09 – Employee Management 🔲
**To Build:**
- [ ] Employee directory with search
- [ ] Employee profile (personal, employment, documents)
- [ ] Onboarding checklist
- [ ] Attendance tracking (clock in/out)
- [ ] Leave request and approval workflow
- [ ] Department and position management
- [ ] Employee self-service portal
- [ ] Payroll summary view

**Routes:**
- `/dashboard/employees` — Employee directory
- `/dashboard/employees/[id]` — Employee profile
- `/dashboard/employees/attendance` — Attendance log
- `/dashboard/employees/leaves` — Leave management
- `/api/employees` — Employee CRUD
- `/api/employees/[id]/attendance` — Attendance
- `/api/employees/[id]/leaves` — Leave requests

---

### Phase 10 – BPO Operations 🔲
**To Build:**
- [ ] Campaign creation wizard
- [ ] Campaign dashboard (live metrics)
- [ ] Agent assignment and team management
- [ ] Script builder and management
- [ ] Call log and disposition tracking
- [ ] Quality assurance (QA) scoring
- [ ] Campaign performance reports
- [ ] Dialer integration hooks

**Routes:**
- `/dashboard/campaigns` — Campaign list
- `/dashboard/campaigns/new` — Create campaign
- `/dashboard/campaigns/[id]` — Campaign detail
- `/dashboard/campaigns/[id]/agents` — Agent management
- `/dashboard/campaigns/[id]/scripts` — Script management
- `/api/campaigns` — Campaign CRUD
- `/api/campaigns/[id]/metrics` — Live metrics

---

### Phase 11 – Reports & Analytics 🔲
**To Build:**
- [ ] Executive dashboard (KPI overview)
- [ ] CRM analytics (pipeline, conversion, revenue)
- [ ] BPO operations metrics (calls, AHT, CSAT)
- [ ] Solar pipeline analytics
- [ ] Recruitment funnel analytics
- [ ] Employee workforce analytics
- [ ] Custom date range filtering
- [ ] Export to CSV/PDF
- [ ] Recharts-based visualizations

**Routes:**
- `/dashboard/analytics` — Analytics hub
- `/dashboard/analytics/crm` — CRM reports
- `/dashboard/analytics/campaigns` — BPO reports
- `/dashboard/analytics/solar` — Solar reports
- `/dashboard/analytics/workforce` — HR reports
- `/api/analytics/[module]` — Analytics data endpoints

---

### Phase 12 – Notifications & Automation 🔲
**To Build:**
- [ ] In-app notification center
- [ ] Email notifications (appointment reminders, lead alerts, etc.)
- [ ] Push notifications (PWA)
- [ ] Notification preferences per user
- [ ] Workflow triggers (e.g., lead status change → email)
- [ ] Scheduled jobs (daily digest, reminders)
- [ ] Webhook support for integrations

**Files:**
- `src/lib/email/` — Email templates + sender
- `src/lib/notifications.ts` — Notification service
- `src/app/api/notifications/` — Notification API
- `src/components/layout/notification-center.tsx`

---

### Phase 13 – PWA & Android TWA 🔲
**To Build:**
- [ ] Complete PWA manifest
- [ ] Service worker (offline support, caching)
- [ ] App install prompt
- [ ] Push notification subscription
- [ ] Android TWA configuration (Bubblewrap)
- [ ] App icons (all sizes)
- [ ] Splash screens
- [ ] Offline fallback page

**Files:**
- `public/manifest.json` — Enhanced manifest
- `public/sw.js` — Service worker
- `public/offline.html` — Offline page
- `twa/` — Android TWA project config

---

### Phase 14 – AI Assistant 🔲
**To Build:**
- [ ] AI chat widget (floating, dashboard-wide)
- [ ] Context-aware responses (knows user's data)
- [ ] Smart lead scoring suggestions
- [ ] Email draft generation
- [ ] Meeting summary generation
- [ ] Campaign script suggestions
- [ ] Natural language search across platform
- [ ] OpenAI / AWS Bedrock integration

**Routes:**
- `/dashboard/ai` — AI assistant page
- `/api/ai/chat` — Chat completions
- `/api/ai/suggest` — Smart suggestions

---

### Phase 15 – Security & Testing 🔲
**To Build:**
- [ ] RBAC audit — verify all routes are protected
- [ ] Rate limiting on all API routes
- [ ] Input sanitization and validation (Zod)
- [ ] CSRF protection
- [ ] SQL injection prevention audit
- [ ] E2E tests (Playwright)
- [ ] Unit tests (Jest/Vitest)
- [ ] Load testing
- [ ] Security headers audit
- [ ] Dependency vulnerability scan

---

### Phase 16 – Production Deployment 🔲
**To Build:**
- [ ] Ubuntu VPS provisioning script
- [ ] PostgreSQL production setup
- [ ] Environment variable management
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Nginx final config with SSL
- [ ] PM2 cluster setup
- [ ] Database backup automation
- [ ] Uptime monitoring (UptimeRobot / Better Uptime)
- [ ] Error tracking (Sentry)
- [ ] Log management
- [ ] DNS configuration for telecntrx.payroo.xyz

---

## Shared Infrastructure (used across all phases)

### Database
- Single PostgreSQL database, multi-tenant via `tenantId`
- Prisma ORM with type-safe queries
- Migrations managed via `prisma migrate`

### Authentication
- NextAuth.js JWT sessions
- Single sign-on across all modules
- Role-based route protection via middleware

### API Pattern
All API routes follow:
```
GET    /api/[resource]          → list
POST   /api/[resource]          → create
GET    /api/[resource]/[id]     → get one
PATCH  /api/[resource]/[id]     → update
DELETE /api/[resource]/[id]     → delete
```

### Component Pattern
- Server Components for data fetching (default)
- Client Components only for interactivity (`"use client"`)
- Shared UI in `src/components/ui/`
- Module-specific in `src/components/modules/[module]/`

### Validation
- Zod schemas in `src/lib/validations/[module].ts`
- Used in both API routes and forms

### Server Actions
- In `src/lib/actions/[module].ts`
- Used for form submissions where appropriate

---

## Design Conventions

```
Page layout:
  <div className="space-y-6">
    <div className="page-header">
      <h1 className="page-title">Module Name</h1>
      <p className="page-subtitle">Description</p>
    </div>
    {/* content */}
  </div>

Stat cards:    <StatCard />
Data tables:   <DataTable />
Empty states:  <EmptyState />
Loading:       <Skeleton /> or loading.tsx
Errors:        error.tsx
```

---

*Last updated: Phase 00 complete. Phase 01 ready to build.*
