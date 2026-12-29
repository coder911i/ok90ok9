# API Mapping — AstroLogical Solutions (PRD v3.0 Specification)

All API endpoints are mounted on the Express router under `/api/v1` via `server/routes/apiV1.ts` (with AI guide chat mounted at `/api/v1/gemini-chat`).  
Base URL in production: `https://astrologicalsolutions.in/api/v1`  

---

## 1. System Health, Readiness & Store Bootstrap

| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Liveness check, database engine (`node:sqlite`), table metrics, and integration status flags. |
| `GET` | `/api/v1/ready` | Public | Readiness check verifying database connectivity, schema version, table count (24), and `/uploads` write capability. |
| `GET` | `/api/v1/bootstrap` | Session-Aware | Returns initial storefront payload: products, categories, hero config, banners, why choose us points, WhatsApp config, FAQs, shipping rules, SEO configs, settings, active coupons, customer session, and (if staff) full order and ledger state. |
| `POST` | `/api/v1/admin/hostinger-sync` | Staff Guard | Triggers on-demand synchronization from external Hostinger catalog source if configured. |

---

## 2. Authentication, Accounts & 2FA (`server/utils/auth.ts`)

| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/auth/config` | Public | Returns client-safe boolean flags for available auth methods (Google, OTP, Email). |
| `GET` | `/api/v1/auth/me` | Session-Aware | Returns active customer profile or admin staff identity. |
| `POST` | `/api/v1/auth/logout` | Public | Clears session cookie and invalidates client auth state. |
| `POST` | `/api/v1/auth/login` | Public (Rate-Limited) | Email & password customer login. |
| `POST` | `/api/v1/auth/signup` | Public (Rate-Limited) | New customer account registration. |
| `POST` | `/api/v1/auth/otp/send` | Public (Rate-Limited) | Generates and sends a 6-digit numeric OTP challenge for mobile/email sign-in. |
| `POST` | `/api/v1/auth/otp/verify` | Public (Rate-Limited) | Verifies OTP challenge and issues signed JWT session cookie. |
| `POST` | `/api/v1/auth/google` | Public (Rate-Limited) | Verifies Google Identity Services ID token, creates or links customer, and issues JWT with `authProvider: 'Google OAuth'`. |
| `GET` | `/api/v1/auth/admin/status` | Public | Checks whether initial business owner account has been bootstrapped. |
| `POST` | `/api/v1/auth/admin/bootstrap` | Public (First-Run) | Sets up first-time Owner account with scrypt password hashing (disabled once owner exists). |
| `POST` | `/api/v1/auth/admin/login` | Public (Rate-Limited) | Step 1 of admin authentication: verifies password and dispatches 6-digit 2FA challenge. Bound strictly to `ADMIN_EMAIL`. |
| `POST` | `/api/v1/auth/admin/verify-2fa` | Public (Rate-Limited) | Step 2 of admin authentication: verifies 2FA code within 10-minute window and issues staff JWT. |

---

## 3. Catalogue, Inventory & Media Management

| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/categories` | Public | Returns all visible categories, ordering, icons, and subcategories. |
| `PUT` | `/api/v1/categories` | Staff Guard | Updates category tree, display order, subcategories, or visibility. |
| `GET` | `/api/v1/products` | Public | Returns published catalogue items. Supports filtering by category, Mukhi, bead size, price cap, material, and search queries. |
| `GET` | `/api/v1/products/:id` | Public | Detailed product specification, variants, laboratory testing details, and approved review metrics. |
| `POST` | `/api/v1/products` | Staff Guard | Adds new catalog item with variants, specifications, dynamic options, and certificate metadata. |
| `PUT` | `/api/v1/products/:id` | Staff Guard | Updates product pricing, stock, description, or published status. |
| `DELETE` | `/api/v1/products/:id` | Staff Guard | Deletes product and archives associated SKU records. |
| `GET` | `/api/v1/inventory-ledger` | Staff Guard | Returns immutable historical log of stock additions, order deductions, returns, and manual adjustments. |
| `POST` | `/api/v1/media/upload` | Staff Guard | Secure studio media upload with magic-byte MIME validation (JPEG, PNG, WebP, GLB). |
| `PUT` | `/api/v1/products/:id/3d/status` | Staff Guard | Updates manual 3D model asset URL and review status (`draft`, `approved`, `rejected`). |

---

## 4. Orders, Authoritative Pricing & GST Invoicing

| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/orders` | Customer / Staff | Returns authenticated customer's orders or complete operational order queue for staff. |
| `POST` | `/api/v1/orders` | Public (Rate-Limited) | Transactional order creation (`BEGIN IMMEDIATE`). Enforces server-authoritative prices, checks stock, applies coupon/Google discount, and logs payment state. |
| `POST` | `/api/v1/orders/:id/cancel` | Customer / Staff | Cancels order. Allowed for customers only before shipping (`Order Placed`, `Confirmed`, `Processing`, `Packed`). Restores stock atomically. |
| `POST` | `/api/v1/orders/:id/retry-payment` | Customer Owner | Generates new payment attempt for failed orders without recreating the cart. |
| `PUT` | `/api/v1/orders/:id/status` | Staff Guard | Progresses order fulfillment lifecycle (`Processing` -> `Packed` -> `Shipped` -> `Delivered`). |
| `PUT` | `/api/v1/orders/:id/address` | Customer / Staff | Modifies delivery address before parcel packing. |
| `PUT` | `/api/v1/orders/:id/reschedule` | Customer / Staff | Sets customer-requested future delivery date. |
| `POST` | `/api/v1/orders/:id/return` | Customer / Staff | Submits return/replacement request. Customers can only submit within 7 days post-delivery. |
| `GET` | `/api/v1/orders/:id/invoice` | Customer / Staff | Streams official GST-compliant tax invoice PDF generated dynamically via PDFKit. |
| `POST` | `/api/v1/orders/:id/shiprocket/create` | Staff Guard | Pushes order to Shiprocket API, books courier pickup, and assigns AWB. |

---

## 5. Payments, Webhooks & Gateway Reconciliation

| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/payments/payu/initiate` | Public (Rate-Limited) | Computes PayU sha512 checksum and returns form parameters for hosted redirect. |
| `POST` | `/api/v1/payments/payu/success` | Public Gateway Hook | Handles PayU return redirect. Reconciles payment atomically via `reconcileOrderPaymentTransactional()`. |
| `POST` | `/api/v1/payments/payu/failure` | Public Gateway Hook | Handles PayU failed transaction. Releases held inventory and updates timeline. |
| `POST` | `/api/v1/payments/refund` | Staff Guard | Issues full or partial refund to original payment source and updates refund records. |

---

## 6. Vaidik Vidhya Consultations & Free Kundali Maker

| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/consultations` | Public (Rate-Limited) | Books Astrology, Numerology, or Vastu appointment. Validates blocked dates and per-slot `maxCapacity`. |
| `PUT` | `/api/v1/consultations/:id/status`| Customer / Staff | Updates booking status. Authenticated customers can self-service reschedule, cancel, or leave post-session star feedback. |
| `PUT` | `/api/v1/consultations/config` | Staff Guard | Admin configuration of services, consultant bios, slot schedules, and blocked calendar dates. |
| `POST` | `/api/v1/kundali/leads` | Public (Rate-Limited) | Saves visitor Kundali birth details & chart summary to SQLite for Admin retrieval. |
| `GET` | `/api/v1/kundali/leads` | Staff Guard | Lists all visitor-generated Kundali records for the Admin Portal. |
| `GET` | `/api/v1/kundali/leads/:id/pdf` | Staff Guard | Streams saved Kundali PDF report for any user lead directly from Admin Portal. |
| `POST` | `/api/v1/kundali/pdf` | Public (Rate-Limited) | Generates, saves lead, and streams Lahiri Ayanamsa Janma Kundali PDF. |

---

## 7. Product on Demand, Support Tickets & Contact

| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/product-on-demand` | Staff Guard | Lists all custom sourcing requests. |
| `POST` | `/api/v1/product-on-demand` | Public (Rate-Limited) | Customer submits custom requirement (rare Mukhi, bespoke weight, reference images). |
| `POST` | `/api/v1/product-on-demand/:id/quote` | Staff Guard | Admin issues official quote with price, timeline, and fulfillment notes. |
| `POST` | `/api/v1/product-on-demand/:id/decision` | Customer Owner | Customer accepts or declines quote. Accepting automatically spins off a linked production Order. |
| `POST` | `/api/v1/support` | Public (Rate-Limited) | Creates customer support ticket with optional order linking. |
| `POST` | `/api/v1/support/:id/reply` | Customer / Staff | Threaded messaging between customer and support agents. |
| `PUT` | `/api/v1/support/:id/status` | Staff Guard | Closes or reopens support ticket. |
| `POST` | `/api/v1/contact` | Public (Rate-Limited) | General contact form submission with DPDP consent. |

---

## 8. Newsletter, Reviews & SEO/GA4 Telemetry

| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/newsletter` | Public (Rate-Limited) | Opt-in subscription with topic selection and consent timestamp. |
| `POST` | `/api/v1/newsletter/unsubscribe` | Public (Rate-Limited) | Direct self-service unsubscription per PRD Section 11 mandate. |
| `POST` | `/api/v1/reviews` | Public (Rate-Limited) | Submits product review. Awards Verified Purchase tag only if phone/email matches completed order. |
| `PUT` | `/api/v1/reviews/:id` | Staff Guard | Admin moderation: Approve, Hide, or Feature review. |
| `PUT` | `/api/v1/reviews/:id/helpful` | Public | Upvotes helpful review. |
| `POST` | `/api/v1/analytics/event` | Public (Rate-Limited) | First-party GA4 e-commerce telemetry ingestion (`view_item`, `add_to_cart`, `purchase`). |
