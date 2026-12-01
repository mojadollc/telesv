#!/bin/bash
# ============================================================
# TELECENTRIX — Production Deployment Script
# File: /var/www/telecentrix/deployment/deploy.sh
#
# Usage:
#   chmod +x deployment/deploy.sh
#   ./deployment/deploy.sh
#
# For rollback:
#   ./deployment/deploy.sh --rollback
#
# NEVER run as root. Run as the deploy user.
# ============================================================

set -euo pipefail

APP_DIR="/var/www/telecentrix"
LOG_DIR="/var/log/telecentrix"
BACKUP_DIR="/var/backups/telecentrix"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
ROLLBACK=false

# ── Parse arguments ──────────────────────────────────────────
for arg in "$@"; do
  case $arg in
    --rollback) ROLLBACK=true ;;
  esac
done

# ── Colour helpers ───────────────────────────────────────────
GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'
info()    { echo -e "${GREEN}[INFO]${NC}  $1"; }
warn()    { echo -e "${YELLOW}[WARN]${NC}  $1"; }
error()   { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# ── Rollback ─────────────────────────────────────────────────
if [ "$ROLLBACK" = true ]; then
  info "Rolling back to previous build..."
  PREV_BUILD=$(ls -td "$APP_DIR"/.next_backup_* 2>/dev/null | head -1)
  if [ -z "$PREV_BUILD" ]; then
    error "No backup build found. Cannot rollback."
  fi
  rm -rf "$APP_DIR/.next"
  cp -r "$PREV_BUILD" "$APP_DIR/.next"
  pm2 reload ecosystem.config.js --update-env
  info "Rollback complete. Restored from: $PREV_BUILD"
  pm2 status
  exit 0
fi

# ── Pre-flight checks ─────────────────────────────────────────
info "Running pre-flight checks..."

[ -d "$APP_DIR" ]           || error "App directory $APP_DIR not found"
[ -f "$APP_DIR/.env.production.local" ] || error ".env.production.local not found"
command -v node  >/dev/null || error "Node.js not installed"
command -v npm   >/dev/null || error "npm not installed"
command -v pm2   >/dev/null || error "PM2 not installed"
command -v psql  >/dev/null || error "psql not installed"

NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
[ "$NODE_VERSION" -ge 20 ] || error "Node.js 20+ required (found v$NODE_VERSION)"

info "Pre-flight checks passed."

# ── Create directories ────────────────────────────────────────
mkdir -p "$LOG_DIR" "$BACKUP_DIR"

# ── Pull latest code ──────────────────────────────────────────
info "Pulling latest code..."
cd "$APP_DIR"
git fetch origin main
git diff --quiet HEAD origin/main || git pull origin main

# ── Backup current build ──────────────────────────────────────
if [ -d "$APP_DIR/.next" ]; then
  info "Backing up current build..."
  cp -r "$APP_DIR/.next" "$APP_DIR/.next_backup_$TIMESTAMP"
  # Keep only the 3 most recent backups
  ls -td "$APP_DIR"/.next_backup_* 2>/dev/null | tail -n +4 | xargs rm -rf || true
fi

# ── Install dependencies ──────────────────────────────────────
info "Installing dependencies..."
npm ci --omit=dev=false

# ── Generate Prisma client ────────────────────────────────────
info "Generating Prisma client..."
npx prisma generate

# ── Run database migrations ───────────────────────────────────
info "Running database migrations..."
npx prisma migrate deploy

# ── Build Next.js ─────────────────────────────────────────────
info "Building Next.js application..."
npm run build

# ── Verify build output ───────────────────────────────────────
[ -d "$APP_DIR/.next" ] || error "Build failed — .next directory not found"
info "Build verified."

# ── Reload PM2 (zero-downtime) ────────────────────────────────
info "Reloading PM2 processes..."
if pm2 list | grep -q "telecentrix"; then
  pm2 reload deployment/ecosystem.config.js --update-env
else
  pm2 start deployment/ecosystem.config.js
  pm2 save
fi

# ── Health check ──────────────────────────────────────────────
info "Waiting for application to start..."
sleep 5

HEALTH_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/api/health || echo "000")
if [ "$HEALTH_STATUS" = "200" ]; then
  info "Health check passed (HTTP $HEALTH_STATUS)"
else
  warn "Health check returned HTTP $HEALTH_STATUS — check logs"
  warn "Run: pm2 logs telecentrix --lines 50"
fi

# ── Summary ───────────────────────────────────────────────────
info "Deployment complete at $TIMESTAMP"
pm2 status
echo ""
info "Verify live: https://telecntrx.payroo.xyz/api/health"
