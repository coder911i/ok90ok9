# DATABASE_FORENSIC_REPORT.md — Hostinger & Turso Investigation

## A. Local / Hostinger-Hosted Database (`data/store.db`)
- **Engine:** SQLite via Node.js 22 built-in `node:sqlite` (`DatabaseSync`), WAL journal mode (`store.db`, `store.db-wal`, `store.db-shm`).
- **Configured Env Path:** `SQLITE_DB_PATH` (defaults to `data/store.db`).
- **Direct Connection:** `server/db.js` (`StoreDatabase` class).
- **Tables Verified (25 tables, 14 custom indexes):**
  - `products`: **107 rows** (107 published; **93 non-demo**, **14 `isDemo: true`**)
  - `analytics_events`: **535 rows**
  - `audit_logs`: **15 rows**
  - `inventory_ledger`: **14 rows**
  - `kv_collections`: **15 rows** (`announcements`, `banners`, `blocked_dates`, `categories`, `consultants`, `consultation_services`, `consultation_slots`, `faqs`, `hero`, `promo_popup`, `seo_configs`, `shipping_rules`, `studio_settings`, `whatsapp`, `why_choose_us`)
  - `articles`: **7 rows** (4 seeded `art-1..4`, 3 imported UUIDs)
  - `customers`: **4 rows** (demo/default seed rows: `cust-1..cust-4`)
  - `reviews`: **4 rows** (seeded `rev-1..rev-4`)
  - `orders`: **3 rows** (seeded `#ALS-8940..#ALS-8942`)
  - `otp_challenges`: **3 rows**
  - `payment_logs`: **3 rows**
  - `pod_requests`: **1 row**
  - `refunds`: **1 row**
  - **0 rows:** `admin_accounts`, `consultations`, `contact_submissions`, `coupons`, `in_house_sales`, `kundali_leads`, `newsletter_subscribers`, `outsourced_sales`, `partner_payouts`, `sales_partners`, `schema_migrations`, `support_tickets`.

### Important Note on Hostinger MySQL Screenshot
An earlier Hostinger dashboard screenshot referenced a MySQL `DATABASE_URL` (`mysql://...`). **This codebase does NOT contain a MySQL client (`mysql2`, Prisma, Drizzle) and does NOT read `DATABASE_URL`.** It uses `node:sqlite` + optional HTTP bridge (`HOSTINGER_BACKEND_URL`) + optional Turso (`@libsql/client`).

## B. Turso Database (`server/services/tursoSync.js`)
- **Env Vars:** `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` (**NOT SET** in this workspace container).
- **Client:** `@libsql/client/http` (normalizes `libsql://` to `https://`).
- **Live Remote Inspection Status:** **BLOCKED** — Turso credentials are unavailable in this runtime environment, so remote table counts and diffs against `data/store.db` cannot be inspected from here.
- **Critical Gap Found & Fixed:** `TURSO_SYNC_TABLES` previously listed only **24 of 25 tables** — **`kundali_leads` was omitted**. Fixed in `server/services/tursoSync.js` and covered by `server/tests/turso_sync.test.js`.

## C. Indexes Present (14)
`analytics_events.idx_analytics_events_created`, `articles.idx_articles_slug`, `customers.idx_customers_email`, `customers.idx_customers_phone`, `inventory_ledger.idx_inventory_ledger_product_id`, `kundali_leads.idx_kundali_leads_created`, `orders.idx_orders_customer_email`, `orders.idx_orders_idempotency_key`, `orders.idx_orders_status`, `otp_challenges.idx_otp_challenges_target`, `outsourced_sales.idx_outsourced_sales_partner`, `partner_payouts.idx_partner_payouts_partner`, `products.idx_products_category_status`, `reviews.idx_reviews_product_status`.
