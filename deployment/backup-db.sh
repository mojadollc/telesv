#!/bin/bash
# ============================================================
# TELECENTRIX — Database Backup Script
# File: /var/www/telecentrix/deployment/backup-db.sh
#
# Schedule via cron (run as deploy user):
#   crontab -e
#   0 2 * * * /var/www/telecentrix/deployment/backup-db.sh >> /var/log/telecentrix/backup.log 2>&1
#
# RESTORE PROCEDURE:
#   See bottom of this file or docs/DEPLOYMENT.md
# ============================================================

set -euo pipefail

BACKUP_DIR="/var/backups/telecentrix/db"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/telecentrix_$TIMESTAMP.sql.gz"
RETENTION_DAYS=30
DB_NAME="telecentrix"
DB_USER="telecentrix_user"

# Load DATABASE_URL from env file if not already set
if [ -z "${DATABASE_URL:-}" ] && [ -f "/var/www/telecentrix/.env.production.local" ]; then
  export $(grep -E '^DATABASE_URL=' /var/www/telecentrix/.env.production.local | xargs)
fi

# ── Create backup directory ───────────────────────────────────
mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

# ── Run backup ────────────────────────────────────────────────
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Starting backup: $BACKUP_FILE"

pg_dump \
  --username="$DB_USER" \
  --host=localhost \
  --port=5432 \
  --format=plain \
  --no-password \
  "$DB_NAME" \
  | gzip -9 > "$BACKUP_FILE"

# ── Verify backup ─────────────────────────────────────────────
BACKUP_SIZE=$(du -sh "$BACKUP_FILE" | cut -f1)
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Backup complete: $BACKUP_FILE ($BACKUP_SIZE)"

# ── Rotate old backups ────────────────────────────────────────
find "$BACKUP_DIR" -name "telecentrix_*.sql.gz" -mtime +$RETENTION_DAYS -delete
REMAINING=$(ls "$BACKUP_DIR" | wc -l)
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Retention: kept $REMAINING backups (${RETENTION_DAYS}-day policy)"

# ── Optional: copy to remote storage ─────────────────────────
# Uncomment and configure to push backups offsite:
# aws s3 cp "$BACKUP_FILE" "s3://your-backup-bucket/telecentrix/db/" --storage-class STANDARD_IA
# rclone copy "$BACKUP_FILE" remote:telecentrix-backups/db/

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Backup job finished."

# ============================================================
# RESTORE PROCEDURE
# ============================================================
#
# 1. List available backups:
#    ls -lh /var/backups/telecentrix/db/
#
# 2. Stop the application (prevents writes during restore):
#    pm2 stop telecentrix telecentrix-worker
#
# 3. Drop and recreate the database:
#    sudo -u postgres psql -c "DROP DATABASE IF EXISTS telecentrix;"
#    sudo -u postgres psql -c "CREATE DATABASE telecentrix OWNER telecentrix_user;"
#
# 4. Restore from backup:
#    gunzip -c /var/backups/telecentrix/db/telecentrix_YYYYMMDD_HHMMSS.sql.gz \
#      | psql --username=telecentrix_user --host=localhost telecentrix
#
# 5. Verify row counts:
#    psql --username=telecentrix_user --host=localhost telecentrix \
#      -c "SELECT schemaname, tablename, n_live_tup FROM pg_stat_user_tables ORDER BY n_live_tup DESC LIMIT 20;"
#
# 6. Restart the application:
#    pm2 start deployment/ecosystem.config.js
#    pm2 status
#
# 7. Verify health:
#    curl https://telecntrx.payroo.xyz/api/health
# ============================================================
