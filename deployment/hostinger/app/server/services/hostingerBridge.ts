import type {
  CategoryConfig,
  ConsultationService,
  ImageKey,
  JournalArticle,
  Product,
  ProductCategory,
  ProductMediaItem,
  StockStatus,
} from '../../src/types/store.ts';
import { StoreDatabase } from '../db.ts';
import { isRealEnvValue } from '../utils/env.ts';

export function getHostingerBaseUrl(): string {
  const configured = process.env.HOSTINGER_BACKEND_URL?.trim();
  if (configured && isRealEnvValue(configured)) {
    return configured.replace(/\/$/, '');
  }
  const surl = process.env.PAYU_SURL?.trim();
  if (surl && isRealEnvValue(surl)) {
    try {
      return new URL(surl).origin;
    } catch {
      // Fallback below
    }
  }
  return 'https://astrologicalsolutions.astrologicalsolutions.in';
}

export function resolveHostingerMediaUrl(raw?: string | null): string | undefined {
  const clean = String(raw || '').trim();
  if (!clean) return undefined;
  if (/^https?:\/\//i.test(clean)) return clean;
  if (clean.startsWith('/')) return `${getHostingerBaseUrl()}${clean}`;
  return `${getHostingerBaseUrl()}/${clean}`;
}

function stripHtml(html?: string | null): string {
  return String(html || '')
    .replace(/<\/(h[1-6]|p|li|tr|div)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function mapCategoryMeta(
  catSlug?: string,
  catName?: string,
  subName?: string,
  productName?: string
): {
  category: ProductCategory;
  imageKey: ImageKey;
  threeModelKind: 'rudraksha' | 'yantra' | 'gemstone' | 'crystal';
  graha: string;
} {
  const haystack = `${catSlug || ''} ${catName || ''} ${subName || ''} ${productName || ''}`.toLowerCase();

  if (haystack.includes('rudraksh')) {
    return { category: 'Rudraksh', imageKey: 'rudraksha', threeModelKind: 'rudraksha', graha: 'Shiva · Rudraksh' };
  }
  if (haystack.includes('shivling')) {
    return { category: 'Shivling', imageKey: 'shriYantra', threeModelKind: 'crystal', graha: 'Shiva · Narmada' };
  }
  if (haystack.includes('shankh') || haystack.includes('conch') || haystack.includes('shell')) {
    return { category: 'Shankh & Sea Shells', imageKey: 'shankh', threeModelKind: 'crystal', graha: 'Chandra · Lakshmi' };
  }
  if (haystack.includes('shaligram')) {
    return { category: 'Shaligram', imageKey: 'rudraksha', threeModelKind: 'crystal', graha: 'Vishnu · Gandaki' };
  }
  if (haystack.includes('bracelet')) {
    return { category: 'Bracelets', imageKey: 'crystalTree', threeModelKind: 'crystal', graha: 'Navagraha · Wrist' };
  }
  if (haystack.includes('gemstone') || haystack.includes('sapphire') || haystack.includes('pukhraj') || haystack.includes('neelam') || haystack.includes('emerald')) {
    return { category: 'Gemstones', imageKey: 'yellowSapphire', threeModelKind: 'gemstone', graha: 'Ratna · Navagraha' };
  }
  if (haystack.includes('crystal') || haystack.includes('pyrite') || haystack.includes('amethyst') || haystack.includes('quartz')) {
    return { category: 'Crystals', imageKey: 'crystalTree', threeModelKind: 'crystal', graha: 'Vastu · Energy' };
  }
  if (haystack.includes('vastu') || haystack.includes('yantra') || haystack.includes('pyramid')) {
    return { category: 'Vastu Shashtra Products', imageKey: 'shriYantra', threeModelKind: 'yantra', graha: 'Vastu Purusha' };
  }
  if (haystack.includes('perfume') || haystack.includes('mist') || haystack.includes('attar') || haystack.includes('fragrance')) {
    return { category: 'Sacred Devotional Mist', imageKey: 'heroNavagraha', threeModelKind: 'yantra', graha: 'Shukra · Aroma' };
  }
  if (haystack.includes('tulsi') || haystack.includes('mala')) {
    return { category: 'Tulsi & Wood Malas', imageKey: 'tulsiMala', threeModelKind: 'rudraksha', graha: 'Vishnu · Bhakti' };
  }
  return { category: 'Pooja Essentials', imageKey: 'shriYantra', threeModelKind: 'yantra', graha: 'Sattvic Pooja' };
}

interface HostingerProductRaw {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: string | number;
  mrp?: string | number | null;
  mukhiCount?: number | null;
  origin?: string | null;
  isCertified?: boolean;
  certificationUrl?: string | null;
  beadSizeMm?: number | null;
  stockQuantity?: number;
  status?: string;
  category?: { id: string; name: string; slug: string; description?: string };
  subcategory?: { id: string; name: string; slug: string; imageUrl?: string };
  images?: Array<{
    id: string;
    imageUrl: string;
    thumbUrl?: string;
    isPrimary?: boolean;
    displayOrder?: number;
  }>;
}

interface HostingerBlogRaw {
  id: string;
  title: string;
  slug: string;
  category?: string;
  image?: string;
  excerpt?: string;
  content?: string;
  author?: string;
  status?: string;
}

interface HostingerConsultServiceRaw {
  id: string;
  category?: string;
  slug?: string;
  title: string;
  tagline?: string | null;
  shortDescription?: string | null;
  startingFee?: number | null;
}

export interface HostingerSyncState {
  url: string;
  reachable: boolean;
  lastSyncAt: string | null;
  syncedProducts: number;
  syncedBlogs: number;
  syncedCategories: number;
  lastError?: string;
}

const syncState: HostingerSyncState = {
  url: getHostingerBaseUrl(),
  reachable: false,
  lastSyncAt: null,
  syncedProducts: 0,
  syncedBlogs: 0,
  syncedCategories: 0,
};

export function getHostingerSyncState(): HostingerSyncState {
  return { ...syncState };
}

export async function callHostingerApi<T = unknown>(
  endpoint: string,
  init?: RequestInit
): Promise<{ ok: boolean; status: number; data?: T; message?: string; raw?: unknown }> {
  const base = getHostingerBaseUrl();
  try {
    const resp = await fetch(`${base}/api/v1${endpoint}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://astrologicalsolutions.in',
        ...(init?.headers as Record<string, string> | undefined),
      },
      signal: AbortSignal.timeout(9000),
    });
    const ct = resp.headers.get('content-type') || '';
    const json = ct.includes('application/json') ? ((await resp.json()) as Record<string, unknown>) : null;
    if (!resp.ok) {
      return {
        ok: false,
        status: resp.status,
        message: (json?.message as string) || `Hostinger backend returned ${resp.status}`,
        raw: json,
      };
    }
    return {
      ok: true,
      status: resp.status,
      data: (json && 'data' in json ? json.data : json) as T,
      raw: json,
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      message: err instanceof Error ? err.message : 'Hostinger backend unreachable',
    };
  }
}

function mapHostingerProduct(raw: HostingerProductRaw, idx: number): Product {
  const meta = mapCategoryMeta(raw.category?.slug, raw.category?.name, raw.subcategory?.name, raw.name);
  const price = Math.max(1, Math.round(Number(raw.price) || 0));
  const mrpNum = raw.mrp !== null && raw.mrp !== undefined ? Math.round(Number(raw.mrp)) : 0;
  const mrp = mrpNum > price ? mrpNum : price;
  const stock = Math.max(0, Number(raw.stockQuantity ?? 0));
  const stockStatus: StockStatus =
    stock <= 0 ? 'out_of_stock' : stock <= 5 ? 'limited_stock' : 'in_stock';

  const cleanDesc = stripHtml(raw.description);
  const firstSentence = cleanDesc.split(/\n|\.\s/)[0]?.trim() || raw.subcategory?.name || meta.category;
  const subtitle =
    firstSentence.length > 95 ? `${firstSentence.slice(0, 92).trim()}...` : firstSentence;

  const sortedImages = [...(raw.images || [])].sort(
    (a, b) => (a.isPrimary ? -1 : 0) - (b.isPrimary ? -1 : 0) || (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
  );
  const primaryImageUrl = resolveHostingerMediaUrl(sortedImages[0]?.imageUrl);
  const gallery: ProductMediaItem[] =
    sortedImages.length > 0
      ? sortedImages.map((img, gIdx) => ({
          id: img.id,
          label: gIdx === 0 ? 'Studio View' : `Angle ${gIdx + 1}`,
          imageKey: meta.imageKey,
          url: resolveHostingerMediaUrl(img.imageUrl),
          alt: raw.name,
          caption: raw.name,
          isPrimary: gIdx === 0,
          order: gIdx + 1,
        }))
      : [{ label: 'Studio View', imageKey: meta.imageKey, url: primaryImageUrl, caption: raw.name, isPrimary: true, order: 1 }];

  const skuBase = (raw.slug || raw.id)
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 22);
  const sku = `ALS-${skuBase}`;

  const variantId = `var-${raw.id.slice(0, 8)}`;
  const originText = raw.origin ? raw.origin.charAt(0).toUpperCase() + raw.origin.slice(1) : 'Verified Studio Origin';

  return {
    id: raw.id,
    sku,
    name: raw.name.trim(),
    subtitle: subtitle || `${meta.category} · Astro Logical Studio`,
    brand: 'Astro Logical Studio',
    category: meta.category,
    subcategory: raw.subcategory?.name || raw.category?.name || meta.category,
    graha: meta.graha,
    mrp,
    price,
    gstPercent: meta.category === 'Gemstones' ? 3 : 5,
    stock,
    stockStatus,
    publishStatus: raw.status === 'active' ? 'published' : 'draft',
    minQty: 1,
    maxQty: Math.max(1, Math.min(10, stock || 5)),
    isBestSeller: idx < 8,
    isNewArrival: idx >= 8 && idx < 16,
    tags: [
      meta.category.toLowerCase(),
      raw.category?.slug || '',
      raw.subcategory?.slug || '',
      raw.origin || '',
    ].filter(Boolean),
    relatedIds: [],
    isDemo: false,
    slug: raw.slug,
    labStandard: raw.isCertified ? 'Lab Verified' : 'Astro Logical Studio Standard',
    certNumber: raw.isCertified ? 'Certified (See Report)' : 'Studio Authenticity Seal',
    certificateAvailable: Boolean(raw.isCertified),
    certificateUrl: resolveHostingerMediaUrl(raw.certificationUrl),
    lowStockThreshold: 4,
    authenticity: {
      identification: `${raw.name.trim()} (${meta.category})`,
      naturalStatus: 'Natural',
      source: originText,
      testingInfo: raw.isCertified
        ? 'Supplied with individual lab verification report and studio energization.'
        : 'Inspected at Astro Logical Solutions studio for structural integrity and authentic origin.',
    },
    imageKey: meta.imageKey,
    imageUrl: primaryImageUrl,
    gallery,
    threeModelKind: meta.threeModelKind,
    description: cleanDesc || `${raw.name.trim()} curated by Astro Logical Solutions.`,
    variants: [
      {
        id: variantId,
        sku,
        label: raw.beadSizeMm ? `${raw.beadSizeMm}mm Standard` : raw.subcategory?.name || 'Standard Edition',
        mukhi: raw.mukhiCount ?? undefined,
        beadSizeMm: raw.beadSizeMm ?? undefined,
        mrp,
        price,
        stock,
        imageKey: meta.imageKey,
        imageUrl: primaryImageUrl,
        available: stock > 0,
      },
    ],
    specifications: {
      type: raw.subcategory?.name || meta.category,
      origin: originText,
      beadSize: raw.beadSizeMm ? `${raw.beadSizeMm} mm` : undefined,
      energized: 'Prana Pratishtha Ready',
    },
  };
}

function mapHostingerBlog(raw: HostingerBlogRaw, idx: number): JournalArticle {
  const catLower = (raw.category || '').toLowerCase();
  const mappedCategory: JournalArticle['category'] = catLower.includes('gem')
    ? 'gemstones'
    : catLower.includes('rudra')
    ? 'rudraksha'
    : 'rituals';
  const imageKey: ImageKey =
    mappedCategory === 'gemstones'
      ? 'yellowSapphire'
      : mappedCategory === 'rudraksha'
      ? 'rudraksha'
      : 'shriYantra';

  const cleanExcerpt = stripHtml(raw.excerpt || raw.content).slice(0, 220);
  const fullText = stripHtml(raw.content || raw.excerpt);
  const blocks = fullText
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter((b) => b.length > 25);

  const sections =
    blocks.length > 0
      ? blocks.slice(0, 6).map((body, sIdx) => ({
          heading: sIdx === 0 ? 'Overview & Traditional Context' : `Section ${sIdx + 1}`,
          body,
        }))
      : [
          {
            heading: 'Overview & Authentic Practice',
            body: cleanExcerpt || raw.title,
          },
        ];

  return {
    id: raw.id,
    slug: raw.slug,
    category: mappedCategory,
    categoryLabel: raw.category || 'Vedic Insights',
    readTime: `${Math.max(3, Math.min(10, Math.ceil(fullText.length / 750)))} min read`,
    title: raw.title,
    excerpt: cleanExcerpt,
    author: raw.author || 'Astro Logical Solutions',
    reads: 0,
    status: raw.status === 'published' ? 'Live' : 'Draft',
    featured: idx === 0,
    imageKey,
    imageUrl: resolveHostingerMediaUrl(raw.image),
    relatedProductId: '',
    sections,
    callout: 'Consult Astro Logical Solutions experts before choosing specific spiritual or planetary remedies.',
  };
}

export async function syncFromHostinger(store: StoreDatabase): Promise<HostingerSyncState> {
  syncState.url = getHostingerBaseUrl();
  try {
    // 1. Fetch all product pages from Hostinger
    const firstPage = await callHostingerApi<{
      products?: HostingerProductRaw[];
      pagination?: { pages?: number; totalPages?: number; total?: number };
    }>('/products?page=1&limit=50');

    if (!firstPage.ok || !firstPage.data?.products) {
      syncState.reachable = false;
      syncState.lastError = firstPage.message || 'Unable to fetch products from Hostinger';
      return getHostingerSyncState();
    }

    const allRawProducts: HostingerProductRaw[] = [...firstPage.data.products];
    const totalPages = Math.min(10, Number(firstPage.data.pagination?.pages ?? firstPage.data.pagination?.totalPages ?? 1));
    for (let page = 2; page <= totalPages; page++) {
      const nextRes = await callHostingerApi<{ products?: HostingerProductRaw[] }>(
        `/products?page=${page}&limit=50`
      );
      if (nextRes.ok && nextRes.data?.products) {
        allRawProducts.push(...nextRes.data.products);
      }
    }

    // 2. Fetch Categories & Blogs in parallel
    const [catsRes, blogsRes, consultRes] = await Promise.all([
      callHostingerApi<Array<{ id: string; name: string; slug: string; subcategories?: Array<{ name: string }> }>>(
        '/categories'
      ),
      callHostingerApi<{ blogs?: HostingerBlogRaw[] }>('/blogs?limit=50'),
      callHostingerApi<HostingerConsultServiceRaw[]>('/consultations/services'),
    ]);

    // 3. Upsert Hostinger Products into SQLite cleanly (keeping local flagship prod-* links intact)
    const mappedProducts = allRawProducts.map((p, idx) => mapHostingerProduct(p, idx));
    store.db.exec('BEGIN IMMEDIATE');
    try {
      const upsertStmt = store.db.prepare(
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
      const now = new Date().toISOString();
      for (const prod of mappedProducts) {
        upsertStmt.run(
          prod.id,
          prod.sku,
          prod.category,
          prod.publishStatus,
          prod.price,
          prod.stock,
          JSON.stringify(prod),
          now
        );
      }

      // Sync Hostinger subcategories into existing CategoryConfigs
      if (catsRes.ok && Array.isArray(catsRes.data)) {
        const existingCats = store.getKv<CategoryConfig[]>('categories', []);
        const byCat = new Map<ProductCategory, Set<string>>();
        for (const cat of existingCats) {
          byCat.set(cat.id, new Set(cat.subcategories));
        }
        for (const hCat of catsRes.data) {
          const meta = mapCategoryMeta(hCat.slug, hCat.name);
          const set = byCat.get(meta.category);
          if (set && Array.isArray(hCat.subcategories)) {
            for (const sub of hCat.subcategories) {
              if (sub.name) set.add(sub.name);
            }
          }
        }
        const updatedCats = existingCats.map((cat) => ({
          ...cat,
          subcategories: Array.from(byCat.get(cat.id) ?? cat.subcategories),
        }));
        store.setKv('categories', updatedCats);
        syncState.syncedCategories = catsRes.data.length;
      }

      // Sync Hostinger Vedic Blog Posts
      if (blogsRes.ok && Array.isArray(blogsRes.data?.blogs)) {
        const artStmt = store.db.prepare(
          `INSERT INTO articles (id, slug, status, data_json) VALUES (?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET slug = excluded.slug, status = excluded.status, data_json = excluded.data_json`
        );
        const mappedBlogs = blogsRes.data.blogs.map((b, i) => mapHostingerBlog(b, i));
        for (const art of mappedBlogs) {
          artStmt.run(art.id, art.slug, art.status, JSON.stringify(art));
        }
        syncState.syncedBlogs = mappedBlogs.length;
      }

      // Update consultation service descriptions from Hostinger if present
      if (consultRes.ok && Array.isArray(consultRes.data) && consultRes.data.length > 0) {
        const existingServices = store.getKv<ConsultationService[]>('consultation_services', []);
        if (existingServices.length > 0) {
          const merged = existingServices.map((svc) => {
            const match = consultRes.data!.find((hs) =>
              hs.title?.toLowerCase().includes(svc.id.toLowerCase()) ||
              hs.category?.toLowerCase() === svc.id.toLowerCase()
            );
            if (!match) return svc;
            return {
              ...svc,
              description: match.shortDescription || svc.description,
              price: match.startingFee && match.startingFee > 0 ? match.startingFee : svc.price,
            };
          });
          store.setKv('consultation_services', merged);
        }
      }

      store.db.exec('COMMIT');
    } catch (err) {
      store.db.exec('ROLLBACK');
      throw err;
    }

    syncState.reachable = true;
    syncState.lastSyncAt = new Date().toISOString();
    syncState.syncedProducts = mappedProducts.length;
    syncState.lastError = undefined;
    return getHostingerSyncState();
  } catch (err) {
    syncState.reachable = false;
    syncState.lastError = err instanceof Error ? err.message : 'Hostinger sync error';
    return getHostingerSyncState();
  }
}
