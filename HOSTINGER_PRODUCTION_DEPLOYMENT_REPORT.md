# HOSTINGER PRODUCTION DEPLOYMENT REPORT

**Project:** Astro Logical Solutions — Full-stack Website (React 19 + Vite + Node.js/Express + `node:sqlite` + Turso backup sync)
**Stack (JS):** Pure JavaScript backend (`server.js`, `server/db.js`, `server/services/tursoSync.js`), `node:sqlite` primary DB, Turso PRIMARY / SQLite working copy (`TURSO_ROLE=primary` recommended; optional `backup` role for a guaranteed persistent SQLite path)
**Target Domain:** https://astrologicalsolutions.in
**Repo:** `C:\Users\tanis\ok90ok-1` (remote: `https://github.com/coder911i/ok90ok.git`)
**Report Date:** 2026-12-27
**Status:** CODE IMPLEMENTATION COMPLETE — LIVE DEPLOYMENT BLOCKED (no Hostinger credentials/access)

> Note: A parallel TypeScript implementation exists in `C:\Users\tanis\ok90ok\` (`sqliteBackup.ts`, `tursoBackup.ts`, etc.). This report covers the current **JavaScript** project (`ok90ok-1`) where `server.js`/`server/db.js`/`tursoSync.js` run.

---

## 1. EXECUTIVE SUMMARY

This project keeps **SQLite (`node:sqlite`) as the working primary database** and uses **Turso as the primary source when `TURSO_ROLE=primary`** (recommended for Hostinger because hPanel rebuilds `hbuilds/current/nodejs` and replaces `public_html` on each deploy, so a SQLite file inside the app directory is not persistent across redeploys). `TURSO_ROLE=backup` remains available only when `data/store.db` lives outside those overwritten paths. This session added **physical SQLite backup via `VACUUM INTO`** (download/list/upload/restore with integrity validation + WAL sidecar cleanup + hot `reopenFromBackup`), a **manual full `/admin/turso/export`** (bulk snapshot SQLite→Turso, backup-role only), **cold-boot catalog seeding** (14 public products with `isDemo:false` even when `ALLOW_DEMO_SEED=false`), **production bootstrap guard** (`/auth/admin/bootstrap` returns 403 without `ADMIN_PASSCODE` and 409 when already provisioned), and **SmartImage `meta.src`/opacity fixes** across product, article, and bestseller cards. Local verification: **42/42 tests pass, lint passes, production build passes (1735 modules, 17 images), and a fresh empty production DB boots with 14 non-demo products**. A verified deploy bundle exists at `als90ok-1-production-bundle.zip` (12,159,865 bytes, includes `package-lock.json`, excludes `server/tests` and `node_modules`). **Live Hostinger deployment is BLOCKED** because no Hostinger (hPanel/SSH/FTP) credentials or production `.env` secrets were provided. **AI Studio UI sync is still INCOMPLETE**: `HomepageCalculatorsSection.jsx`, the `HomePage.jsx` “Our Most Selling”/calculator mount, the `NaturalShankhSections.jsx` featured marquee/centered dashed journey, and `.featured-marquee-*` CSS are not present in `ok90ok-1`; no local source was found. All changes remain local/untracked — **no git add/commit/push/branches/PRs/tags/releases performed.**

---

## 2. DATABASE ARCHITECTURE — IMPLEMENTED & VERIFIED

| Requirement | Status | Evidence |
|---|---|---|
| SQLite remains the working primary DB | PASS | `node:sqlite` (`DatabaseSync`) is the only primary store (`server/db.js`). No MySQL/PostgreSQL drivers. |
| Keep existing `node:sqlite` architecture | PASS | `server/db.js` core logic preserved; added `reopenFromBackup`/`exportFullTursoSnapshot`/`getTursoStatus` and primary hydration alongside existing methods. |
| Hostinger runs persistent SQLite file | CONDITIONAL | `SQLITE_DB_PATH` (default `data/store.db`) works only if the path is outside the deploy-replaced directories. Hostinger overwrites `hbuilds/current/nodejs` and `public_html` on every deploy; use `TURSO_ROLE=primary` (recommended) or an external persistent path. `/health` reports `persistence: persistent-disk`, `driver: node:sqlite`. |
| Turso primary / backup roles | PASS (recommended: primary) | `TURSO_ROLE=primary` hydrates SQLite from Turso on boot and pulls after mutations, flushing mutations before responding. `TURSO_ROLE=backup` keeps SQLite primary and never pulls; `/admin/turso/export` is backup-only and returns 409 in primary. Primary requires Turso reachability at boot; a Turso outage can block startup. |
| Manual `/admin/turso/export` full backup | CODE READY | `POST /api/v1/admin/turso/export` → `store.exportFullTursoSnapshot()` → `backupSnapshotToRemote` (bulk replace + version bump). Returns 503 if not configured, 409 if primary. |
| Never silently overwrite production SQLite with Turso | PASS | Backup mode never pulls. Primary pulls only when remote is newer and flushes local mutations first; explicit restore detaches Turso and warns (no pull). Physical restore is owner-guarded. |
| Preserve existing records/seed/users/orders/admin | PASS | `VACUUM INTO` captures the whole DB; `reopenFromBackup` replaces the file and re-runs schema/seed/sanitize (seed skipped when data present). Cold boot seeds 14 initial public products with `isDemo:false` even when `ALLOW_DEMO_SEED=false`; demo coupons/orders only with `ALLOW_DEMO_SEED=true` and zero products. Verified: tamper → restore → original values restored. |
| SQLite WAL mode | PASS | Constructor sets `PRAGMA journal_mode = WAL`. Backup does `wal_checkpoint(TRUNCATE)` before `VACUUM INTO`; restore clears `-wal`/`-shm` sidecars before reopen. |
| File permissions / persistent storage | PARTIAL (code) | Code sets permissive defaults; actual Hostinger permissions/disk behavior depend on plan and are not verifiable without deployment. hPanel redeploys overwrite app files. |
| Backup recovery works | PASS | `VACUUM INTO` backup → validate (`integrity_check`, table/product counts) → restore → data reverted. Tested (see §4). |

### Files changed this session (all local, uncommitted)

| File | Action | Purpose |
|---|---|---|
| `server/utils/sqliteBackup.js` | Created | `createBackup` (VACUUM INTO), `validateBackup` (integrity_check + counts), `listBackups`, `resolveBackupDir` (`SQLITE_BACKUP_DIR`). |
| `server/db.js` | Modified | Added `tursoRole` init, `reopenFromBackup` (close old → swap file → clear WAL/SHM → reopen → re-init schema/seed/sanitize → re-attach Turso safely), `exportFullTursoSnapshot`, `getTursoStatus`, and cold-boot `seedIfEmpty` 14-product public catalog before the `ALLOW_DEMO_SEED` gate. |
| `server/routes/apiV1.js` | Modified | Added owner-guarded routes: `/admin/backup/download`, `/admin/backup/list`, `/admin/backup/upload`, `/admin/backup/restore`, `/admin/turso/status`, `/admin/turso/export`; production bootstrap 403/409 guard. Existing `/admin/backup` (JSON) and `/admin/restore` (partial JSON) left intact. |
| `server/tests/backup_restore.test.js` | Expanded | Physical backup/restore, corrupt-backup rejection, Turso-not-configured state, HTTP E2E upload→restore reverting a live product, and production bootstrap 403/409 guards. |
| `package.json` | Modified | `engines.node` `>=22.13.0`; generated `package-lock.json` (included in bundle) for reproducible Hostinger installs. |
| `.env.example` | Modified | `TURSO_ROLE=primary` default with hPanel overwrite caveat; `UPLOADS_DIR` persistence caveat; `ALLOW_OPEN_BOOTSTRAP=false`; updated DB header. |
| `ecosystem.config.cjs` | Created | Single-instance PM2-style config, port 3000, production, logs to `./logs/`. |
| `SmartImage.jsx` / `ProductCard.jsx` / `NaturalShankhSections.jsx` / `ArticleDetailPage.jsx` | Modified | Added `meta.src` fallback, removed `opacity-0` loading trap, and passed `strictSrc` only when a backend image URL exists. |
| `server.js` | Modified | Startup warning when production has no `ADMIN_PASSCODE`; Hostinger sync skipped log with safe reason. |
| `HOSTINGER_PRODUCTION_DEPLOYMENT_REPORT.md` | Created/updated | This report. |
| `als90ok-1-production-bundle.zip` | Created/updated | Verified deploy bundle with `dist/`, `server.js`, `api/index.js`, `server/` runtime, `package.json`, `package-lock.json`, `.env.example`, `ecosystem.config.cjs`; excludes `server/tests` and `node_modules`. |

---

## 3. NEW ADMIN ENDPOINTS (owner-guarded = Owner role required)

| Endpoint | Method | Purpose | Result |
|---|---|---|---|
| `/admin/backup/download` | GET | Fresh `.db` physical backup via VACUUM INTO, streamed as attachment | CODE READY |
| `/admin/backup/list` | GET | List backups with integrity validation | CODE READY |
| `/admin/backup/upload` | POST | Upload base64 `.db` backup, validate integrity, stage in `data/backups/staged` | CODE READY |
| `/admin/backup/restore` | POST | Restore from staged backup (validate → swap file → reopen → re-attach Turso) | CODE READY |
| `/admin/turso/status` | GET | Report Turso active/role/persistenceMode/driver/hostLabel | CODE READY |
| `/admin/turso/export` | POST | Full bulk SQLite→Turso snapshot (backup role only) | CODE READY (503 if no Turso creds, 409 if primary) |

Smoke-tested: unauthenticated requests to `/admin/turso/status` and `/admin/backup/list` return **401** (auth-gated, not 404) — confirming routes are registered and protected. In `TURSO_ROLE=primary`, `/admin/turso/export` is intentionally blocked with 409; export is a backup-role recovery operation.

---

## 4. LOCAL VERIFICATION RESULTS

| Check | Command | Result |
|---|---|---|
| Test suite | `npm test` (`node --test server/tests/*.test.js`) | **PASS — 42/42** (including HTTP backup upload→restore and production bootstrap 403/409 guards) |
| Lint | `npm run lint` (`node --check` on server.js/api/index.js/vite.config.js) | **PASS** |
| Syntax check (new/modified files) | `node --check` on sqliteBackup.js/db.js/apiV1.js/backup_restore.test.js | **PASS (exit 0)** |
| Production build | `npm run build` (Vite 8) | **PASS** — 1735 modules, `index-ZJvOMvEk.js` / `index-CN9HOOuS.css`, 17 images in `dist/src/assets/images`; three-vendor chunk ~862 kB warning only |
| Fresh production cold boot (empty temp DB) | `NODE_ENV=production ALLOW_DEMO_SEED=false` on port 3998 | **PASS** — `/api/v1/health` `productsCount:14`; `/api/v1/products` `count=14`, first `prod-5mukhi` / “Nepal 5 Mukhi Rudraksh” / `isDemo:false`; log `hostinger_sync_skipped`, `localProducts:14` |
| Server boot smoke test | `node server.js` on temp DB, `/api/v1/health` + `/api/v1/ready` | **PASS** (health ok, ready true, 25 tables, uploadsWritable true) |
| New admin route registration | Unauthenticated `/admin/turso/status`, `/admin/backup/list` | **PASS** (401, not 404) |
| Backup→tamper→restore | New test | **PASS** (data reverted, integrity ok, WAL sidecars cleared, corrupt file rejected) |
| HTTP backup upload→restore | New E2E test | **PASS** (owner upload, live product PUT, restore, product reverted via HTTP) |
| Production bootstrap guard | New tests | **PASS** — no `ADMIN_PASSCODE`/no admin row → 403; passcode or admin row → 409; startup warning `admin_passcode_missing_in_production` |
| SmartImage/strictSrc fix | Source review + build | **PASS** — `meta.src` fallback, no `opacity-0` trap, callers pass `strictSrc` only for backend image URLs |
| Bundle integrity | Expand/verify zip | **PASS** — key files present, `package-lock.json` included, `server/tests`/`node_modules` excluded, db/apiV1 hashes match source, 17 images, no Razorpay refs, `.env.example` has `TURSO_ROLE=primary` and `ALLOW_OPEN_BOOTSTRAP=false` |

---

## 5. DEPLOYMENT STATUS — BLOCKED

| Item | Status | Required From User |
|---|---|---|
| Hostinger hPanel / hosting access | BLOCKED | Login credentials or hosting plan details |
| SSH / FTP / File Manager | BLOCKED | To upload `dist/`, `server.js`, `package.json`, `package-lock.json`, `server/` runtime |
| Node.js 22.13+ or 24 on Hostinger | BLOCKED | Confirm plan supports Node.js (shared may not; Node.js app runner/VPS needed) |
| Persistent writable path for `data/store.db` and `data/backups` | BLOCKED / CONDITIONAL | hPanel overwrites `hbuilds/current/nodejs` and `public_html` on redeploy. Use `TURSO_ROLE=primary` (recommended) or an external persistent path outside those directories |
| Production `.env` secrets (`JWT_SECRET`, `ADMIN_PASSCODE`, PayU, Shiprocket, SMTP, WhatsApp, Gemini, GA4, Google OAuth) | BLOCKED | Real secrets or Hostinger env-var UI; **PayU only — do not configure Razorpay** |
| `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` | BLOCKED (optional) | Turso creds to verify live hydration/export |
| AI Studio homepage UI sync | INCOMPLETE | Provide `HomepageCalculatorsSection.jsx`, `HomePage.jsx` “Our Most Selling”/calculator mount, `NaturalShankhSections.jsx` marquee/centered journey, and `.featured-marquee-*` CSS, or confirm the current build is intentional |
| Domain DNS / SSL for astrologicalsolutions.in | UNKNOWN | Confirm DNS control; live domain serves static SPA only (no backend running) |

**Hostinger file-layout caveat:** Hostinger Node.js apps use `hbuilds/current/nodejs` for build files and `public_html` for static output; both are overwritten on each deployment and manual edits are not persistent. Environment variables are the supported configuration path. A SQLite file inside the app directory is therefore not durable across redeploys; use Turso primary or place `SQLITE_DB_PATH`/`SQLITE_BACKUP_DIR` outside those directories if the plan permits. `UPLOADS_DIR` has the same caveat for uploaded media.

---

## 6. PRODUCTION ENVIRONMENT VARIABLES (CONFIGURE ON HOSTINGER)

Copy `.env.example` to `.env` (or use Hostinger env-var UI). Fill real secrets; **never commit `.env`**.

```bash
NODE_ENV=production
PORT=3000
FRONTEND_URL=https://astrologicalsolutions.in,https://www.astrologicalsolutions.in
HOSTINGER_BACKEND_URL=
# Persistent path outside hbuilds/current/nodejs and public_html if the plan
# allows; otherwise leave blank and re-upload media after each deploy.
UPLOADS_DIR=
SQLITE_DB_PATH=data/store.db
SQLITE_BACKUP_DIR=data/backups
ALLOW_DEMO_SEED=false

# Recommended for Hostinger: hydrate SQLite from Turso on boot and pull after
# mutations. Use backup only with a guaranteed persistent SQLite path outside
# the deploy-replaced directories.
TURSO_ROLE=primary
TURSO_DATABASE_URL=<libsql://...>
TURSO_AUTH_TOKEN=<turso-token>

JWT_SECRET=<strong-random>
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=support@astrologicalsolutions.in
ADMIN_PASSCODE=<min-8-chars>
ALLOW_OPEN_BOOTSTRAP=false

PAYU_MODE=live
PAYU_MERCHANT_KEY=<payu-merchant-key>
PAYU_MERCHANT_SALT=<payu-salt>
PAYU_SURL=https://astrologicalsolutions.in/api/v1/payments/payu/success
PAYU_FURL=https://astrologicalsolutions.in/api/v1/payments/payu/failure

# Shiprocket / WhatsApp / SMTP / Gemini / Google OAuth / GA4 values from .env.example
# GST invoice seller identity: INVOICE_SELLER_LEGAL_NAME, ADDRESS, GSTIN
```

`PAYU_MODE=test` in `.env.example`; switch to `live` only after PayU test credentials and callback URLs are verified. Do not add Razorpay keys or `/payments/razorpay/*` routes. `ALLOW_OPEN_BOOTSTRAP` must stay `false` in production; bootstrap is 403 without `ADMIN_PASSCODE` and 409 once an admin exists.

---

## 7. CREDENTIALS & PERMISSIONS STILL REQUIRED

| Category | Item | Needed For |
|---|---|---|
| Hostinger hosting | hPanel login/API key | Account access |
| Hostinger hosting | SSH/FTP/File Manager | Deploy code, `npm ci`, run `node server.js` |
| Hostinger plan | Node.js 22.13+ or 24 support confirmation | Run Express backend with built-in `node:sqlite` |
| Hostinger storage | Guaranteed persistent dir outside `hbuilds/current/nodejs` and `public_html` for `data/store.db`, `data/backups`, and `UPLOADS_DIR` | SQLite/media durability across redeploys; otherwise use `TURSO_ROLE=primary` and accept re-upload of media |
| Production secrets | `.env` values (JWT, ADMIN_PASSCODE, PayU, Shiprocket, SMTP, WhatsApp, Gemini, GA4, Google OAuth) | Secure production operation; **PayU only, no Razorpay** |
| Turso (optional) | `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | Live primary hydration/backup verification |
| AI Studio UI sync | `HomepageCalculatorsSection.jsx`, `HomePage.jsx` “Our Most Selling”/calculator mount, `NaturalShankhSections.jsx` marquee/centered journey, `.featured-marquee-*` CSS | Homepage calculators, “Our Most Selling” section, and featured marquee/centered journey |
| Domain/DNS | Control of `astrologicalsolutions.in` DNS | Route backend to deployed server |

---

## 8. PASS / FAIL / PARTIAL / BLOCKED SUMMARY

| Item | Classification | Evidence |
|---|---|---|
| SQLite working primary DB, node:sqlite preserved | PASS | `server/db.js` core logic unchanged; Turso role configurable |
| Cold-boot 14-product public catalog | PASS | `seedIfEmpty()` inserts 14 `isDemo:false` products before `ALLOW_DEMO_SEED` gate; fresh production empty-DB smoke returns 14 |
| Physical backup via VACUUM INTO | PASS | `server/utils/sqliteBackup.js`; tested |
| Integrity validation + WAL sidecar cleanup | PASS | `validateBackup`; tested (corrupt file rejected) |
| Hot restore via `reopenFromBackup` | PASS | Tested (tamper → restore → reverted) |
| No auto-overwrite from Turso | PASS | Backup never pulls; primary pulls only when newer and flushes first; explicit restore detaches+warns |
| `/admin/turso/export` full snapshot | CODE READY | Route + `exportFullTursoSnapshot`; backup-only, 503/409 gates tested |
| New admin backup/Turso routes registered+guarded | PASS | Smoke-tested 401 unauthenticated; primary export 409 |
| Production bootstrap guard | PASS | 403 without `ADMIN_PASSCODE`, 409 with passcode/admin row; startup warning added |
| SmartImage `meta.src`/opacity fix | PASS | Source + 17-image build; strictSrc callers only for backend URLs |
| Lint / syntax / build | PASS | `npm run lint`, `node --check`, `npm run build` (1735 modules, 17 images) |
| 42/42 tests | PASS | Includes HTTP backup upload→restore and bootstrap guards |
| Deploy bundle verified | PASS | 12,159,865 bytes; key files, lockfile, 17 images, no tests/node_modules, no Razorpay; regenerated after SmartImage fixes |
| AI Studio homepage UI sync | INCOMPLETE | Missing `HomepageCalculatorsSection.jsx`, “Our Most Selling”/calculator mount, `NaturalShankhSections` marquee/centered journey, `.featured-marquee-*` CSS |
| Live Hostinger deployment | BLOCKED | No Hostinger credentials/access; hPanel rebuild overwrites app files |
| Live website + backend verification | BLOCKED | Cannot access Hostinger server/domain backend |
| Turso live primary hydration/export verification | BLOCKED | No Turso credentials |
| Production `.env` with real secrets | BLOCKED | No secrets provided; `.env` gitignored |
| Git commit/push | NOT PERFORMED | Per restrictions (no git add/commit/push) |

---

## 9. NEXT STEPS (USER ACTION REQUIRED)

1. Provide the missing AI Studio homepage files (`HomepageCalculatorsSection.jsx`, `HomePage.jsx` “Our Most Selling”/calculator mount, `NaturalShankhSections.jsx` featured marquee/centered journey, `.featured-marquee-*` CSS), or confirm the current homepage is intentional. Then rerun `npm run lint`, `npm test`, and `npm run build`, and regenerate the bundle.
2. Provide Hostinger access/plan details: hPanel login/API key or SSH/FTP/File Manager, Node.js 22.13+/24 support, and confirmation of the Node.js app runner's build command (`npm run build`), entry (`server.js`), output (`dist`), and whether it supports PM2/`ecosystem.config.cjs`. Provide a persistent path outside `hbuilds/current/nodejs` and `public_html` for `data/store.db`, `data/backups`, and `UPLOADS_DIR`, or accept `TURSO_ROLE=primary` with media re-uploads.
3. Provide production `.env` secrets (or set them in the Hostinger env-var UI). Use **PayU only** (no Razorpay), set `ADMIN_PASSCODE`, keep `ALLOW_OPEN_BOOTSTRAP=false`, `ALLOW_DEMO_SEED=false`, and choose `TURSO_ROLE=primary` (recommended) or `backup` only with a guaranteed persistent SQLite path.
4. (Optional) Provide Turso credentials to verify live primary hydration, `/admin/turso/export` in backup role, and restore behavior.
5. Deploy the verified bundle: upload `package.json`, `package-lock.json`, `server.js`, `api/index.js`, `vite.config.js`, `ecosystem.config.cjs`, `server/` (excluding tests), and `dist/`; set Node 22.13+/24, run `npm ci` and `npm run build` if the runner does not use prebuilt `dist/`, start `server.js` on port 3000 (or the hPanel-assigned port), and configure the production domain/SSL.
6. After deployment, verify `https://astrologicalsolutions.in/api/v1/health` returns `database: sqlite`, `persistence: persistent-disk`, `productsCount >= 14`; `/api/v1/products` returns the seeded catalog; product images render; `/auth/admin/bootstrap` returns 403 without a passcode; backup/Turso routes return 401 unauthenticated; and `/admin/turso/status` reports the expected role.
7. If hPanel resets local SQLite on redeploy, confirm Turso primary rehydrated the catalog/data; if using backup role, run a manual export/restore and document the recovery path. Keep physical backups before any restore.

---

## 10. GIT STATE

All changes are in the local working directory only. Per restrictions: **no `git add`, `git commit`, `git push`, branches, pull requests, tags, or releases were created or modified.** User changes were not discarded/reset/stashed/overwritten. `package-lock.json` was generated for reproducible installs and the bundle was regenerated after the SmartImage fixes; `.env.example` now defaults `TURSO_ROLE=primary` with the hPanel overwrite caveat. The user must review and commit when ready.

---

*End of report.*
