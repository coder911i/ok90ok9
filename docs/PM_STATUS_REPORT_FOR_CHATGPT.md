# Project Status Report for ChatGPT (Project Manager)

**Project:** AstroLogical Solutions™ / Namastubhyam™ (`astrologicalsolutions.in`)  
**Prepared by:** Google AI Studio Build Agent  
**Report Date:** 2026-12-29  
**Companion Document:** `docs/DEPLOYMENT_AND_MIGRATION_PLAN.md`  
**Overall Launch Readiness:** **~85% Ready (Staging Verified — Go Live Blocked Only on P0 Ops/Credentials & Asset Hosting)**

> **To ChatGPT (Project Manager):** Everything in this report is verified directly against the live workspace files, SQLite database (`data/store.db`), running Express API (`/api/v1/health`), test suite (`npm test`), and build/lint checks. No secrets, API keys, tokens, password hashes, or customer PII are included.

---

## 1. Executive Summary

- **Core app is production-engineered and working:** Full React 19 + Vite 8 storefront (30 pages, 28 components) + Express 4 backend (**104 API routes**) + **SQLite primary (`node:sqlite`, 25 tables) + Turso AWS Mumbai backup (`sqlite-primary+turso-backup`)**.
- **All automated checks pass right now:**
  - `npm run build` (`vite build`): **PASS**
  - `npm run lint` (`node --check server.js && node --check api/index.js && node --check vite.config.js`): **PASS**
  - `node --check scripts/import-mysql-dump.js`: **PASS**
  - `npm test`: **45 / 45 PASS** (0 failures, 0 skipped) across 5 suites
- **Old Hostinger MySQL dump (`u944569213_data_dev_astro`) has been safely analyzed and migrated** via the new reusable idempotent script `scripts/import-mysql-dump.js`, and the uploaded `.sql` file has been **deleted from `/public/assets/aistudio/`** (0 `.sql` files remain anywhere in the repo).
- **Live catalog is enriched and ready:** **199 products** across **11 main categories**, **463 gallery images** (97 products with multiple views), **70 real product FAQs**, **5 coupons**, **7 articles** (6 Live, 1 Draft), **20 archived MySQL consultation service definitions**, and **172 archived mobile numerology rules**.
- **Main blockers before public launch:** Hostinger backend deploy + preserving `/uploads/products/` images (93 products / 351 gallery URLs depend on them), setting missing production integrations (**Shiprocket, SMS/MSG91, WhatsApp Cloud API, GA4**), rotating old developer credentials, and addressing stale `exports/frontend.zip` + remaining SEO/copy cleanup items listed below.

---

## 2. Verified Repository & Architecture Inventory

| Item | Verified Current State |
| :--- | :--- |
| **Runtime & Module System** | Node.js `>=22.13.0` (`.nvmrc`: `22`), ESM (`"type": "module"`), JavaScript/JSX |
| **JS/JSX/MJS/CJS Source Files** | `99` files (excluding `node_modules/`, `dist/`, `build/`) |
| **Stray TS/TSX Files Remaining** | **`0`** (`src/data/seedData.ts` deleted; `api/index.ts` already removed; active file is `src/data/seedData.js`) |
| **Frontend Stack** | React `19.0.1`, Vite `8.3.0`, Tailwind CSS `4.3.3` (`@tailwindcss/vite`), `lucide-react`, `three` `0.187.0` |
| **Frontend Pages (`src/pages/`)** | `30` pages (Storefront, Shop, PDP, Cart/Checkout, Auth, Profile, Orders, Wishlist, PaymentStatus, Consultations, Kundali, Numerology/Vastu, PoD, Journal/Article, About, Contact, FAQ, Legal, NotFound + 10 Admin pages) |
| **Components (`src/components/`)** | `28` components (including `SubcategoryIcon.jsx`, `NaturalShankhSections.jsx`, `StorefrontLayout.jsx`, `CartDrawer.jsx`, `QuickViewModal.jsx`, `HeroCelestial3D.jsx`, `HoroscopeWheel3D.jsx`, `AmbientDhoopSmoke.jsx`, `DhoopSticksCorner.jsx`, `GeminiChatWidget.jsx`) |
| **Backend Entry** | `server.js` (Express 4, serves API + static `dist/` + dynamic `/sitemap.xml` + Vite middleware in dev), `api/index.js` (Vercel serverless wrapper still present) |
| **Backend Modules (`server/`)** | `db.js`, `routes/apiV1.js` (**104 routes**), `routes/geminiChat.js`, `services/tursoSync.js`, `services/hostingerBridge.js`, 11 utils (`auth.js`, `env.js`, `invoicePdf.js`, `kundaliPdf.js`, `logger.js`, `mailer.js`, `pricing.js`, `rateLimit.js`, `shipping.js`, `sqliteBackup.js`, `urlGuard.js`) |
| **Migration Tooling** | `scripts/import-mysql-dump.js` (zero-dep, idempotent, dry-run supported, PII-safe) |
| **Process Manager / Hosting Config** | `ecosystem.config.cjs` (PM2 fork mode, `server.js`, port `3000`, 512M max memory), `vercel.json` (still present) |
| **Tests (`server/tests/`)** | **45 tests across 5 files:** `commerce.test.js` (13), `security_and_health.test.js` (13), `prd_audit.test.js` (11), `backup_restore.test.js` (5), `turso_sync.test.js` (3) |
| **Export Bundles (`exports/`)** | `hostinger-backend.zip` (**146 KB, fresh — updated 2026-12-29 11:48**, includes `scripts/import-mysql-dump.js` & `.gitignore`, 0 `.sql` files); `frontend.zip` (**5.6 MB, STALE — 10:06**, needs rebuild); `backend.zip` (**107 KB, STALE — 10:06**) |
| **Sensitive `.sql` Files in Repo** | **`0`** (verified removed from `public/assets/aistudio/`, and `*.sql` added to `.gitignore`) |

---

## 3. Work Completed in Recent AI Studio Sessions

1. **Namastubhyam™ Branding & Subcategory Icon System:**
   - Preserved `id: "Pooja Essentials"`, `slug: "pooja-essentials"`, `order: 8` while displaying **`Namastubhyam`** label across storefront surfaces.
   - Created `src/components/SubcategoryIcon.jsx` with 33 bespoke 2D heritage vector SVG icons covering all 11 categories / 33 subcategories plus `<NamastubhyamLogoBadge>` shown on all Pooja Essentials product views (`ProductCard`, `QuickViewModal`, `ProductDetailPage`, carousels, search).
   - Restored the original watercolor Pooja Essentials card on the *Explore AstroLogical Solutions™* section per user direction.
2. **Visual & Layout Refinements (UI Verified):**
   - Centered the *Explore AstroLogical Solutions™* heading symmetrically and added a mirrored left-side dhoop-stick motif matching the right side (`NaturalShankhSections.jsx`).
   - Tuned the hero Shri Yantra radial scrim opacity (`HomePage.jsx`) so both background artwork and foreground text remain clear and legible.
3. **Recovery from Accidental GitHub Pull (`c367fae` TypeScript Branch) + 4 Real Bugfixes Merged (Zero UI Regression):**
   - Removed 77 duplicate pulled `.ts`/`.tsx` files and restored JS/JSX runtime (`package.json`, `index.html`, `vercel.json`, `public/llms.txt`, `public/sitemap.xml`, `src/index.css`).
   - Merged the 4 valid bugfixes from `c367fae`:
     1. `server/routes/apiV1.js:467`: fixed SQLite double-quote string bug (`email != ""` → `email != ''`).
     2. `server/utils/shipping.js`: added `PIN_PREFIX_ZONE` (22 major 2-digit Indian PIN prefixes with corrected GST state codes, e.g., Gurugram `06`, Chandigarh `04`, Dehradun `05`, Bhubaneswar `21`, Guwahati `18`).
     3. `src/pages/CartCheckoutPage.jsx`: added `cleanStreet()` helper + blank guest checkout defaults.
     4. `src/pages/AdminLoginPage.jsx`: destructured and awaited `retryBootstrap()` after bootstrap and 2FA verify.
   - Reinstalled dependencies (`nodemailer`, `@libsql/client@^0.18.0`).
4. **Old Hostinger MySQL Dump Analysis & Live SQLite Migration:**
   - Built `scripts/import-mysql-dump.js` (zero-dependency Node 22 `node:sqlite`, transactional, idempotent, `--dry-run`, `--include-drafts`, `--include-inquiries`, never imports `refresh_tokens` or raw bcrypt `User` hashes, never prints PII).
   - Took WAL-consistent backup via `VACUUM INTO` (`data/backups/store.pre-mysql-import.20261229-114807.db`, 1.2 MB).
   - Ran live migration on `data/store.db` (`schemaVersion: 2026.12.29-mysql-import`) and confirmed idempotency (second run: **0 duplicate inserts, 0 updates**).
   - Paused the 6 imported legacy announcements (`active: false`) so `FREE DELIVERY on INR1000` does not contradict the active `₹1,999` shipping rule at launch.
   - Deleted `/public/assets/aistudio/u944569213_data_dev_astro_7407ddc6.sql`, added `*.sql` to `.gitignore`, and refreshed `exports/hostinger-backend.zip`.
5. **Vercel Build Failure Root-Cause Fix (Commit `469b33a` & `2fde41f`):**
   - Root cause #1 (`469b33a` — 27 `UNRESOLVED_IMPORT '../data/seedData'` errors): `.gitignore` had unanchored `data/` which accidentally ignored `src/data/seedData.js` on GitHub pushes. Fixed `.gitignore` (`data/` → `/data/`, `uploads/` → `/uploads/`) so `src/data/seedData.js` is tracked and pushed to GitHub.
   - Root cause #2 (`2fde41f` — `api/index.js` conflicts with `api/index.ts`): `api/index.ts` is already removed locally; pushing the current repo eliminates the conflict.
   - Deleted stale unused duplicate `src/data/seedData.ts` (`0` `.ts`/`.tsx` files remain in repo).

---

## 4. PRD v3.0 Comparison (Actual Code vs PRD / Existing Docs)

> Note: `docs/PRD_TRACEABILITY.md` is partially **outdated** (it still lists `.ts`/`.tsx` filenames, "6 primary categories", and claims "Zero Vercel dependencies"). Below is the **verified current status** from actual code and `data/store.db`:

| PRD Area | Status | Actual Verified Implementation & Gaps |
| :--- | :--- | :--- |
| **Hero, Navigation, Brand, Trust Claims (R01–R09)** | **COMPLETE** | 11 categories, 33 subcategory icons, `Namastubhyam` branding, Shri Yantra hero, dual dhoop sticks, truthful claims, live Best Sellers (`manual`/`auto`), New Arrivals, 4 featured groups. |
| **WhatsApp Support & Newsletter (R10–R11)** | **COMPLETE (Bridge Pending Creds)** | Floating WhatsApp button (`wa.me`), newsletter subscribe/unsubscribe + DPDP consent. Real Meta WhatsApp Cloud API outbound dispatch awaits credentials. |
| **Catalog & PDP (PDP-01 to PDP-18)** | **COMPLETE (Content Cleanup Needed)** | Variants (Mukhi, bead mm, bracelet size S/M/L/XL/Custom with ₹200 server charge), specs, authenticity, certificate metadata, **463 gallery images**, **70 real FAQs**, PIN ETA, reviews, wishlist. **Data gap:** 56 descriptions contain `[mm]`/`[count]`/`[cm]`/`[confirm]` placeholders; 93 products depend on Hostinger `/uploads/` image files. |
| **Cart, Guest Checkout & GST Pricing (CART-01, CHK-01, ORD-01)** | **COMPLETE** | Server-authoritative pricing, idempotency keys, atomic stock decrement, UP vs interstate CGST/SGST/IGST split, PDFKit GST invoice, `PIN_PREFIX_ZONE` lookup. |
| **Payments & Refunds (PAY-01)** | **COMPLETE (PayU Live Check Needed)** | PayU configured (`payuConfigured: true`), Razorpay optional/unconfigured, COD supported, atomic webhook reconciliation & failure retry. **Must verify live PayU mode vs test mode & one real ₹1 test transaction before launch.** |
| **Customer Account, Orders & Returns (ACC-01)** | **COMPLETE** | Google OAuth (`googleOAuthConfigured: true`), optional OTP, order tracking, address update, cancel/return state machine, PDF invoice download. |
| **Consultations & Kundali Maker (CON-01)** | **COMPLETE** | 4 booking services active on live UI (`consultations` + `kundali_leads` + PDF generator). 20 rich old MySQL service definitions preserved in `kv_collections['mysql_consultation_catalog']`; 172 mobile numerology rules preserved in `kv_collections['mysql_mobile_numerology_rules']` (not yet wired into UI). |
| **Product on Demand (POD-01)** | **COMPLETE** | Full request → admin quote → customer accept/decline → order conversion flow. |
| **Coupons** | **WORKING (2 Gaps)** | 5 coupons in DB (`COSMOS10`, `RUDRA15`, `FREESHIP`, `SAVE50`, `WELCOME100`). **Gaps:** (1) `WELCOME100` expires **2026-12-30**; (2) No per-customer redemption limit enforcement yet. |
| **Loyalty Points** | **NOT IMPLEMENTED** | Only a one-time **5% Google first sign-in discount** (`firstSignInDiscount`) exists. No points ledger, tables, or UI exist. |
| **Notifications & Support (NOT-01)** | **PARTIAL (Awaiting Creds)** | Tickets, contact form, SMTP (`smtpConfigured: true`) ready. **Missing credentials:** MSG91 SMS/OTP and Meta WhatsApp Cloud API. |
| **Admin Panel (ADM-01)** | **COMPLETE** | 10 admin pages covering catalog, orders, payments, sales, partners, customers, Kundali leads, CMS, reports, settings, CSV/XLSX export, physical SQLite backup/download/upload/restore (`/admin/backup/*`) + legacy JSON `/admin/restore`. Note: `admin_accounts: 0` right now (fresh owner bootstrap required on launch). |
| **Security & DPDP (SEC-01)** | **COMPLETE** | Timing-safe auth, scrypt hashing, rate limiting, SSRF `urlGuard`, magic-byte upload checks, production blocks `devOtp`/`dev2faCode`/unverified Google login, CSP/HSTS/nosniff headers, `.sql` removed from `public/`. |
| **SEO / GEO / Analytics (SEO-01)** | **PARTIAL (Needs Fixes — P1)** | Live `/sitemap.xml` serves **216 URLs** (no `navagraha`, no `legal` routes, **still uses `/#/` hash URLs**). Additional known SEO gaps listed in Section 7. `0` automated SEO tests exist. |
| **Navagraha / Solar System** | **REMOVED** | Removed per prior user instruction (not present in sitemap or UI). |
| **Hosting Architecture (HST-01)** | **DUAL CONFIG PRESENT** | Hostinger PM2/Node 22 (`server.js`, `ecosystem.config.cjs`, `exports/hostinger-backend.zip`) is ready. `vercel.json` and `api/index.js` also remain in the repo for frontend/hybrid hosting. |

---

## 5. Live Database & MySQL Migration Status

**Primary DB:** Local SQLite (`data/store.db`, WAL mode, `integrity_check: ok`, `schemaVersion: 2026.12.29-mysql-import`)  
**Remote Backup:** Turso libSQL **ACTIVE** (`persistence: sqlite-primary+turso-backup`, host: `tursoastrodb-astrodb.aws-ap-south-1.turso.io`)  
**Total Tables:** `25` SQLite tables + `18` `kv_collections` entries

### Live SQLite Row Counts (Verified)
- `products`: **199** (`Sacred Devotional Mist: 45`, `Pooja Essentials (Namastubhyam): 34`, `Shankh & Sea Shells: 31`, `Rudraksh: 28`, `Bracelets: 20`, `Tulsi & Wood Malas: 13`, `Shivling: 12`, `Shaligram: 10`, `Vastu Shashtra Products: 3`, `Gemstones: 2`, `Crystals: 1`)
- `articles`: **7** (6 Live, 1 Draft)
- `coupons`: **5** (`COSMOS10`, `RUDRA15`, `FREESHIP`, `SAVE50`, `WELCOME100`)
- `reviews`: **5** (3 Approved demo + 1 Pending demo + 1 Pending migrated from MySQL)
- `kv_collections`: **18** (includes `announcements`: 7 [1 active, 6 paused legacy], `mysql_consultation_catalog`: 20, `mysql_mobile_numerology_rules`: 172, `mysql_legacy_store_settings`: 1)
- `analytics_events`: `111`, `inventory_ledger`: `106`, `audit_logs`: `3`, `schema_migrations`: `2`
- **Dev-seed rows currently in local `data/store.db`:** `orders: 3` (`#ALS-8940..8942`), `customers: 4`, `payment_logs: 3`, `refunds: 1`, `pod_requests: 1` (fresh production DB with `ALLOW_DEMO_SEED=false` will NOT seed these)
- **Admin accounts:** `0` (ready for fresh owner bootstrap on launch)
- **Empty operational tables:** `consultations: 0`, `contact_submissions: 0`, `kundali_leads: 0`, `newsletter_subscribers: 0`, `otp_challenges: 0`, `support_tickets: 0`, `in_house_sales: 0`, `sales_partners: 0`, `outsourced_sales: 0`, `partner_payouts: 0`

### Old MySQL Dump (`u944569213_data_dev_astro`) Reconciliation Summary
| Old MySQL Table | Rows | Action Taken |
| :--- | :--- | :--- |
| `products` | 93 | Matched **93/93** by UUID ID (0 duplicates created) |
| `product_images` | 351 | Added **+258** missing gallery images (total 463 in DB) |
| `product_faqs` | 69 | Added **+69** real FAQs (total 70 in DB) |
| `blogs` | 4 | 3 published already present; 1 draft skipped |
| `reviews` | 1 | Imported as `Pending` (zero PII) |
| `coupons` | 2 | Imported `SAVE50` (`fixed` ₹200) & `WELCOME100` (`fixed` ₹20, expires `2026-12-30`) |
| `announcements` | 6 | Imported with `active: false` pending free-shipping threshold review (`₹1,000` vs `₹1,999`) |
| `consultation_services` | 20 | Preserved in `kv_collections['mysql_consultation_catalog']` |
| `mobile_numerology_rules` | 172 | Preserved in `kv_collections['mysql_mobile_numerology_rules']` |
| `store_settings` | 1 | Preserved in `kv_collections['mysql_legacy_store_settings']` |
| `orders` / `payments` | **0 / 0** | No real historical orders/payments existed in the dump |
| `User` (2) / `refresh_tokens` (645) | 647 | **Permanently skipped** (bcrypt hashes incompatible with scrypt; security risk) |
| `contact_submissions` (3) / `product_on_demand_submissions` (3 cancelled) / `vaidik_vidhya_submissions` (2) | 8 | Skipped by default for clean launch (script supports `--include-inquiries` if PM wants them) |

> **Minor data diff noted:** `Badrinath Dhoop Sticks` price is `₹298.99` in MySQL vs `₹299` in SQLite (kept `₹299`).

---

## 6. Live Integration & Credentials Matrix (`/api/v1/health`)

| Integration | Status in Live Dev Env | Action Required for Production |
| :--- | :--- | :--- |
| **SQLite Primary + Turso Backup** | **ACTIVE** (`tursoastrodb-astrodb.aws-ap-south-1.turso.io`) | Copy `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` to Hostinger production `.env` |
| **PayU Payment Gateway** | **Configured (`true`)** | Confirm `PAYU_MODE=production` with live Merchant Key/Salt + `PAYU_SURL`/`PAYU_FURL` |
| **Google OAuth** | **Configured (`true`)** | Verify Authorized JS Origins include `https://astrologicalsolutions.in` & `https://www.astrologicalsolutions.in` |
| **SMTP Email** | **Configured (`true`)** | Send 1 real order/test email from production host to confirm SPF/DKIM deliverability |
| **Shiprocket Shipping** | **NOT configured (`false`)** | Add `SHIPROCKET_EMAIL`, `SHIPROCKET_PASSWORD`, pickup location & postcode (falls back to static zone rates until set) |
| **MSG91 SMS / OTP** | **NOT configured (`false`)** | Add `SMS_DRIVER`, `MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID` (required if enabling mandatory phone OTP) |
| **WhatsApp Business Cloud API** | **NOT configured (`false`)** | Add `MESSAGING_DRIVER`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN` |
| **Google Analytics 4 (GA4)** | **NOT configured (`false`)** | Configure GA4 Measurement ID in Admin Settings / env |
| **Google Business Review Link** | **NOT configured (`false`)** | Add `GOOGLE_BUSINESS_REVIEW_URL` |
| **Hostinger Backend Bridge** | **Not reachable (`false`)** | `https://astrologicalsolutions.astrologicalsolutions.in` not yet serving the new build |
| **Razorpay (Optional)** | Not listed as active | Optional fallback; leave blank if PayU-only |
| **Gemini API (AstroBot Widget)** | Env key optional | Verify `GEMINI_API_KEY` if keeping `GeminiChatWidget` live |

---

## 7. Known Gaps & Risk Register (Prioritized)

### P0 — Launch Blockers
1. **Image Asset Continuity:** `93` products (`351` gallery image URLs) reference `https://astrologicalsolutions.astrologicalsolutions.in/uploads/...`. The legacy `/uploads/products/` directory **must** be preserved/copied to the live Hostinger server before switching traffic, or product images will 404.
2. **Credential Rotation & Production `.env`:** Rotate old developer DB/Hostinger/JWT credentials; set `NODE_ENV=production`, `ALLOW_DEMO_SEED=false`, strong `JWT_SECRET`, and live PayU/SMTP/Google/Turso env vars.
3. **Hostinger Backend & Frontend Cutover + Fresh `exports/frontend.zip`:** `exports/frontend.zip` and `exports/backend.zip` are stale (built at `10:06` before latest changes). Rebuild frontend from current repo before uploading.
4. **Coupon & Offer Verification:** `WELCOME100` expires **2026-12-30** (tomorrow); 6 legacy announcements remain paused until shipping threshold (`₹1,999` vs `₹1,000`) is confirmed.

### P1 — Important Post-Cutover / Pre-Marketing Fixes
5. **SEO / GEO Audit Gaps:**
   - Hash routing (`/#/`) appears in `sitemap.xml` (216 URLs), `robots.txt`, and `llms.txt` (suboptimal for Google/AI indexing vs clean History API paths).
   - `public/llms.txt` still mentions legacy `"ASTROVIDYA"` and `"Pooja Essentials"` (without `Namastubhyam`).
   - `index.html` uses `/favicon.png` for `og:image` (needs proper 1200×630 brand share image).
   - `ShopPage.jsx` calls `applySeoHead(...)` without `schemas` (risks overwriting `#astro-structured-data`), and `index.html` + `analytics.js` can emit duplicate JSON-LD.
   - Live `/sitemap.xml` omits legal routes (`/legal`).
   - `0` automated SEO unit/smoke tests exist.
6. **56 Product Descriptions Have Template Placeholders:** Literal `[mm]`, `[count]`, `[cm]`, `[confirm]` strings remain from the old MySQL dump. Replace via Admin → Products / CSV import.
7. **Stale Dev File & Docs Hygiene:** Archive/remove stale `exports/backend.zip`, rebuild `exports/frontend.zip`, and update `docs/PRD_TRACEABILITY.md` to match current JS/JSX + 11-category reality. (`src/data/seedData.ts` is now deleted and `.gitignore` is fixed.)

### P2 — Feature Backlog (Confirm with PM)
8. **Loyalty Points System:** Not built (only 5% Google first sign-in discount exists).
9. **Per-Customer Coupon Redemption Limit:** Only global `usageLimit` is currently enforced.
10. **Mobile Numerology Engine Wiring:** 172 proprietary rules are safely preserved in `kv_collections['mysql_mobile_numerology_rules']` but not yet connected to a customer-facing calculator/report UI.
11. **20 Rich Consultation Catalog Items:** Preserved in `kv_collections['mysql_consultation_catalog']`; decide whether to expand live booking page from 4 services to 20.
12. **Clean Demo Data Policy:** Confirm whether live production should launch on a brand-new `data/store.db` (`ALLOW_DEMO_SEED=false`) seeded with only catalog + migrated assets (excluding the 3 dev-seed orders `#ALS-8940..8942` and 4 demo customers).

---

## 8. Decisions Requested from ChatGPT (Project Manager)

Please review and instruct the engineering agent on:
1. **Production DB Strategy:** Launch with a clean SQLite DB (`ALLOW_DEMO_SEED=false`, removing the 3 demo orders/4 demo customers/3 demo reviews) + Turso backup, then run `scripts/import-mysql-dump.js` for the catalog media/FAQs/coupons/rules — **Approved?**
2. **Legacy Data Scope:** Should we keep `--include-inquiries` OFF (clean launch) or import the 3 old contacts, 3 cancelled PoD requests, and 2 Vaidik Vidhya submissions? Should the 1 draft blog stay skipped?
3. **Free-Shipping Threshold & Coupons:** Confirm `₹1,999` vs `₹1,000` free shipping, and whether to extend/disable `WELCOME100` (expires `2026-12-30`).
4. **P1 SEO & Repo Cleanup:** Approve fixing `llms.txt` (`Namastubhyam` / removing `ASTROVIDYA`), rebuilding `exports/frontend.zip`, and adding SEO smoke tests before launch? (`src/data/seedData.ts` is already removed and `.gitignore` is fixed.)
5. **Hosting Choice:** Confirm single-host Hostinger Node.js (`server.js` serving both API + `dist/`) vs split frontend (`astrologicalsolutions.in`) + Hostinger backend (`astrologicalsolutions.astrologicalsolutions.in`).
6. **P2 Scope:** Are Loyalty Points, per-customer coupon caps, 172 mobile numerology rules UI, and 20 consultation packages **post-launch**?

---

*See `docs/DEPLOYMENT_AND_MIGRATION_PLAN.md` for the exact execution steps, commands, verification checklist, and rollback runbook.*
