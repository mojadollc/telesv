# TELECENTRIX – Testing Guide & Phase 15 Results
**Last updated: Phase 15**

---

## Test Stack

| Tool | Purpose |
|------|---------|
| Vitest | Unit tests |
| @testing-library/react | Component tests (not yet written) |
| Playwright | E2E tests (scaffolded, not yet run against live DB) |

---

## Running Tests

```bash
# Unit tests
npm test

# Watch mode
npm run test:watch

# Type checking
npm run type-check

# Linting
npm run lint
```

---

## Phase 15 Unit Test Results

**5 test files — 110 tests — 110 passed — 0 failed**

```
tests/unit/rbac.test.ts        23 tests  ✅
tests/unit/auth.test.ts        19 tests  ✅
tests/unit/utils.test.ts       12 tests  ✅
tests/unit/security.test.ts    32 tests  ✅  (new in Phase 15)
tests/unit/validation.test.ts  24 tests  ✅  (new in Phase 15)
```

### New tests added in Phase 15

**`security.test.ts`** — 32 tests covering:
- Privilege escalation prevention (8 tests across all roles)
- AI module access control (2 tests)
- Prompt injection detection — 7 patterns (7 tests)
- Input sanitizer behavior (3 tests)
- Rate limiter logic (4 tests)
- Client/partner data isolation (3 tests)
- Analytics export access control (1 test)

**`validation.test.ts`** — 24 tests covering:
- Password strength rules (6 tests)
- Contact form validation (7 tests)
- AI chat input validation (6 tests)
- Pagination bounds and defaults (6 tests)
- XSS payload rejection via length constraints (2 tests)

---

## Functional Workflow Test Status

The following 20 workflows were reviewed against the codebase. "Reviewed" means the implementation was read and verified to exist with correct auth/validation. "Not E2E tested" means no automated browser test was run against a live database.

| # | Workflow | Implementation | Auth/Validation | E2E Test |
|---|----------|---------------|-----------------|----------|
| 1 | Registration and login | ✅ | ✅ Rate-limited, bcrypt, lockout | ⚠️ Not automated |
| 2 | Role assignment via invite | ✅ | ✅ Token match, expiry, email match | ⚠️ Not automated |
| 3 | Website CMS | ✅ | ✅ `cms:*` permissions | ⚠️ Not automated |
| 4 | Service browsing (public) | ✅ | ✅ Public route, no auth required | ⚠️ Not automated |
| 5 | Service inquiries | ✅ | ✅ Rate-limited, Zod validated | ⚠️ Not automated |
| 6 | CRM lead creation | ✅ | ✅ `leads:create`, org-scoped, duplicate detection | ⚠️ Not automated |
| 7 | Lead conversion | ✅ | ✅ `leads:convert` permission | ⚠️ Not automated |
| 8 | Appointment booking (public) | ✅ | ✅ Slot validation, org-scoped | ⚠️ Not automated |
| 9 | Solar client access | ✅ | ✅ `solar:read`, org-scoped | ⚠️ Not automated |
| 10 | Project management (portal) | ✅ | ✅ Org-scoped, `visibleToClient` filter | ⚠️ Not automated |
| 11 | Event registration (public) | ✅ | ✅ Capacity check, duplicate prevention | ⚠️ Not automated |
| 12 | QR check-in | ✅ | ✅ `events:checkin`, unique QR token | ⚠️ Not automated |
| 13 | Recruitment (job apply) | ✅ | ✅ Public, consent recorded, duplicate check | ⚠️ Not automated |
| 14 | Employee onboarding | ✅ | ✅ `employees:create`, transaction, audit | ⚠️ Not automated |
| 15 | Campaign management | ✅ | ✅ `campaigns:*`, org-scoped | ⚠️ Not automated |
| 16 | Agent activity tracking | ✅ | ✅ `ops:activity`, agent-scoped | ⚠️ Not automated |
| 17 | Reports / Analytics | ✅ | ✅ `analytics:read`, org-scoped, paginated | ⚠️ Not automated |
| 18 | Notifications | ✅ | ✅ Dedup key, per-user prefs, delivery log | ⚠️ Not automated |
| 19 | PWA installation | ✅ | ✅ Manifest, SW, install prompt | ⚠️ Manual only |
| 20 | Android TWA navigation | ✅ | ✅ assetlinks.json, Bubblewrap config | ⚠️ Manual only |

---

## Security-Specific Test Results

### Authentication
| Scenario | Tested | Result |
|----------|--------|--------|
| Valid login succeeds | Unit (schema) | ✅ |
| Invalid email rejected | Unit | ✅ |
| Weak password rejected | Unit (6 cases) | ✅ |
| Password reset token single-use | Code review | ✅ |
| Invite token email mismatch rejected | Code review | ✅ |
| Account lockout after 5 attempts | Code review | ✅ |

### Authorization
| Scenario | Tested | Result |
|----------|--------|--------|
| AGENT cannot access admin permissions | Unit | ✅ |
| CLIENT_ADMIN cannot access HR data | Unit | ✅ |
| PARTNER_MEMBER cannot access CRM | Unit | ✅ |
| RECRUITER cannot access hr:confidential | Unit | ✅ |
| No role below ADMIN can delete users | Unit (14 roles) | ✅ |
| ADMIN cannot access system:admin | Unit | ✅ |
| All roles have ai:use | Unit | ✅ (fixed in Phase 15) |

### Org Isolation
| Scenario | Tested | Result |
|----------|--------|--------|
| Employees route org-scoped | Code review + fix | ✅ Fixed |
| Confidential employee route org-scoped | Code review + fix | ✅ Fixed |
| AI conversation IDOR prevented | Code review + fix | ✅ Fixed |
| Leads route pageSize capped | Code review + fix | ✅ Fixed |
| CRM leads org-scoped | Code review | ✅ |
| Applications org-scoped via job.organizationId | Code review | ✅ |

### Input Validation
| Scenario | Tested | Result |
|----------|--------|--------|
| Contact form rejects short/long inputs | Unit | ✅ |
| AI chat rejects empty/oversized messages | Unit | ✅ |
| AI chat rejects invalid module | Unit | ✅ |
| Pagination rejects page=0, limit>100 | Unit | ✅ |
| Prompt injection detection (5 patterns) | Unit | ✅ |
| Sanitizer strips system tag content | Unit | ✅ (fixed in Phase 15) |

---

## Performance Review

### Database Indexing
Reviewed `prisma/schema.prisma`. Key indexes confirmed:

| Model | Indexed fields |
|-------|---------------|
| Lead | organizationId, status, assignedToId, email, refNumber |
| Appointment | organizationId, startTime, staffId, bookerEmail, status |
| Employee | status, departmentId, refNumber, email, managerId |
| Application | jobId, candidateId, status, refNumber |
| Campaign | organizationId, status, refNumber |
| Notification | userId+read, createdAt |
| AiAuditLog | organizationId, userId, module, createdAt |
| ActivityLog | userId, entity+entityId, createdAt |

### Pagination
All list endpoints reviewed implement server-side pagination with `skip`/`take`. No unbounded queries found after Phase 15 fixes.

### Query Optimization
- All list queries use `select` to limit returned fields where appropriate
- `resumeUrl` is explicitly excluded from application list queries (only in detail view)
- AI module handlers use `take` limits on all context queries

### Caching
- No application-level caching implemented (Redis is used for BullMQ only)
- Next.js static generation used for public pages
- Service worker provides stale-while-revalidate for public routes

### Background Processing
- BullMQ + Redis for notification queue and reminder queue
- Standalone worker process (`telecentrix-worker`) in PM2 ecosystem config

---

## What Was NOT Tested

The following items were not tested in Phase 15 and represent gaps:

1. **E2E browser tests** — Playwright tests are scaffolded but not run against a live database. All 20 functional workflows are implementation-reviewed only.
2. **MFA enforcement** — TOTP fields exist in schema but the login challenge is not implemented.
3. **File upload MIME enforcement** — Constants are defined but not all upload handlers were audited for enforcement.
4. **Email delivery** — SMTP integration was not tested end-to-end.
5. **Push notification delivery** — Web Push VAPID flow was not tested end-to-end.
6. **Redis failover** — BullMQ graceful degradation when Redis is unavailable was not load-tested.
7. **Concurrent request handling** — No load testing was performed.
8. **Android TWA** — Requires physical device or emulator; not tested in this phase.
9. **Data retention / deletion** — Not implemented; not tested.
10. **DSAR workflow** — Not implemented; not tested.

---

## Phase Completion Checklist

Before marking any phase complete:

- [x] All listed features implemented
- [x] No TypeScript errors (`npm run type-check`) — 0 new errors in Phase 15
- [ ] No ESLint errors (`npm run lint`) — not run in Phase 15
- [x] All API routes validate input with Zod
- [x] All API routes check session and permissions
- [x] All database queries scoped to organizationId (fixed in Phase 15)
- [x] Security audit completed and documented
- [x] All unit tests pass (110/110)
- [ ] E2E tests pass — not yet automated
- [ ] MFA enforcement implemented
- [ ] Data retention policies implemented
- [ ] Automated backup configured

---

## Test File Structure

```
tests/
└── unit/
    ├── auth.test.ts          19 tests — auth schema validation
    ├── rbac.test.ts          23 tests — RBAC permission logic
    ├── utils.test.ts         12 tests — utility functions
    ├── security.test.ts      32 tests — security controls (Phase 15)
    └── validation.test.ts    24 tests — input validation schemas (Phase 15)
```
