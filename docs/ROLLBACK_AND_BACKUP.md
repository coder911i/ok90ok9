# Rollback, Backup & Disaster Recovery Guide — AstroLogical Solutions

Target Environment: **Hostinger VPS (Ubuntu/Debian) with Persistent NVMe Storage**  
Database: **SQLite in WAL Mode (`/var/data/store.db`)**  

---

## 1. Automated Nightly Backup Architecture

Because SQLite operates in Write-Ahead Logging (`WAL`) mode, creating a file copy of `store.db` while transactions are active could yield an incomplete snapshot. Therefore, backups use SQLite's native atomic hot backup API (`.backup`), which guarantees zero read/write blocking and 100% data consistency.

### 1.1 Hot Backup Shell Script (`/home/appuser/backup_db.sh`)
```bash
#!/bin/bash
set -e

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="/var/backups/als-db"
SOURCE_DB="/var/data/store.db"
TARGET_FILE="${BACKUP_DIR}/als_backup_${TIMESTAMP}.db"
LOG_FILE="/var/backups/als-db/backup.log"

mkdir -p "${BACKUP_DIR}"

echo "[$(date -u)] Starting atomic SQLite backup..." >> "${LOG_FILE}"

# Execute atomic SQLite hot backup without pausing reader/writer locks
sqlite3 "${SOURCE_DB}" ".backup '${TARGET_FILE}'"

# Compress backup to save disk space
gzip -9 "${TARGET_FILE}"
echo "[$(date -u)] Completed backup: ${TARGET_FILE}.gz" >> "${LOG_FILE}"

# Backup media uploads directory incrementally
rsync -a --delete /var/data/uploads/ "${BACKUP_DIR}/uploads_mirror/"

# Retention: Delete backups older than 30 days
find "${BACKUP_DIR}" -name "als_backup_*.db.gz" -type f -mtime +30 -exec rm -f {} \;
echo "[$(date -u)] Pruned backups older than 30 days." >> "${LOG_FILE}"
```

Make the script executable:
```bash
chmod 750 /home/appuser/backup_db.sh
chown appuser:appuser /home/appuser/backup_db.sh
```

### 1.2 Automated Cron Job Schedule
Install the backup script under `appuser`'s crontab:
```bash
# Edit appuser crontab
crontab -e -u appuser
```
Add the nightly schedule (runs every day at 02:00 AM server time):
```cron
0 2 * * * /home/appuser/backup_db.sh >/dev/null 2>&1
```

---

## 2. Tested Disaster Recovery & Database Restore Procedure

In the event of accidental data corruption, disk emergency, or database reset:

### Step 1: Stop the Application Service
```bash
sudo systemctl stop astrological
```

### Step 2: Archive the Current Corrupted/Faulty Database
```bash
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
mv /var/data/store.db "/var/data/store.db.corrupt_${TIMESTAMP}"
rm -f /var/data/store.db-wal /var/data/store.db-shm
```

### Step 3: Decompress and Restore the Target Backup
```bash
# Locate latest verified backup archive
LATEST_BACKUP=$(ls -t /var/backups/als-db/als_backup_*.db.gz | head -n 1)
echo "Restoring from: ${LATEST_BACKUP}"

# Decompress to /var/data/store.db
zcat "${LATEST_BACKUP}" > /var/data/store.db
chown appuser:appuser /var/data/store.db
chmod 660 /var/data/store.db
```

### Step 4: Validate Database Integrity
Run SQLite integrity check command:
```bash
sqlite3 /var/data/store.db "PRAGMA integrity_check;"
# Must output: ok
```

### Step 5: Start Service & Verify Health
```bash
sudo systemctl start astrological
sleep 2
curl -sf http://127.0.0.1:3000/api/v1/health | grep '"status":"ok"'
curl -sf http://127.0.0.1:3000/api/v1/ready | grep '"ready":true'
```

---

## 3. Application Release Rollback Procedure

If a new Git deployment or software release contains unforeseen regressions:

### Step 1: Revert Code to Previous Known-Good Commit
```bash
cd /home/appuser/app
# Identify previous stable commit from git log
git log --oneline -n 5

# Reset codebase to previous stable commit tag or SHA
git reset --hard PREVIOUS_COMMIT_SHA
```

### Step 2: Rebuild Static Bundles
```bash
npm install --omit=dev
npm run build
```

### Step 3: Restart Systemd Service
```bash
sudo systemctl restart astrological
```

### Step 4: Verify Deployment Reversion
```bash
# Check service logs for clean initialization
journalctl -u astrological -n 50 --no-pager

# Confirm storefront and health endpoints
curl -sI http://127.0.0.1:3000/ | grep "HTTP/1.1 200 OK"
curl -s http://127.0.0.1:3000/api/v1/health
```
