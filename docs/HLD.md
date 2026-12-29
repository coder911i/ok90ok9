# High-Level Design (HLD) — AstroLogical Solutions

Target Production Platform: **Hostinger VPS / Node.js 22.x LTS (Linux x86_64)**  
Architecture Pattern: **Modular Full-Stack Monolith (React 19 SPA + Node.js 22.x Express REST API + Built-in `node:sqlite`)**  
Domain: **astrologicalsolutions.in**  

---

## 1. System Overview

**AstroLogical Solutions (ASTROVIDYA)** is a high-performance e-commerce and Vedic consultation platform designed to deliver an authoritative, mobile-first experience for spiritual artifacts (Rudraksh, Gemstones, Crystals, Bracelets, Pooja Essentials, Sacred Devotional Mist) and genuine astrological services (Astrology, Numerology, Mobile Numerology, Vastu consultations).

The architecture is explicitly engineered for **Hostinger Production Hosting** using a persistent Node.js 22.x runtime. Unlike ephemeral serverless environments, Hostinger provides dedicated compute, persistent NVMe disk storage, long-lived background tasks, and full socket control.

---

## 2. High-Level Architectural Diagram

```text
                                  [ INTERNET & DNS ]
                                          │
                            HTTPS (Port 443 / SSL / TLS)
                                          │
                                 ┌─────────────────┐
                                 │  Hostinger VPS  │
                                 │  Nginx Ingress  │
                                 │ (Reverse Proxy) │
                                 └────────┬────────┘
                                          │ http://127.0.0.1:3000
                                          ▼
                   ┌──────────────────────────────────────────────┐
                   │        Node.js 22.x Express Process          │
                   │        (Managed via systemd / PM2)           │
                   ├──────────────────────────────┬───────────────┤
                   │   Static Asset Middleware    │  API Gateway  │
                   │  (Vite dist/ SPA + WebP/GLB) │  /api/v1/*    │
                   └──────────────┬───────────────┴───────┬───────┘
                                  │                       │
         ┌────────────────────────┴────────┐              │
         │                                 │              │
         ▼                                 ▼              ▼
┌──────────────────┐             ┌──────────────────┐ ┌────────────────────────────────┐
│ Customer Browser │             │ Admin Operations │ │    Core Application Modules    │
│  React 19 SPA    │             │ Dashboard (RBAC) │ ├── Auth & 2FA Engine (scrypt)   │
│  Tailwind CSS v4 │             │ Real-time Orders │ ├── Authoritative Pricing Engine │
│  Three.js WebGL  │             │ Inventory Ledger │ ├── GST PDF Invoice Generator    │
│  Client Bag / PWA│             │ Sales Operations │ ├── Consultations & Birth Vault  │
└──────────────────┘             └──────────────────┘ ├── Zero-Dependency Excel OOXML  │
                                                      └── Rate Limiters & URL Guard    │
                                                              │
                                                              ▼
                                                ┌───────────────────────────┐
                                                │ Persistent Storage Layer  │
                                                │ /var/data/store.db (WAL)  │
                                                │ Built-in `node:sqlite`    │
                                                │ 24 Relational/KV Tables   │
                                                └─────────────┬─────────────┘
                                                              │
                                            ┌─────────────────┴─────────────────┐
                                            ▼                                   ▼
                              ┌───────────────────────────┐       ┌───────────────────────────┐
                              │ Third-Party API Adapters  │       │ Scheduled Cron Jobs       │
                              │ • Shiprocket (AWB/Rates)  │       │ • Daily DB Backup (02:00) │
                              │ • PayU & Razorpay Gateway │       │ • Payment Log Prune       │
                              │ • Google OAuth / GA4      │       │ • Turso Cloud Sync        │
                              │ • Meta WhatsApp Cloud API │       │   (Optional Read Replica) │
                              │ • SMTP Mail Transport     │       └───────────────────────────┘
                              └───────────────────────────┘
```

---

## 3. Core Subsystems

### 3.1 Storefront SPA Layer
- **Framework**: React 19, TypeScript, Tailwind CSS v4, Lucide icons.
- **Rendering Strategy**: Client-side single page application with pre-rendered crawlable HTML entry points (`index.html`), dynamic meta tags, OpenGraph tags, and Schema.org JSON-LD structured data (`Product`, `Organization`, `BreadcrumbList`, `Article`, `FAQPage`).
- **3D Celestial Astrolabe**: Built with Three.js WebGL2. Managed via `IntersectionObserver` to automatically pause GPU rendering loops when scrolled out of view. Gracefully falls back to SVG/CSS on low-power devices and respects `prefers-reduced-motion`.
- **Catalogue & Cart UX**: Pure image-led navigation across 6 canonical categories. Authoritative pricing synchronizes selected variants, custom wrist sizing charges (+₹200), and energization requests.

### 3.2 Backend REST API Gateway (`/api/v1/*`)
- **Runtime**: Node.js 22.x LTS utilizing built-in `node:sqlite` (zero external binary compilation required on Linux).
- **Process Orchestration**: Served via Express (`server.ts`). In production, serves optimized static assets from `dist/` and dispatches all REST routes under `/api/v1`.
- **Security & Hardening**:
  - `helmet`-equivalent secure headers: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
  - SSRF protection: `isSafePublicHttpUrl` blocks loopback, private RFC-1918 subnets, and cloud metadata IP ranges.
  - Rate limiting: Layered sliding-window rate limiters on login (`10 req/min`), order creation (`15 req/min`), public forms (`12 req/min`), and analytics ingest (`180 req/min`).

### 3.3 Authoritative Financial & Order Pipeline
- **Cart Rehydration**: `rehydrateAuthoritativeCartItems()` rejects client-tampered prices and verifies that all requested items are published and within permitted order limits.
- **Transactional Order Placement**: SQLite `BEGIN IMMEDIATE` guarantees that idempotency checks, variant inventory decrement, coupon usage increments, and payment log generation happen in a single atomic transaction.
- **Automated GST Invoicing**: Auto-generates legal GST tax invoices in PDF format using PDFKit, computing CGST/SGST (intra-state) or IGST (inter-state) based on destination pincode and client GSTIN.

### 3.4 Consultation & Vaidik Vidhya Subsystem
- **Dedicated Booking Vault**: Supports Astrology, Numerology, Mobile Numerology, and Vastu.
- **Capacity Controls**: Enforces admin-defined blocked dates and per-slot `maxCapacity` limits.
- **Privacy & Security**: Birth dates, birth times, and natal locations are stored securely with role-based access controls compliant with the Indian Digital Personal Data Protection (DPDP) Act.
- **Customer Self-Service**: Authenticated customers can reschedule sessions or leave post-consultation reviews.

### 3.5 Storage & Data Resilience
- **Primary Database**: SQLite 3 database operating in Write-Ahead Logging (`WAL`) mode located at `/var/data/store.db`.
- **Connection Management**: Persistent connection with `busy_timeout = 5000` to prevent database locks under concurrent load.
- **Automated Backups**: Nightly cron dump copies `/var/data/store.db` to `/var/backups/als-db/` with 30-day retention.
- **Edge Read Replica (Optional)**: Turso cloud sync adapter replicates orders and catalog tables to edge locations over HTTPS without impacting primary write throughput.
