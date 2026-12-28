# Environment Variables Specification — AstroLogical Solutions

This document details every environment variable used in the AstroLogical Solutions platform across local development, staging, and Hostinger VPS production.

---

## 1. Core Server & Database Settings

| Variable Name | Required? | Default / Example Value | Description |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | **Required** | `production` | Sets execution mode (`development` vs `production`). In production, mock payments/dev OTPs are strictly disabled. |
| `PORT` | Optional | `3000` | Port on which the Express HTTP server listens. |
| `DATA_DB_PATH` | Optional | `/var/data/store.db` | Path to persistent SQLite database file on Hostinger disk. |
| `JWT_SECRET` | **Required** | *(64-char random string)* | Cryptographic HMAC secret for signing customer and admin session tokens. Must be >= 32 characters. |
| `JWT_EXPIRES_IN`| Optional | `7d` | Session expiration TTL (e.g. `7d`, `24h`, `30d`). |
| `FRONTEND_URL` | Optional | `https://astrologicalsolutions.in` | Comma-separated list of allowed CORS / webhook origins. |

---

## 2. Admin & Security Authentication

| Variable Name | Required? | Example Value | Description |
| :--- | :--- | :--- | :--- |
| `ADMIN_EMAIL` | **Required** | `support@astrologicalsolutions.in` | Authorized primary email for business owner account bootstrap and emergency passcode authentication. |
| `ADMIN_PASSCODE` | Optional | *(Strong 16+ char secret)* | Optional fallback bootstrap passcode bound strictly to `ADMIN_EMAIL`. |
| `TURSO_DATABASE_URL` | Optional | `libsql://your-db.turso.io` | Optional edge cloud replica database URL over HTTPS. |
| `TURSO_AUTH_TOKEN` | Optional | `ey...` | Read/write authentication token for Turso libSQL replication. |

---

## 3. PRD Section 20 Client-Owned Integration Dependencies

The application includes fully functional client and server code for all of the following integrations. The platform safely operates in graceful fallback mode until the client supplies the live production credentials:

### 3.1 Payment Gateways (PRD Section 07)
| Variable Name | Provider | Description |
| :--- | :--- | :--- |
| `PAYU_KEY` | PayU India | Merchant merchant key provided post-KYC approval. |
| `PAYU_SALT` | PayU India | Merchant secret salt used for SHA-512 payment hash generation. |
| `PAYU_ENV` | PayU India | `live` or `test`. |
| `PAYU_SURL` | PayU India | Payment success callback redirect (`https://astrologicalsolutions.in/api/v1/payments/payu/success`). |
| `PAYU_FURL` | PayU India | Payment failure callback redirect (`https://astrologicalsolutions.in/api/v1/payments/payu/failure`). |

### 3.2 Logistics & Shipping (PRD Section 09)
| Variable Name | Provider | Description |
| :--- | :--- | :--- |
| `SHIPROCKET_EMAIL` | Shiprocket | Registered corporate email for Shiprocket courier API authentication. |
| `SHIPROCKET_PASSWORD` | Shiprocket | Shiprocket account password (used to fetch automated 10-day JWT bearer tokens). |
| `SHIPROCKET_PICKUP_LOCATION`| Shiprocket | Primary registered warehouse pickup nickname (e.g. `Primary Warehouse`). |

### 3.3 SMS & OTP Provider (PRD Section 06 & 08)
| Variable Name | Provider | Description |
| :--- | :--- | :--- |
| `SMS_PROVIDER` | MSG91 / Fast2SMS | Active SMS provider name. |
| `SMS_API_KEY` | MSG91 / Fast2SMS | Auth authentication key. |
| `SMS_SENDER_ID` | MSG91 DLT | 6-character TRAI DLT approved sender header (e.g. `ASTROV`). |
| `SMS_DLT_TE_ID_OTP` | DLT India | Registered Distributed Ledger Technology (DLT) template ID for OTP SMS dispatch. |

### 3.4 WhatsApp Business Platform (PRD Section 10)
| Variable Name | Provider | Description |
| :--- | :--- | :--- |
| `WHATSAPP_ACCESS_TOKEN` | Meta Cloud API | Permanent System User access token from Meta Business Manager. |
| `WHATSAPP_PHONE_NUMBER_ID`| Meta Cloud API | Phone Number ID from WhatsApp App Dashboard. |
| `WHATSAPP_BUSINESS_ACCOUNT_ID`| Meta Cloud API | Meta WhatsApp Business Account (WABA) ID. |

### 3.5 Outbound Email & PDF GST Invoices (PRD Section 09 & 10)
| Variable Name | Provider | Description |
| :--- | :--- | :--- |
| `SMTP_HOST` | Hostinger / Titan | Mail server host (e.g. `smtp.titan.email` or `smtp.hostinger.com`). |
| `SMTP_PORT` | Hostinger / Titan | `465` (SSL) or `587` (TLS). |
| `SMTP_USER` | Hostinger / Titan | Sender mailbox (e.g. `support@astrologicalsolutions.in`). |
| `SMTP_PASS` | Hostinger / Titan | Mailbox password or app-specific password. |
| `SMTP_FROM` | Hostinger / Titan | Display sender (e.g. `"AstroLogical Solutions" <support@astrologicalsolutions.in>`). |

### 3.6 Google OAuth & GA4 Analytics (PRD Section 15)
| Variable Name | Target | Description |
| :--- | :--- | :--- |
| `GOOGLE_CLIENT_ID` | Google Cloud Console | Client ID for Google Identity Services 1-tap and OAuth sign-in. |
| `VITE_GA4_MEASUREMENT_ID` | Google Analytics 4 | GA4 measurement tag (format: `G-XXXXXXXXXX`). |

### 3.7 AstroBot AI Assistant (Server-Side Gemini API)
| Variable Name | Provider | Description |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Google AI Studio | Server-side API key for `@google/genai` SDK (`ai.interactions.create`). Never exposed to client code. |


---

## 4. Security Rules for Credentials

1. **NEVER COMMIT `.env` TO GIT**: The root `.gitignore` strictly excludes `.env*` while preserving `!.env.example`.
2. **RESTRICT FILE PERMISSIONS**: On Hostinger VPS, ensure `/home/appuser/app/.env` is set to `chmod 600` and owned by `appuser`.
3. **NO CLIENT UI FOR SECRETS**: Payment gateway salts, SMS tokens, and SMTP credentials must never be requested or exposed in client-facing UI panels.
