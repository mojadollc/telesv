# Phase 15 – Security & Testing
# Phase 16 – Production Deployment
# TELECENTRIX Development Prompts

---

# Phase 15 – Security & Testing

## Security Audit Tasks

### 1. RBAC Verification
Audit every route and API endpoint:
- All `/dashboard/*` routes require authentication
- Admin-only routes check for ADMIN/SUPER_ADMIN role
- API routes validate session and tenantId on every request
- Users can only access their own tenant's data

### 2. Rate Limiting
Add to all API routes using `src/lib/rate-limit.ts`:
```ts
// 100 requests per minute per IP for general API
// 5 requests per minute for auth endpoints
// 10 requests per minute for AI endpoints
```
Use in-memory store or Redis (Upstash).

### 3. Input Validation
- All API routes use Zod schemas before processing
- Sanitize HTML content in CMS fields
- Validate file upload types and sizes
- Prevent path traversal in file operations

### 4. Security Headers
Verify `next.config.js` headers:
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Strict-Transport-Security
- Content-Security-Policy
- Permissions-Policy

### 5. SQL Injection Prevention
- All DB queries use Prisma (parameterized by default)
- Audit any raw queries
- No user input directly in query strings

### 6. CSRF Protection
- NextAuth handles CSRF for auth routes
- Add CSRF token validation for sensitive mutations
- SameSite cookie policy

## Testing Tasks

### 7. Unit Tests (Vitest)
Test files in `__tests__/`:
- `src/lib/utils.test.ts` — utility functions
- `src/lib/validations/*.test.ts` — Zod schemas
- `src/lib/auth.test.ts` — auth helpers

### 8. Integration Tests (Vitest + Prisma)
- API route tests with mock DB
- Auth flow tests
- CRUD operation tests per module

### 9. E2E Tests (Playwright)
Test files in `e2e/`:
- `e2e/auth.spec.ts` — login, logout, password reset
- `e2e/crm.spec.ts` — create client, add note, update status
- `e2e/jobs.spec.ts` — post job, apply, update application
- `e2e/events.spec.ts` — create event, register, check-in

### 10. Performance
- Lighthouse audit (target: 90+ on all metrics)
- Bundle size analysis (`next build --analyze`)
- Database query optimization (add missing indexes)
- Image optimization audit

---

# Phase 16 – Production Deployment

## Infrastructure Setup

### 1. Ubuntu VPS Provisioning (`deployment/provision.sh`)
```bash
# Node.js 20, PostgreSQL 16, Nginx, Certbot, PM2
# Firewall (ufw): allow 22, 80, 443
# Create app user with limited permissions
# Set up /var/www/telecentrix directory
```

### 2. PostgreSQL Production Setup
```bash
# Create database and user
# Set connection pooling (PgBouncer optional)
# Configure pg_hba.conf for local connections only
# Set up automated backups (pg_dump daily via cron)
```

### 3. Environment Variables
Production `.env` checklist:
- [ ] DATABASE_URL with production credentials
- [ ] NEXTAUTH_SECRET (32+ char random string)
- [ ] NEXTAUTH_URL = https://telecntrx.payroo.xyz
- [ ] SMTP credentials
- [ ] OPENAI_API_KEY (Phase 14)
- [ ] All secrets rotated from development values

### 4. CI/CD Pipeline (`.github/workflows/deploy.yml`)
```yaml
# Trigger: push to main branch
# Steps:
# 1. Run tests
# 2. Build Next.js
# 3. SSH to VPS
# 4. Pull latest code
# 5. npm ci
# 6. prisma migrate deploy
# 7. npm run build
# 8. pm2 reload
```

### 5. Nginx Final Config
- SSL with Let's Encrypt (auto-renew)
- HTTP/2 enabled
- Gzip compression
- Static file caching
- Rate limiting at Nginx level
- DDoS basic protection

### 6. PM2 Production Config
- Cluster mode (all CPU cores)
- Auto-restart on crash
- Memory limit: 512MB per instance
- Log rotation

### 7. Monitoring & Observability
- **Uptime**: UptimeRobot (free) monitoring https://telecntrx.payroo.xyz
- **Errors**: Sentry integration (`@sentry/nextjs`)
- **Logs**: PM2 logs + Nginx access logs
- **DB**: pg_stat_statements for slow query detection

### 8. Backup Strategy
```bash
# Daily: pg_dump → compressed → upload to S3/Backblaze
# Weekly: full VPS snapshot
# Retention: 30 days daily, 12 weeks weekly
```

### 9. DNS Configuration
```
A     telecntrx.payroo.xyz    → VPS IP
CNAME www.telecntrx.payroo.xyz → telecntrx.payroo.xyz
```

### 10. Launch Checklist
- [ ] All environment variables set
- [ ] Database migrated and seeded
- [ ] SSL certificate active
- [ ] All 16 phases tested in production
- [ ] Admin account password changed from default
- [ ] Monitoring alerts configured
- [ ] Backup verified and tested
- [ ] DNS propagated
- [ ] PWA installable on Android and iOS
- [ ] Performance: Lighthouse 90+

## Completion Requirements
- [ ] App running on https://telecntrx.payroo.xyz
- [ ] SSL A+ rating (SSL Labs)
- [ ] All modules accessible and functional
- [ ] Zero critical security vulnerabilities
- [ ] Automated backups running
- [ ] Monitoring alerts active
- [ ] CI/CD pipeline deploys on push to main
