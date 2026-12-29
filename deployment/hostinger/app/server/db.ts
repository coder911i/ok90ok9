import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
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
  INITIAL_WHY_CHOOSE_US,
} from '../src/data/seedData.ts';
import type {
  Address,
  AnnouncementItem,
  AuditLogEntry,
  CartItem,
  CategoryConfig,
  ConsultantProfile,
  ConsultationBooking,
  ConsultationService,
  ConsultationSlot,
  ContactSubmission,
  CustomerRecord,
  FaqItem,
  HeroConfig,
  InHouseSale,
  InventoryLedgerEntry,
  JournalArticle,
  NewsletterSubscriber,
  Order,
  OutsourcedSale,
  PartnerPayout,
  PaymentLogEntry,
  PaymentMethod,
  Product,
  ProductOnDemandRequest,
  PromoCoupon,
  PromotionalPopupConfig,
  RefundRecord,
  ReviewModerationItem,
  SalesPartner,
  ScheduledBanner,
  SeoConfigEntry,
  ShippingRule,
  StudioSettings,
  SupportTicket,
  UserProfile,
  WhatsAppConfig,
  WhyChooseUsPoint,
} from '../src/types/store.ts';
import { computeOrderPricing } from './utils/pricing.ts';

export interface StoreSnapshot {
  products: Product[];
  categories: CategoryConfig[];
  hero: HeroConfig;
  banners: ScheduledBanner[];
  announcements: AnnouncementItem[];
  whyChooseUs: WhyChooseUsPoint[];
  whatsapp: WhatsAppConfig;
  faqs: FaqItem[];
  shippingRules: ShippingRule;
  seoConfigs: SeoConfigEntry[];
  settings: StudioSettings;
  promoPopup: PromotionalPopupConfig;
  coupons: PromoCoupon[];
  orders: Order[];
  paymentLog: PaymentLogEntry[];
  refunds: RefundRecord[];
  customers: CustomerRecord[];
  reviews: ReviewModerationItem[];
  consultationServices: ConsultationService[];
  consultants: ConsultantProfile[];
  consultationSlots: ConsultationSlot[];
  blockedDates: string[];
  consultations: ConsultationBooking[];
  podRequests: ProductOnDemandRequest[];
  tickets: SupportTicket[];
  contacts: ContactSubmission[];
  newsletter: NewsletterSubscriber[];
  articles: JournalArticle[];
  auditLog: AuditLogEntry[];
  inventoryLedger: InventoryLedgerEntry[];
  inHouseSales?: InHouseSale[];
  salesPartners?: SalesPartner[];
  outsourcedSales?: OutsourcedSale[];
  partnerPayouts?: PartnerPayout[];
}

export class StoreDatabase {
  public db: DatabaseSync;
  public dbPath: string;

  constructor(dbPath?: string) {
    const defaultDbPath = process.env.VERCEL
      ? path.join('/tmp', 'als-store.db')
      : path.join(process.cwd(), 'data', 'store.db');
    this.dbPath = dbPath || process.env.SQLITE_DB_PATH || defaultDbPath;
    const resolved = this.dbPath;
    if (resolved !== ':memory:') {
      fs.mkdirSync(path.dirname(resolved), { recursive: true });
    }
    this.db = new DatabaseSync(resolved);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    this.initSchema();
    this.seedIfEmpty();
    this.sanitizeLegacyCopy();
  }

  public reopen(restoreFrom?: string, dbPath?: string): void {
    try {
      this.db.close();
    } catch {}
    const target = dbPath || this.dbPath;
    if (restoreFrom) {
      fs.copyFileSync(restoreFrom, target);
      for (const sidecar of [`${target}-wal`, `${target}-shm`]) {
        try { fs.unlinkSync(sidecar); } catch {}
      }
      this.dbPath = target;
    } else if (dbPath) {
      this.dbPath = dbPath;
    }
    if (this.dbPath !== ':memory:') {
      fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    this.initSchema();
    this.seedIfEmpty();
    this.sanitizeLegacyCopy();
  }

  private sanitizeLegacyCopy(): void {
    const cleanText = (input: string): string =>
      input
        .replace(/\s*\(ASTROVIDYA(?:\s+Enterprises)?\)/gi, '')
        .replace(/\bASTROVIDYA\b\s*[—·|-]?\s*/gi, '')
        .replace(/ISO\s*9001\s*Lab\s*Certified\s*[·|•-]?\s*/gi, '')
        .replace(/ISO\s*9001\s*Certified\s*/gi, '')
        .replace(/ISO\s*9001\s*lab\s*card/gi, 'verification card')
        .replace(/ISO\s*9001\s*lab\s*certificates?/gi, 'product verification details')
        .replace(/ISO\s*9001\s*/gi, '')
        .replace(/Complimentary\s+Prana\s+Pratishtha\s+consecration/gi, 'Free traditional blessing & consecration (optional)')
        .replace(/complimentary\s+traditional\s+Prana\s+Pratishtha\s+consecration/gi, 'free optional traditional blessing')
        .replace(/Complimentary\s+/gi, 'Free ')
        .replace(/\s{2,}/g, ' ')
        .replace(/^[·|—\s-]+/, '')
        .trim();

    const sanitizeValue = (val: unknown): unknown => {
      if (typeof val === 'string') return cleanText(val);
      if (Array.isArray(val)) return val.map(sanitizeValue);
      if (val && typeof val === 'object') {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
          out[k] = sanitizeValue(v);
        }
        return out;
      }
      return val;
    };

    const keysToClean = ['hero', 'announcements', 'banners', 'faqs', 'studio_settings', 'consultants', 'seo_configs'];
    for (const key of keysToClean) {
      const current = this.getKv<unknown>(key, null);
      if (!current) continue;
      const rawBefore = JSON.stringify(current);
      if (
        key !== 'hero' &&
        key !== 'announcements' &&
        !/astrovidya|iso\s*9001|complimentary\s+prana|lab\s*certified/i.test(rawBefore)
      ) {
        continue;
      }
      const cleaned = sanitizeValue(current);
      if (key === 'hero' && cleaned && typeof cleaned === 'object') {
        const h = cleaned as Record<string, unknown>;
        const head = String(h.headline || '');
        const bad = String(h.badge || '');
        if (
          /Authentic Vedic Artifacts|Authentic Rudraksh|शुद्ध वैदिक संग्रह|मुजफ्फरनगर/i.test(head + ' ' + bad + ' ' + String(h.description || ''))
        ) {
          h.badge = 'Lahiri Ayanamsa · Pure Nepal-Sourced Rudraksha';
          h.headline = 'Pure Nepal-Sourced Rudraksha & Spiritual Gear';
          h.description =
            'Authentic Rudraksha beads sourced directly from Nepal, natural gemstones, and traditional pooja gear — transparent pricing, GST billing, and insured pan-India delivery.';
          h.primaryCtaLabel = 'Shop All Products';
          h.secondaryCtaLabel = 'Free Kundali Maker';
          h.show3D = false;
        }
      }
      if (key === 'announcements' && Array.isArray(cleaned)) {
        for (const item of cleaned) {
          if (item && typeof item === 'object') {
            const ann = item as Record<string, unknown>;
            if (/निःशुल्क जन्म कुंडली|कुंडली बनाएं/i.test(String(ann.text || '') + ' ' + String(ann.linkLabel || ''))) {
              ann.text = 'Free Kundali Maker (Lahiri Ayanamsa) is live · Free pan-India shipping on eligible orders.';
              ann.linkLabel = 'Generate Kundali';
            }
          }
        }
      }
      this.setKv(key, cleaned);
    }
  }

  public isLegacyDemoArticle(a: JournalArticle): boolean {
    if (/^art-[1-4]$/.test(a.id) && !a.imageUrl) return true;
    if (/sacred\s+space\s+care\s+rituals|iso\s*9001\s*lab\s*certificate/i.test(a.title || '')) return true;
    return false;
  }

  public isLegacyDemoReview(r: ReviewModerationItem): boolean {
    return /^rev-[1-4]$/.test(r.id);
  }

  private initSchema(): void {
    this.db.exec(`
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
    `);

    this.db
      .prepare(
        `INSERT OR IGNORE INTO schema_migrations (version, description, applied_at)
         VALUES (?, ?, ?)`
      )
      .run('2026.12.21-001', 'Baseline schema with hot-path indexes and migration tracking', new Date().toISOString());
  }

  public healthCheck(): { ok: boolean; schemaVersion: string; tableCount: number } {
    try {
      const ping = this.db.prepare('SELECT 1 AS ok').get() as { ok?: number } | undefined;
      const mig = this.db
        .prepare('SELECT version FROM schema_migrations ORDER BY applied_at DESC LIMIT 1')
        .get() as { version?: string } | undefined;
      const tables = this.db
        .prepare("SELECT COUNT(*) AS cnt FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
        .get() as { cnt?: number } | undefined;
      return {
        ok: ping?.ok === 1,
        schemaVersion: mig?.version || 'untracked',
        tableCount: Number(tables?.cnt || 0),
      };
    } catch {
      return { ok: false, schemaVersion: 'error', tableCount: 0 };
    }
  }

  public getKv<T>(name: string, fallback: T): T {
    const row = this.db
      .prepare('SELECT data_json FROM kv_collections WHERE collection_name = ?')
      .get(name) as { data_json?: string } | undefined;
    if (!row?.data_json) return fallback;
    try {
      return JSON.parse(row.data_json) as T;
    } catch {
      return fallback;
    }
  }

  public setKv<T>(name: string, value: T): void {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO kv_collections (collection_name, data_json, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(collection_name) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`
      )
      .run(name, JSON.stringify(value), now);
  }

  private seedIfEmpty(): void {
    const configExists = this.getKv<unknown>('categories', null) !== null;
    const now = new Date().toISOString();

    if (!configExists) {
      this.setKv('categories', INITIAL_CATEGORIES);
      this.setKv('hero', INITIAL_HERO_CONFIG);
      this.setKv('banners', INITIAL_BANNERS);
      this.setKv('announcements', INITIAL_ANNOUNCEMENTS);
      this.setKv('why_choose_us', INITIAL_WHY_CHOOSE_US);
      this.setKv('whatsapp', INITIAL_WHATSAPP_CONFIG);
      this.setKv('faqs', INITIAL_FAQ_ITEMS);
      this.setKv('shipping_rules', INITIAL_SHIPPING_RULE);
      this.setKv('seo_configs', INITIAL_SEO_CONFIGS);
      this.setKv('studio_settings', {
        ...INITIAL_SETTINGS,
        businessLegalName: process.env.INVOICE_SELLER_LEGAL_NAME || INITIAL_SETTINGS.businessLegalName,
        dispatchAddress: process.env.INVOICE_SELLER_ADDRESS || INITIAL_SETTINGS.dispatchAddress,
        gstin: process.env.INVOICE_SELLER_GSTIN || '',
      });
      this.setKv('promo_popup', INITIAL_PROMOTIONAL_POPUP);
      this.setKv('consultation_services', INITIAL_CONSULTATION_SERVICES);
      this.setKv('consultants', INITIAL_CONSULTANTS);
      this.setKv('consultation_slots', INITIAL_CONSULTATION_SLOTS);
      this.setKv('blocked_dates', []);
    }

    // Never seed fake/demo business records in production unless explicitly opted in for staging
    const allowDemoSeed = process.env.NODE_ENV !== 'production' || process.env.ALLOW_DEMO_SEED === 'true';
    if (!allowDemoSeed) return;

    const countRow = this.db.prepare('SELECT COUNT(*) as cnt FROM products').get() as { cnt: number };
    if (countRow.cnt > 0) return;

    const insertProd = this.db.prepare(
      'INSERT INTO products (id, sku, category, publish_status, price, stock, data_json, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    const insertLedger = this.db.prepare(
      'INSERT INTO inventory_ledger (id, product_id, variant_id, sku, product_name, delta, previous_stock, new_stock, reason, actor, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const p of INITIAL_PRODUCTS) {
      const flagged: Product = { ...p, isDemo: true };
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
        'Initial Studio Catalogue Seed',
        'System',
        now
      );
    }

    const insertCoupon = this.db.prepare('INSERT INTO coupons (code, active, data_json) VALUES (?, ?, ?)');
    for (const c of INITIAL_COUPONS) {
      insertCoupon.run(c.code.toUpperCase(), c.active ? 1 : 0, JSON.stringify(c));
    }

    const insertOrder = this.db.prepare(
      'INSERT INTO orders (id, idempotency_key, customer_email, customer_phone, status, payment_status, payment_method, amount, created_at, data_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (let i = 0; i < INITIAL_ORDERS.length; i++) {
      const o = INITIAL_ORDERS[i];
      const createdAt = o.createdAt || new Date(Date.now() - (i + 1) * 86400000).toISOString();
      const enriched: Order = {
        ...o,
        originalShippingFare: o.originalShippingFare ?? o.shippingFee,
        createdAt,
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
      'INSERT INTO payment_logs (id, order_id, gateway_ref, status, amount, method, customer_name, timestamp, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const pl of INITIAL_PAYMENT_LOG) {
      insertPay.run(pl.id, pl.orderId, pl.gatewayRef, pl.status, pl.amount, pl.method, pl.customerName, pl.timestamp, now);
    }

    const insertRefund = this.db.prepare(
      'INSERT INTO refunds (id, order_id, item, amount, type, status, expected_timeline, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const rf of INITIAL_REFUNDS) {
      insertRefund.run(rf.id, rf.orderId, rf.item, rf.amount, rf.type, rf.status, rf.expectedTimeline, now);
    }

    const insertCust = this.db.prepare('INSERT INTO customers (id, email, phone, data_json) VALUES (?, ?, ?, ?)');
    for (const cu of INITIAL_CUSTOMERS) {
      insertCust.run(cu.id, cu.email, cu.phone, JSON.stringify(cu));
    }

    const insertRev = this.db.prepare('INSERT INTO reviews (id, product_id, status, data_json) VALUES (?, ?, ?, ?)');
    for (const rv of INITIAL_REVIEWS) {
      insertRev.run(rv.id, rv.productId, rv.status, JSON.stringify(rv));
    }

    const insertPod = this.db.prepare('INSERT INTO pod_requests (id, status, created_at, data_json) VALUES (?, ?, ?, ?)');
    for (const pod of INITIAL_POD_REQUESTS) {
      insertPod.run(pod.id, pod.status, now, JSON.stringify(pod));
    }

    const insertArt = this.db.prepare('INSERT INTO articles (id, slug, status, data_json) VALUES (?, ?, ?, ?)');
    for (const art of INITIAL_ARTICLES) {
      insertArt.run(art.id, art.slug, art.status, JSON.stringify(art));
    }

    const insertAudit = this.db.prepare(
      'INSERT INTO audit_logs (id, timestamp, actor, action, created_at) VALUES (?, ?, ?, ?, ?)'
    );
    for (const a of INITIAL_AUDIT_LOG) {
      insertAudit.run(a.id, a.timestamp, a.actor || 'Studio', a.action, now);
    }
  }

  public addAuditLog(action: string, actor = 'Studio Admin'): AuditLogEntry {
    const entry: AuditLogEntry = {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false }) + ` IST · ${actor}`,
      actor,
      action,
    };
    this.db
      .prepare('INSERT INTO audit_logs (id, timestamp, actor, action, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(entry.id, entry.timestamp, actor, action, new Date().toISOString());
    return entry;
  }

  public getProducts(): Product[] {
    const rows = this.db.prepare('SELECT data_json FROM products ORDER BY rowid ASC').all() as { data_json: string }[];
    return rows.map((r) => JSON.parse(r.data_json) as Product);
  }

  public isLegacyDemoProduct(p: Product): boolean {
    if (p.isDemo === true) return true;
    const legacySeedIds = new Set(INITIAL_PRODUCTS.map((x) => x.id));
    return p.isDemo !== false && legacySeedIds.has(p.id);
  }

  public getPublicProducts(): Product[] {
    const all = this.getProducts().filter((p) => p.publishStatus === 'published');
    const genuine = all.filter((p) => !this.isLegacyDemoProduct(p));
    if (process.env.NODE_ENV === 'production') {
      return genuine;
    }
    return genuine.length > 0 ? genuine : all;
  }

  public getProductById(id: string): Product | null {
    const row = this.db.prepare('SELECT data_json FROM products WHERE id = ?').get(id) as { data_json?: string } | undefined;
    return row?.data_json ? (JSON.parse(row.data_json) as Product) : null;
  }

  public upsertProduct(product: Product): Product {
    const now = new Date().toISOString();
    const totalStock =
      product.variants && product.variants.length > 0
        ? product.variants.reduce((s, v) => s + Math.max(0, v.stock), 0)
        : Math.max(0, product.stock);
    const normalized: Product = {
      ...product,
      stock: totalStock,
      stockStatus:
        totalStock === 0
          ? 'out_of_stock'
          : totalStock <= (product.lowStockThreshold ?? 5)
          ? 'limited_stock'
          : 'in_stock',
    };
    this.db
      .prepare(
        `INSERT INTO products (id, sku, category, publish_status, price, stock, data_json, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET sku = excluded.sku, category = excluded.category, publish_status = excluded.publish_status, price = excluded.price, stock = excluded.stock, data_json = excluded.data_json, updated_at = excluded.updated_at`
      )
      .run(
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

  public deleteProduct(id: string): void {
    this.db.prepare('DELETE FROM products WHERE id = ?').run(id);
  }

  public recordInventoryLedger(entry: Omit<InventoryLedgerEntry, 'id' | 'createdAt'>): InventoryLedgerEntry {
    const full: InventoryLedgerEntry = {
      ...entry,
      id: `led-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
      createdAt: new Date().toISOString(),
    };
    this.db
      .prepare(
        'INSERT INTO inventory_ledger (id, product_id, variant_id, sku, product_name, delta, previous_stock, new_stock, reason, actor, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      )
      .run(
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

  public getInventoryLedger(limit = 60): InventoryLedgerEntry[] {
    const rows = this.db
      .prepare('SELECT * FROM inventory_ledger ORDER BY created_at DESC LIMIT ?')
      .all(limit) as Array<{
      id: string;
      product_id: string;
      variant_id: string | null;
      sku: string;
      product_name: string;
      delta: number;
      previous_stock: number;
      new_stock: number;
      reason: string;
      actor: string;
      created_at: string;
    }>;
    return rows.map((r) => ({
      id: r.id,
      productId: r.product_id,
      variantId: r.variant_id ?? undefined,
      sku: r.sku,
      productName: r.product_name,
      delta: r.delta,
      previousStock: r.previous_stock,
      newStock: r.new_stock,
      reason: r.reason,
      actor: r.actor,
      createdAt: r.created_at,
    }));
  }

  public getCoupons(): PromoCoupon[] {
    const rows = this.db.prepare('SELECT data_json FROM coupons ORDER BY rowid DESC').all() as { data_json: string }[];
    return rows.map((r) => JSON.parse(r.data_json) as PromoCoupon);
  }

  public upsertCoupon(coupon: PromoCoupon): PromoCoupon {
    const clean: PromoCoupon = { ...coupon, code: coupon.code.trim().toUpperCase() };
    this.db
      .prepare(
        `INSERT INTO coupons (code, active, data_json)
         VALUES (?, ?, ?)
         ON CONFLICT(code) DO UPDATE SET active = excluded.active, data_json = excluded.data_json`
      )
      .run(clean.code, clean.active ? 1 : 0, JSON.stringify(clean));
    return clean;
  }

  public deleteCoupon(code: string): void {
    this.db.prepare('DELETE FROM coupons WHERE code = ?').run(code.trim().toUpperCase());
  }

  public getOrders(): Order[] {
    const rows = this.db.prepare('SELECT data_json FROM orders ORDER BY created_at DESC').all() as { data_json: string }[];
    return rows.map((r) => JSON.parse(r.data_json) as Order);
  }

  public getOrderById(id: string): Order | null {
    const row = this.db.prepare('SELECT data_json FROM orders WHERE id = ?').get(id) as { data_json?: string } | undefined;
    return row?.data_json ? (JSON.parse(row.data_json) as Order) : null;
  }

  public getOrderByIdempotencyKey(key: string): Order | null {
    const row = this.db
      .prepare('SELECT data_json FROM orders WHERE idempotency_key = ?')
      .get(key) as { data_json?: string } | undefined;
    return row?.data_json ? (JSON.parse(row.data_json) as Order) : null;
  }

  public saveOrder(order: Order): Order {
    const createdAt = order.createdAt || new Date().toISOString();
    const withTs = { ...order, createdAt };
    this.db
      .prepare(
        `INSERT INTO orders (id, idempotency_key, customer_email, customer_phone, status, payment_status, payment_method, amount, created_at, data_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET status = excluded.status, payment_status = excluded.payment_status, payment_method = excluded.payment_method, amount = excluded.amount, data_json = excluded.data_json`
      )
      .run(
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

  public createOrderTransactional(params: {
    idempotencyKey?: string;
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    address: Address;
    items: CartItem[];
    couponCode?: string;
    applyFirstSignInDiscount: boolean;
    originalShippingFare: number;
    paymentMethod: PaymentMethod;
    simulatePaymentFailure?: boolean;
    courierName: string;
    linkedPodId?: string;
  }): { order: Order; duplicate: boolean } {
    if (params.idempotencyKey) {
      const existing = this.getOrderByIdempotencyKey(params.idempotencyKey);
      if (existing) {
        return { order: existing, duplicate: true };
      }
    }

    const products = this.getProducts();
    const coupons = this.getCoupons();
    const rules = this.getKv<ShippingRule>('shipping_rules', INITIAL_SHIPPING_RULE);
    const settings = this.getKv<StudioSettings>('studio_settings', INITIAL_SETTINGS);
    const existingOrders = this.getOrders();

    // Check stock strictly before deducting (unless gateway intentionally fails immediately)
    const shouldDeduct = !params.simulatePaymentFailure;
    if (shouldDeduct) {
      for (const item of params.items) {
        const prod = products.find((p) => p.id === item.productId);
        if (!prod) throw new Error(`Product ${item.productId} not found.`);
        const variant = item.variantId
          ? prod.variants.find((v) => v.id === item.variantId || v.sku === item.sku)
          : prod.variants.find((v) => v.sku === item.sku);
        const available = variant ? variant.stock : prod.stock;
        if (available < item.quantity) {
          throw new Error(`Insufficient stock for ${prod.name} (${item.variantLabel}). Only ${available} available.`);
        }
      }
    }

    const isFirstOrder = !existingOrders.some(
      (o) =>
        o.status !== 'Cancelled' &&
        (o.customerPhone === params.customerPhone || o.customerEmail.toLowerCase() === params.customerEmail.toLowerCase())
    );

    const pricing = computeOrderPricing({
      items: params.items,
      products,
      coupons,
      couponCode: params.couponCode,
      applyFirstSignInDiscount: params.applyFirstSignInDiscount,
      isFirstOrderCustomer: isFirstOrder,
      originalShippingFare: params.originalShippingFare,
      paymentMethod: params.paymentMethod,
      rules,
      settings,
      stateCode: params.address.stateCode || '09',
    });

    const firstProd = products.find((p) => p.id === params.items[0]?.productId) ?? products[0];
    const orderId = `#ALS-${Math.floor(1000 + Math.random() * 8999)}-${Date.now().toString().slice(-3)}`;
    const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    const txnId = `${params.paymentMethod.toUpperCase()}-${Date.now().toString().slice(-6)}`;
    const placedDate = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    const isProd = process.env.NODE_ENV === 'production';
    const paymentStatus: Order['paymentStatus'] = params.simulatePaymentFailure
      ? 'Failed'
      : params.paymentMethod === 'COD'
      ? 'Pending COD'
      : isProd
      ? 'Pending Payment'
      : 'Paid';

    const order: Order = {
      id: orderId,
      idempotencyKey: params.idempotencyKey,
      linkedPodId: params.linkedPodId,
      placedDate,
      createdAt: new Date().toISOString(),
      customerName: params.customerName,
      customerPhone: params.customerPhone,
      customerEmail: params.customerEmail,
      destination: `${params.address.city}, ${params.address.state}`,
      pincode: params.address.pincode,
      shippingAddressText: `${params.address.street}, ${params.address.city}, ${params.address.state} ${params.address.pincode}`,
      billingAddressText: `${params.address.street}, ${params.address.city}, ${params.address.state} ${params.address.pincode}`,
      productId: firstProd?.id ?? '',
      productName:
        params.items.length > 1
          ? `${firstProd?.name ?? 'Custom Artifact'} + ${params.items.length - 1} more`
          : firstProd?.name ?? params.items[0]?.variantLabel ?? 'Studio Order',
      subtitle: params.items.map((i) => `${i.variantLabel} (x${i.quantity})`).join(', '),
      items: params.items.map((ci) => {
        const p = products.find((x) => x.id === ci.productId);
        return {
          productId: ci.productId,
          sku: ci.sku,
          name: p?.name ?? ci.variantLabel,
          variantLabel: `${ci.variantLabel}${ci.customBraceletInches ? ` (${ci.customBraceletInches})` : ''}`,
          quantity: ci.quantity,
          unitPrice: ci.unitPrice + (ci.customSizeCharge ?? 0),
          unitMrp: ci.unitMrp,
          customNotes: ci.energizeRequested ? 'Optional traditional blessing requested' : undefined,
          imageKey: ci.imageKey,
        };
      }),
      quantity: params.items.reduce((s, i) => s + i.quantity, 0),
      labCert: firstProd?.certNumber ? `${firstProd.certNumber} (${firstProd.labStandard})` : 'Studio Authenticity Verified',
      courierName: params.courierName || 'Shiprocket Surface',
      awb: params.simulatePaymentFailure ? 'Payment Hold' : 'Awaiting Pickup Assignment',
      subtotal: pricing.subtotal,
      couponCode: pricing.couponDiscount > 0 ? params.couponCode?.trim().toUpperCase() : undefined,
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
      status: params.simulatePaymentFailure || paymentStatus === 'Pending Payment' ? 'Order Placed' : 'Order Confirmed',
      emailLogs: [
        {
          id: `log-${Date.now()}`,
          subject: params.simulatePaymentFailure
            ? 'Payment Failed — Retry Link Issued'
            : 'Order Confirmed & GST Tax Invoice Ready',
          channel: 'Email',
          status: 'Sent',
          timestamp: `${placedDate} ${nowTime}`,
        },
      ],
      timeline: [
        { stage: 'Order Placed', time: `${placedDate}, ${nowTime}`, done: true },
        { stage: 'Order Confirmed', time: params.simulatePaymentFailure ? 'Awaiting Payment' : `${placedDate}, ${nowTime}`, done: !params.simulatePaymentFailure },
        { stage: 'Processing', time: 'Pending Lab QC', done: false },
        { stage: 'Shipped', time: 'Awaiting AWB', done: false },
        { stage: 'Delivered', time: 'Scheduled', done: false },
      ],
      imageKey: params.items[0]?.imageKey ?? 'rudraksha',
    };

    this.db.exec('BEGIN IMMEDIATE');
    try {
      this.saveOrder(order);

      this.db
        .prepare(
          'INSERT INTO payment_logs (id, order_id, gateway_ref, status, amount, method, customer_name, timestamp, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )
        .run(
          `pay-${Date.now()}`,
          order.id,
          txnId,
          params.simulatePaymentFailure ? 'Failed' : params.paymentMethod === 'COD' ? 'COD Pending' : 'Captured',
          order.amount,
          params.paymentMethod,
          params.customerName,
          `${placedDate} · ${nowTime}`,
          new Date().toISOString()
        );

      if (shouldDeduct) {
        for (const item of params.items) {
          const prod = this.getProductById(item.productId);
          if (!prod) continue;
          const prevStock = prod.stock;
          const updatedVariants = prod.variants.map((v) => {
            if (v.id === item.variantId || v.sku === item.sku) {
              const ns = Math.max(0, v.stock - item.quantity);
              return { ...v, stock: ns, available: ns > 0 };
            }
            return v;
          });
          const nextProdStock =
            updatedVariants.length > 0
              ? updatedVariants.reduce((s, v) => s + v.stock, 0)
              : Math.max(0, prod.stock - item.quantity);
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
            actor: 'Checkout',
          });
        }

        if (order.couponCode) {
          const coupon = coupons.find((c) => c.code.toUpperCase() === order.couponCode);
          if (coupon) {
            this.upsertCoupon({ ...coupon, redemptions: coupon.redemptions + 1 });
          }
        }
      }

      this.addAuditLog(`Created order ${order.id} (${order.paymentStatus}, ₹${order.amount})`, 'Checkout');
      this.db.exec('COMMIT');
      return { order, duplicate: false };
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  public cancelOrderTransactional(orderId: string, reason = 'Cancelled'): Order | null {
    const order = this.getOrderById(orderId);
    if (!order) return null;
    if (order.status === 'Cancelled') return order;

    const wasDeducted = order.paymentStatus !== 'Failed';
    this.db.exec('BEGIN IMMEDIATE');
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
          const nextStock =
            updatedVariants.length > 0
              ? updatedVariants.reduce((s, v) => s + v.stock, 0)
              : prevStock + item.quantity;
          this.upsertProduct({ ...prod, stock: nextStock, variants: updatedVariants });
          this.recordInventoryLedger({
            productId: prod.id,
            sku: item.sku,
            productName: prod.name,
            delta: item.quantity,
            previousStock: prevStock,
            newStock: nextStock,
            reason: `Cancelled ${order.id}: ${reason}`,
            actor: 'Cancellation',
          });
        }
      }

      const updated: Order = {
        ...order,
        status: 'Cancelled',
        returnRequest: {
          type: 'Cancellation',
          reason,
          requestedAt: new Date().toLocaleDateString('en-IN'),
          adminStatus: 'Approved · Refunded',
        },
        timeline: [...order.timeline, { stage: 'Cancelled', time: 'Stock Restored', done: true }],
      };
      this.saveOrder(updated);
      this.addAuditLog(`Cancelled ${orderId} and restored SKU variant stock`, 'Orders');
      this.db.exec('COMMIT');
      return updated;
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  public retryOrderPaymentTransactional(orderId: string, method: PaymentMethod): Order | null {
    const order = this.getOrderById(orderId);
    if (!order) return null;
    if (order.paymentStatus !== 'Failed') return order;
    if (process.env.NODE_ENV === 'production' && method !== 'COD') {
      throw new Error('Online payment retries must be completed through the payment gateway (PayU or Razorpay).');
    }

    this.db.exec('BEGIN IMMEDIATE');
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
        const nextStock =
          updatedVariants.length > 0
            ? updatedVariants.reduce((s, v) => s + v.stock, 0)
            : Math.max(0, prod.stock - item.quantity);
        this.upsertProduct({ ...prod, stock: nextStock, variants: updatedVariants });
        this.recordInventoryLedger({
          productId: prod.id,
          sku: item.sku,
          productName: prod.name,
          delta: -item.quantity,
          previousStock: prevStock,
          newStock: nextStock,
          reason: `Payment Retry Confirmed ${order.id}`,
          actor: 'Payments',
        });
      }

      if (order.couponCode) {
        const coupons = this.getCoupons();
        const c = coupons.find((x) => x.code.toUpperCase() === order.couponCode?.toUpperCase());
        if (c) this.upsertCoupon({ ...c, redemptions: c.redemptions + 1 });
      }

      const txnId = `${method.toUpperCase()}-RETRY-${Date.now().toString().slice(-5)}`;
      const updated: Order = {
        ...order,
        paymentMethod: method,
        paymentStatus: method === 'COD' ? 'Pending COD' : 'Paid',
        status: 'Order Confirmed',
        transactionId: txnId,
        awb: 'Awaiting Pickup Assignment',
        timeline: order.timeline.map((t) => (t.stage === 'Order Confirmed' ? { ...t, time: 'Retry Verified', done: true } : t)),
      };
      this.saveOrder(updated);

      this.db
        .prepare(
          'INSERT INTO payment_logs (id, order_id, gateway_ref, status, amount, method, customer_name, timestamp, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )
        .run(
          `pay-${Date.now()}`,
          updated.id,
          txnId,
          method === 'COD' ? 'COD Pending' : 'Captured',
          updated.amount,
          method,
          updated.customerName,
          new Date().toLocaleString('en-IN'),
          new Date().toISOString()
        );

      this.addAuditLog(`Verified retry payment for ${order.id} (${method}) & deducted stock`, 'Payments');
      this.db.exec('COMMIT');
      return updated;
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  public getFullSnapshot(): StoreSnapshot {
    const payRows = this.db
      .prepare('SELECT * FROM payment_logs ORDER BY created_at DESC')
      .all() as Array<{
      id: string;
      order_id: string;
      gateway_ref: string;
      status: PaymentLogEntry['status'];
      amount: number;
      method: PaymentMethod;
      customer_name: string;
      timestamp: string;
    }>;

    const refundRows = this.db.prepare('SELECT * FROM refunds ORDER BY created_at DESC').all() as Array<{
      id: string;
      order_id: string;
      item: string;
      amount: number;
      type: 'Full' | 'Partial';
      status: string;
      expected_timeline: string;
    }>;

    const parseCol = <T>(table: string, orderBy = 'rowid DESC'): T[] =>
      (this.db.prepare(`SELECT data_json FROM ${table} ORDER BY ${orderBy}`).all() as { data_json: string }[]).map(
        (r) => JSON.parse(r.data_json) as T
      );

    const auditRows = this.db
      .prepare('SELECT id, timestamp, actor, action FROM audit_logs ORDER BY rowid DESC LIMIT 80')
      .all() as unknown as AuditLogEntry[];

    return {
      products: this.getProducts(),
      categories: this.getKv('categories', INITIAL_CATEGORIES),
      hero: this.getKv('hero', INITIAL_HERO_CONFIG),
      banners: this.getKv('banners', INITIAL_BANNERS),
      announcements: this.getKv('announcements', INITIAL_ANNOUNCEMENTS),
      whyChooseUs: this.getKv('why_choose_us', INITIAL_WHY_CHOOSE_US),
      whatsapp: this.getKv('whatsapp', INITIAL_WHATSAPP_CONFIG),
      faqs: this.getKv('faqs', INITIAL_FAQ_ITEMS),
      shippingRules: this.getKv('shipping_rules', INITIAL_SHIPPING_RULE),
      seoConfigs: this.getKv('seo_configs', INITIAL_SEO_CONFIGS),
      settings: this.getKv('studio_settings', INITIAL_SETTINGS),
      promoPopup: this.getKv('promo_popup', INITIAL_PROMOTIONAL_POPUP),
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
        timestamp: p.timestamp,
      })),
      refunds: refundRows.map((r) => ({
        id: r.id,
        orderId: r.order_id,
        item: r.item,
        amount: r.amount,
        type: r.type,
        status: r.status,
        expectedTimeline: r.expected_timeline,
      })),
      customers: parseCol<CustomerRecord>('customers'),
      reviews: parseCol<ReviewModerationItem>('reviews'),
      consultationServices: this.getKv('consultation_services', INITIAL_CONSULTATION_SERVICES),
      consultants: this.getKv('consultants', INITIAL_CONSULTANTS),
      consultationSlots: this.getKv('consultation_slots', INITIAL_CONSULTATION_SLOTS),
      blockedDates: this.getKv('blocked_dates', []),
      consultations: parseCol<ConsultationBooking>('consultations'),
      podRequests: parseCol<ProductOnDemandRequest>('pod_requests'),
      tickets: parseCol<SupportTicket>('support_tickets'),
      contacts: parseCol<ContactSubmission>('contact_submissions'),
      newsletter: parseCol<NewsletterSubscriber>('newsletter_subscribers'),
      articles: parseCol<JournalArticle>('articles', 'rowid ASC'),
      auditLog: auditRows,
      inventoryLedger: this.getInventoryLedger(80),
      inHouseSales: this.getInHouseSales(),
      salesPartners: this.getSalesPartners(),
      outsourcedSales: this.getOutsourcedSales(),
      partnerPayouts: this.getPartnerPayouts(),
    };
  }

  public getInHouseSales(): InHouseSale[] {
    const rows = this.db
      .prepare('SELECT data_json FROM in_house_sales ORDER BY created_at DESC')
      .all() as { data_json: string }[];
    return rows.map((r) => JSON.parse(r.data_json) as InHouseSale);
  }

  public upsertInHouseSale(sale: InHouseSale): InHouseSale {
    this.db
      .prepare(
        `INSERT INTO in_house_sales (id, invoice_no, customer_email, payment_status, total_amount, created_at, data_json)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           invoice_no = excluded.invoice_no,
           customer_email = excluded.customer_email,
           payment_status = excluded.payment_status,
           total_amount = excluded.total_amount,
           data_json = excluded.data_json`
      )
      .run(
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

  public deleteInHouseSale(id: string): void {
    this.db.prepare('DELETE FROM in_house_sales WHERE id = ?').run(id);
  }

  public getSalesPartners(): SalesPartner[] {
    const rows = this.db
      .prepare('SELECT data_json FROM sales_partners ORDER BY rowid DESC')
      .all() as { data_json: string }[];
    return rows.map((r) => JSON.parse(r.data_json) as SalesPartner);
  }

  public upsertSalesPartner(partner: SalesPartner): SalesPartner {
    this.db
      .prepare(
        `INSERT INTO sales_partners (id, name, status, data_json)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           status = excluded.status,
           data_json = excluded.data_json`
      )
      .run(partner.id, partner.name, partner.status, JSON.stringify(partner));
    return partner;
  }

  public deleteSalesPartner(id: string): void {
    this.db.prepare('DELETE FROM sales_partners WHERE id = ?').run(id);
  }

  public getOutsourcedSales(): OutsourcedSale[] {
    const rows = this.db
      .prepare('SELECT data_json FROM outsourced_sales ORDER BY created_at DESC')
      .all() as { data_json: string }[];
    return rows.map((r) => JSON.parse(r.data_json) as OutsourcedSale);
  }

  public upsertOutsourcedSale(sale: OutsourcedSale): OutsourcedSale {
    this.db
      .prepare(
        `INSERT INTO outsourced_sales (id, partner_id, order_ref, settlement_status, commission_amount, created_at, data_json)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           partner_id = excluded.partner_id,
           order_ref = excluded.order_ref,
           settlement_status = excluded.settlement_status,
           commission_amount = excluded.commission_amount,
           data_json = excluded.data_json`
      )
      .run(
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

  public deleteOutsourcedSale(id: string): void {
    this.db.prepare('DELETE FROM outsourced_sales WHERE id = ?').run(id);
  }

  public getPartnerPayouts(): PartnerPayout[] {
    const rows = this.db
      .prepare('SELECT data_json FROM partner_payouts ORDER BY created_at DESC')
      .all() as { data_json: string }[];
    return rows.map((r) => JSON.parse(r.data_json) as PartnerPayout);
  }

  public createPartnerPayoutTransactional(payout: PartnerPayout): PartnerPayout {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      this.db
        .prepare(
          'INSERT INTO partner_payouts (id, partner_id, reference_no, amount, created_at, data_json) VALUES (?, ?, ?, ?, ?, ?)'
        )
        .run(
          payout.id,
          payout.partnerId,
          payout.referenceNo,
          payout.amount,
          payout.createdAt,
          JSON.stringify(payout)
        );
      if (payout.saleIds.length > 0) {
        for (const sid of payout.saleIds) {
          const row = this.db
            .prepare('SELECT data_json FROM outsourced_sales WHERE id = ?')
            .get(sid) as { data_json?: string } | undefined;
          if (row?.data_json) {
            const parsed = JSON.parse(row.data_json) as OutsourcedSale;
            if (parsed.partnerId === payout.partnerId) {
              this.upsertOutsourcedSale({
                ...parsed,
                settlementStatus: 'Settled',
                payoutId: payout.id,
              });
            }
          }
        }
      }
      this.addAuditLog(
        `Recorded partner payout ${payout.referenceNo} (${payout.partnerName}, ₹${payout.amount})`,
        payout.createdBy
      );
      this.db.exec('COMMIT');
      return payout;
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  public deleteArticle(id: string): void {
    this.db.prepare('DELETE FROM articles WHERE id = ?').run(id);
  }
}
