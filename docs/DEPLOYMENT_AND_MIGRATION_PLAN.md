# Production Deployment & Data Migration Plan

**Project:** AstroLogical Solutions™ / Namastubhyam™  
**Frontend Domain:** `https://astrologicalsolutions.in` (and `https://www.astrologicalsolutions.in`)  
**Backend Domain:** `https://astrologicalsolutions.astrologicalsolutions.in`  
**Prepared Date:** 2026-12-29  
**Companion Report:** `docs/PM_STATUS_REPORT_FOR_CHATGPT.md`

> **Security Rule:** NEVER commit `.env`, `*.db`, `*.sql`, `data/`, or `uploads/` to GitHub or place database dumps inside `public/`. All placeholder secrets below must be set directly in Hostinger / hosting environment settings.

---

## Target Architecture (Recommended Production Setup)

```text
Customers / Search Engines
        │
        ▼
https://astrologicalsolutions.in  (Static Vite build `dist/` OR served directly by server.js)
        │  API calls (/api/v1/*) & uploaded media (/uploads/*)
        ▼
https://astrologicalsolutions.astrologicalsolutions.in  (Hostinger Node.js 22 + PM2 `server.js`)
        ├── Primary Database: Persistent SQLite on disk (`data/store.db`, WAL mode)
        ├── Off-site Backup:  Turso libSQL (AWS Mumbai, `sqlite-primary+turso-backup`)
        ├── Media Storage:    Persistent disk directory (`UPLOADS_DIR` / `uploads/products/`)
        └── Integrations:     PayU, Google OAuth, SMTP (+ optional Shiprocket, MSG91, WhatsApp, GA4)
```

---

## Phase 0 — Pre-Launch Repo Cleanup & Build Freeze

Run these actions after PM (ChatGPT) sign-off:

1. **Repo hygiene (already completed locally — push to GitHub):**
   - Unused `src/data/seedData.ts` deleted (`0` `.ts`/`.tsx` files remain).
   - `.gitignore` updated (`data/` → `/data/`, `uploads/` → `/uploads/`) so `src/data/seedData.js` is tracked on GitHub and Vercel builds cleanly.
2. **Confirm zero `.sql` dumps in repo/public:**
   ```bash
   find . -iname '*.sql' -not -path './node_modules/*' -not -path './.git/*'
   # Must return empty
   ```
3. **Rebuild fresh production bundle & refresh exports:**
   ```bash
   npm install
   npm run build        # produces clean dist/
   npm run lint
   npm test             # verify 45/45 pass
   ```
   - Regenerate `exports/frontend.zip` from the new `dist/` (current `exports/frontend.zip` is stale from `10:06`).
   - Archive or delete stale `exports/backend.zip` so only `exports/hostinger-backend.zip` is used.
4. **Rotate old credentials immediately:**
   - Change Hostinger / GitHub / old MySQL passwords.
   - Generate a fresh production `JWT_SECRET` (minimum 48 random bytes).
   - Never reuse old developer `ADMIN_PASSCODE` or session tokens.

---

## Phase 1 — Production Environment Variables Checklist

Configure these in Hostinger Node.js App → Environment Variables (or server `.env` outside public webroot):

### Mandatory for Launch
| Variable | Production Value / Guidance |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `PORT` | `3000` (or Hostinger-assigned port) |
| `FRONTEND_URL` | `https://astrologicalsolutions.in,https://www.astrologicalsolutions.in` |
| `HOSTINGER_BACKEND_URL` | `https://astrologicalsolutions.astrologicalsolutions.in` |
| `SQLITE_DB_PATH` | Persistent path outside build overwrite dir (e.g., `/var/data/als/store.db` or `data/store.db` on persistent disk) |
| `SQLITE_BACKUP_DIR` | Persistent backup dir (e.g., `data/backups`) |
| `UPLOADS_DIR` | Persistent uploads dir containing legacy `/uploads/products/` |
| `ALLOW_DEMO_SEED` | **`false`** (critical — prevents demo orders/customers/reviews from seeding) |
| `JWT_SECRET` | Fresh random secret (`openssl rand -hex 48`) |
| `ADMIN_EMAIL` | Owner email |
| `TURSO_DATABASE_URL` | Turso AWS Mumbai URL (`libsql://...` or `https://...`) |
| `TURSO_AUTH_TOKEN` | Turso read/write token |
| `GOOGLE_CLIENT_ID` | Production Google OAuth Client ID |
| `PAYU_MODE` | `production` (use `test` only during staging smoke test) |
| `PAYU_MERCHANT_KEY` | Live PayU merchant key |
| `PAYU_MERCHANT_SALT` | Live PayU merchant salt |
| `PAYU_SURL` | `https://astrologicalsolutions.in/api/v1/payments/payu/success` |
| `PAYU_FURL` | `https://astrologicalsolutions.in/api/v1/payments/payu/failure` |
| `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS` | Live SMTP credentials (verify SPF/DKIM) |
| `INVOICE_SELLER_LEGAL_NAME` | Registered legal business name |
| `INVOICE_SELLER_ADDRESS` | Dispatch & registered GST address |
| `INVOICE_SELLER_GSTIN` | Live GSTIN (or blank if unregistered) |

### Strongly Recommended / Pending Credentials
| Variable | Purpose |
| :--- | :--- |
| `SHIPROCKET_DRIVER=live`, `SHIPROCKET_EMAIL`, `SHIPROCKET_PASSWORD`, `SHIPROCKET_PICKUP_LOCATION`, `SHIPROCKET_PICKUP_POSTCODE` | Live shipping rates, AWB creation, courier tracking |
| `SMS_DRIVER`, `MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID` | Transactional SMS & OTP (required if `PHONE_OTP_REQUIRED=true`) |
| `MESSAGING_DRIVER`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN` | Automated WhatsApp order updates |
| `GOOGLE_BUSINESS_REVIEW_URL` | Post-delivery Google review link |
| `GEMINI_API_KEY` | Server-side AstroBot widget (leave blank to disable) |

> **Frontend env:** If hosting static frontend separately on `astrologicalsolutions.in`, set `VITE_API_BASE_URL=https://astrologicalsolutions.astrologicalsolutions.in/api/v1` (or proxy `/api/*` and `/uploads/*` to the backend domain on the same origin to avoid CORS/cookie issues).

---

## Phase 2 — Database & MySQL Migration Strategy

### Clean Launch vs Carrying Dev Snapshot
- **Recommended (Clean Launch):** Do **NOT** copy the 3 dev-seed orders (`#ALS-8940..8942`), 4 demo customers, or 3 demo reviews (`rev-1..3`) into production.
- **Step-by-step on Hostinger server (SSH):**
  1. Boot the app once with `NODE_ENV=production` and `ALLOW_DEMO_SEED=false` so SQLite initializes schema (`25` tables) + studio catalogue (`INITIAL_PRODUCTS`).
  2. Create a WAL-safe pre-migration snapshot:
     ```bash
     mkdir -p data/backups
     node -e "const {DatabaseSync}=require('node:sqlite'); const db=new DatabaseSync('data/store.db'); db.exec(\"VACUUM INTO 'data/backups/pre-migration.db'\"); db.close();"
     ```
  3. Upload the legacy MySQL dump to a **private directory outside `public/`** (e.g., `/tmp/u944569213_data_dev_astro.sql`, `chmod 600`).
  4. **Dry-run first** (no writes):
     ```bash
     node scripts/import-mysql-dump.js \
       --sql /tmp/u944569213_data_dev_astro.sql \
       --db data/store.db \
       --asset-base https://astrologicalsolutions.astrologicalsolutions.in \
       --dry-run
     ```
  5. **Apply migration** (idempotent — safe to re-run):
     ```bash
     node scripts/import-mysql-dump.js \
       --sql /tmp/u944569213_data_dev_astro.sql \
       --db data/store.db \
       --asset-base https://astrologicalsolutions.astrologicalsolutions.in
     ```
     *(Optional flags if PM approves: `--include-drafts` for 1 draft blog, `--include-inquiries` for 3 contacts + 3 cancelled PoD + 2 Vaidik Vidhya submissions, `--sync-prices` for Badrinath Dhoop `298.99` vs `299`.)*
  6. **Verify idempotency & integrity:** Re-run the same command once and confirm `inserted: 0, updated: 0, galleryImagesAdded: 0, faqsAdded: 0`. Run `PRAGMA integrity_check;` → must return `ok`.
  7. **Delete the temporary `.sql` dump immediately** from `/tmp/`:
     ```bash
     rm -f /tmp/u944569213_data_dev_astro.sql
     ```
  8. **Verify Turso backup sync:** Restart the Node process and check `/api/v1/health` shows `"persistence": "sqlite-primary+turso-backup"` and the Mumbai Turso host.

> **Important SQLite Backup Rule:** Always back up using `VACUUM INTO` or `/admin/backup/download` — never run bare `cp data/store.db` alone while WAL mode is active (otherwise uncheckpointed writes in `data/store.db-wal` are missed).

---

## Phase 3 — Media Assets Migration (`uploads/products/`)

**Critical Launch Dependency:** `93` migrated products (`351` gallery image URLs) load from:
```text
https://astrologicalsolutions.astrologicalsolutions.in/uploads/products/<product_id>/<file>_full.webp
```

1. Back up the entire `uploads/` directory from the old Hostinger server (`tar -czf uploads-backup.tar.gz uploads/`).
2. Restore/extract it into `UPLOADS_DIR` on the new Hostinger Node.js app (outside build-wipe directories so redeploys never erase uploads).
3. Spot-check at least 5 image URLs from different categories return HTTP `200` and `image/webp`.

---

## Phase 4 — Hostinger Backend Deployment

1. Confirm Node.js **22.x** is selected in Hostinger (matches `.nvmrc`: `22` and `engines.node: >=22.13.0`).
2. Upload & extract `exports/hostinger-backend.zip` (or connect GitHub repo) into the app directory.
3. Install dependencies & build (if serving frontend from same app):
   ```bash
   npm ci --omit=dev
   ```
4. Start/restart via PM2 (`ecosystem.config.cjs`) or Hostinger Node.js panel:
   ```bash
   pm2 start ecosystem.config.cjs
   pm2 save
   ```
5. Enable SSL/HTTPS (Let's Encrypt) on `astrologicalsolutions.astrologicalsolutions.in`.
6. Confirm health endpoint:
   ```bash
   curl -sf https://astrologicalsolutions.astrologicalsolutions.in/api/v1/health
   ```
   Verify: `"status": "ok"`, `"productsCount": 199`, `"payuConfigured": true`, `"googleOAuthConfigured": true`, `"smtpConfigured": true`, `"persistence": "sqlite-primary+turso-backup"`.

---

## Phase 5 — Frontend Deployment & Domain Wiring

1. Build `dist/` cleanly with `npm run build`.
2. Deploy `dist/` to `https://astrologicalsolutions.in` (either directly served by `server.js` on Hostinger or static host + reverse proxy `/api/*` and `/uploads/*` to Hostinger backend).
3. Update external provider allowlists:
   - **Google Cloud Console → OAuth 2.0 Client:** Add Authorized JavaScript Origins `https://astrologicalsolutions.in` and `https://www.astrologicalsolutions.in`.
   - **PayU Merchant Dashboard:** Whitelist `https://astrologicalsolutions.in/api/v1/payments/payu/success` and `.../failure` (plus webhook URL if enabled).
   - **DNS:** Verify A/CNAME records, HTTPS redirect (HTTP → HTTPS), and `www` ↔ apex canonical redirect.

---

## Phase 6 — Admin Panel Launch Configuration (Day 0)

1. Open `https://astrologicalsolutions.in/#/admin` and bootstrap the owner account (`admin_accounts` starts at `0`). Enable 2FA immediately.
2. **Coupons:** Review `WELCOME100` (expires **2026-12-30**) — extend expiry date or deactivate. Confirm `SAVE50`, `COSMOS10`, `RUDRA15`, `FREESHIP` rules.
3. **Announcements:** Review the 6 paused legacy MySQL announcements (especially free shipping threshold `₹1,000` vs `₹1,999` in Shipping Rules) and activate only matching offers.
4. **Reviews:** Moderate the 1 pending migrated review in Admin → Reviews.
5. **Shipping & GST:** Verify `freeShippingThreshold`, zone rates, seller legal name, address, and GSTIN in Admin → Settings.
6. **Product Copy Roadmap:** Schedule cleanup of the **56 product descriptions** containing `[mm]`, `[count]`, `[cm]`, `[confirm]` placeholders (via Admin → Products or XLSX/CSV import).

---

## Phase 7 — Pre-Announcement End-to-End Smoke Tests

- [ ] Homepage loads with Shri Yantra hero, dual dhoop sticks, `Namastubhyam` logo badges on Pooja Essentials, zero console errors, responsive on mobile (390px) & desktop (1440px).
- [ ] All 11 categories & 33 subcategory icons render; clicking `Pooja Essentials` opens `Namastubhyam` branded catalog.
- [ ] Sample enriched product opens with **multiple gallery images** (no broken `/uploads/` 404s) and **Product Questions & Care (FAQs)** expanded.
- [ ] Guest checkout PIN check returns correct city/state/GST code (e.g., `110054` → Delhi `07`, `248001` → Uttarakhand `05`).
- [ ] One real small **PayU** prepaid test order completes, sends SMTP email confirmation, deducts stock atomically, and generates a downloadable **GST PDF invoice**.
- [ ] Cancel that test order in Admin and verify stock restores accurately in `inventory_ledger`.
- [ ] Test **Google Sign-In** (verify 5% first sign-in discount applies once only) and logout.
- [ ] Test **Kundali Maker** PDF export and **Consultation Booking** flow.
- [ ] Test **Admin Backup Download** (`/admin/backup/download`) and verify a valid `.db` artifact downloads.
- [ ] Verify `https://astrologicalsolutions.in/assets/aistudio/...sql` returns **404** (no SQL dump exposed).

---

## Phase 8 — Rollback & Disaster Recovery Runbook

1. **Application Rollback:** Redeploy previous Hostinger zip / Git commit tag and run `pm2 reload astrological-solutions`.
2. **Database Rollback (Physical SQLite Restore):**
   - Stop app or use Admin → Settings → Backup Restore (`/admin/backup/restore`) with `data/backups/pre-migration.db` (automatically validates SQLite integrity and cleans `-wal`/`-shm` sidecars before reopening).
   - Manual CLI rollback:
     ```bash
     pm2 stop astrological-solutions
     cp data/backups/pre-migration.db data/store.db
     rm -f data/store.db-wal data/store.db-shm
     pm2 start astrological-solutions
     ```
3. **Catastrophic Host Loss:** Provision fresh server → install Node 22 → deploy backend + `uploads/` → set `TURSO_DATABASE_URL`/`TURSO_AUTH_TOKEN` (switch restore mode) or upload latest downloaded `.db` backup.

---

## Phase 9 — Post-Launch P1 / P2 Backlog

1. **SEO Fixes (P1):**
   - Update `public/llms.txt` (`Namastubhyam`, remove `ASTROVIDYA`).
   - Add a dedicated 1200×630 `og:image` (replace `/favicon.png`).
   - Pass `schemas` in `ShopPage.jsx` `applySeoHead(...)` and deduplicate static vs dynamic JSON-LD.
   - Add `/legal` routes to dynamic `/sitemap.xml` and plan migration from `/#/` hash routing to History API clean URLs.
   - Add automated SEO smoke tests in `server/tests/`.
2. **Daily Automated Backup Cron (P1):** Schedule daily SQLite `VACUUM INTO` snapshot to off-host storage + retention (14–30 days).
3. **Product Content Polish (P1):** Replace remaining 56 `[mm]`/`[count]`/`[cm]`/`[confirm]` placeholders.
4. **Feature Extensions (P2, upon PM sign-off):**
   - Per-customer coupon redemption limit enforcement.
   - Loyalty Points ledger & redemption UI (if required in Phase 2).
   - Surface 172 migrated `mysql_mobile_numerology_rules` in a live Mobile Numerology checker.
   - Expand live Consultation packages from 4 to the 20 migrated `mysql_consultation_catalog` services.
