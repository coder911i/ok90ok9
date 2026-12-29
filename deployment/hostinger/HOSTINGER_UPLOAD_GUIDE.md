# Hostinger Upload & Deployment Guide

Target: Astro Logical™ storefront + Express/SQLite backend on Hostinger.
Package: this folder (`app.zip` contains everything under `app/`).

## 0. Prerequisites

- Hostinger plan with **Node.js support** (shared hosting may not support a persistent Node process; use a VPS/cloud plan or Hostinger's Node.js hosting if available).
- Access to hPanel (File Manager or SSH/FTP).
- A writable persistent directory for `data/store.db` and `data/backups/` (e.g. `/home/<user>/astsqlite/`).
- Production secrets from `ENVIRONMENT_VARIABLE_CHECKLIST.md`.
- Node.js 22.x on the server (or Hostinger's Node.js runtime set to 22.x).

## 1. Build the client (locally, if `dist/` is stale)

```bash
npm ci
npm run build
```

Copy the regenerated `dist/` into `app/dist/` before zipping. The package already includes a prebuilt `dist/`.

## 2. Upload

### Option A — FTP / File Manager

1. Download `app.zip`.
2. Upload `app.zip` to the Hostinger web root or a dedicated folder (e.g. `/home/<user>/astrological-solutions/`).
3. Extract it with File Manager (or SSH `unzip app.zip`).
4. Confirm the layout:

```
astrological-solutions/
  app/
    server.ts
    server/
    src/data/seedData.ts
    src/types/store.ts
    dist/
    package.json
    package-lock.json
    tsconfig.json
    .env.example
```

5. Create `.env` from `.env.example` (File Manager/SSH) and fill production values. Keep it out of any public web root if possible; the app reads it from the process working directory.

### Option B — SSH

```bash
cd /home/<user>
unzip astrological-solutions.zip -d astrological-solutions
cd astrological-solutions/app
npm ci --omit=dev
```

> `tsx` is a runtime dependency (used by `npm start`), so `--omit=dev` still installs it. Build tooling (`vite`, `typescript`) is only needed if you rebuild; the package includes `dist/`.

## 3. Environment

Copy `app/.env.example` to `app/.env` and set at minimum:

```bash
NODE_ENV=production
PORT=3000
FRONTEND_URL=https://astrologicalsolutions.in,https://www.astrologicalsolutions.in
HOSTINGER_BACKEND_URL=https://astrologicalsolutions.astrologicalsolutions.in
SQLITE_DB_PATH=/home/<user>/astsqlite/store.db
SQLITE_BACKUP_DIR=/home/<user>/astsqlite/backups
ALLOW_DEMO_SEED=false
JWT_SECRET=<64+ random chars>
ADMIN_PASSCODE=<min 8 chars>
```

See `ENVIRONMENT_VARIABLE_CHECKLIST.md` for payments, shipping, SMS, email, Google, and Turso variables. Leave unconfigured integrations unset or blank — the app reports honest `503`/unconfigured status rather than pretending they work.

## 4. First run

Using Hostinger's Node.js app manager / SSH:

```bash
cd /home/<user>/astrological-solutions/app
npm start
```

The server listens on `PORT` (default 3000). If Hostinger manages the port/proxy, bind the app manager to the configured port and route the domain/backend subdomain to it.

Check:

```bash
curl -fsS http://127.0.0.1:3000/api/v1/health
curl -fsS http://127.0.0.1:3000/api/v1/ready
```

Expected: `status: "ok"`, `database: "sqlite"`, `productsCount` consistent with your catalog, `writableUploads: true`.

Then open the storefront and verify:

- Homepage loads with products and images.
- `/api/v1/bootstrap` returns categories/products (no PII).
- Add to cart → checkout → COD order works (payments/Shiprocket remain unconfigured until credentials are supplied).
- Admin login: `/admin-login`; if no admin account exists, use the bootstrap flow, then set strong credentials.

## 5. Production database notes

- SQLite file must be on persistent storage. A `/tmp` or ephemeral container filesystem will lose data on restart/redeploy.
- `SQLITE_BACKUP_DIR` must be writable. Use `/admin/backup/download` before risky changes; `/admin/backup/restore` restores a validated `.db` and reopens the connection.
- Turso is optional. When configured, the scheduler exports a physical SQLite snapshot on an interval (default 24h). It is **export-only**; it never restores/overwrites production SQLite automatically.
- Do not enable `ALLOW_DEMO_SEED=true` in production.

## 6. Domain / proxy

- Point the storefront domain to the built `dist/` (or the Hostinger site builder) and the API/backend subdomain to the Node process.
- Set `FRONTEND_URL` to the exact frontend origins (comma-separated) and `HOSTINGER_BACKEND_URL` to the backend origin used by the local proxy/upload fallback.
- Enable HTTPS/HSTS at the edge. The app sets HSTS when `NODE_ENV=production` and the request is HTTPS.
- If the frontend and API are on different origins, ensure CORS allows the frontend origin and that cookies/tokens are handled per the existing auth design.

## 7. Post-deploy verification

1. `GET /api/v1/health` → 200, SQLite, products > 0.
2. `GET /api/v1/bootstrap` → 200, no PII/admin sales data.
3. Product pages load images (`/src/assets/images/...` are built into `dist/`; API product images resolve).
4. Add-to-cart, checkout, COD order, GST invoice PDF.
5. Admin login → dashboard → orders → invoice download → backup download/list.
6. Check `/admin/backup/list` shows a valid backup after creating one.
7. Review logs for unhandled errors and integration `503` responses.

## 8. Rollback

1. Stop the Node process.
2. Restore the last validated `.db` via `/admin/backup/restore` (or replace `SQLITE_DB_PATH` with the backup and restart).
3. Restore the previous `dist/`/build if the frontend regression is client-side.
4. Restart and re-run `/api/v1/health`.

## 9. Known limitations in this package

- Payment gateways, Shiprocket, SMS/OTP, SMTP, Google Sign-In, and Turso are not configured; they return honest unconfigured/503 states until credentials are supplied.
- WhatsApp Business integration is not implemented in this build.
- The synced Hostinger catalog currently has 93 products and no Gemstones/Crystals products; add those catalog items or fix the sync before launch (see the production readiness report).