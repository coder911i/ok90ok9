# DATABASE_MIGRATION_REPORT.md — Migrations & Reconciliation Plan

## Current Migration State
- The `schema_migrations` table exists in `data/store.db` with **0 rows** — schema creation runs via `CREATE TABLE IF NOT EXISTS` statements inside `server/db.js`.
- Seed logic runs inside `StoreDatabase.seedIfEmpty()` (gated by `NODE_ENV !== "production" || ALLOW_DEMO_SEED === "true"` for demo records, while baseline `kv_collections` config defaults populate when `categories` KV is absent).

## Pre-Launch Reconciliation Checklist (REQUIRED Before Touching Live Data)
1. **Take immutable backup snapshots** of:
   - Hostinger SQLite `data/store.db` (plus `-wal`/`-shm` after `VACUUM INTO` / checkpoint)
   - Any Hostinger legacy MySQL database (if active separately)
   - Remote Turso database (`turso db shell ... .dump`)
2. **Audit demo vs real records currently in `data/store.db`:**
   - **Products:** 93 non-demo products vs **14 `isDemo: true` products** (review & remove/unpublish demo SKUs before launch!).
   - **Customers:** 4 seeded/demo accounts (`cust-1..cust-4` including `@example.in`).
   - **Orders:** 3 seeded sample orders (`#ALS-8940`, `#ALS-8941`, `#ALS-8942`).
   - **Reviews:** 4 seeded reviews (`rev-1..rev-4`).
   - **Articles:** 4 seeded (`art-1..art-4`) + 3 imported UUID articles.
   - **Coupons:** 0 rows (verify intended launch coupons and insert via Admin Panel or migration).
   - **Admin Accounts:** 0 rows (must bootstrap Owner Admin securely via `/api/v1/auth/admin/bootstrap` immediately after deploy!).
3. **Never run `DELETE` or overwrite live customer/order/Kundali data** until diffs are reviewed and approved.

## Schema Gaps to Close Post-Launch / Before Scale
- Populate `schema_migrations` with versioned migration scripts (`001_initial.sql`, etc.).
- Expand `POST /api/v1/admin/restore` so it can restore **all** 25 tables transactionally (currently restores only `products`, `coupons`, `studio_settings`, `shipping_rules`, and `promo_popup`).
- Add a real `loyalty_accounts` + `loyalty_transactions` schema if Loyalty Points are required by the business.
