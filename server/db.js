import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ARTICLES,
  INITIAL_AUDIT_LOG,
  INITIAL_BANNERS,
  INITIAL_CATEGORIES,
  INITIAL_CONSULTANTS,
  INITIAL_CONSULTATION_SERVICES,
  INITIAL_CONSULTATION_SLOTS,
  INITIAL_COUPONS,
  INITIAL_CUSTOMERS,
  INITIAL_FAQ_ITEMS,
  INITIAL_HERO_CONFIG,
  INITIAL_ORDERS,
  INITIAL_PAYMENT_LOG,
  INITIAL_POD_REQUESTS,
  INITIAL_PRODUCTS,
  INITIAL_PROMOTIONAL_POPUP,
  INITIAL_REFUNDS,
  INITIAL_REVIEWS,
  INITIAL_SEO_CONFIGS,
  INITIAL_SETTINGS,
  INITIAL_SHIPPING_RULE,
  INITIAL_WHATSAPP_CONFIG,
  INITIAL_WHY_CHOOSE_US
} from "../src/data/seedData.js";
import { computeOrderPricing, rehydrateAuthoritativeCartItems } from "./utils/pricing.js";
import { getTursoConfig, TursoSyncAdapter } from "./services/tursoSync.js";
import { validateBackup } from "./utils/sqliteBackup.js";
const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS kv_collections (
    collection_name TEXT PRIMARY KEY,
    data_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    sku TEXT NOT NULL,
    category TEXT NOT NULL,
    publish_status TEXT NOT NULL,
    price REAL NOT NULL,
    stock INTEGER NOT NULL,
    data_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS inventory_ledger (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL,
    variant_id TEXT,
    sku TEXT NOT NULL,
    product_name TEXT NOT NULL,
    delta INTEGER NOT NULL,
    previous_stock INTEGER NOT NULL,
    new_stock INTEGER NOT NULL,
    reason TEXT NOT NULL,
    actor TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    idempotency_key TEXT UNIQUE,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    status TEXT NOT NULL,
    payment_status TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    amount REAL NOT NULL,
    created_at TEXT NOT NULL,
    data_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS payment_logs (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL,
    gateway_ref TEXT NOT NULL,
    status TEXT NOT NULL,
    amount REAL NOT NULL,
    method TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS refunds (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL,
    item TEXT NOT NULL,
    amount REAL NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL,
    expected_timeline TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS coupons (
    code TEXT PRIMARY KEY,
    active INTEGER NOT NULL,
    data_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    data_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL,
    status TEXT NOT NULL,
    data_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS consultations (
    id TEXT PRIMARY KEY,
    status TEXT NOT NULL,
    date TEXT NOT NULL,
    data_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS pod_requests (
    id TEXT PRIMARY KEY,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    data_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS support_tickets (
    id TEXT PRIMARY KEY,
    ticket_status TEXT NOT NULL,
    data_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS contact_submissions (
    id TEXT PRIMARY KEY,
    status TEXT NOT NULL,
    data_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    email TEXT PRIMARY KEY,
    data_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS articles (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL,
    status TEXT NOT NULL,
    data_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    timestamp TEXT NOT NULL,
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS otp_challenges (
    id TEXT PRIMARY KEY,
    target TEXT NOT NULL,
    otp_hash TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    expires_at INTEGER NOT NULL,
    consumed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_accounts (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    totp_hint TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS in_house_sales (
    id TEXT PRIMARY KEY,
    invoice_no TEXT UNIQUE NOT NULL,
    customer_email TEXT NOT NULL,
    payment_status TEXT NOT NULL,
    total_amount REAL NOT NULL,
    created_at TEXT NOT NULL,
    data_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sales_partners (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    status TEXT NOT NULL,
    data_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS outsourced_sales (
    id TEXT PRIMARY KEY,
    partner_id TEXT NOT NULL,
    order_ref TEXT NOT NULL,
    settlement_status TEXT NOT NULL,
    commission_amount REAL NOT NULL,
    created_at TEXT NOT NULL,
    data_json TEXT NOT NULL,
    UNIQUE(partner_id, order_ref)
  );

  CREATE TABLE IF NOT EXISTS partner_payouts (
    id TEXT PRIMARY KEY,
    partner_id TEXT NOT NULL,
    reference_no TEXT NOT NULL,
    amount REAL NOT NULL,
    created_at TEXT NOT NULL,
    data_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS analytics_events (
    id TEXT PRIMARY KEY,
    event_name TEXT NOT NULL,
    page_path TEXT NOT NULL,
    session_id TEXT NOT NULL,
    value REAL NOT NULL DEFAULT 0,
    measurement_id TEXT NOT NULL DEFAULT '',
    params_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS kundali_leads (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    gender TEXT NOT NULL,
    dob TEXT NOT NULL,
    tob TEXT NOT NULL,
    place TEXT NOT NULL,
    lat REAL NOT NULL,
    lon REAL NOT NULL,
    ayanamsa REAL NOT NULL,
    lagna_name TEXT NOT NULL,
    lagna_index INTEGER NOT NULL DEFAULT 0,
    lagna_deg REAL NOT NULL DEFAULT 0,
    moon_name TEXT NOT NULL DEFAULT '',
    sun_name TEXT NOT NULL DEFAULT '',
    nakshatra TEXT NOT NULL DEFAULT '',
    pada INTEGER NOT NULL DEFAULT 1,
    mulank INTEGER NOT NULL DEFAULT 1,
    bhagyank INTEGER NOT NULL DEFAULT 1,
    phone TEXT,
    email TEXT,
    planets_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS schema_migrations (
    version TEXT PRIMARY KEY,
    description TEXT NOT NULL,
    applied_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_products_category_status ON products(category, publish_status);
  CREATE INDEX IF NOT EXISTS idx_orders_idempotency_key ON orders(idempotency_key);
  CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email);
  CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
  CREATE INDEX IF NOT EXISTS idx_inventory_ledger_product_id ON inventory_ledger(product_id);
  CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
  CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
  CREATE INDEX IF NOT EXISTS idx_reviews_product_status ON reviews(product_id, status);
  CREATE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);
  CREATE INDEX IF NOT EXISTS idx_otp_challenges_target ON otp_challenges(target);
  CREATE INDEX IF NOT EXISTS idx_outsourced_sales_partner ON outsourced_sales(partner_id);
  CREATE INDEX IF NOT EXISTS idx_partner_payouts_partner ON partner_payouts(partner_id);
  CREATE INDEX IF NOT EXISTS idx_analytics_events_created ON analytics_events(created_at, event_name);
  CREATE INDEX IF NOT EXISTS idx_kundali_leads_created ON kundali_leads(created_at);
`;
class StoreDatabase {
  constructor(dbPath, options) {
    this.turso = null;
    this.tursoWrapped = false;
    this.tursoRole = null;
    const defaultDbPath = process.env.VERCEL ? path.join("/tmp", "als-store.db") : path.join(process.cwd(), "data", "store.db");
    const resolved = dbPath || process.env.SQLITE_DB_PATH || defaultDbPath;
    this.dbPath = resolved;
    this.isEphemeralStorage = resolved === ":memory:" || Boolean(process.env.VERCEL && resolved.startsWith("/tmp"));
    if (resolved !== ":memory:") {
      fs.mkdirSync(path.dirname(resolved), { recursive: true });
    }
    this.db = new DatabaseSync(resolved);
    this.db.exec("PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;");
    this.initSchema();
    if (!options?.deferSeed) {
      this.seedIfEmpty();
      this.sanitizeLegacyCopy();
    }
  }
  get isTursoActive() {
    return this.turso !== null;
  }
  get databaseDriver() {
    return this.turso ? "turso-libsql" : "node:sqlite";
  }
  get persistenceMode() {
    if (this.turso) {
      return this.tursoRole === "backup" ? "sqlite-primary+turso-backup" : "turso-cloud";
    }
    return this.isEphemeralStorage ? "ephemeral" : "persistent-disk";
  }
  get tursoHostLabel() {
    return this.turso ? this.turso.hostLabel : null;
  }
  getSchemaSql() {
    return SCHEMA_SQL;
  }
  attachTurso(adapter) {
    this.turso = adapter;
    if (this.tursoWrapped) return;
    this.tursoWrapped = true;
    const origPrepare = this.db.prepare.bind(this.db);
    this.db.prepare = ((sql) => {
      const stmt = origPrepare(sql);
      const origRun = stmt.run.bind(stmt);
      stmt.run = ((...args) => {
        const result = origRun(...args);
        if (this.turso) {
          this.turso.recordStatement(sql, args);
        }
        return result;
      });
      return stmt;
    });
    const origExec = this.db.exec.bind(this.db);
    this.db.exec = ((sql) => {
      const result = origExec(sql);
      if (this.turso) {
        this.turso.handleTransactionControl(sql);
      }
      return result;
    });
  }
  async initTursoFromEnv(adapterOverride) {
    const adapter = adapterOverride ?? (() => {
      const cfg = getTursoConfig();
      return cfg ? new TursoSyncAdapter(cfg) : null;
    })();
    if (!adapter) {
      if (this.isEphemeralStorage && process.env.VERCEL && process.env.NODE_ENV === "production") {
        console.warn(
          "[StoreDatabase] SQLite is running on ephemeral /tmp storage in Vercel serverless. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN to persist data across cold starts."
        );
      }
      return false;
    }
    this.attachTurso(adapter);
    this.tursoRole = adapter.role || "primary";
    if (this.tursoRole === "backup") {
      this.seedIfEmpty();
      this.sanitizeLegacyCopy();
      adapter.setSuppressCapture(false);
      try {
        await adapter.ensureRemoteSchema(SCHEMA_SQL);
        await adapter.backupSnapshotToRemote(this.db);
      } catch (err) {
        console.warn(
          "[StoreDatabase] Initial Turso backup snapshot failed (primary SQLite unaffected):",
          err instanceof Error ? err.message : String(err)
        );
      }
      return true;
    }
    await adapter.ensureRemoteSchema(SCHEMA_SQL);
    await adapter.hydrateLocal(this.db);
    adapter.setSuppressCapture(false);
    this.seedIfEmpty();
    this.sanitizeLegacyCopy();
    if (adapter.hasPendingWrites) {
      await adapter.flush();
    }
    return true;
  }
  async pullFromTursoIfNeeded(minIntervalMs = 1500) {
    if (!this.turso) return false;
    return this.turso.pullIfRemoteNewer(this.db, minIntervalMs);
  }
  async flushToTurso() {
    if (!this.turso) return;
    await this.turso.flush();
  }
  closeTurso() {
    if (!this.turso) return;
    this.turso.close();
  }
  getTursoStatus() {
    return {
      active: this.isTursoActive,
      role: this.tursoRole,
      persistenceMode: this.persistenceMode,
      driver: this.databaseDriver,
      hostLabel: this.tursoHostLabel,
    };
  }
  async exportFullTursoSnapshot() {
    if (!this.turso) return { ok: false, error: "Turso is not configured. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN." };
    if (this.tursoRole === "primary") {
      return { ok: false, error: "Turso is the primary/source of truth. SQLite-to-Turso export is only allowed in backup role." };
    }
    const result = await this.turso.backupSnapshotToRemote(this.db);
    return { ok: true, ...result };
  }
  async reopenFromBackup(backupPath) {
    const validation = validateBackup(backupPath);
    if (!validation.valid) {
      throw new Error(validation.error || "Backup failed integrity validation");
    }
    const prevRole = this.tursoRole;
    if (this.turso) {
      try {
        this.closeTurso();
      } catch {}
    }
    try {
      this.db.close();
    } catch {}
    fs.copyFileSync(backupPath, this.dbPath);
    for (const sidecar of [`${this.dbPath}-wal`, `${this.dbPath}-shm`]) {
      try {
        fs.unlinkSync(sidecar);
      } catch {}
    }
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec("PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;");
    this.initSchema();
    this.seedIfEmpty();
    this.sanitizeLegacyCopy();
    this.turso = null;
    this.tursoWrapped = false;
    let tursoReSynced = false;
    let tursoWarning = null;
    if (prevRole === "backup") {
      const cfg = getTursoConfig();
      if (cfg) {
        const adapter = new TursoSyncAdapter(cfg);
        this.attachTurso(adapter);
        this.tursoRole = "backup";
        try {
          await adapter.ensureRemoteSchema(SCHEMA_SQL);
          await adapter.backupSnapshotToRemote(this.db);
          tursoReSynced = true;
        } catch (err) {
          tursoWarning = err instanceof Error ? err.message : String(err);
        }
      }
    } else if (prevRole === "primary") {
      tursoWarning = "Primary-role Turso detached after physical restore; do not auto-pull. Re-sync manually if needed.";
    }
    return { restored: true, targetDbPath: this.dbPath, validation, tursoReSynced, tursoWarning };
  }
  sanitizeLegacyCopy() {
    const cleanText = (input) => input.replace(/\s*\(ASTROVIDYA(?:\s+Enterprises)?\)/gi, "").replace(/\bASTROVIDYA\b\s*[—·|-]?\s*/gi, "").replace(/ASTRO-LOGICAL SOLUTIONS™?\s+is\s+a\s+Government\s+of\s+India,\s*MSME\s+and\s+ISO\s*9001(?::2015)?\s+registered\s+organization\.?/gi, "AstroLogical Solutions™ offers Vaidik Vidhya™ consultations in Astrology, Vastu & Numerology.").replace(/\bGovernment\s+of\s+India,?\s*/gi, "").replace(/\bMSME\s+(?:and|&)?\s*/gi, "").replace(/\bUdyam\s+[\w-]+/gi, "").replace(/ISO\s*9001(?::2015)?\s*Lab\s*Certified\s*[·|•-]?\s*/gi, "").replace(/ISO\s*9001(?::2015)?\s*Certified\s*/gi, "").replace(/ISO\s*9001(?::2015)?\s*registered\s*/gi, "").replace(/ISO\s*9001\s*lab\s*card/gi, "verification card").replace(/ISO\s*9001\s*lab\s*certificates?/gi, "product verification details").replace(/ISO\s*9001(?::2015)?\s*/gi, "").replace(/Complimentary\s+Prana\s+Pratishtha\s+consecration/gi, "Free traditional blessing & consecration (optional)").replace(/complimentary\s+traditional\s+Prana\s+Pratishtha\s+consecration/gi, "free optional traditional blessing").replace(/Complimentary\s+/gi, "Free ").replace(/\s{2,}/g, " ").replace(/^[·|—\s-]+/, "").trim();
    const sanitizeValue = (val) => {
      if (typeof val === "string") return cleanText(val);
      if (Array.isArray(val)) return val.map(sanitizeValue);
      if (val && typeof val === "object") {
        const out = {};
        for (const [k, v] of Object.entries(val)) {
          out[k] = sanitizeValue(v);
        }
        return out;
      }
      return val;
    };
    const keysToClean = ["hero", "announcements", "banners", "faqs", "studio_settings", "consultants", "seo_configs", "mysql_consultation_catalog"];
    for (const key of keysToClean) {
      const current = this.getKv(key, null);
      if (!current) continue;
      const rawBefore = JSON.stringify(current);
      if (key !== "hero" && key !== "announcements" && !/astrovidya|iso\s*9001|msme|udyam|government\s+of\s+india|complimentary\s+prana|lab\s*certified/i.test(rawBefore)) {
        continue;
      }
      const cleaned = sanitizeValue(current);
      if (key === "hero" && cleaned && typeof cleaned === "object") {
        const h = cleaned;
        const head = String(h.headline || "");
        const bad = String(h.badge || "");
        if (/Authentic Vedic Artifacts|Authentic Rudraksh|Pure Nepal-Sourced Rudraksha|Lahiri Ayanamsa|शुद्ध वैदिक संग्रह|मुजफ्फरनगर/i.test(
          head + " " + bad + " " + String(h.description || "")
        )) {
          h.badge = "AstroLogical Solutions";
          h.headline = "Authentic Spiritual Products & Astrology Solutions";
          h.description = "Discover thoughtfully curated gemstones, Rudraksha, malas, puja essentials, and Vastu remedies alongside trusted personal consultations.";
          h.primaryCtaLabel = "Shop Products";
          h.secondaryCtaLabel = "Explore Astrology Solutions";
          h.show3D = false;
        }
      }
      if (key === "announcements" && Array.isArray(cleaned)) {
        for (const item of cleaned) {
          if (item && typeof item === "object") {
            const ann = item;
            if (/निःशुल्क जन्म कुंडली|कुंडली बनाएं|Lahiri Ayanamsa/i.test(String(ann.text || "") + " " + String(ann.linkLabel || ""))) {
              ann.text = "Explore curated spiritual products & personal astrology consultations · Insured pan-India delivery.";
              ann.linkLabel = "Shop Now";
              ann.linkRoute = "shop";
            }
          }
        }
      }
      this.setKv(key, cleaned);
    }
    const seedImgById = new Map(INITIAL_PRODUCTS.map((p) => [p.id, p]));
    const rows = this.db.prepare("SELECT id, data_json FROM products").all();
    const existingIds = new Set(rows.map((r) => r.id));
    const updStmt = this.db.prepare("UPDATE products SET data_json = ? WHERE id = ?");
    for (const row of rows) {
      const seedProd = seedImgById.get(row.id);
      if (!seedProd?.imageUrl) continue;
      let parsed;
      try {
        parsed = JSON.parse(row.data_json);
      } catch {
        continue;
      }
      const curUrl = String(parsed.imageUrl || "").trim();
      const isCustomUpload = curUrl.startsWith("/uploads/");
      const isStaleDemo = !isCustomUpload && (!curUrl || /images\.unsplash\.com|pinimg\.com|prod_.*_17983744|1-mukhi-rudraksh\.jpg|yellow-sapphire\.jpg|blue-sapphire\.jpg|shri-yantra\.jpg|\.(png|jpe?g)$/i.test(curUrl));
      if (!isStaleDemo && (isCustomUpload || curUrl === seedProd.imageUrl) && !(seedProd.category === "Bracelets" && parsed.variants?.length === 1 && seedProd.variants?.length >= 4)) continue;
      let dirty = false;
      if (isStaleDemo) {
        parsed.imageUrl = seedProd.imageUrl;
        parsed.imageKey = seedProd.imageKey;
        if (Array.isArray(parsed.gallery) && parsed.gallery.length > 0) {
          parsed.gallery[0] = { ...parsed.gallery[0], url: seedProd.imageUrl, imageKey: seedProd.imageKey };
        }
        dirty = true;
      }
      if (seedProd.category === "Bracelets" && parsed.variants?.length === 1 && seedProd.variants?.length >= 4) {
        parsed.variants = seedProd.variants;
        dirty = true;
      }
      if (dirty) {
        updStmt.run(JSON.stringify(parsed), row.id);
      }
    }
    const promo = this.getKv("promo_popup", null);
    if (promo && typeof promo === "object" && /Sacred Studio/i.test(String(promo.title || "") + String(promo.description || ""))) {
      this.setKv("promo_popup", {
        ...promo,
        title: INITIAL_PROMOTIONAL_POPUP.title,
        description: INITIAL_PROMOTIONAL_POPUP.description
      });
    }
    const cats = this.getKv("categories", null);
    if (Array.isArray(cats) && cats.length > 0) {
      let changed = false;
      const mergedCats = [...cats];
      for (const seedCat of INITIAL_CATEGORIES) {
        const idx = mergedCats.findIndex((c) => c.id === seedCat.id);
        if (idx === -1) {
          mergedCats.push(seedCat);
          changed = true;
        } else if (!mergedCats[idx].imageUrl || /17980450|cat_/.test(String(mergedCats[idx].imageUrl))) {
          mergedCats[idx] = { ...mergedCats[idx], imageUrl: seedCat.imageUrl, imageKey: seedCat.imageKey, isHomeTile: seedCat.isHomeTile };
          changed = true;
        }
      }
      if (changed) {
        this.setKv("categories", mergedCats);
      }
    }
    const storedBanners = this.getKv("banners", null);
    if (Array.isArray(storedBanners) && storedBanners.length > 0) {
      let bannersChanged = false;
      const migratedBanners = storedBanners.map((b) => {
        if (b?.id === "ban-1" && b.imageKey === "heroNavagraha") {
          bannersChanged = true;
          return { ...b, imageKey: "nepalRudrakshBanner" };
        }
        if (b?.id === "ban-2" && b.imageKey === "shriYantra") {
          bannersChanged = true;
          return { ...b, imageKey: "consultationBanner" };
        }
        return b;
      });
      if (bannersChanged) {
        this.setKv("banners", migratedBanners);
      }
    }
    if (existingIds.size > 0 && existingIds.size < INITIAL_PRODUCTS.length) {
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const insertMissing = this.db.prepare(
        "INSERT OR IGNORE INTO products (id, sku, category, publish_status, price, stock, data_json, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      );
      for (const p of INITIAL_PRODUCTS) {
        if (!existingIds.has(p.id)) {
          insertMissing.run(p.id, p.sku, p.category, p.publishStatus, p.price, p.stock, JSON.stringify({ ...p, isDemo: false }), now);
        }
      }
    }
  }
  isLegacyDemoArticle(a) {
    if (/^art-[1-4]$/.test(a.id) && !a.imageUrl) return true;
    if (/sacred\s+space\s+care\s+rituals|iso\s*9001\s*lab\s*certificate/i.test(a.title || "")) return true;
    return false;
  }
  isLegacyDemoReview(r) {
    return /^rev-[1-4]$/.test(r.id);
  }
  initSchema() {
    this.db.exec(SCHEMA_SQL);
    this.db.prepare(
      `INSERT OR IGNORE INTO schema_migrations (version, description, applied_at)
         VALUES (?, ?, ?)`
    ).run("2026.12.21-001", "Baseline schema with hot-path indexes and migration tracking", (/* @__PURE__ */ new Date()).toISOString());
  }
  healthCheck() {
    try {
      const ping = this.db.prepare("SELECT 1 AS ok").get();
      const mig = this.db.prepare("SELECT version FROM schema_migrations ORDER BY applied_at DESC LIMIT 1").get();
      const tables = this.db.prepare("SELECT COUNT(*) AS cnt FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").get();
      return {
        ok: ping?.ok === 1,
        schemaVersion: mig?.version || "untracked",
        tableCount: Number(tables?.cnt || 0)
      };
    } catch {
      return { ok: false, schemaVersion: "error", tableCount: 0 };
    }
  }
  getKv(name, fallback) {
    const row = this.db.prepare("SELECT data_json FROM kv_collections WHERE collection_name = ?").get(name);
    if (!row?.data_json) return fallback;
    try {
      return JSON.parse(row.data_json);
    } catch {
      return fallback;
    }
  }
  setKv(name, value) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    this.db.prepare(
      `INSERT INTO kv_collections (collection_name, data_json, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(collection_name) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`
    ).run(name, JSON.stringify(value), now);
  }
  seedIfEmpty() {
    const configExists = this.getKv("categories", null) !== null;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    if (!configExists) {
      this.setKv("categories", INITIAL_CATEGORIES);
      this.setKv("hero", INITIAL_HERO_CONFIG);
      this.setKv("banners", INITIAL_BANNERS);
      this.setKv("announcements", INITIAL_ANNOUNCEMENTS);
      this.setKv("why_choose_us", INITIAL_WHY_CHOOSE_US);
      this.setKv("whatsapp", INITIAL_WHATSAPP_CONFIG);
      this.setKv("faqs", INITIAL_FAQ_ITEMS);
      this.setKv("shipping_rules", INITIAL_SHIPPING_RULE);
      this.setKv("seo_configs", INITIAL_SEO_CONFIGS);
      this.setKv("studio_settings", {
        ...INITIAL_SETTINGS,
        businessLegalName: process.env.INVOICE_SELLER_LEGAL_NAME || INITIAL_SETTINGS.businessLegalName,
        dispatchAddress: process.env.INVOICE_SELLER_ADDRESS || INITIAL_SETTINGS.dispatchAddress,
        gstin: process.env.INVOICE_SELLER_GSTIN || INITIAL_SETTINGS.gstin
      });
      this.setKv("promo_popup", INITIAL_PROMOTIONAL_POPUP);
      this.setKv("consultation_services", INITIAL_CONSULTATION_SERVICES);
      this.setKv("consultants", INITIAL_CONSULTANTS);
      this.setKv("consultation_slots", INITIAL_CONSULTATION_SLOTS);
      this.setKv("blocked_dates", []);
    }
    const countRow = this.db.prepare("SELECT COUNT(*) as cnt FROM products").get();
    const productCount = countRow?.cnt ?? 0;

    // The initial studio catalogue is public catalog data, not demo business data.
    // Materialise it on a fresh DB even during production cold boot
    // (ALLOW_DEMO_SEED=false) so /api/v1/products is populated immediately.
    // Mark it isDemo:false so getPublicProducts() does not filter it out in
    // production; explicitly isDemo:true rows from tests remain hidden.
    if (productCount === 0) {
      const insertProd = this.db.prepare(
        "INSERT INTO products (id, sku, category, publish_status, price, stock, data_json, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      );
      const insertLedger = this.db.prepare(
        "INSERT INTO inventory_ledger (id, product_id, variant_id, sku, product_name, delta, previous_stock, new_stock, reason, actor, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
      );
      for (const p of INITIAL_PRODUCTS) {
        const flagged = { ...p, isDemo: false };
        insertProd.run(p.id, p.sku, p.category, p.publishStatus, p.price, p.stock, JSON.stringify(flagged), now);
        insertLedger.run(
          `led-seed-${p.id}`,
          p.id,
          null,
          p.sku,
          p.name,
          p.stock,
          0,
          p.stock,
          "Initial Studio Catalogue Seed",
          "System",
          now
        );
      }
    }

    const allowDemoSeed = process.env.NODE_ENV !== "production" || process.env.ALLOW_DEMO_SEED === "true";
    if (!allowDemoSeed) return;
    if (productCount > 0) return;
    const insertCoupon = this.db.prepare("INSERT INTO coupons (code, active, data_json) VALUES (?, ?, ?)");
    for (const c of INITIAL_COUPONS) {
      insertCoupon.run(c.code.toUpperCase(), c.active ? 1 : 0, JSON.stringify(c));
    }
    const insertOrder = this.db.prepare(
      "INSERT INTO orders (id, idempotency_key, customer_email, customer_phone, status, payment_status, payment_method, amount, created_at, data_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    for (let i = 0; i < INITIAL_ORDERS.length; i++) {
      const o = INITIAL_ORDERS[i];
      const createdAt = o.createdAt || new Date(Date.now() - (i + 1) * 864e5).toISOString();
      const enriched = {
        ...o,
        originalShippingFare: o.originalShippingFare ?? o.shippingFee,
        createdAt
      };
      insertOrder.run(
        o.id,
        `seed-${o.id}`,
        o.customerEmail,
        o.customerPhone,
        o.status,
        o.paymentStatus,
        o.paymentMethod,
        o.amount,
        createdAt,
        JSON.stringify(enriched)
      );
    }
    const insertPay = this.db.prepare(
      "INSERT INTO payment_logs (id, order_id, gateway_ref, status, amount, method, customer_name, timestamp, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    for (const pl of INITIAL_PAYMENT_LOG) {
      insertPay.run(pl.id, pl.orderId, pl.gatewayRef, pl.status, pl.amount, pl.method, pl.customerName, pl.timestamp, now);
    }
    const insertRefund = this.db.prepare(
      "INSERT INTO refunds (id, order_id, item, amount, type, status, expected_timeline, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    for (const rf of INITIAL_REFUNDS) {
      insertRefund.run(rf.id, rf.orderId, rf.item, rf.amount, rf.type, rf.status, rf.expectedTimeline, now);
    }
    const insertCust = this.db.prepare("INSERT INTO customers (id, email, phone, data_json) VALUES (?, ?, ?, ?)");
    for (const cu of INITIAL_CUSTOMERS) {
      insertCust.run(cu.id, cu.email, cu.phone, JSON.stringify(cu));
    }
    const insertRev = this.db.prepare("INSERT INTO reviews (id, product_id, status, data_json) VALUES (?, ?, ?, ?)");
    for (const rv of INITIAL_REVIEWS) {
      insertRev.run(rv.id, rv.productId, rv.status, JSON.stringify(rv));
    }
    const insertPod = this.db.prepare("INSERT INTO pod_requests (id, status, created_at, data_json) VALUES (?, ?, ?, ?)");
    for (const pod of INITIAL_POD_REQUESTS) {
      insertPod.run(pod.id, pod.status, now, JSON.stringify(pod));
    }
    const insertArt = this.db.prepare("INSERT INTO articles (id, slug, status, data_json) VALUES (?, ?, ?, ?)");
    for (const art of INITIAL_ARTICLES) {
      insertArt.run(art.id, art.slug, art.status, JSON.stringify(art));
    }
    const insertAudit = this.db.prepare(
      "INSERT INTO audit_logs (id, timestamp, actor, action, created_at) VALUES (?, ?, ?, ?, ?)"
    );
    for (const a of INITIAL_AUDIT_LOG) {
      insertAudit.run(a.id, a.timestamp, a.actor || "Studio", a.action, now);
    }
  }
  addAuditLog(action, actor = "Studio Admin") {
    const entry = {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false }) + ` IST · ${actor}`,
      actor,
      action
    };
    this.db.prepare("INSERT INTO audit_logs (id, timestamp, actor, action, created_at) VALUES (?, ?, ?, ?, ?)").run(entry.id, entry.timestamp, actor, action, (/* @__PURE__ */ new Date()).toISOString());
    return entry;
  }
  getProducts() {
    const rows = this.db.prepare("SELECT data_json FROM products ORDER BY rowid ASC").all();
    return rows.map((r) => JSON.parse(r.data_json));
  }
  isLegacyDemoProduct(p) {
    if (p.isDemo === true) return true;
    const legacySeedIds = new Set(INITIAL_PRODUCTS.map((x) => x.id));
    return p.isDemo !== false && legacySeedIds.has(p.id);
  }
  getPublicProducts() {
    const all = this.getProducts().filter((p) => p.publishStatus === "published");
    const genuine = all.filter((p) => !this.isLegacyDemoProduct(p));
    if (process.env.NODE_ENV === "production") {
      return genuine;
    }
    return genuine.length > 0 ? genuine : all;
  }
  getProductById(id) {
    const row = this.db.prepare("SELECT data_json FROM products WHERE id = ?").get(id);
    return row?.data_json ? JSON.parse(row.data_json) : null;
  }
  upsertProduct(product) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const totalStock = product.variants && product.variants.length > 0 ? product.variants.reduce((s, v) => s + Math.max(0, v.stock), 0) : Math.max(0, product.stock);
    const normalized = {
      ...product,
      stock: totalStock,
      stockStatus: totalStock === 0 ? "out_of_stock" : totalStock <= (product.lowStockThreshold ?? 5) ? "limited_stock" : "in_stock"
    };
    this.db.prepare(
      `INSERT INTO products (id, sku, category, publish_status, price, stock, data_json, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET sku = excluded.sku, category = excluded.category, publish_status = excluded.publish_status, price = excluded.price, stock = excluded.stock, data_json = excluded.data_json, updated_at = excluded.updated_at`
    ).run(
      normalized.id,
      normalized.sku,
      normalized.category,
      normalized.publishStatus,
      normalized.price,
      normalized.stock,
      JSON.stringify(normalized),
      now
    );
    return normalized;
  }
  deleteProduct(id) {
    this.db.prepare("DELETE FROM products WHERE id = ?").run(id);
  }
  recordInventoryLedger(entry) {
    const full = {
      ...entry,
      id: `led-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    this.db.prepare(
      "INSERT INTO inventory_ledger (id, product_id, variant_id, sku, product_name, delta, previous_stock, new_stock, reason, actor, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).run(
      full.id,
      full.productId,
      full.variantId ?? null,
      full.sku,
      full.productName,
      full.delta,
      full.previousStock,
      full.newStock,
      full.reason,
      full.actor,
      full.createdAt
    );
    return full;
  }
  getInventoryLedger(limit = 60) {
    const rows = this.db.prepare("SELECT * FROM inventory_ledger ORDER BY created_at DESC LIMIT ?").all(limit);
    return rows.map((r) => ({
      id: r.id,
      productId: r.product_id,
      variantId: r.variant_id ?? void 0,
      sku: r.sku,
      productName: r.product_name,
      delta: r.delta,
      previousStock: r.previous_stock,
      newStock: r.new_stock,
      reason: r.reason,
      actor: r.actor,
      createdAt: r.created_at
    }));
  }
  getCoupons() {
    const rows = this.db.prepare("SELECT data_json FROM coupons ORDER BY rowid DESC").all();
    return rows.map((r) => JSON.parse(r.data_json));
  }
  upsertCoupon(coupon) {
    const clean = { ...coupon, code: coupon.code.trim().toUpperCase() };
    this.db.prepare(
      `INSERT INTO coupons (code, active, data_json)
         VALUES (?, ?, ?)
         ON CONFLICT(code) DO UPDATE SET active = excluded.active, data_json = excluded.data_json`
    ).run(clean.code, clean.active ? 1 : 0, JSON.stringify(clean));
    return clean;
  }
  deleteCoupon(code) {
    this.db.prepare("DELETE FROM coupons WHERE code = ?").run(code.trim().toUpperCase());
  }
  getOrders() {
    const rows = this.db.prepare("SELECT data_json FROM orders ORDER BY created_at DESC").all();
    return rows.map((r) => JSON.parse(r.data_json));
  }
  getOrderById(id) {
    const row = this.db.prepare("SELECT data_json FROM orders WHERE id = ?").get(id);
    return row?.data_json ? JSON.parse(row.data_json) : null;
  }
  getOrderByIdempotencyKey(key) {
    const row = this.db.prepare("SELECT data_json FROM orders WHERE idempotency_key = ?").get(key);
    return row?.data_json ? JSON.parse(row.data_json) : null;
  }
  saveOrder(order) {
    const createdAt = order.createdAt || (/* @__PURE__ */ new Date()).toISOString();
    const withTs = { ...order, createdAt };
    this.db.prepare(
      `INSERT INTO orders (id, idempotency_key, customer_email, customer_phone, status, payment_status, payment_method, amount, created_at, data_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET status = excluded.status, payment_status = excluded.payment_status, payment_method = excluded.payment_method, amount = excluded.amount, data_json = excluded.data_json`
    ).run(
      withTs.id,
      withTs.idempotencyKey ?? null,
      withTs.customerEmail,
      withTs.customerPhone,
      withTs.status,
      withTs.paymentStatus,
      withTs.paymentMethod,
      withTs.amount,
      createdAt,
      JSON.stringify(withTs)
    );
    return withTs;
  }
  createOrderTransactional(params) {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      if (params.idempotencyKey) {
        const existing = this.getOrderByIdempotencyKey(params.idempotencyKey);
        if (existing) {
          this.db.exec("COMMIT");
          return { order: existing, duplicate: true };
        }
      }
      const products = this.getProducts();
      const authoritativeItems = rehydrateAuthoritativeCartItems(params.items, products);
      const coupons = this.getCoupons();
      const rules = this.getKv("shipping_rules", INITIAL_SHIPPING_RULE);
      const settings = this.getKv("studio_settings", INITIAL_SETTINGS);
      const existingOrders = this.getOrders();
      const shouldDeduct = !params.simulatePaymentFailure;
      if (shouldDeduct) {
        const requestedByKey = /* @__PURE__ */ new Map();
        for (const item of authoritativeItems) {
          const prod = products.find((p) => p.id === item.productId);
          if (!prod) throw new Error(`Product ${item.productId} not found.`);
          const variant = item.variantId ? prod.variants.find((v) => v.id === item.variantId || v.sku === item.sku) : prod.variants.find((v) => v.sku === item.sku);
          const available = variant ? variant.stock : prod.stock;
          const key = `${prod.id}::${variant?.id || variant?.sku || item.sku || "base"}`;
          const prev = requestedByKey.get(key);
          const nextQty = (prev?.totalQty ?? 0) + item.quantity;
          requestedByKey.set(key, {
            prod,
            sku: item.sku,
            label: item.variantLabel,
            totalQty: nextQty,
            available
          });
        }
        for (const entry of requestedByKey.values()) {
          if (entry.prod.stockStatus !== "pre_order" && entry.available < entry.totalQty) {
            throw new Error(
              `Insufficient stock for ${entry.prod.name} (${entry.label}). Only ${entry.available} available.`
            );
          }
        }
      }
      const isFirstOrder = !existingOrders.some(
        (o) => o.status !== "Cancelled" && (o.customerPhone === params.customerPhone || o.customerEmail.toLowerCase() === params.customerEmail.toLowerCase())
      );
      const deliveryCountry = String(params.address.country || "India").trim() || "India";
      const pricing = computeOrderPricing({
        items: authoritativeItems,
        products,
        coupons,
        couponCode: params.couponCode,
        applyFirstSignInDiscount: params.applyFirstSignInDiscount && isFirstOrder,
        isFirstOrderCustomer: isFirstOrder,
        originalShippingFare: params.originalShippingFare,
        paymentMethod: params.paymentMethod,
        rules,
        settings,
        stateCode: params.address.stateCode || "09",
        country: deliveryCountry
      });
      const firstProd = products.find((p) => p.id === authoritativeItems[0]?.productId) ?? products[0];
      const orderId = `#ALS-${Math.floor(1e3 + Math.random() * 8999)}-${Date.now().toString().slice(-3)}`;
      const nowTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
      const txnId = `${params.paymentMethod.toUpperCase()}-${Date.now().toString().slice(-6)}`;
      const placedDate = (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
      const isProd = process.env.NODE_ENV === "production";
      const paymentStatus = params.simulatePaymentFailure ? "Failed" : params.paymentMethod === "COD" ? "Pending COD" : isProd ? "Pending Payment" : "Paid";
      const isIntlOrder = deliveryCountry.toLowerCase() !== "india";
      const destStateOrCountry = isIntlOrder ? deliveryCountry : params.address.state;
      const order = {
        id: orderId,
        idempotencyKey: params.idempotencyKey,
        linkedPodId: params.linkedPodId,
        placedDate,
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        customerName: params.customerName,
        customerPhone: params.customerPhone,
        customerEmail: params.customerEmail,
        country: deliveryCountry,
        destination: `${params.address.city}, ${destStateOrCountry}`,
        pincode: params.address.pincode,
        shippingAddressText: `${params.address.street}, ${params.address.city}, ${destStateOrCountry} ${params.address.pincode}`,
        billingAddressText: `${params.address.street}, ${params.address.city}, ${destStateOrCountry} ${params.address.pincode}`,
        productId: firstProd?.id ?? "",
        productName: authoritativeItems.length > 1 ? `${firstProd?.name ?? "Custom Artifact"} + ${authoritativeItems.length - 1} more` : firstProd?.name ?? authoritativeItems[0]?.variantLabel ?? "Studio Order",
        subtitle: authoritativeItems.map((i) => `${i.variantLabel} (x${i.quantity})`).join(", "),
        items: authoritativeItems.map((ci) => {
          const p = products.find((x) => x.id === ci.productId);
          return {
            productId: ci.productId,
            sku: ci.sku,
            name: p?.name ?? ci.variantLabel,
            variantLabel: `${ci.variantLabel}${ci.customBraceletInches ? ` (${ci.customBraceletInches})` : ""}`,
            quantity: ci.quantity,
            unitPrice: ci.unitPrice + (ci.customSizeCharge ?? 0),
            unitMrp: ci.unitMrp,
            customNotes: ci.energizeRequested ? "Optional traditional blessing requested" : void 0,
            imageKey: ci.imageKey
          };
        }),
        quantity: authoritativeItems.reduce((s, i) => s + i.quantity, 0),
        labCert: firstProd?.certNumber ? `${firstProd.certNumber} (${firstProd.labStandard})` : "Studio Authenticity Recorded",
        courierName: params.courierName || "Shiprocket Surface",
        awb: params.simulatePaymentFailure ? "Payment Hold" : "Awaiting Pickup Assignment",
        subtotal: pricing.subtotal,
        couponCode: pricing.couponDiscount > 0 ? params.couponCode?.trim().toUpperCase() : void 0,
        couponDiscount: pricing.couponDiscount,
        firstSignInDiscount: pricing.firstSignInDiscount,
        originalShippingFare: pricing.originalShippingFare,
        shippingFee: pricing.shippingFee,
        codFee: pricing.codFee,
        gstAmount: pricing.gstAmount,
        cgstAmount: pricing.cgstAmount,
        sgstAmount: pricing.sgstAmount,
        igstAmount: pricing.igstAmount,
        amount: pricing.grandTotal,
        paymentMethod: params.paymentMethod,
        paymentStatus,
        transactionId: txnId,
        status: params.simulatePaymentFailure || paymentStatus === "Pending Payment" ? "Order Placed" : "Order Confirmed",
        emailLogs: [
          {
            id: `log-${Date.now()}`,
            subject: params.simulatePaymentFailure ? "Payment Failed — Retry Link Issued" : paymentStatus === "Pending Payment" ? "Order Placed — Awaiting Gateway Confirmation" : "Order Confirmed & GST Tax Invoice Ready",
            channel: "Email",
            status: "Sent",
            timestamp: `${placedDate} ${nowTime}`
          }
        ],
        timeline: [
          { stage: "Order Placed", time: `${placedDate}, ${nowTime}`, done: true },
          { stage: "Order Confirmed", time: params.simulatePaymentFailure || paymentStatus === "Pending Payment" ? "Awaiting Payment" : `${placedDate}, ${nowTime}`, done: !params.simulatePaymentFailure && paymentStatus !== "Pending Payment" },
          { stage: "Processing", time: "Pending Lab QC", done: false },
          { stage: "Shipped", time: "Awaiting AWB", done: false },
          { stage: "Delivered", time: "Scheduled", done: false }
        ],
        imageKey: authoritativeItems[0]?.imageKey ?? "rudraksha"
      };
      this.saveOrder(order);
      this.db.prepare(
        "INSERT INTO payment_logs (id, order_id, gateway_ref, status, amount, method, customer_name, timestamp, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).run(
        `pay-${Date.now()}`,
        order.id,
        txnId,
        params.simulatePaymentFailure ? "Failed" : params.paymentMethod === "COD" ? "COD Pending" : "Captured",
        order.amount,
        params.paymentMethod,
        params.customerName,
        `${placedDate} · ${nowTime}`,
        (/* @__PURE__ */ new Date()).toISOString()
      );
      if (shouldDeduct) {
        for (const item of authoritativeItems) {
          const prod = this.getProductById(item.productId);
          if (!prod) continue;
          const prevStock = prod.stock;
          const updatedVariants = prod.variants.map((v) => {
            if (v.id === item.variantId || v.sku === item.sku) {
              const ns = Math.max(0, v.stock - item.quantity);
              return { ...v, stock: ns, available: ns > 0 || prod.stockStatus === "pre_order" };
            }
            return v;
          });
          const nextProdStock = updatedVariants.length > 0 ? updatedVariants.reduce((s, v) => s + v.stock, 0) : Math.max(0, prod.stock - item.quantity);
          this.upsertProduct({ ...prod, stock: nextProdStock, variants: updatedVariants });
          this.recordInventoryLedger({
            productId: prod.id,
            variantId: item.variantId,
            sku: item.sku,
            productName: prod.name,
            delta: -item.quantity,
            previousStock: prevStock,
            newStock: nextProdStock,
            reason: `Order ${order.id}`,
            actor: "Checkout"
          });
        }
        if (order.couponCode) {
          const coupon = coupons.find((c) => c.code.toUpperCase() === order.couponCode);
          if (coupon && coupon.redemptions < coupon.usageLimit) {
            this.upsertCoupon({ ...coupon, redemptions: coupon.redemptions + 1 });
          }
        }
      }
      this.addAuditLog(`Created order ${order.id} (${order.paymentStatus}, ₹${order.amount})`, "Checkout");
      this.db.exec("COMMIT");
      return { order, duplicate: false };
    } catch (err) {
      try {
        this.db.exec("ROLLBACK");
      } catch {
      }
      throw err;
    }
  }
  cancelOrderTransactional(orderId, reason = "Cancelled") {
    const order = this.getOrderById(orderId);
    if (!order) return null;
    if (order.status === "Cancelled") return order;
    const wasDeducted = order.paymentStatus !== "Failed" && !order.stockRestored;
    this.db.exec("BEGIN IMMEDIATE");
    try {
      if (wasDeducted) {
        for (const item of order.items) {
          const prod = this.getProductById(item.productId);
          if (!prod) continue;
          const prevStock = prod.stock;
          const updatedVariants = prod.variants.map((v) => {
            if (v.sku === item.sku) {
              const restored = v.stock + item.quantity;
              return { ...v, stock: restored, available: restored > 0 };
            }
            return v;
          });
          const nextStock = updatedVariants.length > 0 ? updatedVariants.reduce((s, v) => s + v.stock, 0) : prevStock + item.quantity;
          this.upsertProduct({ ...prod, stock: nextStock, variants: updatedVariants });
          this.recordInventoryLedger({
            productId: prod.id,
            sku: item.sku,
            productName: prod.name,
            delta: item.quantity,
            previousStock: prevStock,
            newStock: nextStock,
            reason: `Cancelled ${order.id}: ${reason}`,
            actor: "Cancellation"
          });
        }
      }
      const cancelAdminStatus = order.paymentStatus === "Paid" || order.paymentStatus === "Partially Refunded"
        ? "Cancelled · Refund Pending"
        : order.paymentMethod === "COD"
          ? "Cancelled · COD"
          : "Cancelled · No Payment";
      const updated = {
        ...order,
        status: "Cancelled",
        stockRestored: order.stockRestored || wasDeducted,
        returnRequest: {
          type: "Cancellation",
          reason,
          requestedAt: (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN"),
          adminStatus: cancelAdminStatus
        },
        timeline: [...order.timeline, { stage: "Cancelled", time: wasDeducted ? "Stock Restored" : "Cancelled", done: true }]
      };
      this.saveOrder(updated);
      this.addAuditLog(`Cancelled ${orderId}${wasDeducted ? " and restored SKU variant stock" : ""}`, "Orders");
      this.db.exec("COMMIT");
      return updated;
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }
  }
  restoreOrderStockTransactional(orderId, reason = "Return Received") {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const order = this.getOrderById(orderId);
      if (!order) {
        this.db.exec("COMMIT");
        return null;
      }
      if (order.stockRestored || order.paymentStatus === "Failed") {
        this.db.exec("COMMIT");
        return order;
      }
      for (const item of order.items) {
        const prod = this.getProductById(item.productId);
        if (!prod) continue;
        const prevStock = prod.stock;
        const updatedVariants = prod.variants.map((v) => {
          if (v.sku === item.sku) {
            const restored = v.stock + item.quantity;
            return { ...v, stock: restored, available: restored > 0 };
          }
          return v;
        });
        const nextStock = updatedVariants.length > 0 ? updatedVariants.reduce((s, v) => s + v.stock, 0) : prevStock + item.quantity;
        this.upsertProduct({ ...prod, stock: nextStock, variants: updatedVariants });
        this.recordInventoryLedger({
          productId: prod.id,
          sku: item.sku,
          productName: prod.name,
          delta: item.quantity,
          previousStock: prevStock,
          newStock: nextStock,
          reason: `Return ${order.id}: ${reason}`,
          actor: "Return Received"
        });
      }
      const updated = { ...order, stockRestored: true };
      this.saveOrder(updated);
      this.addAuditLog(`Restored stock once for returned order ${orderId}`, "Orders");
      this.db.exec("COMMIT");
      return updated;
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }
  }
  retryOrderPaymentTransactional(orderId, method) {
    const order = this.getOrderById(orderId);
    if (!order) return null;
    if (order.paymentStatus !== "Failed") return order;
    if (process.env.NODE_ENV === "production" && method !== "COD") {
      throw new Error("Online payment retries must be completed through the payment gateway (PayU).");
    }
    this.db.exec("BEGIN IMMEDIATE");
    try {
      for (const item of order.items) {
        const prod = this.getProductById(item.productId);
        if (!prod) continue;
        const matchedVariant = prod.variants.find((v) => v.sku === item.sku);
        const avail = matchedVariant ? matchedVariant.stock : prod.stock;
        if (avail < item.quantity) {
          throw new Error(`Insufficient stock on retry for ${item.name} (${avail} left).`);
        }
      }
      for (const item of order.items) {
        const prod = this.getProductById(item.productId);
        if (!prod) continue;
        const prevStock = prod.stock;
        const updatedVariants = prod.variants.map((v) => {
          if (v.sku === item.sku) {
            const ns = Math.max(0, v.stock - item.quantity);
            return { ...v, stock: ns, available: ns > 0 };
          }
          return v;
        });
        const nextStock = updatedVariants.length > 0 ? updatedVariants.reduce((s, v) => s + v.stock, 0) : Math.max(0, prod.stock - item.quantity);
        this.upsertProduct({ ...prod, stock: nextStock, variants: updatedVariants });
        this.recordInventoryLedger({
          productId: prod.id,
          sku: item.sku,
          productName: prod.name,
          delta: -item.quantity,
          previousStock: prevStock,
          newStock: nextStock,
          reason: `Payment Retry Confirmed ${order.id}`,
          actor: "Payments"
        });
      }
      if (order.couponCode) {
        const coupons = this.getCoupons();
        const c = coupons.find((x) => x.code.toUpperCase() === order.couponCode?.toUpperCase());
        if (c) this.upsertCoupon({ ...c, redemptions: c.redemptions + 1 });
      }
      const txnId = `${method.toUpperCase()}-RETRY-${Date.now().toString().slice(-5)}`;
      const updated = {
        ...order,
        paymentMethod: method,
        paymentStatus: method === "COD" ? "Pending COD" : "Paid",
        status: "Order Confirmed",
        transactionId: txnId,
        awb: "Awaiting Pickup Assignment",
        timeline: order.timeline.map((t) => t.stage === "Order Confirmed" ? { ...t, time: "Retry Verified", done: true } : t)
      };
      this.saveOrder(updated);
      this.db.prepare(
        "INSERT INTO payment_logs (id, order_id, gateway_ref, status, amount, method, customer_name, timestamp, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).run(
        `pay-${Date.now()}`,
        updated.id,
        txnId,
        method === "COD" ? "COD Pending" : "Captured",
        updated.amount,
        method,
        updated.customerName,
        (/* @__PURE__ */ new Date()).toLocaleString("en-IN"),
        (/* @__PURE__ */ new Date()).toISOString()
      );
      this.addAuditLog(`Verified retry payment for ${order.id} (${method}) & deducted stock`, "Payments");
      this.db.exec("COMMIT");
      return updated;
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }
  }
  reconcileOrderPaymentTransactional(orderId, paid, gatewayRef, source) {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const order = this.getOrderById(orderId);
      if (!order) {
        this.db.exec("COMMIT");
        return null;
      }
      if (paid && order.paymentStatus === "Paid" || !paid && order.paymentStatus === "Failed") {
        this.db.exec("COMMIT");
        return order;
      }
      const nowTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
      const placedDate = (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
      const wasDeductedOnCreate = order.paymentStatus !== "Failed";
      if (paid && !wasDeductedOnCreate) {
        for (const item of order.items) {
          const prod = this.getProductById(item.productId);
          if (!prod) continue;
          const prevStock = prod.stock;
          const updatedVariants = prod.variants.map((v) => {
            if (v.sku === item.sku) {
              const ns = Math.max(0, v.stock - item.quantity);
              return { ...v, stock: ns, available: ns > 0 || prod.stockStatus === "pre_order" };
            }
            return v;
          });
          const nextStock = updatedVariants.length > 0 ? updatedVariants.reduce((s, v) => s + v.stock, 0) : Math.max(0, prevStock - item.quantity);
          this.upsertProduct({ ...prod, stock: nextStock, variants: updatedVariants });
          this.recordInventoryLedger({
            productId: prod.id,
            sku: item.sku,
            productName: prod.name,
            delta: -item.quantity,
            previousStock: prevStock,
            newStock: nextStock,
            reason: `${source} Payment Verified ${order.id}`,
            actor: source
          });
        }
      } else if (!paid && order.paymentStatus === "Pending Payment") {
        for (const item of order.items) {
          const prod = this.getProductById(item.productId);
          if (!prod) continue;
          const prevStock = prod.stock;
          const updatedVariants = prod.variants.map((v) => {
            if (v.sku === item.sku) {
              const restored = v.stock + item.quantity;
              return { ...v, stock: restored, available: restored > 0 || prod.stockStatus === "pre_order" };
            }
            return v;
          });
          const nextStock = updatedVariants.length > 0 ? updatedVariants.reduce((s, v) => s + v.stock, 0) : prevStock + item.quantity;
          this.upsertProduct({ ...prod, stock: nextStock, variants: updatedVariants });
          this.recordInventoryLedger({
            productId: prod.id,
            sku: item.sku,
            productName: prod.name,
            delta: item.quantity,
            previousStock: prevStock,
            newStock: nextStock,
            reason: `${source} Payment Failed ${order.id}`,
            actor: source
          });
        }
      }
      const updated = {
        ...order,
        paymentStatus: paid ? "Paid" : "Failed",
        status: paid ? "Order Confirmed" : order.status,
        transactionId: gatewayRef || order.transactionId,
        ...(source === "PayU" && gatewayRef ? { payuMihpayid: String(gatewayRef) } : {}),
        awb: paid ? order.awb === "Payment Hold" ? "Awaiting Pickup Assignment" : order.awb : "Payment Hold",
        timeline: order.timeline.map(
          (t) => t.stage === "Order Confirmed" ? {
            ...t,
            done: paid,
            time: paid ? `${placedDate}, ${nowTime}` : "Payment Failed — Retry Available"
          } : t
        )
      };
      this.saveOrder(updated);
      this.db.prepare(
        "INSERT INTO payment_logs (id, order_id, gateway_ref, status, amount, method, customer_name, timestamp, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).run(
        `pay-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        updated.id,
        gatewayRef || updated.transactionId,
        paid ? "Captured" : "Failed",
        updated.amount,
        updated.paymentMethod,
        updated.customerName,
        `${placedDate} · ${nowTime}`,
        (/* @__PURE__ */ new Date()).toISOString()
      );
      this.addAuditLog(
        `${source} webhook reconciled ${updated.id} -> ${paid ? "Paid (Confirmed)" : "Failed"}`,
        "Payments"
      );
      this.db.exec("COMMIT");
      return updated;
    } catch (err) {
      try {
        this.db.exec("ROLLBACK");
      } catch {
      }
      throw err;
    }
  }
  getFullSnapshot() {
    const payRows = this.db.prepare("SELECT * FROM payment_logs ORDER BY created_at DESC").all();
    const refundRows = this.db.prepare("SELECT * FROM refunds ORDER BY created_at DESC").all();
    const parseCol = (table, orderBy = "rowid DESC") => this.db.prepare(`SELECT data_json FROM ${table} ORDER BY ${orderBy}`).all().map(
      (r) => JSON.parse(r.data_json)
    );
    const auditRows = this.db.prepare("SELECT id, timestamp, actor, action FROM audit_logs ORDER BY rowid DESC LIMIT 80").all();
    return {
      products: this.getProducts(),
      categories: this.getKv("categories", INITIAL_CATEGORIES),
      hero: this.getKv("hero", INITIAL_HERO_CONFIG),
      banners: this.getKv("banners", INITIAL_BANNERS),
      announcements: this.getKv("announcements", INITIAL_ANNOUNCEMENTS),
      whyChooseUs: this.getKv("why_choose_us", INITIAL_WHY_CHOOSE_US),
      whatsapp: this.getKv("whatsapp", INITIAL_WHATSAPP_CONFIG),
      faqs: this.getKv("faqs", INITIAL_FAQ_ITEMS),
      shippingRules: this.getKv("shipping_rules", INITIAL_SHIPPING_RULE),
      seoConfigs: this.getKv("seo_configs", INITIAL_SEO_CONFIGS),
      settings: this.getKv("studio_settings", INITIAL_SETTINGS),
      promoPopup: this.getKv("promo_popup", INITIAL_PROMOTIONAL_POPUP),
      coupons: this.getCoupons(),
      orders: this.getOrders(),
      paymentLog: payRows.map((p) => ({
        id: p.id,
        orderId: p.order_id,
        gatewayRef: p.gateway_ref,
        status: p.status,
        amount: p.amount,
        method: p.method,
        customerName: p.customer_name,
        timestamp: p.timestamp
      })),
      refunds: refundRows.map((r) => ({
        id: r.id,
        orderId: r.order_id,
        item: r.item,
        amount: r.amount,
        type: r.type,
        status: r.status,
        expectedTimeline: r.expected_timeline
      })),
      customers: parseCol("customers"),
      reviews: parseCol("reviews"),
      consultationServices: this.getKv("consultation_services", INITIAL_CONSULTATION_SERVICES),
      consultants: this.getKv("consultants", INITIAL_CONSULTANTS),
      consultationSlots: this.getKv("consultation_slots", INITIAL_CONSULTATION_SLOTS),
      blockedDates: this.getKv("blocked_dates", []),
      consultations: parseCol("consultations"),
      podRequests: parseCol("pod_requests"),
      tickets: parseCol("support_tickets"),
      contacts: parseCol("contact_submissions"),
      newsletter: parseCol("newsletter_subscribers"),
      articles: parseCol("articles", "rowid ASC"),
      auditLog: auditRows,
      inventoryLedger: this.getInventoryLedger(80),
      inHouseSales: this.getInHouseSales(),
      salesPartners: this.getSalesPartners(),
      outsourcedSales: this.getOutsourcedSales(),
      partnerPayouts: this.getPartnerPayouts(),
      bestSellerMode: this.getKv("best_seller_mode", "manual")
    };
  }
  getInHouseSales() {
    const rows = this.db.prepare("SELECT data_json FROM in_house_sales ORDER BY created_at DESC").all();
    return rows.map((r) => JSON.parse(r.data_json));
  }
  upsertInHouseSale(sale) {
    this.db.prepare(
      `INSERT INTO in_house_sales (id, invoice_no, customer_email, payment_status, total_amount, created_at, data_json)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           invoice_no = excluded.invoice_no,
           customer_email = excluded.customer_email,
           payment_status = excluded.payment_status,
           total_amount = excluded.total_amount,
           data_json = excluded.data_json`
    ).run(
      sale.id,
      sale.invoiceNo,
      sale.customerEmail,
      sale.paymentStatus,
      sale.totalAmount,
      sale.createdAt,
      JSON.stringify(sale)
    );
    return sale;
  }
  deleteInHouseSale(id) {
    this.db.prepare("DELETE FROM in_house_sales WHERE id = ?").run(id);
  }
  getSalesPartners() {
    const rows = this.db.prepare("SELECT data_json FROM sales_partners ORDER BY rowid DESC").all();
    return rows.map((r) => JSON.parse(r.data_json));
  }
  upsertSalesPartner(partner) {
    this.db.prepare(
      `INSERT INTO sales_partners (id, name, status, data_json)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           status = excluded.status,
           data_json = excluded.data_json`
    ).run(partner.id, partner.name, partner.status, JSON.stringify(partner));
    return partner;
  }
  deleteSalesPartner(id) {
    this.db.prepare("DELETE FROM sales_partners WHERE id = ?").run(id);
  }
  getOutsourcedSales() {
    const rows = this.db.prepare("SELECT data_json FROM outsourced_sales ORDER BY created_at DESC").all();
    return rows.map((r) => JSON.parse(r.data_json));
  }
  upsertOutsourcedSale(sale) {
    this.db.prepare(
      `INSERT INTO outsourced_sales (id, partner_id, order_ref, settlement_status, commission_amount, created_at, data_json)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           partner_id = excluded.partner_id,
           order_ref = excluded.order_ref,
           settlement_status = excluded.settlement_status,
           commission_amount = excluded.commission_amount,
           data_json = excluded.data_json`
    ).run(
      sale.id,
      sale.partnerId,
      sale.orderRef,
      sale.settlementStatus,
      sale.commissionAmount,
      sale.createdAt,
      JSON.stringify(sale)
    );
    return sale;
  }
  deleteOutsourcedSale(id) {
    this.db.prepare("DELETE FROM outsourced_sales WHERE id = ?").run(id);
  }
  getPartnerPayouts() {
    const rows = this.db.prepare("SELECT data_json FROM partner_payouts ORDER BY created_at DESC").all();
    return rows.map((r) => JSON.parse(r.data_json));
  }
  createPartnerPayoutTransactional(payout) {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      this.db.prepare(
        "INSERT INTO partner_payouts (id, partner_id, reference_no, amount, created_at, data_json) VALUES (?, ?, ?, ?, ?, ?)"
      ).run(
        payout.id,
        payout.partnerId,
        payout.referenceNo,
        payout.amount,
        payout.createdAt,
        JSON.stringify(payout)
      );
      if (payout.saleIds.length > 0) {
        for (const sid of payout.saleIds) {
          const row = this.db.prepare("SELECT data_json FROM outsourced_sales WHERE id = ?").get(sid);
          if (row?.data_json) {
            const parsed = JSON.parse(row.data_json);
            if (parsed.partnerId === payout.partnerId) {
              this.upsertOutsourcedSale({
                ...parsed,
                settlementStatus: "Settled",
                payoutId: payout.id
              });
            }
          }
        }
      }
      this.addAuditLog(
        `Recorded partner payout ${payout.referenceNo} (${payout.partnerName}, ₹${payout.amount})`,
        payout.createdBy
      );
      this.db.exec("COMMIT");
      return payout;
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }
  }
  deleteArticle(id) {
    this.db.prepare("DELETE FROM articles WHERE id = ?").run(id);
  }
  recordAnalyticsEvent(entry) {
    this.db.prepare(
      `INSERT INTO analytics_events (id, event_name, page_path, session_id, value, measurement_id, params_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      entry.id,
      entry.eventName,
      entry.pagePath,
      entry.sessionId,
      Number.isFinite(entry.value) ? entry.value : 0,
      entry.measurementId,
      JSON.stringify(entry.params),
      entry.createdAt
    );
  }
  getGa4AnalyticsSummary(startIso, endIso, measurementId, enabled, enhancedEcommerce) {
    const rows = this.db.prepare(
      `SELECT id, event_name, page_path, session_id, value, created_at
         FROM analytics_events
         WHERE created_at >= ? AND created_at <= ?
         ORDER BY created_at DESC`
    ).all(startIso, endIso);
    const sessions = /* @__PURE__ */ new Set();
    const pageCounts = /* @__PURE__ */ new Map();
    const breakdownMap = /* @__PURE__ */ new Map();
    let pageViews = 0;
    let productViews = 0;
    let addToCartCount = 0;
    let beginCheckoutCount = 0;
    let purchaseCount = 0;
    let consultationCount = 0;
    let loginCount = 0;
    for (const r of rows) {
      if (r.session_id) sessions.add(r.session_id);
      if (r.event_name === "page_view") {
        pageViews += 1;
        const p = r.page_path || "/home";
        pageCounts.set(p, (pageCounts.get(p) ?? 0) + 1);
      } else if (r.event_name === "view_item") {
        productViews += 1;
      } else if (r.event_name === "add_to_cart") {
        addToCartCount += 1;
      } else if (r.event_name === "begin_checkout") {
        beginCheckoutCount += 1;
      } else if (r.event_name === "purchase") {
        purchaseCount += 1;
      } else if (r.event_name === "book_consultation") {
        consultationCount += 1;
      } else if (r.event_name === "login") {
        loginCount += 1;
      }
      const b = breakdownMap.get(r.event_name) || { eventName: r.event_name, count: 0, totalValue: 0 };
      b.count += 1;
      b.totalValue += Number(r.value) || 0;
      breakdownMap.set(r.event_name, b);
    }
    const conversionRate = sessions.size > 0 ? Number((purchaseCount / sessions.size * 100).toFixed(2)) : 0;
    const topPages = [...pageCounts.entries()].map(([pagePath, views]) => ({ pagePath, views })).sort((a, b) => b.views - a.views).slice(0, 6);
    const eventBreakdown = [...breakdownMap.values()].sort((a, b) => b.count - a.count);
    return {
      measurementId,
      enabled,
      enhancedEcommerce,
      totalEvents: rows.length,
      pageViews,
      uniqueSessions: sessions.size,
      productViews,
      addToCartCount,
      beginCheckoutCount,
      purchaseCount,
      consultationCount,
      loginCount,
      conversionRate,
      topPages,
      eventBreakdown,
      recentEvents: rows.slice(0, 12).map((r) => ({
        id: r.id,
        eventName: r.event_name,
        pagePath: r.page_path,
        value: r.value,
        createdAt: r.created_at
      }))
    };
  }
  recordKundaliLead(lead) {
    const id = lead.id || `knd-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const safeLead = {
      id,
      name: String(lead.name || "Jatak").trim().slice(0, 80),
      gender: String(lead.gender || "Unspecified").slice(0, 24),
      dob: String(lead.dob || "").slice(0, 20),
      tob: String(lead.tob || "").slice(0, 20),
      place: String(lead.place || "India").slice(0, 80),
      lat: Number(lead.lat) || 28.6139,
      lon: Number(lead.lon) || 77.209,
      ayanamsa: Number(lead.ayanamsa) || 24,
      lagnaName: String(lead.lagnaName || "Mesha").slice(0, 40),
      lagnaIndex: Math.max(0, Math.min(11, Math.trunc(Number(lead.lagnaIndex) || 0))),
      lagnaDeg: Number(lead.lagnaDeg) || 0,
      moonName: String(lead.moonName || "").slice(0, 40),
      sunName: String(lead.sunName || "").slice(0, 40),
      nakshatra: String(lead.nakshatra || "").slice(0, 60),
      pada: Math.max(1, Math.min(4, Math.trunc(Number(lead.pada) || 1))),
      mulank: Math.max(1, Math.min(9, Math.trunc(Number(lead.mulank) || 1))),
      bhagyank: Math.max(1, Math.min(9, Math.trunc(Number(lead.bhagyank) || 1))),
      phone: lead.phone ? String(lead.phone).slice(0, 20) : void 0,
      email: lead.email ? String(lead.email).slice(0, 100) : void 0,
      planets: Array.isArray(lead.planets) ? lead.planets : [],
      createdAt: lead.createdAt || now
    };
    this.db.prepare(
      `INSERT INTO kundali_leads (
          id, name, gender, dob, tob, place, lat, lon, ayanamsa, lagna_name,
          lagna_index, lagna_deg, moon_name, sun_name, nakshatra, pada, mulank,
          bhagyank, phone, email, planets_json, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      safeLead.id,
      safeLead.name,
      safeLead.gender,
      safeLead.dob,
      safeLead.tob,
      safeLead.place,
      safeLead.lat,
      safeLead.lon,
      safeLead.ayanamsa || 24,
      safeLead.lagnaName,
      safeLead.lagnaIndex || 0,
      safeLead.lagnaDeg || 0,
      safeLead.moonName,
      safeLead.sunName || "",
      safeLead.nakshatra,
      safeLead.pada || 1,
      safeLead.mulank || 1,
      safeLead.bhagyank || 1,
      safeLead.phone || null,
      safeLead.email || null,
      JSON.stringify(safeLead.planets || []),
      safeLead.createdAt
    );
    return safeLead;
  }
  getKundaliLeads(limit = 200) {
    const rows = this.db.prepare(`SELECT * FROM kundali_leads ORDER BY created_at DESC LIMIT ?`).all(limit);
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      gender: r.gender,
      dob: r.dob,
      tob: r.tob,
      place: r.place,
      lat: r.lat,
      lon: r.lon,
      ayanamsa: r.ayanamsa,
      lagnaName: r.lagna_name,
      lagnaIndex: r.lagna_index,
      lagnaDeg: r.lagna_deg,
      moonName: r.moon_name,
      sunName: r.sun_name,
      nakshatra: r.nakshatra,
      pada: r.pada,
      mulank: r.mulank,
      bhagyank: r.bhagyank,
      phone: r.phone || void 0,
      email: r.email || void 0,
      planets: (() => {
        try {
          return JSON.parse(r.planets_json || "[]");
        } catch {
          return [];
        }
      })(),
      createdAt: r.created_at
    }));
  }
  getKundaliLeadById(id) {
    const r = this.db.prepare("SELECT * FROM kundali_leads WHERE id = ?").get(id);
    if (!r) return void 0;
    return {
      id: r.id,
      name: r.name,
      gender: r.gender,
      dob: r.dob,
      tob: r.tob,
      place: r.place,
      lat: r.lat,
      lon: r.lon,
      ayanamsa: r.ayanamsa,
      lagnaName: r.lagna_name,
      lagnaIndex: r.lagna_index,
      lagnaDeg: r.lagna_deg,
      moonName: r.moon_name,
      sunName: r.sun_name,
      nakshatra: r.nakshatra,
      pada: r.pada,
      mulank: r.mulank,
      bhagyank: r.bhagyank,
      phone: r.phone || void 0,
      email: r.email || void 0,
      planets: (() => {
        try {
          return JSON.parse(r.planets_json || "[]");
        } catch {
          return [];
        }
      })(),
      createdAt: r.created_at
    };
  }
}
export {
  StoreDatabase
};
