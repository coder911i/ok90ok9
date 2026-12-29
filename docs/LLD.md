# Low-Level Design (LLD) — AstroLogical Solutions

Component-Level Architecture, Algorithmic Implementation & Internal Workflows.  
Target Runtime: **Node.js 22.x LTS (`node:sqlite`) & React 19 SPA**  

---

## 1. Frontend Component & Hook Architecture

### 1.1 State Management & Persistence (`src/context/StoreContext.tsx`)
`StoreContext` manages the global store state through an atomic state holder and a set of memoized dispatch handlers:
- **Hydration Lifecycle (`hydrateFromBackend`)**:
  - Triggers on mount (`GET /api/v1/bootstrap`).
  - Sets `backendStatus: 'loading' | 'ready' | 'error'`.
  - Populates products, categories, hero config, banners, why choose us points, WhatsApp config, FAQs, shipping rules, SEO tags, settings, coupons, consultations, and review queues.
  - Automatically preserves authenticated session details (`isStaff` vs `isCustomer`).
- **Shopper Bag Persistence**:
  - Only client conveniences (`cart`, `wishlist`, `recentlyViewed`, `addresses`, `guestOrderKeys`) are stored in `localStorage` under `als_shopper_bag_v1`.
  - Guest carts automatically merge into the customer profile upon Google OAuth or OTP sign-in.
- **Authoritative Price Synchronization**:
  - The client calculates provisional prices for UI responsiveness, but every mutation that touches monetary values or order creation passes through server rehydration.
  - Custom size additions (`customSizeCharge = 200`) and coupon discounts are verified on the server before an order ID is issued.

### 1.2 Layout & Navigation (`src/components/StorefrontLayout.tsx`)
- **PRD R02 Primary Navigation**:
  - Top navigation items strictly follow: `Home -> Shop (6 collections dropdown) -> Astrology -> Numerology -> Vastu -> About Us -> Contact Us -> My Account -> Cart`.
  - Mega-menu under `Shop` exposes all 6 categories, top 4 subcategories each, product counts, and quick link to `Product on Demand`.
  - Full keyboard accessibility: Every navigation trigger implements `focus-visible:ring-2 focus-visible:ring-[#006874]`.
- **PRD R10 Floating WhatsApp Support**:
  - Renders persistently across all storefront routes.
  - Positioned at `bottom-[76px] lg:bottom-6 left-4 sm:left-6` with `z-40`, ensuring zero interference with the mobile bottom navigation bar or Gemini chatbot widget.
  - Sanitizes `whatsappConfig.phoneNumber` into pure digits (`wa.me/${digits}?text=...`) and attaches prefilled greeting and support hours tooltip.

### 1.3 3D Celestial Astrolabe (`src/components/HeroCelestial3D.tsx`)
- **WebGL Lifecycle**:
  - Instantiates `THREE.WebGLRenderer` with `antialias: true`, `alpha: true`, and `powerPreference: 'high-performance'`.
  - Uses `THREE.Timer()` for delta-time calculations.
  - **IntersectionObserver Pause**: Observes the container DOM node. When `entry.isIntersecting === false`, cancels `requestAnimationFrame` and sets `isInViewport = false`. Resumes seamlessly upon scroll-in.
  - **Resource Cleanup**: Disconnects the `IntersectionObserver`, removes resize/pointer listeners, calls `.dispose()` on all 16 geometries, materials, textures, and invokes `renderer.dispose()` and `canvas.remove()`.

---

## 2. Backend Modules & Algorithms

### 2.1 Authoritative Pricing Algorithm (`server/utils/pricing.ts`)
```typescript
export function rehydrateAuthoritativeCartItems(
  rawItems: CartItem[],
  products: Product[]
): CartItem[]
```
1. Re-fetches each line item's base product from the authoritative catalog.
2. Rejects if product is missing, not published (`publishStatus !== 'published'`), or deleted.
3. Clamps `quantity` between `minQty || 1` and `maxQty || 10`.
4. If a variant is selected:
   - Matches by SKU or variant ID.
   - Rejects if variant is marked `available: false` unless `stockStatus === 'pre_order'`.
   - Overwrites unit price with `variant.price` and MRP with `variant.mrp`.
   - If `variant.braceletSize === 'Custom'`, applies `customSizeCharge = variant.customSizeCharge ?? 200`.
5. If loose bead/standard item:
   - Sets `unitPrice = product.price` and `unitMrp = product.mrp`.
6. Returns validated items array with server-guaranteed pricing for checkout calculations.

### 2.2 Transactional Order State Machine (`server/db.ts:createOrderTransactional`)
1. **Acquire Lock**: Calls `this.db.exec('BEGIN IMMEDIATE')` to lock the SQLite database for exclusive writing.
2. **Idempotency Guard**:
   - Checks `orders` table for existing record with matching `idempotencyKey`.
   - If found, commits immediately and returns `{ order: existing, duplicate: true }`.
3. **Cumulative Stock Verification**:
   - Aggregates requested quantities per SKU and per product across all cart items.
   - Compares with live variant stock and base product stock.
   - Throws error if stock is insufficient and `stockStatus !== 'pre_order'`.
4. **Authoritative Financial Calculations**:
   - `subtotal = sum(item.unitPrice * item.quantity + item.customSizeCharge * item.quantity)`
   - Computes coupon discount via `evaluateCoupon()`.
   - Applies 5% Google first-sign-in discount only when verified via JWT.
   - Computes GST: CGST/SGST (intra-state UP) or IGST (inter-state) based on pincode state lookup.
5. **Atomic Commit**:
   - Inserts order record into `orders`.
   - Inserts payment status log into `payment_logs`.
   - Deducts stock from `products` and records change in `inventory_ledger`.
   - Increments coupon redemptions if applied.
   - Executes `COMMIT`.

### 2.3 Pure TypeScript OOXML Spreadsheet Engine (`src/utils/excel.ts`)
- **Zero Third-Party Dependencies**: No `exceljs`, `xlsx`, or native C++ modules.
- **OpenXML Packaging (`buildWorkbookXlsxBytes`)**:
  - Compiles standard OPC ZIP archive containing `[Content_Types].xml`, `_rels/.rels`, `xl/workbook.xml`, `xl/styles.xml`, and `xl/worksheets/sheet1.xml`.
  - Generates custom cell styles with bold headers, subtle gray borders, and auto-computed column widths.
- **Security Protections**:
  - **Formula Injection Mitigation**: Text cells matching `/^[=+\-@\t\r]/` are prefixed with a single quote (`'`), preventing arbitrary code execution when opened in Microsoft Excel or Google Sheets.
  - **Zip-Slip Hardening**: Rejects filenames with `..` or leading `/`.
  - **Zip-Bomb Guard**: Enforces `MAX_TOTAL_UNZIPPED_BYTES = 50 MB` and `MAX_EXTRACTED_ENTRIES = 10,000`.

### 2.4 GST Tax Invoice PDF Generator (`server/utils/invoicePdf.ts`)
- **Engine**: PDFKit running inside Node.js 22.
- **Compliance Rules**:
  - Displays business name: **AstroLogical Solutions (ASTROVIDYA)**.
  - Renders client GSTIN, PAN, and dispatch address from `studio_settings`.
  - Renders HSN/SAC code per line item (Rudraksh: `71179090`, Gemstones: `71039900`, Puja items: `96019030`).
  - Automatically splits tax into 1.5% CGST + 1.5% SGST for Uttar Pradesh orders (`State Code 09`) or 3% IGST for other states.
  - Signs with digital verification watermark.
