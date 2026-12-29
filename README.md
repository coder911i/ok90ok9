# AstroLogical Solutions (ASTROVIDYA) — E-Commerce & Vedic Consultation Platform

AstroLogical Solutions is a full-stack e-commerce and Vedic consultation platform built for high-performance deployment on **Hostinger VPS** using **Node.js 22.x LTS** and **React 19 SPA**.

The platform provides a product-first storefront for genuine spiritual artifacts (Rudraksh, Gemstones, Crystals, Bracelets, Pooja Essentials, Sacred Devotional Mist) and integrated Vedic services (Astrology, Numerology, Mobile Numerology, Vastu consultations, and a free Lahiri Ayanamsa Kundali maker).

---

## Technical Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Three.js (WebGL2 celestial astrolabe with `IntersectionObserver` pause).
- **Backend**: Node.js 22.x LTS Express REST API (`/api/v1/*`), built-in `node:sqlite` database engine in Write-Ahead Logging (`WAL`) mode.
- **Invoicing & Documents**: Automated GST tax invoice generation via PDFKit, pure-TypeScript zero-dependency OOXML `.xlsx` parser/writer.
- **Production Target**: Hostinger VPS (Ubuntu 24.04 LTS / Debian 12) with systemd process supervision and Nginx reverse proxy with Let's Encrypt SSL.

---

## Quick Start

### Prerequisites
- Node.js 22.x LTS (`node -v` >= 22.0.0)
- NPM 10+

### Installation & Development
```bash
# Clone the repository
git clone https://github.com/YOUR_ORGANIZATION/astrological-solutions.git
cd astrological-solutions

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Start full-stack development server on port 3000
npm run dev
```

### Quality Assurance & Verification
```bash
# Run complete test suite (35 automated tests)
npm test

# Run TypeScript static analysis
npm run lint

# Build production assets for deployment
npm run build

# Start production server
npm start
```

---

## Production Documentation (`docs/`)

The repository includes complete, audited documentation prepared for the Hostinger production launch:

1. [`docs/PRD_TRACEABILITY.md`](docs/PRD_TRACEABILITY.md) — 130+ PRD requirements mapped to codebase functions and verification status.
2. [`docs/COMPLETE_CODEBASE_AUDIT.md`](docs/COMPLETE_CODEBASE_AUDIT.md) — Function-by-function audit, diagnosed root causes, and security hardening.
3. [`docs/HLD.md`](docs/HLD.md) — High-Level Design for Hostinger VPS and persistent SQLite storage.
4. [`docs/LLD.md`](docs/LLD.md) — Low-Level Design covering component lifecycles, transactional algorithms, and spreadsheet engine.
5. [`docs/API_MAPPING.md`](docs/API_MAPPING.md) — Complete REST route mapping across public, customer, and admin endpoints.
6. [`docs/DATABASE_DESIGN.md`](docs/DATABASE_DESIGN.md) — Relational schema definitions, indexing, constraints, and WAL mode configuration.
7. [`docs/ERD.md`](docs/ERD.md) — Entity Relationship Diagram and database cardinalities.
8. [`docs/SECURITY_AUDIT.md`](docs/SECURITY_AUDIT.md) — Security audit covering OWASP mitigations, auth hardening, and DPDP compliance.
9. [`docs/TESTING_REPORT.md`](docs/TESTING_REPORT.md) — Test execution report with 35 passing tests and live server smoke tests.
10. [`docs/HOSTINGER_DEPLOYMENT.md`](docs/HOSTINGER_DEPLOYMENT.md) — Step-by-step Hostinger VPS deployment, systemd service, and Nginx SSL setup.
11. [`docs/ENVIRONMENT_VARIABLES.md`](docs/ENVIRONMENT_VARIABLES.md) — Exhaustive environment variables guide and client credential checklist.
12. [`docs/ROLLBACK_AND_BACKUP.md`](docs/ROLLBACK_AND_BACKUP.md) — Nightly atomic SQLite hot backups, retention, and disaster recovery procedures.
13. [`docs/PRODUCTION_READINESS.md`](docs/PRODUCTION_READINESS.md) — Final production sign-off and Definition of Done compliance.

---

## License & Ownership

Confidential and proprietary to **AstroLogical Solutions (ASTROVIDYA)**. All rights reserved.
