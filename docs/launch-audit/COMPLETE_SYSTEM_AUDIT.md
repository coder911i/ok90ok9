# COMPLETE_SYSTEM_AUDIT.md — AstroLogical Solutions

**Audit Date:** 2026-12-26  
**Audited Codebase:** Pure JavaScript / JSX ESM (`Node.js 22.x`, `React 19`, `Vite 8`, `Express 4`)  
**Local Workspace Database:** `data/store.db` (`node:sqlite`, WAL mode — `store.db`, `store.db-wal`, `store.db-shm`)

## 1. Frontend Architecture
- **Entry:** `index.html` → `src/main.jsx` → `src/App.jsx`
- **State / Context:** `src/context/StoreContext.jsx`, `src/context/LanguageContext.jsx`
- **API Client:** `src/services/apiClient.js`, `src/services/googleAuth.js`, `src/services/analytics.js`
- **Pages (30 active JSX pages in `src/pages/`):**
  - Storefront: `HomePage`, `ShopPage`, `ProductDetailPage`, `KundaliPage`, `ConsultationPage`, `NumerologyVastuPage`, `CartCheckoutPage`, `PaymentStatusPage`, `ProductOnDemandPage`, `WishlistPage`, `JournalListingPage`, `ArticleDetailPage`, `AboutUsPage`, `ContactPage`, `FaqPage`, `LegalPage`, `NotFoundPage`
  - Account: `AuthPage`, `ProfilePage`, `OrdersPage`
  - Admin (10 modules): `AdminLoginPage`, `AdminDashboardPage`, `AdminProductsPage`, `AdminOrdersPage`, `AdminSalesPage`, `AdminPaymentsPage`, `AdminCustomersPage`, `AdminCmsPage`, `AdminReportsPage`, `AdminSettingsPage`
  - **Removed cleanly:** `NavagrahaGuidePage`, `SolarSystemPage`, and PDP `3D Interactive View`.
- **Key Components:** `StorefrontLayout`, `FooterCollectionFacts`, `QuickViewModal`, `ProductCard`, `WelcomeSignInPopup`, `StickArt3DScene`, `KundaliStickArtBg`, `ConsultationStickArt`, `ShopByPurposeStickArt`, `ShopByRashiBanner`, `AstroDatePicker`, `CartDrawer`, `GeminiChatWidget`, `HoroscopeWheel3D`.

## 2. Backend Architecture
- **Entry:** `server.js` (serves `/api/v1/*`, `/uploads/studio`, `/uploads` proxy fallback, `/sitemap.xml`, Vite middleware in dev, `dist/` static SPA in prod).
- **Routes:** `server/routes/apiV1.js` (101 route handlers across `server.js` + `server/routes/`), `server/routes/geminiChat.js`.
- **Database Layer:** `server/db.js` (`StoreDatabase` wrapping `node:sqlite`), `server/services/tursoSync.js` (`@libsql/client/http`).
- **Legacy Bridge:** `server/services/hostingerBridge.js` (HTTP client only — NOT a direct MySQL connection).
- **Utilities:** `auth.js`, `env.js`, `invoicePdf.js`, `kundaliPdf.js`, `logger.js`, `mailer.js`, `pricing.js`, `rateLimit.js`, `shipping.js`, `urlGuard.js`.
- **Scheduled Jobs / Cron:** None present in the repository (no worker/cron scheduler configured yet).
- **File Uploads:** Local disk under `resolveUploadsDir()` served at `/uploads/studio`, with optional HTTP fallback proxy to `HOSTINGER_BACKEND_URL/uploads`.

## 3. Critical Environment & Architecture Blockers Found
1. **No `.git` repo attached in this workspace:** Cannot commit/push directly to GitHub from here.
2. **Root directory restructuring (`/frontend` + `/backend`):** Deferred intentionally because the active preview runtime executes `node server.js` and `vite.config.js` from the workspace root. Full restructuring guide is documented in `PRODUCTION_DEPLOYMENT_GUIDE.md`.
3. **Hostinger MySQL vs SQLite/libSQL engine mismatch:** External Hostinger panel credentials previously showed a MySQL `DATABASE_URL`, whereas this codebase runs exclusively on `node:sqlite` + optional Turso (`@libsql/client`). Direct MySQL reads/writes are NOT implemented in this codebase.
4. **No live remote credentials set in this container:** Only `APP_URL`, `GEMINI_API_KEY`, and `GOOGLE_RUNTIME` are configured here. `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `HOSTINGER_BACKEND_URL`, `PAYU_*`, `SHIPROCKET_*`, `SMTP_*`, and `WHATSAPP_*` are unset.
5. **Loyalty points missing:** Zero tables, APIs, or UI exist for loyalty points/rewards history (only a 5% first Google sign-in discount exists in `server/utils/pricing.js`).

## 4. Safe Bug Fixed During This Audit
- Added `"kundali_leads"` to `TURSO_SYNC_TABLES` in `server/services/tursoSync.js` (previously missing — 24 of 25 tables were listed!) and added a regression test assertion in `server/tests/turso_sync.test.js`.
