#!/bin/bash
# ============================================================
# TELECENTRIX — Health Check & Monitoring Script
# File: /var/www/telecentrix/deployment/healthcheck.sh
#
# Schedule via cron (every 5 minutes):
#   crontab -e
#   */5 * * * * /var/www/telecentrix/deployment/healthcheck.sh >> /var/log/telecentrix/healthcheck.log 2>&1
# ============================================================

set -euo pipefail

APP_URL="https://telecntrx.payroo.xyz"
LOCAL_URL="http://127.0.0.1:3000"
ALERT_EMAIL="admin@telecntrx.payroo.xyz"
LOG_FILE="/var/log/telecentrix/healthcheck.log"
TIMESTAMP=$(date '+%Y-%m-%d %H:%M:%S')

pass() { echo "[$TIMESTAMP] ✓ $1"; }
fail() { echo "[$TIMESTAMP] ✗ $1"; }

FAILURES=0

# ── 1. Local health endpoint ──────────────────────────────────
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 "$LOCAL_URL/api/health" || echo "000")
if [ "$HTTP_CODE" = "200" ]; then
  pass "Local health endpoint: HTTP $HTTP_CODE"
else
  fail "Local health endpoint: HTTP $HTTP_CODE"
  FAILURES=$((FAILURES + 1))
fi

# ── 2. Database connectivity (via health endpoint JSON) ───────
DB_STATUS=$(curl -s --max-time 10 "$LOCAL_URL/api/health" | grep -o '"database":{"status":"[^"]*"' | grep -o '"[^"]*"$' | tr -d '"' || echo "unknown")
if [ "$DB_STATUS" = "up" ]; then
  pass "Database: $DB_STATUS"
else
  fail "Database: $DB_STATUS"
  FAILURES=$((FAILURES + 1))
fi

# ── 3. Redis connectivity ─────────────────────────────────────
REDIS_PING=$(redis-cli -u "${REDIS_URL:-redis://127.0.0.1:6379}" ping 2>/dev/null || echo "FAIL")
if [ "$REDIS_PING" = "PONG" ]; then
  pass "Redis: PONG"
else
  fail "Redis: $REDIS_PING"
  FAILURES=$((FAILURES + 1))
fi

# ── 4. PM2 process status ─────────────────────────────────────
APP_STATUS=$(pm2 jlist 2>/dev/null | python3 -c "
import sys, json
procs = json.load(sys.stdin)
app = next((p for p in procs if p['name'] == 'telecentrix'), None)
print(app['pm2_env']['status'] if app else 'not_found')
" 2>/dev/null || echo "unknown")

if [ "$APP_STATUS" = "online" ]; then
  pass "PM2 telecentrix: $APP_STATUS"
else
  fail "PM2 telecentrix: $APP_STATUS"
  FAILURES=$((FAILURES + 1))
  # Attempt auto-recovery
  pm2 restart telecentrix 2>/dev/null || true
fi

WORKER_STATUS=$(pm2 jlist 2>/dev/null | python3 -c "
import sys, json
procs = json.load(sys.stdin)
w = next((p for p in procs if p['name'] == 'telecentrix-worker'), None)
print(w['pm2_env']['status'] if w else 'not_found')
" 2>/dev/null || echo "unknown")

if [ "$WORKER_STATUS" = "online" ]; then
  pass "PM2 telecentrix-worker: $WORKER_STATUS"
else
  fail "PM2 telecentrix-worker: $WORKER_STATUS"
  FAILURES=$((FAILURES + 1))
  pm2 restart telecentrix-worker 2>/dev/null || true
fi

# ── 5. Disk space ─────────────────────────────────────────────
DISK_USAGE=$(df /var/www/telecentrix | awk 'NR==2 {print $5}' | tr -d '%')
if [ "$DISK_USAGE" -lt 85 ]; then
  pass "Disk usage: ${DISK_USAGE}%"
else
  fail "Disk usage critical: ${DISK_USAGE}%"
  FAILURES=$((FAILURES + 1))
fi

# ── 6. SSL certificate expiry ─────────────────────────────────
CERT_EXPIRY=$(echo | openssl s_client -servername telecntrx.payroo.xyz \
  -connect telecntrx.payroo.xyz:443 2>/dev/null \
  | openssl x509 -noout -enddate 2>/dev/null \
  | cut -d= -f2 || echo "")

if [ -n "$CERT_EXPIRY" ]; then
  EXPIRY_EPOCH=$(date -d "$CERT_EXPIRY" +%s 2>/dev/null || echo "0")
  NOW_EPOCH=$(date +%s)
  DAYS_LEFT=$(( (EXPIRY_EPOCH - NOW_EPOCH) / 86400 ))
  if [ "$DAYS_LEFT" -gt 14 ]; then
    pass "SSL certificate: expires in ${DAYS_LEFT} days"
  else
    fail "SSL certificate: expires in ${DAYS_LEFT} days — renew now"
    FAILURES=$((FAILURES + 1))
  fi
fi

# ── Summary ───────────────────────────────────────────────────
echo "[$TIMESTAMP] Health check complete — $FAILURES failure(s)"

# Alert on failures (requires mail or sendmail configured)
if [ "$FAILURES" -gt 0 ] && command -v mail >/dev/null 2>&1; then
  echo "TELECENTRIX health check failed: $FAILURES issue(s) at $TIMESTAMP. Check $LOG_FILE" \
    | mail -s "TELECENTRIX Alert: $FAILURES health check failure(s)" "$ALERT_EMAIL" 2>/dev/null || true
fi

exit $FAILURES
