# TELECENTRIX – Project Architecture

## Overview

TELECENTRIX is a modular monolithic web application built on Next.js 14 App Router. All modules share one database, one authentication system, and one design system. The architecture is designed to be extracted into microservices if scale demands it.

## Architecture Pattern

```
Modular Monolith
├── Shared Core (auth, db, rbac, utils)
├── Module: CMS
├── Module: CRM
├── Module: Appointments
├── Module: Events
├── Module: Solar Portal
├── Module: 8Star Talent
├── Module: Employees
├── Module: BPO Campaigns
├── Module: Analytics
├── Module: Notifications
└── Module: AI Assistant
```

## Directory Structure

```
telecentrix/
├── prisma/
│   ├── schema.prisma          # Master database schema
│   └── seed.ts                # Database seed
├── src/
│   ├── app/
│   │   ├── (auth)/            # Login, register, password reset
│   │   ├── (dashboard)/       # All protected dashboard routes
│   │   │   ├── dashboard/     # Main dashboard
│   │   │   ├── crm/           # CRM module
│   │   │   ├── appointments/  # Scheduling module
│   │   │   ├── events/        # Events module
│   │   │   ├── solar/         # Solar portal
│   │   │   ├── jobs/          # 8Star Talent
│   │   │   ├── employees/     # Workforce management
│   │   │   ├── campaigns/     # BPO operations
│   │   │   ├── analytics/     # Reports & analytics
│   │   │   ├── cms/           # Content management
│   │   │   └── settings/      # Platform settings
│   │   ├── api/               # API route handlers
│   │   ├── home/              # Public marketing website
│   │   ├── careers/           # Public careers page
│   │   └── solar/             # Public solar lead intake
│   ├── components/
│   │   ├── ui/                # Base UI primitives
│   │   ├── layout/            # Sidebar, topbar, mobile nav
│   │   ├── shared/            # Reusable cross-module components
│   │   └── modules/           # Module-specific components
│   ├── lib/
│   │   ├── prisma.ts          # Database client singleton
│   │   ├── auth.ts            # NextAuth configuration
│   │   ├── session.ts         # Session helpers
│   │   ├── rbac.ts            # Role-based access control
│   │   ├── api.ts             # API response helpers
│   │   ├── utils.ts           # Utility functions
│   │   ├── validations/       # Zod schemas per module
│   │   ├── actions/           # Server actions per module
│   │   └── email/             # Email service
│   ├── hooks/                 # Custom React hooks
│   ├── store/                 # Zustand state stores
│   └── types/                 # TypeScript declarations
├── public/
│   ├── icons/                 # PWA icons
│   ├── manifest.json          # PWA manifest
│   └── sw.js                  # Service worker
├── deployment/
│   ├── nginx.conf             # Nginx configuration
│   ├── ecosystem.config.js    # PM2 configuration
│   └── deploy.sh              # Deployment script
└── docs/                      # Documentation
```

## Data Flow

```
Browser Request
  → Next.js Middleware (auth check + RBAC)
  → Route Handler / Server Component
  → Session validation (getSession / requirePermission)
  → Prisma query (always scoped to organizationId)
  → Response
```

## API Pattern

All API routes follow REST conventions:

```
GET    /api/[resource]           → paginated list
POST   /api/[resource]           → create
GET    /api/[resource]/[id]      → single record
PATCH  /api/[resource]/[id]      → update
DELETE /api/[resource]/[id]      → delete
```

Every API route:
1. Calls `getApiSession()` — returns null if unauthenticated
2. Checks permission with `can(role, permission)`
3. Scopes all queries to `organizationId` from session
4. Validates input with Zod
5. Returns consistent JSON via `apiSuccess()` / `apiError()`

## Multi-Tenancy

Data isolation is enforced at the query level. Every model that contains business data has an `organizationId` field. All queries include `where: { organizationId }` from the authenticated session. This is enforced in API routes, not just middleware.

## Background Jobs

BullMQ queues (Phase 12+):
- `email-queue` — transactional emails
- `notification-queue` — push notifications
- `reminder-queue` — appointment/event reminders
- `report-queue` — scheduled report generation

## Caching

Redis is used for:
- Rate limiting counters
- Session data (optional)
- Background job queues (BullMQ)
- API response caching for analytics

## File Storage

Documents and uploads are stored in S3-compatible storage. File URLs are stored in the database. Private documents are served through signed URLs via API routes, never directly exposed.
