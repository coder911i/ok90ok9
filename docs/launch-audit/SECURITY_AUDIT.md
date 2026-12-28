# SECURITY_AUDIT.md — Security Controls & Findings

## Controls Verified in Place
- **HTTP Security Headers (`server.js`):** `x-powered-by` disabled, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-DNS-Prefetch-Control: off`, production HSTS on HTTPS.
- **Dependency Vulnerabilities Patched:**
  - `nodemailer` upgraded to `^11.3.1` (installed `11.4.1`) — fixes GHSA-7pv9-32cg-2c45, GHSA-hx48-g5f7-gf47, GHSA-6jq5-7362-344c.
  - `ws` overridden via `package.json` `overrides` to `^8.23.4` (installed `8.23.4`) — fixes GHSA-8862-65x6-997w and GHSA-25qv-j4h4-x525.
- **Authentication & Guards:** `scrypt` password hashing, `timingSafeEqual` PayU SHA-512 callback check, `staffGuard` / `ownerGuard` role enforcement, rate limiters on auth, OTP, orders, forms, payments, PDF generation, analytics & chat.
- **Secret Hygiene:** Zero private API keys in React bundle; Gemini calls proxied server-side (`/api/v1/gemini-chat`); audit `.xlsx` kept outside `/public/`.

## Open Risks & Actions Required Before Go-Live
1. **Rotate any credentials previously shared in screenshots** (DB password, `JWT_SECRET`, Razorpay keys) immediately in Hostinger & provider dashboards! Never reuse placeholder/weak `JWT_SECRET`.
2. **CORS Configuration:** Ensure `FRONTEND_URL` in production matches ONLY the exact live domain(s) (`https://astrologicalsolutions.in,https://www.astrologicalsolutions.in`).
3. **Admin Bootstrap:** `admin_accounts` has **0 rows** right now — immediately bootstrap an Owner Admin account on deployment and enable 2FA via SMTP before public announcement.
4. **Database Backups:** Because `kundali_leads` was previously missing from `TURSO_SYNC_TABLES` (now fixed), ensure any remote Turso replica re-runs schema creation before launch.
5. **Upload Validation:** Verify max upload size and MIME/extension allowlist on `POST /api/v1/media/upload` under production load.
