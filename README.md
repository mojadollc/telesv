# TELECENTRIX Platform

**Connecting Businesses. Empowering People.**

BPO · Business Solutions · Client Partnerships · Talent

**Live:** https://telecntrx.payroo.xyz

---

## Overview

TELECENTRIX is a complete, production-ready BPO business ecosystem. All modules share one authentication system, one database and one design system.

### Platform Modules

| Module | Route | Status |
|--------|-------|--------|
| Corporate Website & CMS | `/home`, `/dashboard/cms` | Phase 02 |
| BPO Services Marketplace | `/dashboard/services` | Phase 03 |
| CRM & Sales Pipeline | `/dashboard/crm` | Phase 04 |
| Appointment Booking | `/dashboard/appointments` | Phase 05 |
| Solar Client Portal | `/dashboard/solar` | Phase 06 |
| Events Management | `/dashboard/events` | Phase 07 |
| 8Star Talent | `/dashboard/jobs`, `/careers` | Phase 08 |
| Employee Management | `/dashboard/employees` | Phase 09 |
| BPO Campaign Operations | `/dashboard/campaigns` | Phase 10 |
| Reports & Analytics | `/dashboard/analytics` | Phase 11 |
| Notifications & Automation | — | Phase 12 |
| PWA & Android TWA | `public/manifest.json` | Phase 13 |
| AI Business Assistant | `/dashboard/ai` | Phase 14 |
| Security & Testing | — | Phase 15 |
| Production Deployment | — | Phase 16 |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 App Router + React + TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Database | PostgreSQL 16 + Prisma ORM |
| Auth | NextAuth.js (JWT) + RBAC |
| Background Jobs | BullMQ + Redis |
| Email | Nodemailer (SMTP) |
| Push | Web Push (VAPID) |
| Charts | Recharts |
| Mobile | PWA + Android TWA |
| Deployment | Ubuntu VPS + Nginx + PM2 |

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env.local
# Edit .env.local — set DATABASE_URL and NEXTAUTH_SECRET at minimum
```

### 3. Set up database
```bash
npm run db:push        # Push schema to database
npm run db:seed        # Seed with admin user and demo data
```

### 4. Run development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Default credentials:**
- Email: `admin@telecntrx.payroo.xyz`
- Password: `Admin@2024!`

---

## User Roles

16 roles from `SUPER_ADMIN` to `AGENT`. See [docs/USER_ROLES.md](docs/USER_ROLES.md).

Demo accounts (password: `Admin@2024!`):
- `bdm@telecntrx.payroo.xyz` — Business Development Manager
- `sales@telecntrx.payroo.xyz` — Sales Representative
- `hr@telecntrx.payroo.xyz` — HR Manager
- `ops@telecntrx.payroo.xyz` — Operations Manager
- `recruiter@telecntrx.payroo.xyz` — Recruiter

---

## Documentation

| Document | Description |
|----------|-------------|
| [PROJECT_ARCHITECTURE.md](docs/PROJECT_ARCHITECTURE.md) | System architecture and patterns |
| [DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) | All models and relationships |
| [API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) | All API endpoints |
| [USER_ROLES.md](docs/USER_ROLES.md) | Roles and permission matrix |
| [SECURITY.md](docs/SECURITY.md) | Security policies and implementation |
| [DEPLOYMENT.md](docs/DEPLOYMENT.md) | VPS deployment guide |
| [DEVELOPMENT_PROGRESS.md](docs/DEVELOPMENT_PROGRESS.md) | Phase-by-phase progress tracker |
| [CHANGELOG.md](docs/CHANGELOG.md) | Change history |
| [TESTING.md](docs/TESTING.md) | Testing guide and checklists |
| [ROADMAP.md](docs/ROADMAP.md) | Full development roadmap |

---

## Design System

| Token | Value |
|-------|-------|
| Primary (Navy) | `#102B50` |
| Secondary (Blue) | `#2475C5` |
| Accent (Sky) | `#55A9E8` |
| Background | `#F5F8FC` |
| Font | Inter |

---

## Development Phase Status

- **Phase 00** ✅ Project Foundation
- **Phase 01** 🔲 Authentication & Permissions
- **Phase 02** 🔲 Corporate Website & CMS
- **Phase 03** 🔲 BPO Services Marketplace
- **Phase 04** 🔲 CRM & Sales Pipeline
- **Phase 05** 🔲 Appointment Booking
- **Phase 06** 🔲 Solar Client Portal
- **Phase 07** 🔲 Events Management
- **Phase 08** 🔲 8Star Talent
- **Phase 09** 🔲 Employee Management
- **Phase 10** 🔲 BPO Campaign Operations
- **Phase 11** 🔲 Reports & Analytics
- **Phase 12** 🔲 Notifications & Automation
- **Phase 13** 🔲 PWA & Android TWA
- **Phase 14** 🔲 AI Business Assistant
- **Phase 15** 🔲 Security & Testing
- **Phase 16** 🔲 Production Deployment

---

## Production Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the complete VPS setup guide.

```bash
chmod +x deployment/deploy.sh
./deployment/deploy.sh
```
