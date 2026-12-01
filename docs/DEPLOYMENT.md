# TELECENTRIX — Production Deployment Guide
**Domain:** https://telecntrx.payroo.xyz
**Phase 16 — Last updated: Phase 16**

---

## Important Constraints

- This application runs **alongside other Payroo websites** on the same VPS.
- **Never** modify `/etc/nginx/sites-enabled/default` or any other site's config.
- **Never** run as root. Use a dedicated deploy user.
- All commands below assume you are logged in as the deploy user with `sudo` access.
- The application directory is `/var/www/telecentrix` — isolated from all other apps.

---

## Server Requirements

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| OS | Ubuntu 22.04 LTS | Ubuntu 22.04 LTS |
| CPU | 2 vCPU | 4 vCPU |
| RAM | 4 GB | 8 GB |
| Storage | 40 GB SSD | 80 GB SSD |
| Node.js | 20.x LTS | 20.x LTS |
| PostgreSQL | 16.x | 16.x |
| Redis | 7.x | 7.x |
| Nginx | 1.24+ | 1.24+ |
| PM2 | Latest | Latest |

---

## Task 1 — Inspect VPS Environment

```bash
# Check OS
lsb_release -a

# Check existing Node.js
node --version || echo "Not installed"

# Check existing Nginx sites (do not touch these)
ls /etc/nginx/sites-enabled/

# Check existing PM2 processes (do not touch these)
pm2 list 2>/dev/null || echo "PM2 not running"

# Check ports in use
sudo ss -tlnp | grep -E ':80|:443|:3000|:5432|:6379'

# Check disk space
df -h /var/www
```

---

## Task 2 — Install System Dependencies

Only install what is missing. Check each before running.

```bash
# Update package index
sudo apt update

# Node.js 20 LTS (skip if already installed at v20+)
node --version | grep -q "^v2[0-9]" || {
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
}

# PostgreSQL 16 (skip if already installed)
psql --version 2>/dev/null | grep -q "16\." || {
  sudo apt install -y postgresql-16 postgresql-client-16
  sudo systemctl enable postgresql
  sudo systemctl start postgresql
}

# Redis 7 (skip if already installed)
redis-server --version 2>/dev/null | grep -q "7\." || {
  sudo apt install -y redis-server
  sudo systemctl enable redis-server
  sudo systemctl start redis-server
}

# Nginx (skip if already installed)
nginx -v 2>/dev/null || sudo apt install -y nginx

# Certbot (skip if already installed)
certbot --version 2>/dev/null || sudo apt install -y certbot python3-certbot-nginx

# PM2 (global, skip if already installed)
pm2 --version 2>/dev/null || sudo npm install -g pm2

# Verify
node --version && npm --version && psql --version && redis-server --version
```

---

## Task 3 — Configure PostgreSQL

```bash
# Connect as postgres superuser
sudo -u postgres psql << 'EOF'
-- Create database and user
CREATE DATABASE telecentrix;
CREATE USER telecentrix_user WITH ENCRYPTED PASSWORD 'REPLACE_WITH_STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE telecentrix TO telecentrix_user;
ALTER DATABASE telecentrix OWNER TO telecentrix_user;

-- Restrict connections: only localhost
-- (pg_hba.conf handles this — see below)
\q
EOF

# Verify pg_hba.conf restricts to localhost only
# The following line should exist (host, not hostssl, for local connections):
grep -E "^host\s+telecentrix" /etc/postgresql/16/main/pg_hba.conf || \
  echo "host    telecentrix     telecentrix_user    127.0.0.1/32    scram-sha-256" \
  | sudo tee -a /etc/postgresql/16/main/pg_hba.conf

sudo systemctl reload postgresql

# Test connection
psql "postgresql://telecentrix_user:REPLACE_PASSWORD@localhost:5432/telecentrix" -c "SELECT 1;"
```

---

## Task 4 — Configure Redis

```bash
# Bind Redis to localhost only (critical — never expose publicly)
sudo sed -i 's/^bind .*/bind 127.0.0.1/' /etc/redis/redis.conf

# Disable protected-mode (not needed when bound to localhost)
sudo sed -i 's/^protected-mode yes/protected-mode no/' /etc/redis/redis.conf

# Set a Redis password (optional but recommended)
# sudo sed -i 's/^# requirepass .*/requirepass REPLACE_REDIS_PASSWORD/' /etc/redis/redis.conf

# Restart Redis
sudo systemctl restart redis-server

# Verify
redis-cli ping   # should return PONG
redis-cli -e info server | grep redis_version
```

---

## Task 5 — Create Application Directory

```bash
# Create isolated directory — does not affect other Payroo apps
sudo mkdir -p /var/www/telecentrix
sudo chown $USER:$USER /var/www/telecentrix

# Create log directory
sudo mkdir -p /var/log/telecentrix
sudo chown $USER:$USER /var/log/telecentrix

# Create backup directory
sudo mkdir -p /var/backups/telecentrix/db
sudo chmod 700 /var/backups/telecentrix
```

---

## Task 6 — Deploy Application Code

```bash
# Clone repository
git clone <YOUR_REPO_URL> /var/www/telecentrix
cd /var/www/telecentrix

# Verify you are on main branch
git branch
```

---

## Task 7 — Configure Environment Variables

```bash
cd /var/www/telecentrix

# Copy template
cp deployment/.env.production.template .env.production.local

# Edit — fill in ALL values marked REPLACE_
nano .env.production.local

# Generate NEXTAUTH_SECRET
openssl rand -base64 32

# Generate VAPID keys
npx web-push generate-vapid-keys

# Secure the file — readable only by deploy user
chmod 600 .env.production.local
ls -la .env.production.local   # should show -rw-------
```

**Required values to set:**

| Variable | How to generate |
|----------|----------------|
| `DATABASE_URL` | Use the password set in Task 3 |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` |
| `VAPID_PUBLIC_KEY` | `npx web-push generate-vapid-keys` |
| `VAPID_PRIVATE_KEY` | From above command |
| `SMTP_PASS` | From your email provider |
| `OPENAI_API_KEY` | From platform.openai.com |
| `CLOUDINARY_*` | From cloudinary.com dashboard |

---

## Task 8 — Install Dependencies and Build

```bash
cd /var/www/telecentrix

# Install all dependencies (including devDependencies for build)
npm ci

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate deploy

# Seed initial data (first deployment only)
npm run db:seed

# Build Next.js for production
npm run build

# Verify build succeeded
ls -la .next/
```

---

## Task 9 — Configure PM2

```bash
cd /var/www/telecentrix

# Start application
pm2 start deployment/ecosystem.config.js

# Verify both processes are online
pm2 status

# Save process list (survives reboots)
pm2 save

# Configure PM2 to start on system boot
pm2 startup
# Run the command that pm2 prints (it will look like:)
# sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u $USER --hp /home/$USER

# Verify startup is configured
pm2 list
```

---

## Task 10 — Configure Nginx

```bash
# Copy the Telecentrix-specific config (does not touch other sites)
sudo cp /var/www/telecentrix/deployment/nginx.conf \
        /etc/nginx/sites-available/telecentrix

# Add rate limiting zones to nginx.conf http block (if not already present)
# Check first:
grep -q "telecentrix_api" /etc/nginx/nginx.conf || {
  sudo sed -i '/http {/a\    limit_req_zone $binary_remote_addr zone=telecentrix_api:10m rate=30r/m;\n    limit_req_zone $binary_remote_addr zone=telecentrix_auth:10m rate=5r/m;\n    limit_req_zone $binary_remote_addr zone=telecentrix_general:10m rate=60r/m;' \
    /etc/nginx/nginx.conf
}

# Enable the site
sudo ln -sf /etc/nginx/sites-available/telecentrix \
            /etc/nginx/sites-enabled/telecentrix

# Test configuration (must pass before reloading)
sudo nginx -t

# Reload Nginx (does not affect other sites)
sudo systemctl reload nginx
```

---

## Task 11 — Configure DNS

Add the following DNS record in the Payroo DNS panel for `payroo.xyz`:

| Type | Name | Value | TTL |
|------|------|-------|-----|
| A | `telecntrx` | `<VPS_IP_ADDRESS>` | 300 |

Or if using a CNAME to an existing Payroo A record:

| Type | Name | Value | TTL |
|------|------|-------|-----|
| CNAME | `telecntrx` | `payroo.xyz.` | 300 |

**Verify DNS propagation before proceeding to HTTPS:**
```bash
dig telecntrx.payroo.xyz A +short
# Should return the VPS IP address
```

---

## Task 12 — Configure HTTPS (Let's Encrypt)

```bash
# Obtain certificate — Certbot will modify only the telecentrix Nginx config
sudo certbot --nginx \
  --non-interactive \
  --agree-tos \
  --email admin@telecntrx.payroo.xyz \
  -d telecntrx.payroo.xyz

# Verify certificate
sudo certbot certificates

# Test auto-renewal (dry run — does not change anything)
sudo certbot renew --dry-run

# Verify HTTPS works
curl -I https://telecntrx.payroo.xyz/api/health
```

---

## Task 13 — Configure Upload Storage

Cloudinary is the default. Configure in `.env.production.local`:

```bash
# Test Cloudinary connectivity
node -e "
const { v2: cloudinary } = require('cloudinary');
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});
cloudinary.api.ping().then(r => console.log('Cloudinary OK:', r)).catch(console.error);
" 2>/dev/null || echo "Run after npm install"
```

For S3-compatible storage (Backblaze B2, AWS S3, etc.), uncomment the S3 variables in `.env.production.local`.

---

## Task 14 — Configure Background Workers

The BullMQ notification worker is managed by PM2 as `telecentrix-worker`.

```bash
# Verify worker is running
pm2 show telecentrix-worker

# Check worker logs
pm2 logs telecentrix-worker --lines 20

# Test Redis queue connectivity
redis-cli llen bull:notifications:wait
```

---

## Task 15 — Configure Health Monitoring

```bash
# Make scripts executable
chmod +x /var/www/telecentrix/deployment/healthcheck.sh
chmod +x /var/www/telecentrix/deployment/backup-db.sh

# Install log rotation
sudo cp /var/www/telecentrix/deployment/logrotate.conf \
        /etc/logrotate.d/telecentrix

# Schedule health checks every 5 minutes
(crontab -l 2>/dev/null; echo "*/5 * * * * /var/www/telecentrix/deployment/healthcheck.sh >> /var/log/telecentrix/healthcheck.log 2>&1") | crontab -

# Test health check manually
/var/www/telecentrix/deployment/healthcheck.sh

# External monitoring — configure UptimeRobot (free tier):
# URL: https://telecntrx.payroo.xyz/api/health
# Interval: 5 minutes
# Alert: email to admin@telecntrx.payroo.xyz
```

---

## Task 16 — Configure Database Backups

```bash
# Schedule daily backup at 2:00 AM
(crontab -l 2>/dev/null; echo "0 2 * * * /var/www/telecentrix/deployment/backup-db.sh >> /var/log/telecentrix/backup.log 2>&1") | crontab -

# Run first backup manually to verify
/var/www/telecentrix/deployment/backup-db.sh

# Verify backup file exists
ls -lh /var/backups/telecentrix/db/

# Test restore procedure (on a test database — not production)
# See backup-db.sh for full restore procedure
```

---

## Task 17 — Configure Log Rotation

```bash
# Verify logrotate config
sudo logrotate -d /etc/logrotate.d/telecentrix

# Force first rotation
sudo logrotate -f /etc/logrotate.d/telecentrix
```

---

## Task 18 — Configure Restart Policies

PM2 restart policies are set in `ecosystem.config.js`:
- `max_restarts: 10` — stops restarting after 10 failures (prevents crash loops)
- `min_uptime: 10s` — must stay up 10s to count as stable
- `restart_delay: 3000` — waits 3s between restarts
- `autorestart: true` — restarts on crash

```bash
# Verify restart policy is active
pm2 show telecentrix | grep -E "restart|uptime"

# Configure system-level restart (already done via pm2 startup)
systemctl status pm2-$USER
```

---

## Task 19 — Configure Error Monitoring

**Option A: PM2 built-in (no cost)**
```bash
pm2 logs telecentrix --err --lines 100
pm2 monit
```

**Option B: Sentry (recommended for production)**
```bash
npm install @sentry/nextjs

# Add to .env.production.local:
# SENTRY_DSN="https://YOUR_DSN@sentry.io/PROJECT_ID"
# NEXT_PUBLIC_SENTRY_DSN="https://YOUR_DSN@sentry.io/PROJECT_ID"
```

Then follow https://docs.sentry.io/platforms/javascript/guides/nextjs/

---

## Task 20 — Production Testing

Run this checklist after deployment. **Do not mark deployment successful until all items pass.**

```bash
# Quick automated check
curl -s https://telecntrx.payroo.xyz/api/health | python3 -m json.tool
```

### Manual verification checklist

| # | Test | URL | Expected | Result |
|---|------|-----|----------|--------|
| 1 | Homepage loads | https://telecntrx.payroo.xyz/home | 200, page renders | ⬜ |
| 2 | HTTPS redirect | http://telecntrx.payroo.xyz | 301 → HTTPS | ⬜ |
| 3 | Health endpoint | /api/health | `{"status":"healthy"}` | ⬜ |
| 4 | Login page | /login | Form renders | ⬜ |
| 5 | Admin login | /login → /dashboard | Dashboard loads | ⬜ |
| 6 | Registration | /register | Form renders, email sent | ⬜ |
| 7 | Admin dashboard | /dashboard | Stats visible | ⬜ |
| 8 | Services page | /dashboard/services | Services list | ⬜ |
| 9 | CRM | /dashboard/crm | Leads list | ⬜ |
| 10 | Booking | /dashboard/appointments | Calendar loads | ⬜ |
| 11 | Solar portal | /dashboard/solar | Solar leads | ⬜ |
| 12 | Events | /dashboard/events | Events list | ⬜ |
| 13 | 8Star Talent | /dashboard/jobs | Jobs list | ⬜ |
| 14 | Operations | /dashboard/campaigns | Campaigns list | ⬜ |
| 15 | Notifications bell | /dashboard | Bell icon, no errors | ⬜ |
| 16 | AI Assistant | /dashboard/ai | Chat interface loads | ⬜ |
| 17 | Analytics | /dashboard/analytics | Charts render | ⬜ |
| 18 | Mobile (375px) | Any page | Responsive layout | ⬜ |
| 19 | PWA install prompt | /home (mobile) | Install banner appears | ⬜ |
| 20 | TWA assetlinks | /.well-known/assetlinks.json | Valid JSON, 200 | ⬜ |
| 21 | Password reset | /forgot-password | Email received | ⬜ |
| 22 | Default password changed | /dashboard/settings/profile | New password set | ⬜ |

**Default admin credentials (change immediately after first login):**
- Email: `admin@telecntrx.payroo.xyz`
- Password: `Admin@2024!`

---

## Update Procedure

```bash
cd /var/www/telecentrix
./deployment/deploy.sh
```

The deploy script:
1. Pulls latest code from `main`
2. Backs up the current `.next` build
3. Installs dependencies
4. Runs Prisma migrations
5. Builds Next.js
6. Reloads PM2 with zero downtime
7. Runs a health check

---

## Rollback Procedure

```bash
cd /var/www/telecentrix
./deployment/deploy.sh --rollback
```

This restores the most recent `.next` backup and reloads PM2. Database migrations are **not** rolled back automatically — if a migration must be reverted, restore from the database backup taken before the deployment.

---

## Database Restore Procedure

```bash
# 1. List available backups
ls -lh /var/backups/telecentrix/db/

# 2. Stop application
pm2 stop telecentrix telecentrix-worker

# 3. Drop and recreate database
sudo -u postgres psql -c "DROP DATABASE IF EXISTS telecentrix;"
sudo -u postgres psql -c "CREATE DATABASE telecentrix OWNER telecentrix_user;"

# 4. Restore
gunzip -c /var/backups/telecentrix/db/telecentrix_YYYYMMDD_HHMMSS.sql.gz \
  | psql --username=telecentrix_user --host=localhost telecentrix

# 5. Restart
pm2 start deployment/ecosystem.config.js
pm2 status

# 6. Verify
curl https://telecntrx.payroo.xyz/api/health
```

---

## Monitoring Commands

```bash
# Application status
pm2 status

# Live logs
pm2 logs telecentrix --lines 50
pm2 logs telecentrix-worker --lines 50

# Resource usage
pm2 monit

# Nginx access log
sudo tail -f /var/log/nginx/telecentrix.access.log

# Nginx error log
sudo tail -f /var/log/nginx/telecentrix.error.log

# Health check
curl -s https://telecntrx.payroo.xyz/api/health | python3 -m json.tool

# Database connections
sudo -u postgres psql -c "SELECT count(*) FROM pg_stat_activity WHERE datname='telecentrix';"

# Redis memory
redis-cli info memory | grep used_memory_human

# Disk usage
df -h /var/www /var/log /var/backups
```

---

## Security Checklist

- [ ] `.env.production.local` has `chmod 600`
- [ ] PostgreSQL not accessible from outside localhost (`sudo ss -tlnp | grep 5432` shows `127.0.0.1` only)
- [ ] Redis not accessible from outside localhost (`sudo ss -tlnp | grep 6379` shows `127.0.0.1` only)
- [ ] UFW firewall active: only ports 22, 80, 443 open (`sudo ufw status`)
- [ ] SSH key authentication only (password auth disabled in `/etc/ssh/sshd_config`)
- [ ] Default admin password changed after first login
- [ ] SSL certificate valid and auto-renewal tested
- [ ] Backups running and verified with test restore
- [ ] UptimeRobot monitoring active

---

## Production Status

**Deployment is NOT complete until:**
1. `curl https://telecntrx.payroo.xyz/api/health` returns `{"status":"healthy"}`
2. All 22 items in the manual verification checklist are checked
3. Default admin password has been changed
4. First database backup has been verified

The live domain has not been verified by the development team — this document provides the complete procedure. Verification must be performed by the operator on the actual VPS.
