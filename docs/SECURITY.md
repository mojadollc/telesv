# TELECENTRIX – Security Policy & Audit Report
**Phase 15 Audit — Last updated: Phase 15**

---

## Audit Methodology

This document records what was actually tested during the Phase 15 security audit, the findings, the fixes applied, and the residual risks. It does not claim the application is secure merely because security features exist.

---

## Authentication

### What was tested
- Password hashing algorithm and rounds
- Account lockout after failed attempts
- Session JWT expiry
- Password reset token expiry and single-use enforcement
- Email verification flow
- Invite token validation (email match, expiry, revocation)

### Results
| Check | Result |
|-------|--------|
| bcrypt 12 rounds | ✅ Confirmed in `src/lib/auth.ts` |
| Lockout after 5 attempts, 15-min window | ✅ Confirmed |
| JWT 8-hour expiry | ✅ Confirmed |
| Password reset tokens: 1-hour expiry, single-use | ✅ Confirmed — `used` flag set in transaction |
| Invite token: email match enforced | ✅ Confirmed |
| Invite token: expiry enforced | ✅ Confirmed |
| Login audit log written | ✅ Confirmed |

### Remaining risks
- MFA (TOTP) is schema-ready (`mfaEnabled`, `mfaSecret` fields) but the enforcement flow is not yet implemented. Users with `mfaEnabled=true` are not challenged at login. **Risk: Medium.**
- JWT tokens are not revocable mid-session. A stolen token is valid until expiry. Mitigation: 8-hour expiry limits the window. **Risk: Low-Medium.**

---

## Authorization & RBAC

### What was tested
- All 16 roles and their permission sets
- Privilege escalation paths (lower role accessing higher-role permissions)
- `system:admin` reserved to `SUPER_ADMIN` only
- `hr:confidential` restricted to `HR_MANAGER`, `ADMIN`, `SUPER_ADMIN`
- Client/partner roles cannot access internal CRM, HR, or campaign data
- `ai:manage` restricted to `SUPER_ADMIN` and `ADMIN`

### Results
| Check | Result |
|-------|--------|
| AGENT cannot access admin permissions | ✅ Tested — 110 unit tests pass |
| CLIENT_ADMIN cannot access employees/HR | ✅ Tested |
| PARTNER_MEMBER cannot access CRM leads | ✅ Tested |
| RECRUITER cannot access hr:confidential | ✅ Tested |
| No role below ADMIN can users:delete | ✅ Tested across all 14 non-admin roles |
| Role levels strictly ordered | ✅ Tested |
| AGENT has ai:use | ✅ Fixed in Phase 15 (was missing) |

### Fix applied
`AGENT` role was missing `ai:use` permission. Added in Phase 15.

---

## Organization Isolation (Multi-Tenancy)

### What was tested
- CRM leads: `organizationId` scope on all queries
- Employees: cross-tenant access via direct ID
- Confidential employee data: cross-tenant access via direct ID
- AI conversations: IDOR via guessed conversation ID
- Pagination: unbounded `pageSize` allowing bulk data extraction

### Findings & Fixes

**CRITICAL — Employees route missing org scope (FIXED)**
`GET /api/employees` had no `organizationId` filter. Any user with `employees:read` could read employees from other organizations. Fixed by scoping to users whose `userId` belongs to the current org.

**HIGH — Confidential employee route missing org scope (FIXED)**
`GET /api/employees/[id]/confidential` fetched by ID with no org check. An attacker with `hr:confidential` in one org could read tax IDs and bank accounts of employees in other orgs. Fixed with org-scoped lookup before returning data.

**MEDIUM — AI conversation IDOR (FIXED)**
`POST /api/ai/chat` loaded conversation history by `conversationId` without verifying ownership. Fixed by adding `userId` + `organizationId` filter to the conversation lookup.

**MEDIUM — Unbounded pageSize (FIXED)**
`GET /api/crm/leads` accepted arbitrary `pageSize` values. Fixed with `Math.min(100, ...)` cap.

### Remaining risks
- `Employee` model has no direct `organizationId` field. The org-scope fix uses a join through `User.organizationId`. Employees with `userId = null` (unlinked) are treated as belonging to the current org — this is correct for single-tenant deployments but could be a risk if the platform ever runs multiple orgs with unlinked employees. **Risk: Low (single-tenant ops model).**

---

## API Security

### What was tested
- All API routes checked for session validation
- All API routes checked for permission validation
- Input validation via Zod on all routes
- Rate limiting on auth, contact, and AI endpoints

### Results
| Check | Result |
|-------|--------|
| All auth routes rate-limited | ✅ Register: 5/hr, Reset: 10/15min |
| Contact form rate-limited | ✅ 5/hr per IP |
| AI chat rate-limited | ✅ Fixed in Phase 15 — 10/min auth, 5/min public |
| All API routes validate input with Zod | ✅ Confirmed across reviewed routes |
| No raw SQL | ✅ All queries via Prisma ORM |

### Remaining risks
- Rate limiter uses in-memory `Map`. In a multi-process or serverless deployment, each process has its own counter — the effective limit is `limit × process_count`. **Mitigation:** Replace with Redis-backed sliding window before scaling beyond a single PM2 process. **Risk: Medium in multi-process, Low in single-process PM2.**
- `x-forwarded-for` header is used as the rate-limit key. This header can be spoofed if Nginx is not configured to strip it before forwarding. **Mitigation:** Nginx config should set `proxy_set_header X-Forwarded-For $remote_addr;` to prevent spoofing. **Risk: Low with correct Nginx config.**

---

## Input Validation & Injection Protection

### What was tested
- Zod schema validation on all reviewed API routes
- SQL injection: Prisma ORM parameterizes all queries — no raw SQL found
- XSS: Zod enforces string length limits; HTML sanitization is the storage layer's responsibility
- Prompt injection: `detectInjection()` and `sanitizeUserInput()` in AI module

### Results
| Check | Result |
|-------|--------|
| SQL injection via Prisma ORM | ✅ No raw SQL found |
| Prompt injection detection | ✅ 9 patterns, tested in unit tests |
| Prompt injection sanitizer strips tag content | ✅ Fixed in Phase 15 — was stripping tags but leaving inner content |
| Zod validation on all reviewed routes | ✅ Confirmed |

### Fix applied
`sanitizeUserInput()` was stripping `<system>` and `[INST]` tags but leaving the inner content. Fixed to strip the entire tag including content using `.*?` non-greedy match with `s` flag.

---

## HTTP Security Headers

### What was tested
- Headers set in `next.config.js`
- CSP presence (noted as Phase 15 item in previous SECURITY.md)

### Results
| Header | Status |
|--------|--------|
| X-Frame-Options: DENY | ✅ |
| X-Content-Type-Options: nosniff | ✅ |
| Referrer-Policy: strict-origin-when-cross-origin | ✅ |
| Permissions-Policy | ✅ |
| Content-Security-Policy | ✅ Added in Phase 15 |
| Strict-Transport-Security | ⚠️ Set by Nginx in production — not in Next.js config |

### CSP policy applied
```
default-src 'self';
script-src 'self' 'unsafe-inline' 'unsafe-eval';
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com;
img-src 'self' data: blob: https://res.cloudinary.com https://telecntrx.payroo.xyz;
connect-src 'self' https://api.openai.com;
frame-ancestors 'none';
base-uri 'self';
form-action 'self';
upgrade-insecure-requests
```

### Remaining risks
- `unsafe-inline` and `unsafe-eval` are required by Next.js 14 App Router. These weaken the XSS protection of CSP. Mitigation: Next.js 15 with nonce-based CSP would remove this requirement. **Risk: Low-Medium.**

---

## CSRF Protection

### What was tested
- NextAuth CSRF token on auth routes
- SameSite cookie attribute
- Origin validation

### Results
- NextAuth sets `__Host-next-auth.csrf-token` with `SameSite=Lax` ✅
- All state-changing API routes require a valid session JWT — unauthenticated CSRF is not possible ✅
- No `SameSite=None` cookies found ✅

---

## Session Security

### What was tested
- Session strategy (JWT vs database)
- Session expiry
- Session data contents

### Results
- JWT strategy with 8-hour expiry ✅
- Session contains: `id`, `role`, `organizationId`, `organizationSlug`, `avatar` — no sensitive data ✅
- `organizationId` is embedded in JWT and used for all org-scoped queries — cannot be tampered without invalidating the JWT signature ✅

---

## File Upload Validation

### What was tested
- MIME type allowlist in `src/config/constants.ts`
- File size limit

### Results
- Allowlist of 11 MIME types defined in `UPLOAD.allowedMimeTypes` ✅
- 10MB size limit defined ✅

### Remaining risks
- MIME type validation is defined in constants but enforcement depends on each upload handler implementing the check. Not all upload endpoints were audited. **Risk: Medium — recommend adding a shared upload validation middleware.**
- No virus scanning is implemented. **Risk: Medium for production.**

---

## Data Privacy (Philippine Data Privacy Act)

### Applicability
The Philippine Data Privacy Act (Republic Act 10173) applies to personal information controllers processing personal data of Philippine residents.

### What was reviewed
| Data Category | Storage | Access Control | Retention |
|---------------|---------|----------------|-----------|
| Employee PII (name, DOB, address) | PostgreSQL | `employees:read` permission | No automated deletion |
| Employee confidential (tax ID, bank) | PostgreSQL | `hr:confidential` permission | No automated deletion |
| Candidate CVs and profiles | PostgreSQL + URL | `applications:read` permission | No automated deletion |
| Client contact data | PostgreSQL | `clients:read` permission | No automated deletion |
| Candidate consent | `consentGiven`, `consentAt`, `consentIp` fields | Recorded at application | No expiry |

### Findings

**Consent management — Partial**
Candidate consent is recorded (`consentGiven`, `consentAt`, `consentIp`). However:
- There is no mechanism to withdraw consent after submission
- There is no data subject access request (DSAR) workflow
- **Risk: Medium — required for DPA compliance**

**Data retention — Not implemented**
No automated data retention or deletion policies exist. The DPA requires that personal data not be retained longer than necessary.
- **Risk: Medium — recommend implementing retention schedules**

**User data export — Not implemented**
No self-service data export for users or candidates.
- **Risk: Low-Medium**

**Account deletion — Not implemented**
No account deletion workflow. Deactivation (`active: false`) exists but does not delete personal data.
- **Risk: Medium**

### Recommendations (not yet implemented)
1. Add a DSAR (Data Subject Access Request) workflow for candidates and portal users
2. Implement configurable data retention periods with automated anonymization
3. Add a self-service account deletion flow that anonymizes PII
4. Register as a Personal Information Controller with the National Privacy Commission if processing Philippine residents' data at scale
5. Appoint a Data Protection Officer (DPO)

---

## Audit Logging

### What was tested
- `ActivityLog` entries for login, registration, password reset
- `AiAuditLog` entries for all AI interactions

### Results
- Login, registration, password reset all write to `ActivityLog` ✅
- AI chat writes to `AiAuditLog` with module, data accessed, injection flag, IP ✅
- Failed AI requests also write an audit entry ✅

### Remaining risks
- `ActivityLog` does not capture all data mutations (e.g., lead updates, employee changes). Coverage is partial. **Risk: Low-Medium.**

---

## Secrets Management

### What was tested
- `.env.example` contents
- `.gitignore` coverage

### Results
- `.env.local` is in `.gitignore` ✅
- No secrets found hardcoded in source files ✅
- `NEXTAUTH_SECRET` documented as requiring rotation on compromise ✅

### Remaining risks
- `OPENAI_API_KEY` is a server-side secret. It is not exposed to the client (not in `NEXT_PUBLIC_*`). ✅
- No secrets rotation automation is implemented. Manual rotation required. **Risk: Low.**

---

## Backup and Restore

### Procedures (documented, not automated)

**Database backup**
```bash
# Daily backup
pg_dump $DATABASE_URL | gzip > backup_$(date +%Y%m%d).sql.gz

# Restore
gunzip -c backup_YYYYMMDD.sql.gz | psql $DATABASE_URL
```

**Recommended schedule**
- Full backup: daily, retained 30 days
- Transaction log backup: hourly (requires WAL archiving)
- Test restore: monthly

**What is NOT implemented**
- Automated backup scheduling
- Offsite backup storage
- Backup encryption
- Restore testing automation

**Risk: High for production** — manual backup procedures must be automated before go-live.

---

## Summary of Phase 15 Fixes

| Severity | Issue | Status |
|----------|-------|--------|
| Critical | Employees route missing org scope | ✅ Fixed |
| High | Confidential employee route missing org scope | ✅ Fixed |
| High | Content-Security-Policy header missing | ✅ Fixed |
| Medium | AI chat IDOR on conversation history | ✅ Fixed |
| Medium | AI chat endpoint missing rate limit | ✅ Fixed |
| Medium | Unbounded pageSize on leads route | ✅ Fixed |
| Medium | AGENT missing ai:use permission | ✅ Fixed |
| Medium | Prompt injection sanitizer leaving tag content | ✅ Fixed |

---

## Remaining Risks Summary

| Risk | Severity | Mitigation |
|------|----------|------------|
| MFA not enforced at login | Medium | Implement TOTP challenge in auth flow |
| JWT not revocable | Low-Medium | Accept 8hr window; add DB session on compromise |
| Rate limiter in-memory (multi-process) | Medium | Replace with Redis before scaling |
| x-forwarded-for spoofable | Low | Configure Nginx to set from `$remote_addr` |
| CSP uses unsafe-inline/eval | Low-Medium | Upgrade to Next.js 15 nonce-based CSP |
| No DSAR workflow | Medium | Implement before DPA compliance required |
| No data retention automation | Medium | Implement retention schedules |
| No account deletion | Medium | Implement anonymization flow |
| No automated backups | High | Automate before production go-live |
| Partial audit log coverage | Low-Medium | Extend to all data mutations |
| No virus scanning on uploads | Medium | Add ClamAV or cloud scanning |
| MIME type enforcement not universal | Medium | Add shared upload validation middleware |
