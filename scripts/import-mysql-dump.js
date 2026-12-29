#!/usr/bin/env node
/**
 * Reusable, idempotent MySQL phpMyAdmin dump -> SQLite (data/store.db) migration script.
 * Zero external dependencies — uses Node.js 22 built-in node:sqlite (DatabaseSync).
 *
 * Security invariants:
 * - NEVER imports refresh_tokens, raw bcrypt User passwords, or _prisma_migrations.
 * - NEVER prints customer emails, phones, addresses, password hashes, or tokens to stdout.
 * - Uses parameterized SQLite queries inside an explicit transaction.
 * - Safe to re-run repeatedly (idempotent: merges galleries/FAQs/records without duplicating).
 *
 * Usage:
 *   node scripts/import-mysql-dump.js --sql path/to/dump.sql --db data/store.db --dry-run
 *   node scripts/import-mysql-dump.js --sql path/to/dump.sql --db data/store.db
 */
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const CATEGORY_MAP = new Map([
  ["Pooja", "Pooja Essentials"],
  ["pooja", "Pooja Essentials"],
  ["pooja-essentials", "Pooja Essentials"],
  ["Perfumes", "Sacred Devotional Mist"],
  ["perfumes", "Sacred Devotional Mist"],
  ["Rudrakshas", "Rudraksh"],
  ["rudraksha", "Rudraksh"],
  ["Shankh Sea Shells", "Shankh & Sea Shells"],
  ["shankh", "Shankh & Sea Shells"],
  ["Tulsi", "Tulsi & Wood Malas"],
  ["tulsi", "Tulsi & Wood Malas"],
  ["Vastu Products", "Vastu Shashtra Products"],
  ["vastu", "Vastu Shashtra Products"],
  ["Shivling", "Shivling"],
  ["Shaligram", "Shaligram"],
  ["Crystals", "Crystals"],
  ["Gemstones", "Gemstones"],
  ["accessories", "Bracelets"]
]);

const SKIPPED_TABLES = [
  "refresh_tokens",
  "User",
  "_prisma_migrations",
  "phone_otps",
  "email_logs",
  "orders",
  "order_items",
  "order_item_options",
  "order_tracking",
  "payments",
  "consultants",
  "consultant_availability",
  "consultant_services",
  "consultation_bookings",
  "mobile_numerology_reports",
  "rudraksha_reports"
];

function parseArgs(argv) {
  const opts = {
    sqlPath: "",
    dbPath: path.join(process.cwd(), "data", "store.db"),
    assetBase: "https://astrologicalsolutions.astrologicalsolutions.in",
    dryRun: false,
    includeDrafts: false,
    includeInquiries: false,
    replaceAnnouncements: false,
    syncPrices: false,
    syncShipping: false
  };
  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--sql" && argv[i + 1]) opts.sqlPath = argv[++i];
    else if (arg === "--db" && argv[i + 1]) opts.dbPath = argv[++i];
    else if (arg === "--asset-base" && argv[i + 1] !== undefined) opts.assetBase = argv[++i].replace(/\/+$/, "");
    else if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--include-drafts") opts.includeDrafts = true;
    else if (arg === "--include-inquiries") opts.includeInquiries = true;
    else if (arg === "--replace-announcements") opts.replaceAnnouncements = true;
    else if (arg === "--sync-prices") opts.syncPrices = true;
    else if (arg === "--sync-shipping") opts.syncShipping = true;
    else if (arg === "--help" || arg === "-h") {
      console.log(
        "Usage: node scripts/import-mysql-dump.js --sql <dump.sql> [--db data/store.db] [--asset-base <url>] [--dry-run] [--include-drafts] [--include-inquiries] [--replace-announcements] [--sync-prices] [--sync-shipping]"
      );
      process.exit(0);
    } else if (!arg.startsWith("--") && !opts.sqlPath) {
      opts.sqlPath = arg;
    }
  }
  return opts;
}

/**
 * Parses all INSERT INTO `tableName` (...) VALUES (...), (...); statements from a MySQL/MariaDB dump.
 */
function parseInsertTuples(sql, tableName) {
  const rows = [];
  const escapedName = tableName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp("INSERT INTO `" + escapedName + "`\\s*\\(([^)]+)\\)\\s*VALUES\\s*", "g");
  let match;
  while ((match = re.exec(sql)) !== null) {
    const cols = match[1].split(",").map((c) => c.trim().replace(/^`|`$/g, ""));
    let i = re.lastIndex;
    while (i < sql.length) {
      while (i < sql.length && /[\s,]/.test(sql[i])) i++;
      if (sql[i] === ";") break;
      if (sql[i] !== "(") break;
      i++;
      const vals = [];
      while (i < sql.length) {
        while (i < sql.length && /\s/.test(sql[i])) i++;
        if (sql[i] === "'") {
          i++;
          let s = "";
          while (i < sql.length) {
            const ch = sql[i++];
            if (ch === "\\") {
              const next = sql[i++];
              if (next === "n") s += "\n";
              else if (next === "r") s += "\r";
              else if (next === "t") s += "\t";
              else if (next === "0") s += "\0";
              else s += next;
            } else if (ch === "'") {
              if (sql[i] === "'") {
                s += "'";
                i++;
              } else {
                break;
              }
            } else {
              s += ch;
            }
          }
          vals.push(s);
        } else {
          const start = i;
          while (i < sql.length && sql[i] !== "," && sql[i] !== ")") i++;
          const raw = sql.slice(start, i).trim();
          if (raw === "NULL" || raw === "null") vals.push(null);
          else if (/^-?\d+(\.\d+)?$/.test(raw)) vals.push(Number(raw));
          else vals.push(raw);
        }
        while (i < sql.length && /\s/.test(sql[i])) i++;
        if (sql[i] === ",") {
          i++;
          continue;
        }
        if (sql[i] === ")") {
          i++;
          break;
        }
      }
      const obj = {};
      for (let c = 0; c < cols.length; c++) {
        obj[cols[c]] = vals[c] ?? null;
      }
      rows.push(obj);
    }
  }
  return rows;
}

function normalizeUrl(rawUrl, assetBase) {
  const url = String(rawUrl || "").trim();
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("/uploads/") && assetBase) return `${assetBase}${url}`;
  return url;
}

function normalizeDateIso(mysqlDate) {
  if (!mysqlDate) return undefined;
  const s = String(mysqlDate).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  return undefined;
}

function formatIndianDate(mysqlDate) {
  if (!mysqlDate) return new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const parsed = new Date(String(mysqlDate).replace(" ", "T") + "Z");
  if (Number.isNaN(parsed.getTime())) return String(mysqlDate).slice(0, 10);
  return parsed.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function safeJsonParse(raw, fallback = null) {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw !== "string") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function mapCategory(mysqlCategoryName) {
  if (!mysqlCategoryName) return "Pooja Essentials";
  return CATEGORY_MAP.get(mysqlCategoryName) || "Pooja Essentials";
}

function buildFaqList(existingFaqs, mysqlFaqs) {
  const out = Array.isArray(existingFaqs) ? [...existingFaqs] : [];
  const seenIds = new Set(out.map((f) => String(f.id || "")));
  const seenQ = new Set(out.map((f) => String(f.question || "").trim().toLowerCase()));
  let added = 0;

  const sorted = [...mysqlFaqs].sort((a, b) => Number(a.display_order || 0) - Number(b.display_order || 0));
  for (const f of sorted) {
    const q = String(f.question || "").trim();
    const ans = String(f.answer || "").trim();
    if (!q || !ans) continue;
    if (seenIds.has(String(f.id)) || seenQ.has(q.toLowerCase())) continue;
    out.push({
      id: String(f.id),
      question: q,
      answer: ans,
      displayOrder: Number(f.display_order || 0)
    });
    seenIds.add(String(f.id));
    seenQ.add(q.toLowerCase());
    added++;
  }
  return { list: out, added };
}

function buildGallery(existingGallery, mysqlImgs, productName, fallbackImageKey, assetBase) {
  const out = Array.isArray(existingGallery) ? [...existingGallery] : [];
  const seenUrls = new Set(out.map((g) => String(g.url || "").trim().toLowerCase()));
  const seenIds = new Set(out.map((g) => String(g.id || "")));
  let added = 0;

  const sorted = [...mysqlImgs].sort((a, b) => {
    const pa = Number(a.is_primary || 0);
    const pb = Number(b.is_primary || 0);
    if (pb !== pa) return pb - pa;
    return Number(a.display_order || 0) - Number(b.display_order || 0);
  });

  for (const im of sorted) {
    const url = normalizeUrl(im.image_url, assetBase);
    if (!url) continue;
    const normUrl = url.toLowerCase();
    if (seenIds.has(String(im.id)) || seenUrls.has(normUrl)) continue;
    const order = out.length + 1;
    out.push({
      id: String(im.id),
      label: im.is_primary ? "Studio View" : `View ${order}`,
      imageKey: fallbackImageKey || "rudraksha",
      url,
      thumbUrl: normalizeUrl(im.thumb_url, assetBase) || undefined,
      alt: String(productName || "Spiritual artifact").trim(),
      caption: String(productName || "Spiritual artifact").trim(),
      isPrimary: Boolean(im.is_primary) && out.length === 0,
      order
    });
    seenIds.add(String(im.id));
    seenUrls.add(normUrl);
    added++;
  }
  return { list: out, added };
}

function stripHtmlToSections(html) {
  const clean = String(html || "")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
  const paragraphs = clean
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  if (paragraphs.length === 0) return [];
  return [{ heading: "Overview", paragraphs }];
}

function main() {
  const opts = parseArgs(process.argv);
  if (!opts.sqlPath) {
    console.error("Error: --sql <path-to-dump.sql> is required.");
    process.exit(1);
  }
  if (!fs.existsSync(opts.sqlPath)) {
    console.error(`Error: SQL file not found: ${opts.sqlPath}`);
    process.exit(1);
  }
  if (!fs.existsSync(opts.dbPath)) {
    console.error(`Error: SQLite database not found: ${opts.dbPath}`);
    process.exit(1);
  }

  const sql = fs.readFileSync(opts.sqlPath, "utf8");
  const db = new DatabaseSync(opts.dbPath);
  db.exec("PRAGMA busy_timeout = 5000;");

  // Parse all useful tables from MySQL dump
  const mCats = parseInsertTuples(sql, "Category");
  const mSubs = parseInsertTuples(sql, "subcategories");
  const mProducts = parseInsertTuples(sql, "products");
  const mImages = parseInsertTuples(sql, "product_images");
  const mFaqs = parseInsertTuples(sql, "product_faqs");
  const mBlogs = parseInsertTuples(sql, "blogs");
  const mReviews = parseInsertTuples(sql, "reviews");
  const mCoupons = parseInsertTuples(sql, "coupons");
  const mCatCoupons = parseInsertTuples(sql, "_CategoryToCoupon");
  const mAnnouncements = parseInsertTuples(sql, "announcements");
  const mConsServices = parseInsertTuples(sql, "consultation_services");
  const mStoreSettings = parseInsertTuples(sql, "store_settings");
  const mRules = parseInsertTuples(sql, "mobile_numerology_rules");
  const mContacts = parseInsertTuples(sql, "contact_submissions");
  const mPod = parseInsertTuples(sql, "product_on_demand_submissions");
  const mVv = parseInsertTuples(sql, "vaidik_vidhya_submissions");

  const catNameById = new Map(mCats.map((c) => [c.id, c.name]));
  const subNameById = new Map(mSubs.map((s) => [s.id, s.name]));
  const couponCodeById = new Map(mCoupons.map((c) => [c.id, String(c.code).toUpperCase()]));
  const couponCatsByCode = new Map();
  for (const link of mCatCoupons) {
    const code = couponCodeById.get(link.B);
    const catName = catNameById.get(link.A);
    if (!code || !catName) continue;
    const mapped = mapCategory(catName);
    if (!couponCatsByCode.has(code)) couponCatsByCode.set(code, []);
    couponCatsByCode.get(code).push(mapped);
  }

  const imagesByProd = new Map();
  for (const im of mImages) {
    if (!imagesByProd.has(im.product_id)) imagesByProd.set(im.product_id, []);
    imagesByProd.get(im.product_id).push(im);
  }
  const faqsByProd = new Map();
  for (const f of mFaqs) {
    if (!faqsByProd.has(f.product_id)) faqsByProd.set(f.product_id, []);
    faqsByProd.get(f.product_id).push(f);
  }

  const report = {
    mode: opts.dryRun ? "DRY RUN (no writes)" : "APPLIED",
    dbPath: opts.dbPath,
    products: { matched: 0, inserted: 0, updated: 0, galleryImagesAdded: 0, faqsAdded: 0, priceDiffs: [] },
    articles: { skippedExisting: 0, skippedDraft: 0, inserted: 0 },
    reviews: { skippedExisting: 0, inserted: 0 },
    coupons: { skippedExisting: 0, inserted: 0 },
    announcements: { skippedExisting: 0, added: 0, replaced: false },
    kvSnapshots: { consultationCatalog: 0, mobileNumerologyRules: 0, legacyStoreSettings: 0 },
    inquiries: { enabled: opts.includeInquiries, contactsAdded: 0, podAdded: 0, vaidikVidhyaAdded: 0 },
    shippingUpdated: false,
    skippedSensitiveTables: SKIPPED_TABLES,
    warnings: []
  };

  // Detect placeholders in descriptions & relative upload paths
  const placeholderCount = mProducts.filter((p) => /\[(mm|count|cm|confirm)\]/i.test(String(p.description || ""))).length;
  if (placeholderCount > 0) {
    report.warnings.push(`${placeholderCount} product descriptions contain template placeholders like [mm]/[count]/[cm]/[confirm].`);
  }
  const relUploadCount = mImages.filter((im) => String(im.image_url || "").startsWith("/uploads/")).length;
  if (relUploadCount > 0) {
    report.warnings.push(
      `${relUploadCount} image URLs are /uploads/... paths (prefixed with "${opts.assetBase || "(kept relative)"}"). Make sure image files exist on that host.`
    );
  }

  const nowIso = new Date().toISOString();

  const getKv = (name, fallback) => {
    const row = db.prepare("SELECT data_json FROM kv_collections WHERE collection_name = ?").get(name);
    if (!row?.data_json) return fallback;
    return safeJsonParse(row.data_json, fallback);
  };
  const setKv = (name, val) => {
    db.prepare(
      `INSERT INTO kv_collections (collection_name, data_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(collection_name) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`
    ).run(name, JSON.stringify(val), nowIso);
  };

  if (!opts.dryRun) db.exec("BEGIN IMMEDIATE");
  try {
    // 1. Products (enrich existing matched rows + insert missing rows)
    const sqliteProds = db.prepare("SELECT id, sku, category, publish_status, price, stock, data_json FROM products").all();
    const byId = new Map();
    const bySlug = new Map();
    for (const row of sqliteProds) {
      const parsed = safeJsonParse(row.data_json, {});
      byId.set(row.id, { row, parsed });
      if (parsed.slug) bySlug.set(String(parsed.slug).toLowerCase(), { row, parsed });
    }

    const upsertProdStmt = db.prepare(
      `INSERT INTO products (id, sku, category, publish_status, price, stock, data_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         sku = excluded.sku,
         category = excluded.category,
         publish_status = excluded.publish_status,
         price = excluded.price,
         stock = excluded.stock,
         data_json = excluded.data_json,
         updated_at = excluded.updated_at`
    );

    for (const mp of mProducts) {
      const match = byId.get(mp.id) || bySlug.get(String(mp.slug || "").toLowerCase());
      const pImgs = imagesByProd.get(mp.id) || [];
      const pFaqs = faqsByProd.get(mp.id) || [];

      if (match) {
        report.products.matched++;
        const cur = match.parsed;
        const galResult = buildGallery(cur.gallery, pImgs, cur.name || mp.name, cur.imageKey, opts.assetBase);
        const faqResult = buildFaqList(cur.faqs, pFaqs);

        let dirty = false;
        const next = { ...cur };

        if (galResult.added > 0) {
          next.gallery = galResult.list;
          report.products.galleryImagesAdded += galResult.added;
          dirty = true;
        }
        if (faqResult.added > 0) {
          next.faqs = faqResult.list;
          report.products.faqsAdded += faqResult.added;
          dirty = true;
        }
        if (mp.mrp != null && (next.mrp == null || Number(next.mrp) === 0)) {
          next.mrp = Number(mp.mrp);
          dirty = true;
        }
        if (Number(match.row.price) !== Number(mp.price)) {
          report.products.priceDiffs.push({
            id: mp.id,
            name: mp.name,
            mysqlPrice: Number(mp.price),
            sqlitePrice: Number(match.row.price)
          });
          if (opts.syncPrices) {
            next.price = Number(mp.price);
            dirty = true;
          }
        }
        if (mp.mukhi_count != null && !next.mukhiCount) {
          next.mukhiCount = Number(mp.mukhi_count);
          dirty = true;
        }
        if (mp.bead_size_mm && !next.beadSizeMm) {
          next.beadSizeMm = String(mp.bead_size_mm);
          dirty = true;
        }

        if (dirty) {
          report.products.updated++;
          if (!opts.dryRun) {
            upsertProdStmt.run(
              match.row.id,
              next.sku || match.row.sku,
              next.category || match.row.category,
              next.publishStatus || match.row.publish_status,
              Number(next.price ?? match.row.price),
              Number(next.stock ?? match.row.stock),
              JSON.stringify(next),
              nowIso
            );
          }
        }
      } else {
        const mappedCat = mapCategory(catNameById.get(mp.category_id));
        const subName = subNameById.get(mp.subcategory_id) || mappedCat;
        const galResult = buildGallery([], pImgs, mp.name, "rudraksha", opts.assetBase);
        const faqResult = buildFaqList([], pFaqs);
        const sku = `ALS-${String(mp.slug || mp.id).toUpperCase().replace(/[^A-Z0-9]+/g, "-").slice(0, 24)}`;
        const publishStatus = mp.status === "active" ? "published" : "draft";
        const stock = Math.max(0, Number(mp.stock_quantity || 0));
        const price = Number(mp.price || 0);
        const mrp = mp.mrp != null ? Number(mp.mrp) : price;
        const prodObj = {
          id: mp.id,
          sku,
          name: String(mp.name || "").trim(),
          subtitle: subName,
          brand: mappedCat === "Pooja Essentials" ? "Namastubhyam" : "AstroLogical Solutions",
          category: mappedCat,
          subcategory: subName,
          mrp,
          price,
          gstPercent: 0,
          stock,
          stockStatus: stock === 0 ? "out_of_stock" : stock <= 5 ? "limited_stock" : "in_stock",
          publishStatus,
          minQty: 1,
          maxQty: 10,
          isBestSeller: false,
          isNewArrival: false,
          isDemo: false,
          slug: String(mp.slug || mp.id),
          origin: mp.origin ? String(mp.origin) : undefined,
          certificateAvailable: Boolean(mp.is_certified),
          certNumber: mp.certification_url ? String(mp.certification_url) : undefined,
          mukhiCount: mp.mukhi_count != null ? Number(mp.mukhi_count) : undefined,
          beadSizeMm: mp.bead_size_mm ? String(mp.bead_size_mm) : undefined,
          imageKey: "rudraksha",
          imageUrl: galResult.list[0]?.url || "",
          gallery: galResult.list,
          faqs: faqResult.list,
          description: String(mp.description || ""),
          variants: [],
          specifications: [],
          tags: [mappedCat, subName].filter(Boolean),
          relatedIds: []
        };
        report.products.inserted++;
        report.products.galleryImagesAdded += galResult.added;
        report.products.faqsAdded += faqResult.added;
        if (!opts.dryRun) {
          upsertProdStmt.run(prodObj.id, prodObj.sku, prodObj.category, prodObj.publishStatus, prodObj.price, prodObj.stock, JSON.stringify(prodObj), nowIso);
        }
      }
    }

    // 2. Blogs -> articles
    const existingArtIds = new Set(db.prepare("SELECT id FROM articles").all().map((r) => r.id));
    const existingArtSlugs = new Set(db.prepare("SELECT slug FROM articles").all().map((r) => String(r.slug).toLowerCase()));
    const insertArtStmt = db.prepare("INSERT OR IGNORE INTO articles (id, slug, status, data_json) VALUES (?, ?, ?, ?)");

    for (const b of mBlogs) {
      if (b.status === "draft" && !opts.includeDrafts) {
        report.articles.skippedDraft++;
        continue;
      }
      if (existingArtIds.has(b.id) || existingArtSlugs.has(String(b.slug || "").toLowerCase())) {
        report.articles.skippedExisting++;
        continue;
      }
      const art = {
        id: b.id,
        slug: b.slug,
        category: String(b.category || "guide").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        categoryLabel: b.category || "Guide",
        readTime: "5 min read",
        title: String(b.title || "").trim(),
        excerpt: String(b.excerpt || "").trim(),
        author: String(b.author || "AstroLogical Solutions").trim(),
        reads: 0,
        status: b.status === "published" ? "Live" : "Draft",
        featured: false,
        imageKey: "rudraksha",
        imageUrl: b.image ? normalizeUrl(b.image, opts.assetBase) : undefined,
        sections: stripHtmlToSections(b.content),
        callout: undefined
      };
      report.articles.inserted++;
      if (!opts.dryRun) {
        insertArtStmt.run(art.id, art.slug, art.status, JSON.stringify(art));
      }
    }

    // 3. Reviews (migrated as Pending for moderation, zero PII)
    const existingRevIds = new Set(db.prepare("SELECT id FROM reviews").all().map((r) => r.id));
    const insertRevStmt = db.prepare("INSERT OR IGNORE INTO reviews (id, product_id, status, data_json) VALUES (?, ?, ?, ?)");
    for (const r of mReviews) {
      if (existingRevIds.has(r.id)) {
        report.reviews.skippedExisting++;
        continue;
      }
      const ratingVal = Math.max(1, Math.min(5, Number(r.rating || 5)));
      const revObj = {
        id: r.id,
        productId: r.product_id,
        customerName: "Verified Customer",
        ratingValue: ratingVal,
        rating: `${ratingVal} ★`,
        comment: String(r.comment || "").trim(),
        date: formatIndianDate(r.created_at),
        verifiedPurchase: false,
        helpfulCount: 0,
        featuredOnHome: false,
        status: "Pending",
        reports: [],
        source: "mysql_migration"
      };
      report.reviews.inserted++;
      if (!opts.dryRun) {
        insertRevStmt.run(revObj.id, revObj.productId, revObj.status, JSON.stringify(revObj));
      }
    }

    // 4. Coupons (INSERT OR IGNORE to preserve admin edits)
    const existingCoupons = new Set(db.prepare("SELECT code FROM coupons").all().map((r) => String(r.code).toUpperCase()));
    const insertCouponStmt = db.prepare("INSERT OR IGNORE INTO coupons (code, active, data_json) VALUES (?, ?, ?)");
    for (const c of mCoupons) {
      const code = String(c.code || "").trim().toUpperCase();
      if (!code || existingCoupons.has(code)) {
        report.coupons.skippedExisting++;
        continue;
      }
      const isPct = String(c.discount_type) === "percentage";
      const mappedCats = couponCatsByCode.get(code) || [];
      const couponObj = {
        code,
        description: String(c.description || (isPct ? `${c.discount_value}% off` : `₹${c.discount_value} off`)).trim(),
        type: isPct ? "percentage" : "fixed",
        discountPercent: isPct ? Number(c.discount_value || 0) : 0,
        fixedAmount: isPct ? undefined : Number(c.discount_value || 0),
        maxDiscountAmount: c.max_discount_amount != null ? Number(c.max_discount_amount) : undefined,
        minOrderValue: Number(c.min_order_amount || 0),
        usageLimit: c.is_single_use ? 1 : 500,
        redemptions: Number(c.used_count || 0),
        expiresAt: normalizeDateIso(c.expires_at) || "2027-12-31",
        categoryFilter: mappedCats[0] || undefined,
        active: Boolean(c.is_active)
      };
      report.coupons.inserted++;
      if (!opts.dryRun) {
        insertCouponStmt.run(code, couponObj.active ? 1 : 0, JSON.stringify(couponObj));
      }
    }

    // 5. Announcements (merge by normalized text, or replace with --replace-announcements)
    const activeMySqlAnn = [...mAnnouncements]
      .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0))
      .map((a) => ({
        id: `mysql-${a.id}`,
        text: String(a.text || "").trim(),
        linkLabel: a.link_url ? "Explore" : "Shop Now",
        linkRoute: "shop",
        active: Boolean(a.is_active)
      }))
      .filter((a) => a.text);

    const existingAnn = getKv("announcements", []);
    if (opts.replaceAnnouncements && activeMySqlAnn.length > 0) {
      report.announcements.replaced = true;
      report.announcements.added = activeMySqlAnn.length;
      if (!opts.dryRun) setKv("announcements", activeMySqlAnn);
    } else {
      const seenTexts = new Set(existingAnn.map((a) => String(a.text || "").trim().toLowerCase()));
      const merged = [...existingAnn];
      for (const a of activeMySqlAnn) {
        if (seenTexts.has(a.text.toLowerCase())) {
          report.announcements.skippedExisting++;
          continue;
        }
        merged.push(a);
        seenTexts.add(a.text.toLowerCase());
        report.announcements.added++;
      }
      if (!opts.dryRun && report.announcements.added > 0) {
        setKv("announcements", merged);
      }
    }

    // 6. Preserve rich MySQL consultation catalog, mobile numerology rules & legacy store settings in KV
    if (mConsServices.length > 0) {
      const catalog = [...mConsServices]
        .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0))
        .map((s) => ({
          id: s.id,
          slug: s.slug,
          category: s.category,
          title: s.title,
          tagline: s.tagline,
          shortDescription: s.short_description,
          content: safeJsonParse(s.content, null),
          imageUrl: s.image_url ? normalizeUrl(s.image_url, opts.assetBase) : null,
          sortOrder: Number(s.sort_order || 0),
          isActive: Boolean(s.is_active)
        }));
      report.kvSnapshots.consultationCatalog = catalog.length;
      if (!opts.dryRun) setKv("mysql_consultation_catalog", catalog);
    }

    if (mRules.length > 0) {
      const rules = [...mRules]
        .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0))
        .map((r) => ({
          id: r.id,
          type: r.type,
          key: r.key,
          title: r.title,
          rating: r.rating,
          summary: r.summary,
          data: safeJsonParse(r.data, null),
          isActive: Boolean(r.is_active),
          sortOrder: Number(r.sort_order || 0)
        }));
      report.kvSnapshots.mobileNumerologyRules = rules.length;
      if (!opts.dryRun) setKv("mysql_mobile_numerology_rules", rules);
    }

    if (mStoreSettings.length > 0) {
      report.kvSnapshots.legacyStoreSettings = mStoreSettings.length;
      if (!opts.dryRun) setKv("mysql_legacy_store_settings", mStoreSettings[0]);
      if (opts.syncShipping) {
        const s = mStoreSettings[0];
        const curShip = getKv("shipping_rules", {});
        const nextShip = {
          ...curShip,
          restOfIndiaRate: Number(s.shipping_fee ?? curShip.restOfIndiaRate ?? 100),
          codCharge: Number(s.cod_fee ?? curShip.codCharge ?? 50),
          ...(s.free_shipping_above != null ? { freeShippingThreshold: Number(s.free_shipping_above) } : {})
        };
        report.shippingUpdated = true;
        if (!opts.dryRun) setKv("shipping_rules", nextShip);
      }
    }

    // 7. Optional inquiries import (only when --include-inquiries is passed; never prints PII)
    if (opts.includeInquiries) {
      const existingContacts = new Set(db.prepare("SELECT id FROM contact_submissions").all().map((r) => r.id));
      const insertContactStmt = db.prepare("INSERT OR IGNORE INTO contact_submissions (id, status, data_json) VALUES (?, ?, ?)");
      for (const c of mContacts) {
        if (existingContacts.has(c.id)) continue;
        const entry = {
          id: c.id,
          name: c.name,
          age: c.age ?? undefined,
          phone: c.phone,
          email: c.email,
          subject: c.category || "Studio Inquiry",
          message: c.message,
          submittedAt: formatIndianDate(c.created_at),
          status: "Read"
        };
        report.inquiries.contactsAdded++;
        if (!opts.dryRun) insertContactStmt.run(entry.id, entry.status, JSON.stringify(entry));
      }

      const existingPods = new Set(db.prepare("SELECT id FROM pod_requests").all().map((r) => r.id));
      const insertPodStmt = db.prepare("INSERT OR IGNORE INTO pod_requests (id, status, created_at, data_json) VALUES (?, ?, ?, ?)");
      for (const p of mPod) {
        if (existingPods.has(p.id)) continue;
        const statusLabel = p.status === "cancelled" ? "Cancelled" : "Pending Review";
        const item = {
          id: p.id,
          ref: p.ref,
          customerName: p.full_name,
          phone: p.phone,
          email: p.email || "",
          productTitle: p.category,
          category: p.category,
          desiredMaterial: p.metal_preference || "",
          budgetRange: p.budget || "",
          description: p.description || "",
          status: statusLabel,
          createdAt: formatIndianDate(p.created_at)
        };
        report.inquiries.podAdded++;
        if (!opts.dryRun) insertPodStmt.run(item.id, item.status, String(p.created_at || nowIso), JSON.stringify(item));
      }

      if (mVv.length > 0) {
        const existingVv = getKv("vaidik_vidhya_submissions", []);
        const seenVvIds = new Set(existingVv.map((x) => x.id));
        const mergedVv = [...existingVv];
        for (const v of mVv) {
          if (seenVvIds.has(v.id)) continue;
          mergedVv.push(v);
          seenVvIds.add(v.id);
          report.inquiries.vaidikVidhyaAdded++;
        }
        if (!opts.dryRun && report.inquiries.vaidikVidhyaAdded > 0) {
          setKv("vaidik_vidhya_submissions", mergedVv);
        }
      }
    }

    if (!opts.dryRun) {
      db.prepare(
        `INSERT OR IGNORE INTO schema_migrations (version, description, applied_at)
         VALUES (?, ?, ?)`
      ).run("2026.12.29-mysql-import", "Imported MySQL dump media, FAQs, coupons, announcements & numerology rules", nowIso);
      db.exec("COMMIT");
    }
  } catch (err) {
    if (!opts.dryRun) {
      try {
        db.exec("ROLLBACK");
      } catch {}
    }
    db.close();
    throw err;
  }

  db.close();
  console.log(JSON.stringify(report, null, 2));
}

main();
