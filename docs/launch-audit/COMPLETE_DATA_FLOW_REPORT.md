# COMPLETE_DATA_FLOW_REPORT.md — Data Ownership & Flow Mapping

All runtime reads and writes in this workspace go through `server/db.js` (`data/store.db` via `node:sqlite`). **Turso** (`@libsql/client/http`) is **not currently connected** in this container (`TURSO_DATABASE_URL` unset). **Hostinger MySQL** is **not connected** in this codebase (`hostingerBridge.js` is HTTP-only).

| Feature | Frontend Page / Component | API Endpoint | Backend File | Local SQLite Table (`data/store.db`) | Turso Sync Status | External Source / Notes |
|---|---|---|---|---|---|---|
| Products & Categories | `HomePage`, `ShopPage`, `ProductDetailPage`, `ProductCard` | `GET /api/v1/bootstrap`, `/products`, `/categories` | `apiV1.js`, `db.js` | `products` (107 rows: 93 non-demo, 14 `isDemo`), `kv_collections('categories')` | In `TURSO_SYNC_TABLES` | Optional HTTP sync from `HOSTINGER_BACKEND_URL` |
| Images & Media | `SmartImage`, `ProductCard`, `ProductDetailPage` | `POST /api/v1/media/upload`, `GET /uploads/*` | `server.js`, `apiV1.js` | Paths stored in `products.data_json` | Paths only (binary NOT in DB) | Local `uploads/` disk; optional HTTP proxy to `HOSTINGER_BACKEND_URL/uploads` |
| Customers & Profiles | `ProfilePage`, `AdminCustomersPage` | `GET /api/v1/bootstrap`, auth routes | `apiV1.js`, `db.js` | `customers` (4 seeded/demo rows) | In `TURSO_SYNC_TABLES` | Google OAuth optional |
| User Accounts & Auth | `AuthPage`, `WelcomeSignInPopup`, `AdminLoginPage` | `/auth/login`, `/signup`, `/otp/*`, `/google`, `/admin/*` | `apiV1.js`, `auth.js`, `mailer.js` | `customers`, `admin_accounts` (0 rows), `otp_challenges` (3 rows) | In `TURSO_SYNC_TABLES` | SMTP (`nodemailer`) / WhatsApp Cloud OTP when keys configured |
| Orders & History | `OrdersPage`, `AdminOrdersPage` | `GET/POST /orders`, `/cancel`, `/return`, `/invoice` | `apiV1.js`, `db.js`, `invoicePdf.js` | `orders` (3 seeded rows) | In `TURSO_SYNC_TABLES` | PDFKit generates GST PDF dynamically |
| Payments & Refunds | `CartCheckoutPage`, `PaymentStatusPage`, `AdminPaymentsPage` | `/payments/payu/*`, `/payments/refund` | `apiV1.js`, `db.js` | `payment_logs` (3 rows), `refunds` (1 row) | In `TURSO_SYNC_TABLES` | PayU callbacks (live keys not set in container) |
| Coupons & Discounts | `CartCheckoutPage`, `CouponBadgeStrip` | `GET/POST/PUT/DELETE /coupons`, `POST /coupons/validate` | `apiV1.js`, `pricing.js` | `coupons` (0 rows currently) | In `TURSO_SYNC_TABLES` | Fallback HTTP call to legacy `HOSTINGER_BACKEND_URL/coupons/validate` when unmatched locally |
| Loyalty Points & Rewards | **NOT IMPLEMENTED** | **None** | **None** | **No table exists** | N/A | Only 5% `firstSignInDiscount` exists in `pricing.js` |
| Kundali & Astrology Leads | `KundaliPage`, `AdminCustomersPage` | `POST/GET /kundali/leads`, `/kundali/pdf` | `apiV1.js`, `db.js`, `kundaliPdf.js` | `kundali_leads` (0 rows) | **FIXED NOW** (added to `TURSO_SYNC_TABLES`) | Client-side Lahiri math + server PDF export |
| Consultations & Bookings | `ConsultationPage`, `NumerologyVastuPage`, `ProfilePage` | `POST/PUT /consultations`, `/config` | `apiV1.js`, `db.js` | `consultations` (0 rows), `kv_collections` (`consultation_*`, `blocked_dates`) | In `TURSO_SYNC_TABLES` | Optional HTTP merge from `HOSTINGER_BACKEND_URL` |
| Cart & Checkout | `CartDrawer`, `CartCheckoutPage` | `POST /api/v1/orders` | `StoreContext.jsx`, `pricing.js` | Cart in browser `localStorage`; finalized order in `orders` | Orders synced | Authoritative pricing recalculated server-side |
| Addresses & Shipping | `ProfilePage`, `CartCheckoutPage`, `ProductDetailPage` | `GET /settings/pincode/:pin`, `/orders/:id/shiprocket/create` | `apiV1.js`, `shipping.js` | `customers.data_json`, `orders.data_json`, `kv_collections('shipping_rules')` | In `TURSO_SYNC_TABLES` | Shiprocket API bridge (fallback table if unconfigured) |
| Inventory & Stock | `AdminProductsPage`, `AdminSalesPage` | `GET /inventory-ledger`, order transactions | `db.js` | `products.stock`, `inventory_ledger` (14 rows) | In `TURSO_SYNC_TABLES` | Customer UI strictly displays `In Stock` / `Out of Stock` / `Pre-Order` |
| Admin Settings & CMS | `AdminSettingsPage`, `AdminCmsPage` | `/settings`, `/promotional-popup`, `/articles` | `apiV1.js`, `db.js` | `kv_collections` (15 keys), `articles` (7 rows) | In `TURSO_SYNC_TABLES` | Stored dynamically in DB |
| Notifications & Emails | `ContactPage`, `AdminOrdersPage` | `/support`, `/contact`, `/newsletter`, `/orders/:id/email-logs` | `apiV1.js`, `mailer.js` | `support_tickets` (0), `contact_submissions` (0), `newsletter_subscribers` (0) | In `TURSO_SYNC_TABLES` | SMTP/MSG91/WhatsApp Cloud bridges await live creds |
| Reviews & Testimonials | `HomePage`, `ProductDetailPage`, `AdminCustomersPage` | `GET/POST/PUT /reviews` | `apiV1.js`, `db.js` | `reviews` (4 seeded rows) | In `TURSO_SYNC_TABLES` | Verified purchase matched against `orders` |
| Analytics & Audit Logs | `AdminDashboardPage`, `AdminReportsPage` | `POST /analytics/event`, `GET /admin/analytics` | `apiV1.js`, `db.js` | `analytics_events` (535 rows), `audit_logs` (15 rows) | In `TURSO_SYNC_TABLES` | GA4 optional forward |
| Sales / POS / Partners | `AdminSalesPage` | `/admin/sales/*` | `apiV1.js`, `db.js` | `in_house_sales`, `sales_partners`, `outsourced_sales`, `partner_payouts` (all 0 rows) | In `TURSO_SYNC_TABLES` | Internal admin records |

## Persistence on Restart / Redeploy
- **SQLite (`data/store.db`)**: Persists on a persistent VPS disk; **lost on ephemeral container redeploys** unless mounted on a persistent volume or backed up to Turso/object storage.
- **Uploads (`uploads/studio`)**: Must also live on a persistent disk volume or external object storage.
- **Browser `localStorage`**: Cart and wishlist reside locally until checkout/order submission.
