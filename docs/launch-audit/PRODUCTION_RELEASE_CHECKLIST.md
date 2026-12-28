# PRODUCTION_RELEASE_CHECKLIST.md — Go-Live Readiness Gate

## Already Verified Here
- [x] `npm test`: **36 / 36 PASS** (commerce, prd_audit, security_and_health, turso_sync including `kundali_leads` assertion)
- [x] `npm run lint`: PASS (`server.js`, `api/index.js`, `vite.config.js`)
- [x] `npm run build`: PASS (`dist/` + mirrored `build/`)
- [x] Dependency CVEs patched (`nodemailer@11.4.1`, `ws@8.23.4`)
- [x] UI updates verified live (compact Quick View, hidden stock counts, 4-corner Rashi `ProductCard` zoomed out, left-shifted buttons, 3D Interactive View removed, Kundali 2D stick-art BG, Footer Collection Facts)

## Must Complete Before Opening to Customers Tomorrow
- [ ] **Rotate all previously shared credentials** (Hostinger DB password, `JWT_SECRET`, payment keys).
- [ ] **Verify Hostinger plan supports persistent Node.js 22.x + persistent disk** (`data/store.db` + `uploads/studio/`).
- [ ] **Back up live Hostinger & Turso databases** and reconcile diffs before deployment.
- [ ] **Remove/unpublish demo rows** in live DB (14 `isDemo` products, 3 demo orders, 4 demo customers, 4 demo reviews).
- [ ] **Set `NODE_ENV=production` & `ALLOW_DEMO_SEED=false`**.
- [ ] **Configure live secrets** (`JWT_SECRET`, `PAYU_*`, `SHIPROCKET_*`, `SMTP_*`, `WHATSAPP_*`, `GOOGLE_CLIENT_ID`, `GA4_MEASUREMENT_ID`).
- [ ] **Bootstrap Owner Admin account** (currently 0 rows in `admin_accounts`) and enable 2FA.
- [ ] **Create launch coupons** (currently 0 rows in `coupons`).
- [ ] **Decide on Loyalty Points** (not currently implemented — confirm whether deferred to Phase 2).
- [ ] **Run end-to-end smoke test on live HTTPS domain:** browse -> Quick View -> cart -> test coupon -> test payment callback -> PDF GST invoice -> Kundali Maker PDF -> Admin login -> order status update.
