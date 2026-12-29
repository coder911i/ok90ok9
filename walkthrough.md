# Security Summary

**Reviewed Files**: 79
**Issues Resolved**: 4

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| CSV Formula Injection | `src/utils/excel.ts`, `src/pages/AdminProductsPage.tsx`, `src/pages/AdminCustomersPage.tsx`, `src/pages/AdminDashboardPage.tsx`, `src/pages/AdminReportsPage.tsx`, `src/pages/AdminCmsPage.tsx` | 309 | Five admin CSV download handlers wrote customer names, product titles, emails, and Kundali lead text directly into `.csv` cells, allowing leading `=`, `+`, `-`, or `@` characters to execute formulas when opened in Excel. | Medium | Fixed | Added `neutralizeSpreadsheetCell` and `downloadSafeCsv` in `src/utils/excel.ts` to prefix formula-triggering characters (even after leading whitespace) with a single quote `'`, and migrated all admin CSV exports to `downloadSafeCsv`. |
| Place-of-Supply GST Mismatch | `server/utils/pricing.ts` | 220 | The backend tax splitter only matched numeric `'09'` and missed the two-letter state code `'UP'` or `'UTTAR PRADESH'`, charging out-of-state IGST instead of intra-state CGST + SGST for Uttar Pradesh orders using `'UP'`. | Medium | Fixed | Normalized `stateCode` and matched `'09'`, `'UP'`, and `'UTTAR PRADESH'` identically on both client preview and authoritative server order pricing. |
| Guest Payment Authorization Header | `src/services/apiClient.ts`, `src/context/StoreContext.tsx`, `src/pages/CartCheckoutPage.tsx`, `src/pages/PaymentStatusPage.tsx` | 485 | Guest PayU payment initiation did not forward the per-order secret key (`x-order-key`) from the client, causing authorized guest payment retries to fail with HTTP 403 while signed-in checks worked. | Medium | Fixed | Exposed `getOrderKey(orderId)` from `StoreContext` and updated `initiatePayU(payload, orderKey)` to send `x-order-key` to `/api/v1/payments/payu/initiate`, where `isOrderAuthorized` enforces ownership. |
| Live Shipping Fallback Masking | `server/utils/shipping.ts`, `server/routes/apiV1.ts` | 2508 | Creating a Shiprocket dispatch when live credentials were configured lacked the live Shiprocket order creation + AWB assignment request and could fall back to a synthetic tracking code. | Medium | Fixed | Implemented `createLiveShiprocketOrder` against Shiprocket's adhoc order and AWB endpoints; when live mode is active and the upstream call fails, the API now returns HTTP 502 instead of writing a placeholder AWB. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `server/routes/apiV1.ts` | PayU salt/key, Shiprocket token credentials, WhatsApp tokens, MSG91 key, SMTP password, and OAuth secrets stay in `process.env` on the Node.js server and are never exposed to the browser bundle. |
| Database Queries | `server/db.ts`, `server/routes/apiV1.ts` | All SQLite queries use parameterized prepared statements (`db.prepare(...).run(...)` / `.get(...)`) so user inputs cannot alter SQL structure. |
| Access Control | `server/routes/apiV1.ts` | Admin and staff routes enforce `staffGuard`/`adminGuard` session checks, and guest order endpoints (`GET`, invoice PDF, cancellation, PayU initiation) enforce `isOrderAuthorized` using either an authenticated owner ID/email or a valid `x-order-key`. |
| Tamper-Proof Totals & Callbacks | `server/utils/pricing.ts`, `server/routes/apiV1.ts` | Checkout totals, Shiprocket `₹10` upward fare rounding, coupons, first-sign-in 5% offer, and PayU SHA-512 hash signatures are computed and timing-safe verified on the server using the stored order record rather than client-submitted prices. |
| Spreadsheet Import Guards | `src/utils/excel.ts` | Bulk `.xlsx`/`.csv` product imports enforce a 5 MB file limit, 2,000-row cap, 12 MB XML entry cap, and path-traversal rejection (`..`, `/`, `\`) before reading archive entries. |

---

## PoC Verification

### 1. CSV Formula Injection in Admin Exports
#### Summary
| Field | Value |
|---|---|
| Issue Type | Spreadsheet Formula Injection |
| Impact | Medium |
| Affected File | `src/utils/excel.ts:309` |
| Test Scenario | Customer record or product description contains `=SUM(A1:A2)` or ` +cmd|' /C calc'!A0` exported via any Admin CSV button. |

#### How It Was Fixed
Added `neutralizeSpreadsheetCell` and `downloadSafeCsv` in `src/utils/excel.ts` and replaced every manual `text/csv` builder across `AdminProductsPage.tsx`, `AdminCustomersPage.tsx`, `AdminDashboardPage.tsx`, `AdminReportsPage.tsx`, and `AdminCmsPage.tsx`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Admin clicks CSV export on Products, Dashboard, Customers, Kundali Leads, Reports, or Newsletter Subscribers. | Calls `downloadSafeCsv(filename, rows)` |
| 2 | `downloadSafeCsv` passes every cell through `neutralizeSpreadsheetCell(cell)` at `src/utils/excel.ts:309`. | Matches `/^[\s]*[=+\-@\t\r]/` |
| 3 | Input `=SUM(A1:A2)` is rewritten to `"'=SUM(A1:A2)"` inside the generated CSV file. | **Handled Safely** (treated as plain text, not an Excel formula) |

#### Conclusion
**Fix Verified** - Formula-prefixed payloads exported from all six admin CSV triggers are escaped as literal text before download.

---

### 2. Server-Enforced PayU Payment Amount & Guest Order Key
#### Summary
| Field | Value |
|---|---|
| Issue Type | Client-Side Price Tampering & Missing Guest Ownership Key |
| Impact | High |
| Affected File | `server/routes/apiV1.ts:2419-2434` |
| Test Scenario | Attacker sends `POST /api/v1/payments/payu/initiate` with `{ orderId, amount: 1 }` for a ₹4,200 order without matching guest `x-order-key` or session. |

#### How It Was Fixed
`isOrderAuthorized` checks signed-in ownership or matching `x-order-key` (`GET`/`POST`), and `/payments/payu/initiate` discards the client's `amount` field, recalculating the SHA-512 hash exclusively from `dbOrder.amount`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request enters `POST /payments/payu/initiate` (`server/routes/apiV1.ts:2394`) behind `paymentRateLimit`. | Looks up authoritative `dbOrder` in SQLite |
| 2 | If neither a matching signed-in session nor valid `x-order-key` header is present, `isOrderAuthorized(req, dbOrder)` returns `false`. | Returns HTTP `403` |
| 3 | For an authorized request with tampered `amount: 1`, line `2424` reads `dbOrder.amount` (`4200.00`), logs a mismatch warning, and computes the SHA-512 request hash over `4200.00`. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Unauthorized callers are rejected with 403 and gateway hashes always lock onto the server-stored order total.

---

### 3. Uttar Pradesh Intra-State GST Place-of-Supply Split
#### Summary
| Field | Value |
|---|---|
| Issue Type | Tax Jurisdiction Calculation Defect |
| Impact | Medium |
| Affected File | `server/utils/pricing.ts:219-223` |
| Test Scenario | Order placed with shipping `stateCode: "UP"` for a Muzaffarnagar (UP) business. |

#### How It Was Fixed
Expanded the intra-state predicate to match `'09'`, `'UP'`, and `'UTTAR PRADESH'` identically across server order creation and client GST preview.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Order items and address arrive at `computeOrderPricing` (`server/utils/pricing.ts:164`). | Evaluates `stateCode` |
| 2 | Line `220` checks `cleanState === '09' \|\| cleanState === 'UP' \|\| cleanState.includes('UTTAR PRADESH')`. | Resolves `isIntraState = true` |
| 3 | Splits computed GST evenly into `cgstAmount` + `sgstAmount` with `igstAmount = 0`, while `'DL'` yields `cgstAmount = 0`, `sgstAmount = 0`, `igstAmount > 0`. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Intra-state Uttar Pradesh orders emit CGST + SGST regardless of whether the address stores `'09'` or `'UP'`.

---

### 4. Live Shiprocket Dispatch Guard
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unverified External Dispatch Masking |
| Impact | Medium |
| Affected File | `server/routes/apiV1.ts:2508-2517` |
| Test Scenario | Staff clicks dispatch in production mode when Shiprocket credentials are set but Shiprocket rejects order/AWB assignment. |

#### How It Was Fixed
Added `createLiveShiprocketOrder(order)` in `server/utils/shipping.ts` and rejected upstream failures with HTTP `502` rather than saving a placeholder tracking number.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Staff triggers `POST /orders/:id/shiprocket/create` (`staffGuard` enforced). | Checks `srConfigured` |
| 2 | Calls `createLiveShiprocketOrder(ord)` to create the adhoc Shiprocket order and assign AWB. | Awaits Shiprocket API response |
| 3 | When `!liveShipment.ok \|\| !liveShipment.awb`, line `2511` aborts before `saveOrder` and returns HTTP `502`. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Live dispatch failures are surfaced directly to staff instead of recording synthetic AWB codes.

---

# PRD v3.0 Codebase Audit & Hostinger Production Readiness Walkthrough

## 1. Deliverables Produced
- **9-Sheet Formatted Audit Workbook**: `/Astrological_Solutions_Final_Production_Audit.xlsx`
  - Sheets: `Executive Summary`, `Complete PRD Audit`, `Page & Route Audit`, `Backend & API Audit`, `Admin Panel Audit`, `UI-UX Audit`, `Security & Production Audit`, `Testing & Acceptance`, `Final Action Plan`.
  - Uses strict three-state audit labels (`🟢 GREEN — VERIFIED PRODUCTION READY`, `🔴 RED — NOT PRODUCTION READY`, `⚪ NEUTRAL — BLOCKED / NOT VERIFIED`), frozen headers, auto-filters, conditional status coloring, wrapped text, and zero invented claims.
- **Automated PRD Acceptance & Security Tests**: `/server/tests/prd_audit.test.ts` (part of the 36-test suite verifying R01–R11, 18 PDP features, `₹10` shipping rounding, GST split, PayU SHA-512 signing & tamper protection, stock lifecycle, CSV safety, and 17 Admin modules).

## 2. Frontend & Functional Fixes Completed
- **Homepage Sections (`src/pages/HomePage.tsx`)**: Left-aligned `Shop by Category` + `GlassButton`; centered `Featured Products` header & category tabs; elevated `Astrology Solutions` (`Explore Astrology Solutions →` & `Free Kundali Maker` glass buttons); standardized `28px`/`34px` section titles; centered `Guides & Insights` & `Custom Orders & Consultations` CTAs; consistent card heights without placeholder bloat.
- **Product Detail Page (`src/pages/ProductDetailPage.tsx`, `src/data/seedData.ts`)**: Bullet-point product descriptions (`• ...`), `${sku} | ${stock} Items Left` availability status, bolded `Bead Size (mm)` selector (`{mm} mm Selected`), single-row **Buy Now | Wishlist | Add to Cart** action alignment across mobile and desktop, and responsive Delivery PIN Estimator card.
- **Storefront & Checkout (`src/components/GeminiChatWidget.tsx`, `src/pages/OrdersPage.tsx`, `src/pages/CartCheckoutPage.tsx`, `src/pages/PaymentStatusPage.tsx`, `src/context/StoreContext.tsx`)**: Visible floating WhatsApp R10 support button above AstroBot on all storefront routes; automatic order & wishlist hydration on OTP sign-in; live PayU POST form handoff when gateway keys are configured.

## 3. Target Environment: Hostinger Production Go-Live Blockers (`⚪ NEUTRAL`)
Application code and Hostinger deployment infrastructure (`server.ts`, `.env.example`, `/api/v1/health/deep`, automated SQLite backups, Turso sync bridge) are production-ready. The following client-supplied credentials and content assets must be populated in Hostinger environment variables and Admin CMS before public launch:
1. **Payments & Logistics**: `PAYU_MERCHANT_KEY`, `PAYU_MERCHANT_SALT`, `PAYU_SURL`, `PAYU_FURL`, `SHIPROCKET_EMAIL`, `SHIPROCKET_PASSWORD`, `SHIPROCKET_PICKUP_LOCATION`, `SHIPROCKET_PICKUP_PINCODE`.
2. **Auth, Messaging & Analytics**: `GOOGLE_CLIENT_ID`, `MSG91_AUTHKEY` (+ DLT Template ID), `WHATSAPP_CLOUD_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` (+ Meta templates), `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS`, `VITE_GA4_MEASUREMENT_ID`, Google Search Console verification.
3. **Business Assets & Compliance**: Client-supplied genuine photography (and optional `.glb` models for 3D views), full 1–24 Mukhi catalog & lab certificates, GSTIN & registered office legal details, and client sign-off on Privacy/Terms/Shipping/Refund policies.
