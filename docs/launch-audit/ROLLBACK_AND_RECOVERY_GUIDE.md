# ROLLBACK_AND_RECOVERY_GUIDE.md — Backup, Restore & Rollback

## 1. Safe SQLite Hot Backup (Hostinger VPS)
Run via cron (e.g., hourly & nightly) without locking active traffic:
```bash
sqlite3 /var/data/astro/store.db ".backup '/var/backups/astro/store-$(date +%Y%m%d-%H%M).db'"
tar -czf /var/backups/astro/uploads-$(date +%Y%m%d).tar.gz /var/data/astro/uploads
```
*Store encrypted off-server copies in Turso or object storage.*

## 2. Database Restore Procedure
1. Stop Node.js service (`pm2 stop astro` or `systemctl stop astro`).
2. Move current DB + WAL/SHM aside (NEVER delete until verified): `mv store.db store.db.broken && mv store.db-wal store.db-wal.broken 2>/dev/null; mv store.db-shm store.db-shm.broken 2>/dev/null`.
3. Copy verified backup into `/var/data/astro/store.db`.
4. Verify integrity: `sqlite3 /var/data/astro/store.db "PRAGMA integrity_check;"` (must output `ok`).
5. Restart service and verify `GET /api/v1/health` + `GET /api/v1/bootstrap`.

## 3. Application Release Rollback
1. Keep previous working release directory + `dist/` tarball (`/opt/astro/releases/prev`).
2. If smoke test fails after deploy:
   - Point symlink / PM2 back to previous release folder.
   - Restore pre-deploy SQLite snapshot only if a schema/data change corrupted records.
   - Verify HTTP 200 on `/`, `/api/v1/bootstrap`, `/#/shop`, `/#/kundali`.

## 4. Known Limitation to Remember
`POST /api/v1/admin/restore` currently restores **only** `products`, `coupons`, `studio_settings`, `shipping_rules`, and `promo_popup`. For full disaster recovery of orders, customers, reviews, consultations, and `kundali_leads`, use the **file-level SQLite backup** procedure above.
