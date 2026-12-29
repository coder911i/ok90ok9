# Database Design — AstroLogical Solutions (Production Specification)

Target Engine: **Node.js Built-in `node:sqlite` (SQLite 3.46+)**  
Storage Mode: **Persistent NVMe Disk with Write-Ahead Logging (`PRAGMA journal_mode = WAL`)**  
Database Path: `/var/data/store.db` (Configurable via `DATA_DB_PATH`)  

---

## 1. Engine Configuration & Concurrency Architecture

### 1.1 Connection & Pragmas
```sql
PRAGMA journal_mode = WAL;         -- Non-blocking concurrent readers while single writer commits
PRAGMA synchronous = NORMAL;       -- Safe on NVMe storage, significant throughput improvement
PRAGMA busy_timeout = 5000;        -- Waits up to 5 seconds before raising SQLITE_BUSY error
PRAGMA foreign_keys = ON;          -- Enforces relational referential integrity
PRAGMA cache_size = -64000;        -- 64 MB in-memory page cache
```

### 1.2 Data Integrity Principles
- **Authoritative Inventory Locks**: All order creation and stock decrements execute inside `BEGIN IMMEDIATE` transactions.
- **Relational + JSON Document Hybrid**: Fast queries and filter conditions use indexed columns (`id`, `sku`, `status`, `category`, `price`, `created_at`), while complex dynamic structures (specifications, custom options, variant matrices, and timeline events) are stored in validated JSON text fields.

---

## 2. Table Specifications & Schema Definitions

### 2.1 Products (`products`)
Stores the master product catalog, variant matrix, specifications, and authenticity records.
```sql
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  subcategory TEXT,
  price REAL NOT NULL,
  mrp REAL NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  stock_status TEXT NOT NULL DEFAULT 'in_stock',
  publish_status TEXT NOT NULL DEFAULT 'published',
  is_best_seller INTEGER NOT NULL DEFAULT 0,
  is_new_arrival INTEGER NOT NULL DEFAULT 0,
  featured_group TEXT,
  lab_standard TEXT,
  cert_number TEXT,
  data_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_publish_status ON products(publish_status);
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);
CREATE INDEX IF NOT EXISTS idx_products_bestseller ON products(is_best_seller);
```

### 2.2 Orders (`orders`)
Records all customer purchases, status timelines, address details, and financial tax breakdowns.
```sql
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  destination TEXT NOT NULL,
  pincode TEXT NOT NULL,
  amount REAL NOT NULL,
  subtotal REAL NOT NULL,
  tax_amount REAL NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL,
  payment_status TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Order Placed',
  awb TEXT,
  courier_name TEXT,
  idempotency_key TEXT UNIQUE,
  linked_pod_id TEXT,
  data_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_orders_customer_phone ON orders(customer_phone);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
```

### 2.3 Inventory Ledger (`inventory_ledger`)
Immutable chronological ledger tracking every single addition, deduction, return, and restock.
```sql
CREATE TABLE IF NOT EXISTS inventory_ledger (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  sku TEXT NOT NULL,
  product_name TEXT NOT NULL,
  delta INTEGER NOT NULL,
  previous_stock INTEGER NOT NULL,
  new_stock INTEGER NOT NULL,
  reason TEXT NOT NULL,
  actor TEXT NOT NULL,
  timestamp TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_inventory_product_id ON inventory_ledger(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_sku ON inventory_ledger(sku);
```

### 2.4 Payment Logs (`payment_logs`)
Audit records of gateway callbacks, payment attempts, webhook receipts, and failure reasons.
```sql
CREATE TABLE IF NOT EXISTS payment_logs (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  gateway TEXT NOT NULL,
  event_type TEXT NOT NULL,
  amount REAL NOT NULL,
  status TEXT NOT NULL,
  transaction_ref TEXT,
  raw_payload TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_payment_logs_order_id ON payment_logs(order_id);
```

### 2.5 Consultations (`consultations`)
Booking records for Vaidik Vidhya services (Astrology, Numerology, Mobile Numerology, Vastu).
```sql
CREATE TABLE IF NOT EXISTS consultations (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'Pending Admin Review',
  date TEXT NOT NULL,
  slot_label TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  service TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'Pending',
  feedback_rating INTEGER,
  feedback_comment TEXT,
  data_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_consultations_date ON consultations(date);
CREATE INDEX IF NOT EXISTS idx_consultations_phone ON consultations(customer_phone);
```

### 2.6 Key-Value Store (`kv_collections`)
Flexible, schema-validated storage for operational configurations.
```sql
CREATE TABLE IF NOT EXISTS kv_collections (
  key TEXT PRIMARY KEY,
  data_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```
Keys stored:
- `hero_config`: Headline, CTAs, 3D visibility, background asset mapping.
- `studio_settings`: GSTIN, legal business address, SLA hours, default tax %.
- `shipping_rules`: Free shipping threshold (₹1999), COD charges, zone rates.
- `whatsapp_config`: Phone number, default greeting, support hours.
- `blocked_dates`: Array of calendar dates closed for consultations.
- `consultation_slots`: Array of bookable time slots with `maxCapacity`.
- `why_choose_us`: Verified trust claims.
- `seo_configs`: Per-route meta title, description, and canonical URL.

### 2.7 Additional Operational Tables
- `admin_accounts`: Admin credentials, scrypt password hashes, and RBAC roles (`ADMIN`, `SUPPORT`).
- `otp_challenges`: Hashed OTP tokens with 10-minute expiry and max 5 attempts.
- `pod_requests`: Product on Demand customer requests, admin quotes, and status.
- `support_tickets`: Threaded customer service tickets.
- `contact_submissions`: Public inquiry form submissions.
- `newsletter_subscribers`: Opt-in subscriber emails and consent timestamps.
- `reviews`: Product reviews with Verified Purchase validation and moderation flags.
- `coupons`: Active discount codes, limits, and redemptions.
- `analytics_events`: Telemetry buffer for first-party GA4 e-commerce events.
- `in_house_sales`, `sales_partners`, `outsourced_sales`, `partner_payouts`: Studio sales ledger.
