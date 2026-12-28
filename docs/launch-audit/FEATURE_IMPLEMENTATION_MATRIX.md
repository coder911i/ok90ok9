# FEATURE_IMPLEMENTATION_MATRIX.md — Coupons, Loyalty, Kundali & Core Commerce

| Module | Status | Real Backend & DB? | Key Findings / Launch Gaps |
|---|---|---|---|
| **Coupons** | Working (with 2 gaps) | Yes (`coupons` table + `pricing.js`) | Supports active flag, expiry, global `usageLimit`, `minOrderValue`, `first_order`, `categoryFilter`, `free_shipping`, fixed/percentage. **Gaps:** (1) No per-customer redemption limit enforcement yet. (2) Currently 0 coupons in `data/store.db`. (3) Legacy HTTP fallback to `HOSTINGER_BACKEND_URL` when unmatched locally. |
| **Loyalty Points** | **NOT IMPLEMENTED** | **No** | Zero tables, API endpoints, or UI screens exist. Only a one-time **5% Google first sign-in discount** (`firstSignInDiscount`) exists in `server/utils/pricing.js`. Must be scoped & built separately if required. |
| **Kundali Maker** | Fully Implemented | Yes (`kundali_leads` + `kundaliPdf.js`) | Lahiri Ayanamsa North Indian chart, animated 2D stick-art header background, 3D Horoscope Wheel, PDF export, admin leads viewer. **Bug fixed:** `kundali_leads` added to `TURSO_SYNC_TABLES`. |
| **Consultations** | Fully Implemented | Yes (`consultations` + `kv_collections`) | Unified "Our Consultation Services" hub with 2D stick-art guides, fast `AstroDatePicker`, slot capacity & blocked dates. |
| **Catalog & PDP** | Fully Implemented | Yes (`products` + `inventory_ledger`) | Zoomed-out 4-corner Rashi `ProductCard`, compact `QuickViewModal`, hidden exact stock counts (`In Stock`/`Out of Stock`/`Pre-Order`), 3D Interactive View removed. |
| **Cart & Checkout** | Fully Implemented | Yes (`orders`, `payment_logs`, `refunds`) | Server-authoritative pricing, guest/OTP checkout, GST split (CGST/SGST/IGST), PayU SHA-512 verification, PDFKit GST invoice. |
| **Admin Suite (10 Modules)** | Fully Implemented | Yes (25 SQLite tables) | Full catalog, orders, payments, sales, customers, Kundali leads, CMS, reports & settings. **Gap:** `/admin/restore` only restores 5 collections, not full 25-table state. |
| **Navagraha / Solar System** | Removed | Removed | Completely deleted per user instruction. |
