# TELECENTRIX – User Roles & Permissions

## Role Definitions

| Role | Code | Description |
|------|------|-------------|
| Super Administrator | `SUPER_ADMIN` | Full platform access. Can manage all organizations, users and system settings. |
| Company Administrator | `ADMIN` | Full access within their organization. Cannot access system-level settings. |
| Business Development Manager | `BDM` | Manages clients, proposals, appointments and solar leads. |
| Sales Representative | `SALES_REP` | Creates and manages clients, contacts, proposals and appointments. |
| Client Administrator | `CLIENT_ADMIN` | Manages their company's contacts and appointments. Read-only on their client record. |
| Client Member | `CLIENT_MEMBER` | View-only access to their company's data and appointments. |
| Partner Administrator | `PARTNER_ADMIN` | Manages solar leads assigned to their partner organization. |
| Partner Member | `PARTNER_MEMBER` | View-only access to assigned solar leads. |
| Event Manager | `EVENT_MANAGER` | Creates and manages events, registrations and check-ins. |
| 8Star Talent Administrator | `TALENT_ADMIN` | Full access to jobs, applications and employee records. |
| Recruiter | `RECRUITER` | Creates jobs, reviews applications and manages recruitment pipeline. |
| HR Manager | `HR_MANAGER` | Manages employee records, attendance and leave approvals. |
| Operations Manager | `OPS_MANAGER` | Creates and manages BPO campaigns, teams and analytics. |
| Operations Supervisor | `OPS_SUPERVISOR` | Monitors campaigns and manages agent teams. |
| Team Leader | `TEAM_LEADER` | Views campaign data and monitors their team. |
| BPO Agent | `AGENT` | Views assigned campaigns and appointments. |

## Permission Matrix

| Permission | SUPER_ADMIN | ADMIN | BDM | SALES_REP | OPS_MANAGER | HR_MANAGER | TALENT_ADMIN | RECRUITER | EVENT_MANAGER | AGENT |
|-----------|:-----------:|:-----:|:---:|:---------:|:-----------:|:----------:|:------------:|:---------:|:-------------:|:-----:|
| users:read | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| users:create | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| clients:read | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| clients:create | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| campaigns:read | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ |
| campaigns:create | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| employees:read | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| jobs:read | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ |
| events:read | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| solar:read | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| analytics:read | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| cms:read | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| system:admin | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

## RBAC Implementation

Permissions are enforced at three layers:

1. **Middleware** (`src/middleware.ts`) — blocks route access before the page loads
2. **Server Components** — `requirePermission(permission)` throws if unauthorized
3. **API Routes** — every handler calls `getApiSession()` and checks `can(role, permission)`

Frontend UI elements (buttons, nav items) are conditionally rendered based on role, but this is cosmetic only. All enforcement is server-side.

## Data Isolation

Users can only access records belonging to their `organizationId`. This is enforced in every Prisma query, not just at the route level. A user with `ADMIN` role in Organization A cannot access data from Organization B even if they know the record ID.
