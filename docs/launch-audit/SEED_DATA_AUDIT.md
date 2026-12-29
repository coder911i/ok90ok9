# SEED_DATA_AUDIT.md — Hardcoded & Seed Data Inventory

## Source of All Seed Data
- **Single file:** `src/data/seedData.js` (imported by `server/db.js` for initial seeding AND by `server/tests/commerce.test.js` for unit tests).
- **Important finding:** Keeping `seedData.js` under `src/data/` mixes frontend helper constants (`formatINR`, currency formatters) with backend initial seed arrays (`INITIAL_PRODUCTS`, `INITIAL_COUPONS`, `INITIAL_ORDERS`, `INITIAL_CUSTOMERS`, `INITIAL_REVIEWS`, `INITIAL_ARTICLES`, `INITIAL_PAYMENT_LOG`, `INITIAL_REFUNDS`, `INITIAL_POD_REQUESTS`, `INITIAL_AUDIT_LOG`, `INITIAL_CATEGORIES`, `INITIAL_HERO_CONFIG`, `INITIAL_BANNERS`, `INITIAL_ANNOUNCEMENTS`, `INITIAL_WHY_CHOOSE_US`, `INITIAL_WHATSAPP_CONFIG`, `INITIAL_FAQ_ITEMS`, `INITIAL_SHIPPING_RULE`, `INITIAL_SEO_CONFIGS`, `INITIAL_SETTINGS`, `INITIAL_PROMOTIONAL_POPUP`, `INITIAL_CONSULTATION_SERVICES`, `INITIAL_CONSULTANTS`, `INITIAL_CONSULTATION_SLOTS`).

## Production Safety Gate (`server/db.js:500`)
```js
const allowDemoSeed = process.env.NODE_ENV !== "production" || process.env.ALLOW_DEMO_SEED === "true";
```
- **When `NODE_ENV=production` and `ALLOW_DEMO_SEED=false`:** Demo products, orders, customers, reviews, coupons, refunds, POD requests, and audit logs are **NOT** seeded on a fresh empty database.
- **Note:** Config defaults in `kv_collections` (`categories`, `hero`, `banners`, `faqs`, `shipping_rules`, `studio_settings`, etc.) DO seed automatically on an empty DB so the storefront renders safely.

## Action Required Before Tomorrow's Launch
1. Set `NODE_ENV=production` and `ALLOW_DEMO_SEED=false` in Hostinger environment variables.
2. Clean the existing **14 `isDemo: true` products**, **3 seeded orders (`#ALS-8940..8942`)**, **4 demo customers (`cust-1..cust-4`)**, and **4 demo reviews (`rev-1..rev-4`)** out of the live production database before opening to customers (after verifying backup!).
3. During the future `/frontend` + `/backend` split, move `INITIAL_*` seed datasets into `backend/src/database/seeds/` and keep only pure formatting helpers (`formatINR`) in `frontend/`.
