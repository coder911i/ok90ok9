# PRODUCTION_DEPLOYMENT_GUIDE.md — Hostinger Launch & `/frontend` + `/backend` Restructuring Blueprint

## 1. Hostinger Hosting Requirements
- **Minimum Runtime:** **Hostinger VPS (or Node.js 22.x persistent app plan)** with persistent disk volume for `data/store.db` and `uploads/studio/`.
- **Do NOT deploy to plain static/shared PHP hosting** — Express (`server.js`), SQLite WAL files, PDF generation, and Gemini proxy require a persistent Node.js 22.x process.
- **Build & Start Commands (Current Root Layout):**
  - Package manager: `npm` (`npm ci`)
  - Build command: `npm run build` (outputs `dist/` and mirrors to `build/` automatically via `vite.config.js`)
  - Start command: `npm start` (`node server.js` on port `3000` behind Nginx/SSL reverse proxy)
- **Required Environment Variables (set in Hostinger env — NEVER commit):**
  - `NODE_ENV=production`, `PORT=3000`, `ALLOW_DEMO_SEED=false`
  - `FRONTEND_URL=https://astrologicalsolutions.in,https://www.astrologicalsolutions.in`
  - `SQLITE_DB_PATH=/var/data/astro/store.db` (persistent volume!)
  - `UPLOADS_DIR=/var/data/astro/uploads` (persistent volume!)
  - Strong random `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSCODE`
  - Live `PAYU_*` (or chosen gateway), `SHIPROCKET_*`, `SMTP_*`, `WHATSAPP_*`, `GOOGLE_CLIENT_ID`, `GA4_MEASUREMENT_ID`, `GEMINI_API_KEY`
  - **Leave `TURSO_DATABASE_URL` UNSET until you switch Turso to one-way backup mode** (otherwise current code treats Turso as primary and wipes local SQLite on higher remote version!).

## 2. Target `/frontend` + `/backend` GitHub Repository Restructuring Plan
*(Deferred inside AI Studio Build so the live managed preview keeps running safely.)*
When pushing to your external GitHub repository:
1. Move `index.html`, `public/`, `src/` (minus `src/data/seedData.js` seed arrays), `vite.config.js` → `frontend/`.
2. Move `server.js`, `server/`, `api/`, and `INITIAL_*` seed datasets → `backend/src/`.
3. Update `frontend/package.json` (`vite build`) and `backend/package.json` (`node src/server.js`), setting `FRONTEND_URL` & Nginx `/api/v1` proxy rules cleanly.
4. Keep `.gitignore`, `README.md`, and deployment manifests at the root.
5. Verify `npm ci`, `npm test`, `npm run build`, and `npm start` inside both directories before switching live traffic.
