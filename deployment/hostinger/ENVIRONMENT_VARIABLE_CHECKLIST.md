# Environment Variable Checklist — Production (Hostinger / Express + SQLite)

Copy `.env.example` to `.env` (or set the same variables in your host's secret manager). Never commit `.env` or real secrets.

Legend: **Required** = app cannot complete the stated flow without it; **Optional** = only for that integration/feature; **Auto** = set by the platform.

## Runtime & server

| Variable | Required | Example / notes |
|---|---|---|
| `NODE_ENV` | Required | `production` in production. Enables HSTS, hides dev OTP/2FA codes, blocks demo seeding. |
| `PORT` | Required by host | `3000` default; use the port assigned by Hostinger's Node.js manager/proxy. |
| `FRONTEND_URL` | Required | Comma-separated exact frontend origins, e.g. `https://astrologicalsolutions.in,https://www.astrologicalsolutions.in`. Used for CORS. |
| `HOSTINGER_BACKEND_URL` | Recommended | Backend origin used by the local `/uploads` proxy fallback, e.g. `https://astrologicalsolutions.astrologicalsolutions.in`. |
| `UPLOADS_DIR` | Optional | Absolute path for uploaded studio media. Defaults to `./uploads/studio` when writable. |
| `SQLITE_DB_PATH` | Required | Persistent writable SQLite file, e.g. `/home/<user>/astsqlite/store.db`. Do not use `/tmp` or ephemeral storage. |
| `SQLITE_BACKUP_DIR` | Required for backups | Writable directory for `.db` backups/staging, e.g. `/home/<user>/astsqlite/backups`. |
| `ALLOW_DEMO_SEED` | Required to be `false` | `false` in production. Only `true` for staging/demo data. |
| `JWT_SECRET` | Required | Strong random secret (64+ chars). Rotate carefully; invalidates sessions. |
| `JWT_EXPIRES_IN` | Optional | Default `7d`. |
| `ADMIN_EMAIL` | Recommended | Initial/admin account email, e.g. `support@astrologicalsolutions.in`. |
| `ADMIN_PASSCODE` | Required | Strong passcode (min 8 chars; longer recommended). Bootstrap/admin login uses this when no admin account exists. |
| `PHONE_OTP_REQUIRED` | Optional | `false` default. Set `true` to require phone OTP for guest checkout. |

## Database / backup / Turso

| Variable | Required | Notes |
|---|---|---|
| `SQLITE_DB_PATH` | Required | See above. |
| `SQLITE_BACKUP_DIR` | Required for backups | Owner-guarded backup/download/upload/restore routes. |
| `TURSO_DATABASE_URL` | Optional | Only for the optional remote SQLite replica/export. Leave blank for local SQLite only. |
| `TURSO_AUTH_TOKEN` | Optional | Only with `TURSO_DATABASE_URL`. Export-only; never auto-restores production SQLite. |
| `SQLITE_TURSO_BACKUP_INTERVAL_MS` | Optional | Default `86400000` (24h). Only when both Turso vars are set and `NODE_ENV=production`. |

## Google OAuth & reviews

| Variable | Required | Notes |
|---|---|---|
| `GOOGLE_CLIENT_ID` | Optional | Required for Google sign-in/reviews. In production, unverified Google sign-in is blocked without it. |
| `GOOGLE_BUSINESS_REVIEW_URL` | Optional | Review request link. |

## PayU

| Variable | Required | Notes |
|---|---|---|
| `PAYU_MODE` | Required for PayU | `test` or `live`. |
| `PAYU_MERCHANT_KEY` | Required for PayU | PayU merchant key. |
| `PAYU_MERCHANT_SALT` | Required for PayU | PayU salt; keep secret. |
| `PAYU_SURL` | Required for PayU | Success callback URL, e.g. `https://astrologicalsolutions.in/api/v1/payments/payu/success`. |
| `PAYU_FURL` | Required for PayU | Failure callback URL, e.g. `https://astrologicalsolutions.in/api/v1/payments/payu/failure`. |

## Razorpay

| Variable | Required | Notes |
|---|---|---|
| `RAZORPAY_KEY_ID` | Required for Razorpay | Razorpay key ID. |
| `RAZORPAY_KEY_SECRET` | Required for Razorpay | Razorpay key secret; keep secret. |
| `RAZORPAY_WEBHOOK_SECRET` | Optional | If using webhooks for payment status. |

## Shiprocket

| Variable | Required | Notes |
|---|---|---|
| `SHIPROCKET_DRIVER` | Required for live shipping | `live` or `test`. |
| `SHIPROCKET_EMAIL` | Required for Shiprocket | Shiprocket account email. |
| `SHIPROCKET_PASSWORD` | Required for Shiprocket | Shiprocket API password. |
| `SHIPROCKET_PICKUP_LOCATION` | Optional | Pin code/location identifier for shipments. |
| `SHIPROCKET_PICKUP_POSTCODE` | Optional | Pickup pin code. |
| `SHIPROCKET_DEFAULT_WEIGHT_KG` | Optional | Default weight, default `0.5`. |

Without these, checkout still works for COD/offline flows and shipping uses the configured zone fallback; live Shiprocket dispatch/AWB returns an unconfigured status.

## SMS / OTP (MSG91)

| Variable | Required | Notes |
|---|---|---|
| `SMS_DRIVER` | Optional | Set to `msg91` when using MSG91; otherwise OTP uses the honest dev/unconfigured path (dev codes are blocked in production). |
| `MSG91_AUTH_KEY` | Required for MSG91 SMS | MSG91 authentication key. |
| `MSG91_TEMPLATE_ID` | Required for MSG91 | Approved OTP template ID. |

## WhatsApp Business Cloud API

| Variable | Required | Notes |
|---|---|---|
| `MESSAGING_DRIVER` | Optional | WhatsApp driver name when implemented. |
| `WHATSAPP_PHONE_NUMBER_ID` | Optional if WhatsApp used | Meta phone number ID. |
| `WHATSAPP_ACCESS_TOKEN` | Optional if WhatsApp used | Meta access token. |

> The current build does not implement a WhatsApp notification sender. Until it does, set these blank and use email/SMS or manual notifications.

## Email (SMTP)

| Variable | Required | Notes |
|---|---|---|
| `SMTP_HOST` | Required for email receipts/notifications | SMTP host, e.g. `smtp.hostinger.com`. |
| `SMTP_USER` | Required for email | SMTP username. |
| `SMTP_PASS` | Required for email | SMTP password/app password. |

Without SMTP, transactional email is unavailable; the admin UI/orders still work, but invoice/notification emails will not send.

## GST invoice seller identity

| Variable | Required | Notes |
|---|---|---|
| `INVOICE_SELLER_LEGAL_NAME` | Recommended | Defaults to `Astro Logical Solutions`. |
| `INVOICE_SELLER_ADDRESS` | Recommended for GST invoices | Registered business address. |
| `INVOICE_SELLER_GSTIN` | Required for GST-charged invoices | Seller GSTIN; the invoice omits it when empty (honest behavior). |

## AstroBot / Gemini

| Variable | Required | Notes |
|---|---|---|
| `GEMINI_API_KEY` | Optional | Server-side AstroBot chat. Without it, chat returns an honest unavailable response. |

## Image-to-3D (optional)

| Variable | Required | Notes |
|---|---|---|
| `IMAGE_TO_3D_PROVIDER` | Optional | Provider name for 3D asset generation. |
| `IMAGE_TO_3D_ENDPOINT` | Optional | Endpoint URL. |
| `IMAGE_TO_3D_API_KEY` | Optional | Provider API key. |

Without these, 3D generation returns an honest unconfigured status.

## Security / deployment notes

- Keep `JWT_SECRET`, `ADMIN_PASSCODE`, payment salts/secrets, MSG91 key, SMTP password, and tokens out of git and client bundles.
- Use HTTPS at the edge; the app sets HSTS in production on HTTPS requests.
- Restrict `/admin/*` and backup/restore routes to trusted networks/IPs where possible, in addition to owner authentication.
- Back up `SQLITE_DB_PATH` and `SQLITE_BACKUP_DIR` on a schedule; test a restore before go-live.
- If using Turso, treat it as a disaster-recovery replica only; do not point it at a restore path that overwrites production.
- Rotate credentials after any exposure and re-run `/api/v1/health`, `/api/v1/ready`, and an order smoke test.