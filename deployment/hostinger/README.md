# Astro Logical™ Solutions — Hostinger Deployment Package

This folder is a self-contained deployment package for the Astro Logical™ full-stack storefront (React 19 + Vite + Express 4 + SQLite).

## Contents

| Path | Purpose |
|---|---|
| `app/server.ts` | Express entrypoint (`npm start` runs `tsx server.ts`) |
| `app/server/` | API routes, DB layer, shipping, backups, Turso export |
| `app/src/data/seedData.ts` | Runtime seed data (products/categories used by the SQLite seed) |
| `app/src/types/store.ts` | Shared TypeScript types |
| `app/dist/` | Prebuilt Vite production client (served by Express in production) |
| `app/package.json` / `package-lock.json` | Dependencies and reproducible install |
| `app/tsconfig.json` | TypeScript config |
| `app/.env.example` | Environment variable template (copy to `.env`) |
| `HOSTINGER_UPLOAD_GUIDE.md` | Step-by-step upload/deploy instructions |
| `ENVIRONMENT_VARIABLE_CHECKLIST.md` | Every variable, required/optional, and where to get it |
| `app.zip` | Zip of `app/` for FTP/File Manager upload |

## Important

- The package includes a prebuilt `dist/`. If you change frontend code, run `npm run build` locally and replace `app/dist/`.
- Node.js **22.x** is required (`.nvmrc` / `engines`). The app uses `node:sqlite` (Node 22+) and `tsx` for the server.
- SQLite is the primary production database. Set `SQLITE_DB_PATH` and `SQLITE_BACKUP_DIR` to a **persistent, writable** directory. On shared hosting, confirm the plan supports Node.js and persistent files; if not, use a VPS/container or managed SQLite/Turso setup.
- Do **not** commit or upload `.env`. Create it on the server from `.env.example` and set real secrets.
- Backups are owner-guarded admin actions (`/admin/backup/download`, `/admin/backup/upload`, `/admin/backup/restore`). Turso is optional and export-only; production SQLite is never auto-overwritten.
- See `HOSTINGER_UPLOAD_GUIDE.md` for the exact upload order and first-run checks.