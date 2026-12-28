# PERFORMANCE_AUDIT.md — Frontend, Backend & Database Optimization Review

## Frontend
- **Code Splitting:** Vite 8 builds lazy route chunks cleanly; heavy 3D viewers (`LazyThreeViewer` / `HoroscopeWheel3D`) load lazily. Removed unused Navagraha Guide, 3D Solar System & PDP `3D Interactive View` toggle.
- **Animations:** All 2D stick-art SVGs (`KundaliStickArtBg`, `FooterCollectionFacts`, `ConsultationStickArt`, `ShopByPurposeStickArt`) and `StickArt3DScene` use pure compositor-only CSS transforms/opacity (zero WebGL overhead).
- **Images:** `ProductCard` uses uncropped `object-contain` framing with responsive sizing. **Recommendation:** Compress and convert large catalog JPEG/PNG studio uploads to WebP/AVIF on CDN/Hostinger before peak traffic.
- **Mobile & Modals:** All popups (`WelcomeSignInPopup`, `QuickViewModal`, Promo, Rashi modals) fixed for `overscroll-contain` inner scrolling without horizontal overflow.

## Backend & Database
- **Indexes:** 14 custom SQLite indexes already cover hot lookups (`products(category, publish_status)`, `orders(idempotency_key/customer_email/status)`, `customers(email/phone)`, `reviews(product_id, status)`, `articles(slug)`, `kundali_leads(created_at)`, `analytics_events(created_at)`).
- **Journal Mode:** SQLite runs in WAL mode (`store.db-wal`, `store.db-shm`) for concurrent reads during writes.
- **Caching:** `/sitemap.xml` caches `1800s`; proxy `/uploads` caches `86400s`.
- **Recommended Post-Launch Improvements:**
  - Add pagination defaults on `/api/v1/orders` and `/api/v1/products` as rows grow past ~500+.
  - Add periodic retention pruning for `analytics_events` (already 535 rows) and expired `otp_challenges`.
  - Switch Turso sync from blocking per-request write flush to async queued backup once Hostinger SQLite is confirmed primary.
