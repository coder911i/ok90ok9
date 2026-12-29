import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import type { Request, Response } from 'express';
import {
  INITIAL_HERO_CONFIG,
  INITIAL_PROMOTIONAL_POPUP,
  INITIAL_SETTINGS,
  INITIAL_SHIPPING_RULE,
  INITIAL_WHATSAPP_CONFIG,
} from '../../src/data/seedData.ts';
import type {
  Address,
  CartItem,
  CategoryConfig,
  ConsultantProfile,
  ConsultationBooking,
  ConsultationService,
  ContactSubmission,
  CustomerRecord,
  FaqItem,
  HeroConfig,
  InHouseSale,
  JournalArticle,
  NewsletterSubscriber,
  Order,
  OrderStatus,
  OutsourcedSale,
  PartnerPayout,
  PaymentMethod,
  Product,
  Product3DAsset,
  ProductOnDemandRequest,
  PromoCoupon,
  PromotionalPopupConfig,
  ReturnReplacementRequest,
  ReviewModerationItem,
  SalesPartner,
  ScheduledBanner,
  SeoConfigEntry,
  ShippingRule,
  StudioSettings,
  SupportTicket,
  WhatsAppConfig,
  WhyChooseUsPoint,
} from '../../src/types/store.ts';
import { StoreDatabase } from '../db.ts';
import { callHostingerApi, getHostingerSyncState, syncFromHostinger } from '../services/hostingerBridge.ts';
import {
  extractBearerToken,
  getJwtSigningSecret,
  hashPassword,
  requireAdminOwner,
  requireStaff,
  signToken,
  verifyPassword,
  verifyToken,
} from '../utils/auth.ts';
import type { AuthedRequest } from '../utils/auth.ts';
import { buildOrderInvoicePdf } from '../utils/invoicePdf.ts';
import { buildKundaliPdf, type KundaliPdfPayload } from '../utils/kundaliPdf.ts';
import { isRealEnvValue, resolveUploadsDir } from '../utils/env.ts';
import { evaluateCoupon } from '../utils/pricing.ts';
import { logEvent } from '../utils/logger.ts';
import { createRateLimiter } from '../utils/rateLimit.ts';
import { hasShiprocketCredentials, lookupPinServiceabilityServer } from '../utils/shipping.ts';
import { isSafePublicHttpUrl } from '../utils/urlGuard.ts';
import {
  createBackup,
  validateBackup,
  listBackups,
  resolveBackupDir,
} from '../utils/sqliteBackup.ts';
import { exportSqliteToTurso, isTursoConfigured } from '../utils/tursoBackup.ts';

const adminLoginFailures = new Map<string, { count: number; lockedUntil: number }>();

export function createApiV1Router(store: StoreDatabase): Router {
  const router = Router();
  const staffGuard = requireStaff(store);
  const ownerGuard = requireAdminOwner(store);

  const authRateLimit = createRateLimiter({ windowMs: 15 * 60_000, max: 30, keyPrefix: 'auth' });
  const otpSendLimit = createRateLimiter({ windowMs: 10 * 60_000, max: 10, keyPrefix: 'otp' });
  const orderRateLimit = createRateLimiter({ windowMs: 5 * 60_000, max: 40, keyPrefix: 'orders' });
  const pdfRateLimit = createRateLimiter({ windowMs: 5 * 60_000, max: 25, keyPrefix: 'pdf' });
  const publicFormLimit = createRateLimiter({ windowMs: 10 * 60_000, max: 30, keyPrefix: 'forms' });
  const paymentRateLimit = createRateLimiter({ windowMs: 5 * 60_000, max: 40, keyPrefix: 'pay' });

  // CSRF defense for cookie-authenticated mutations (Bearer-header requests are exempt)
  router.use((req, res, next) => {
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      next();
      return;
    }
    // Webhooks from payment/shipping providers do not carry browser session cookies
    if (req.path.includes('/webhook') || req.path.includes('/payu/success') || req.path.includes('/payu/failure')) {
      next();
      return;
    }
    const hasBearer = Boolean(req.headers.authorization && req.headers.authorization.startsWith('Bearer '));
    const hasAuthCookie = Boolean(req.headers.cookie && req.headers.cookie.includes('als_token='));
    if (!hasBearer && hasAuthCookie) {
      const originHeader = req.headers.origin;
      const customHeader = req.headers['x-requested-with'];
      if (originHeader) {
        try {
          const originHost = new URL(originHeader).host.toLowerCase();
          const expectedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase();
          if (expectedHost && originHost !== expectedHost && !customHeader) {
            res.status(403).json({ success: false, message: 'Cross-origin cookie mutation blocked.' });
            return;
          }
        } catch {
          res.status(403).json({ success: false, message: 'Invalid request origin.' });
          return;
        }
      }
    }
    next();
  });

  const integrationsStatus = () => ({
    payuConfigured: Boolean(
      process.env.PAYU_MODE !== 'mock' &&
        isRealEnvValue(process.env.PAYU_MERCHANT_KEY) &&
        isRealEnvValue(process.env.PAYU_MERCHANT_SALT)
    ),
    razorpayConfigured: Boolean(
      isRealEnvValue(process.env.RAZORPAY_KEY_ID) && isRealEnvValue(process.env.RAZORPAY_KEY_SECRET)
    ),
    shiprocketConfigured: hasShiprocketCredentials(),
    smsConfigured: Boolean(process.env.SMS_DRIVER === 'msg91' && isRealEnvValue(process.env.MSG91_AUTH_KEY)),
    whatsappConfigured: Boolean(
      process.env.MESSAGING_DRIVER === 'whatsapp_cloud' &&
        isRealEnvValue(process.env.WHATSAPP_PHONE_NUMBER_ID) &&
        isRealEnvValue(process.env.WHATSAPP_ACCESS_TOKEN)
    ),
    googleOAuthConfigured: Boolean(isRealEnvValue(process.env.GOOGLE_CLIENT_ID)),
    smtpConfigured: Boolean(
      isRealEnvValue(process.env.SMTP_HOST) &&
        isRealEnvValue(process.env.SMTP_USER) &&
        isRealEnvValue(process.env.SMTP_PASS)
    ),
    imageTo3dConfigured: Boolean(
      isRealEnvValue(process.env.IMAGE_TO_3D_ENDPOINT) && isRealEnvValue(process.env.IMAGE_TO_3D_API_KEY)
    ),
    googleBusinessReviewConfigured: Boolean(
      isRealEnvValue(process.env.GOOGLE_BUSINESS_REVIEW_URL) ||
        Boolean(store.getKv<StudioSettings>('studio_settings', INITIAL_SETTINGS).googleBusinessReviewUrl)
    ),
  });

  const getDecodedAuth = (req: Request) => {
    const token = extractBearerToken(req);
    return token ? verifyToken(token, getJwtSigningSecret(store)) : null;
  };

  const isStaffAuth = (req: Request) => {
    const decoded = getDecodedAuth(req);
    return Boolean(decoded && (decoded.role === 'ADMIN' || decoded.role === 'SUPPORT'));
  };

  const isOrderAuthorized = (req: Request, ord: Order): boolean => {
    const decoded = getDecodedAuth(req);
    if (decoded && (decoded.role === 'ADMIN' || decoded.role === 'SUPPORT')) return true;
    if (decoded) {
      if (decoded.email && ord.customerEmail && decoded.email.toLowerCase() === ord.customerEmail.toLowerCase()) return true;
      if (decoded.phone && ord.customerPhone && decoded.phone.replace(/\D/g, '') === ord.customerPhone.replace(/\D/g, '')) return true;
    }
    // Guest ownership proof via matching order idempotencyKey header or query
    const orderKey = String(req.headers['x-order-key'] || req.query.orderKey || '').trim();
    if (orderKey && ord.idempotencyKey && orderKey === ord.idempotencyKey) return true;
    return false;
  };

  const setAuthCookie = (req: Request, res: Response, token: string) => {
    const isHttps = req.secure || String(req.headers['x-forwarded-proto'] || '').includes('https');
    res.cookie('als_token', token, {
      httpOnly: true,
      sameSite: isHttps ? 'none' : 'lax',
      secure: isHttps,
      partitioned: isHttps,
      maxAge: 7 * 86400 * 1000,
      path: '/',
    });
  };

  // 1. Health, Readiness & Bootstrap
  router.get('/health', (_req: Request, res: Response) => {
    const dbHealth = store.healthCheck();
    res.json({
      success: true,
      status: dbHealth.ok ? 'ok' : 'degraded',
      database: 'sqlite',
      schemaVersion: dbHealth.schemaVersion,
      productsCount: store.getPublicProducts().length,
      integrations: integrationsStatus(),
      hostingerBackend: getHostingerSyncState(),
    });
  });

  router.get('/ready', (_req: Request, res: Response) => {
    const dbHealth = store.healthCheck();
    let uploadsWritable = false;
    try {
      const dir = resolveUploadsDir();
      fs.accessSync(dir, fs.constants.W_OK);
      uploadsWritable = true;
    } catch {
      uploadsWritable = false;
    }
    const ready = dbHealth.ok && uploadsWritable;
    res.status(ready ? 200 : 503).json({
      success: ready,
      ready,
      checks: {
        database: dbHealth.ok,
        schemaVersion: dbHealth.schemaVersion,
        tableCount: dbHealth.tableCount,
        uploadsWritable,
      },
    });
  });

  router.get('/bootstrap', (req: Request, res: Response) => {
    const decoded = getDecodedAuth(req);
    const staff = Boolean(decoded && (decoded.role === 'ADMIN' || decoded.role === 'SUPPORT'));
    const full = store.getFullSnapshot();
    const publicProducts = store.getPublicProducts();

    // Filter sensitive PII/admin data when unauthenticated or customer-scoped
    const safeOrders = staff
      ? full.orders
      : decoded
      ? full.orders.filter(
          (o) =>
            (decoded.email && o.customerEmail.toLowerCase() === decoded.email.toLowerCase()) ||
            (decoded.phone && o.customerPhone.replace(/\D/g, '') === decoded.phone.replace(/\D/g, ''))
        )
      : [];

    const safeReviews = staff
      ? full.reviews
      : full.reviews.filter((r) => r.status === 'Approved' && !store.isLegacyDemoReview(r));
    const safeArticles = staff
      ? full.articles
      : full.articles.filter((a) => a.status === 'Live' && !store.isLegacyDemoArticle(a));
    const publicCoupons = staff ? full.coupons : full.coupons.filter((c) => c.active);
    const nowDate = new Date().toISOString().slice(0, 10);
    const popupVisible =
      full.promoPopup.enabled &&
      (!full.promoPopup.startsAt || nowDate >= full.promoPopup.startsAt) &&
      (!full.promoPopup.endsAt || nowDate <= full.promoPopup.endsAt);

    // Hydrate env-configured Google review URL cleanly if not overridden in settings
    const safeSettings: StudioSettings = {
      ...full.settings,
      googleBusinessReviewUrl:
        full.settings.googleBusinessReviewUrl ||
        (isRealEnvValue(process.env.GOOGLE_BUSINESS_REVIEW_URL) ? process.env.GOOGLE_BUSINESS_REVIEW_URL!.trim() : ''),
    };

    res.json({
      success: true,
      data: {
        ...full,
        products: staff ? full.products : publicProducts,
        coupons: publicCoupons,
        orders: safeOrders,
        paymentLog: staff ? full.paymentLog : [],
        refunds: staff ? full.refunds : [],
        customers: staff ? full.customers : [],
        reviews: safeReviews,
        consultations: staff
          ? full.consultations
          : decoded?.email
          ? full.consultations.filter((c) => c.customerEmail?.toLowerCase() === decoded.email?.toLowerCase())
          : [],
        podRequests: staff ? full.podRequests : [],
        tickets: staff
          ? full.tickets
          : decoded?.email
          ? full.tickets.filter((t) => t.email?.toLowerCase() === decoded.email?.toLowerCase())
          : [],
        contacts: staff ? full.contacts : [],
        newsletter: staff ? full.newsletter : [],
        articles: safeArticles,
        auditLog: staff ? full.auditLog : [],
        inventoryLedger: staff ? full.inventoryLedger : [],
        inHouseSales: staff ? full.inHouseSales ?? [] : [],
        salesPartners: staff ? full.salesPartners ?? [] : [],
        outsourcedSales: staff ? full.outsourcedSales ?? [] : [],
        partnerPayouts: staff ? full.partnerPayouts ?? [] : [],
        promoPopup: staff || popupVisible ? full.promoPopup : { ...full.promoPopup, enabled: false },
        settings: safeSettings,
        integrations: integrationsStatus(),
        hostingerBackend: getHostingerSyncState(),
        session: decoded ? { role: decoded.role, name: decoded.name, email: decoded.email, phone: decoded.phone } : null,
      },
    });
  });

  router.post('/admin/hostinger-sync', staffGuard, async (_req: Request, res: Response) => {
    const state = await syncFromHostinger(store);
    store.addAuditLog(`Synced ${state.syncedProducts} products & ${state.syncedBlogs} blogs from Hostinger backend`, 'Hostinger Sync');
    res.json({ success: state.reachable, data: state });
  });

  // 2. Authentication (Customer OTP, Google, Admin Setup + 2FA)
  router.get('/auth/config', (_req: Request, res: Response) => {
    res.json({
      success: true,
      data: {
        phoneOtpRequired: process.env.PHONE_OTP_REQUIRED === 'true',
        googleClientId: isRealEnvValue(process.env.GOOGLE_CLIENT_ID) ? process.env.GOOGLE_CLIENT_ID!.trim() : '',
        ...integrationsStatus(),
      },
    });
  });

  router.get('/auth/me', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const decoded = token ? verifyToken(token, getJwtSigningSecret(store)) : null;
    if (!decoded) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }
    res.json({ success: true, data: decoded });
  });

  router.post('/auth/logout', (req: Request, res: Response) => {
    const isHttps = req.secure || String(req.headers['x-forwarded-proto'] || '').includes('https');
    res.clearCookie('als_token', { path: '/', sameSite: isHttps ? 'none' : 'lax', secure: isHttps });
    res.json({ success: true });
  });

  // Customer Email + Password Login & Signup (bridged to live Hostinger backend)
  router.post('/auth/login', authRateLimit, async (req: Request, res: Response) => {
    const { email, password } = req.body as { email?: string; password?: string };
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      res.status(400).json({ success: false, message: 'Please provide email and password.' });
      return;
    }
    const remote = await callHostingerApi<{
      token?: string;
      accessToken?: string;
      user?: { id?: string; name?: string; email?: string; phone?: string; role?: string };
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: cleanEmail, password }),
    });
    if (!remote.ok) {
      res.status(remote.status || 401).json({
        success: false,
        message: remote.message || 'Invalid email or password.',
      });
      return;
    }
    const remoteUser = remote.data?.user;
    const fullName = remoteUser?.name || cleanEmail.split('@')[0];
    const localToken = signToken(
      {
        sub: remoteUser?.id || `hostinger-${cleanEmail}`,
        role: 'CUSTOMER',
        name: fullName,
        email: remoteUser?.email || cleanEmail,
        phone: remoteUser?.phone,
      },
      getJwtSigningSecret(store)
    );
    setAuthCookie(req, res, localToken);
    res.json({
      success: true,
      data: {
        token: localToken,
        hostingerToken: remote.data?.token || remote.data?.accessToken,
        email: remoteUser?.email || cleanEmail,
        fullName,
        phone: remoteUser?.phone || '',
      },
    });
  });

  router.post('/auth/signup', authRateLimit, async (req: Request, res: Response) => {
    const { name, email, password, phone } = req.body as {
      name?: string;
      email?: string;
      password?: string;
      phone?: string;
    };
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!name?.trim() || !cleanEmail || !password) {
      res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
      return;
    }
    const remote = await callHostingerApi<{
      token?: string;
      user?: { id?: string; name?: string; email?: string; phone?: string };
    }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name: name.trim(), email: cleanEmail, password, phone }),
    });
    if (!remote.ok) {
      res.status(remote.status || 400).json({
        success: false,
        message: remote.message || 'Unable to register account.',
      });
      return;
    }
    const fullName = remote.data?.user?.name || name.trim();
    const localToken = signToken(
      {
        sub: remote.data?.user?.id || `hostinger-${cleanEmail}`,
        role: 'CUSTOMER',
        name: fullName,
        email: cleanEmail,
        phone,
      },
      getJwtSigningSecret(store)
    );
    res.status(201).json({
      success: true,
      data: {
        token: localToken,
        hostingerToken: remote.data?.token,
        email: cleanEmail,
        fullName,
        phone: phone || '',
      },
    });
  });

  router.post('/auth/otp/send', otpSendLimit, async (req: Request, res: Response) => {
    const { phone, email } = req.body as { phone?: string; email?: string };
    const target = String(phone || email || '').trim();
    if (!target || target.length < 6) {
      res.status(400).json({ success: false, message: 'Enter a valid 10-digit mobile number or email address.' });
      return;
    }
    const otp = crypto.randomInt(100000, 999999).toString();
    const challengeId = `otp-${crypto.randomUUID()}`;
    const otpHash = hashPassword(otp);
    const expiresAt = Date.now() + 10 * 60 * 1000;

    store.db
      .prepare(
        'INSERT INTO otp_challenges (id, target, otp_hash, attempts, expires_at, consumed, created_at) VALUES (?, ?, ?, 0, ?, 0, ?)'
      )
      .run(challengeId, target, otpHash, expiresAt, new Date().toISOString());

    let delivery: 'msg91' | 'preview' = 'preview';
    if (process.env.SMS_DRIVER === 'msg91' && isRealEnvValue(process.env.MSG91_AUTH_KEY) && phone) {
      try {
        const cleanPhone = phone.replace(/\D/g, '');
        const resp = await fetch('https://control.msg91.com/api/v5/otp', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            authkey: process.env.MSG91_AUTH_KEY!.trim(),
          },
          body: JSON.stringify({
            template_id: isRealEnvValue(process.env.MSG91_TEMPLATE_ID) ? process.env.MSG91_TEMPLATE_ID!.trim() : '',
            mobile: cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone,
            otp,
          }),
          signal: AbortSignal.timeout(4000),
        });
        if (resp.ok) delivery = 'msg91';
      } catch {
        delivery = 'preview';
      }
    }

    if (delivery !== 'msg91' && process.env.NODE_ENV === 'production') {
      store.db.prepare('DELETE FROM otp_challenges WHERE id = ?').run(challengeId);
      res.status(503).json({
        success: false,
        message: 'SMS OTP delivery is not configured yet. Please configure MSG91 credentials or sign in with email.',
      });
      return;
    }

    res.json({
      success: true,
      data: {
        challengeId,
        target,
        delivery,
        expiresInSeconds: 600,
        ...(delivery === 'preview' && process.env.NODE_ENV !== 'production' ? { devOtp: otp } : {}),
      },
    });
  });

  router.post('/auth/otp/verify', authRateLimit, (req: Request, res: Response) => {
    const { challengeId, target, otp, fullName, email } = req.body as {
      challengeId?: string;
      target?: string;
      otp?: string;
      fullName?: string;
      email?: string;
    };
    const cleanOtp = String(otp || '').trim();
    if (!cleanOtp || cleanOtp.length !== 6) {
      res.status(400).json({ success: false, message: 'Please enter the 6-digit OTP.' });
      return;
    }

    const row = (challengeId
      ? store.db.prepare('SELECT * FROM otp_challenges WHERE id = ?').get(challengeId)
      : store.db
          .prepare('SELECT * FROM otp_challenges WHERE target = ? AND consumed = 0 ORDER BY rowid DESC LIMIT 1')
          .get(String(target || '').trim())) as
      | { id: string; target: string; otp_hash: string; attempts: number; expires_at: number; consumed: number }
      | undefined;

    if (!row || row.consumed === 1) {
      res.status(400).json({ success: false, message: 'OTP challenge not found or already used. Request a new OTP.' });
      return;
    }
    if (Date.now() > row.expires_at) {
      res.status(400).json({ success: false, message: 'OTP expired. Please request a fresh code.' });
      return;
    }
    if (row.attempts >= 5) {
      res.status(429).json({ success: false, message: 'Too many incorrect OTP attempts. Request a new code.' });
      return;
    }

    const matches = verifyPassword(cleanOtp, row.otp_hash);
    if (!matches) {
      store.db.prepare('UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = ?').run(row.id);
      res.status(400).json({ success: false, message: 'Invalid 6-digit OTP.' });
      return;
    }

    store.db.prepare('UPDATE otp_challenges SET consumed = 1 WHERE id = ?').run(row.id);

    const customerPhone = row.target.includes('@') ? '' : row.target;
    const customerEmail = email || (row.target.includes('@') ? row.target : '');
    const resolvedName = fullName?.trim() || 'Devotee';

    // Ensure customer record exists
    const existingCust = store.db
      .prepare("SELECT * FROM customers WHERE phone = ? OR (email != '' AND email = ?)")
      .get(customerPhone, customerEmail) as { data_json?: string } | undefined;
    if (!existingCust) {
      const cust: CustomerRecord = {
        id: `cust-${Date.now()}`,
        name: resolvedName,
        email: customerEmail || 'guest@astrologicalsolutions.in',
        phone: customerPhone || '+91 00000 00000',
        city: 'India',
        ordersCount: 0,
        lifetimeValue: 0,
        tier: 'Verified',
        role: 'CUSTOMER',
      };
      store.db
        .prepare('INSERT INTO customers (id, email, phone, data_json) VALUES (?, ?, ?, ?)')
        .run(cust.id, cust.email, cust.phone, JSON.stringify(cust));
    }

    const token = signToken(
      {
        sub: existingCust ? (JSON.parse(existingCust.data_json!) as CustomerRecord).id : `user-${Date.now()}`,
        role: 'CUSTOMER',
        name: resolvedName,
        email: customerEmail,
        phone: customerPhone,
      },
      getJwtSigningSecret(store)
    );

    setAuthCookie(req, res, token);

    res.json({
      success: true,
      data: {
        token,
        verified: true,
        phone: customerPhone,
        email: customerEmail,
        fullName: resolvedName,
      },
    });
  });

  router.post('/auth/google', authRateLimit, async (req: Request, res: Response) => {
    const { idToken, email, name } = req.body as { idToken?: string; email?: string; name?: string };
    let verifiedEmail = email?.trim() || '';
    let verifiedName = name?.trim() || '';

    if (isRealEnvValue(process.env.GOOGLE_CLIENT_ID)) {
      if (!idToken) {
        res.status(400).json({ success: false, message: 'Google ID token is required.' });
        return;
      }
      const resp = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`, {
        signal: AbortSignal.timeout(4000),
      });
      if (!resp.ok) {
        res.status(401).json({ success: false, message: 'Invalid Google credential token.' });
        return;
      }
      const payload = (await resp.json()) as { aud?: string; email?: string; name?: string };
      if (payload.aud !== process.env.GOOGLE_CLIENT_ID!.trim() || !payload.email) {
        res.status(401).json({ success: false, message: 'Google client audience mismatch.' });
        return;
      }
      verifiedEmail = payload.email;
      verifiedName = payload.name || verifiedEmail.split('@')[0];
    } else if (process.env.NODE_ENV === 'production') {
      res.status(503).json({
        success: false,
        message: 'Google Sign-In is not configured on this server yet.',
      });
      return;
    }

    if (!verifiedEmail) {
      res.status(400).json({ success: false, message: 'Email is required for Google sign-in.' });
      return;
    }

    const token = signToken(
      { sub: `google-${verifiedEmail}`, role: 'CUSTOMER', name: verifiedName || 'Guest', email: verifiedEmail },
      getJwtSigningSecret(store)
    );
    setAuthCookie(req, res, token);
    res.json({
      success: true,
      data: {
        token,
        email: verifiedEmail,
        fullName: verifiedName || 'Devotee',
        firstSignInDiscountEligible: true,
      },
    });
  });

  // Admin Auth Status & First-Run Bootstrap
  router.get('/auth/admin/status', (_req: Request, res: Response) => {
    const row = store.db.prepare('SELECT COUNT(*) as cnt FROM admin_accounts').get() as { cnt: number };
    const envPassConfigured = isRealEnvValue(process.env.ADMIN_PASSCODE);
    res.json({
      success: true,
      data: {
        bootstrapRequired: row.cnt === 0 && !envPassConfigured,
        envPasscodeConfigured: envPassConfigured,
      },
    });
  });

  router.post('/auth/admin/bootstrap', authRateLimit, (req: Request, res: Response) => {
    const { email, passcode, role } = req.body as { email?: string; passcode?: string; role?: 'Owner' | 'Support Staff' };
    const existing = store.db.prepare('SELECT COUNT(*) as cnt FROM admin_accounts').get() as { cnt: number };
    if (existing.cnt > 0 || isRealEnvValue(process.env.ADMIN_PASSCODE)) {
      res.status(409).json({ success: false, message: 'Admin access is already configured. Please sign in.' });
      return;
    }
    const defaultAdminEmail = isRealEnvValue(process.env.ADMIN_EMAIL)
      ? process.env.ADMIN_EMAIL!.trim()
      : 'support@astrologicalsolutions.in';
    const cleanEmail = String(email || defaultAdminEmail).trim().toLowerCase();
    const cleanPass = String(passcode || '');
    if (!cleanEmail.includes('@') || cleanPass.length < 8) {
      res.status(400).json({ success: false, message: 'Use a valid email and passcode of at least 8 characters.' });
      return;
    }
    const mappedRole = role === 'Support Staff' ? 'SUPPORT' : 'ADMIN';
    const hash = hashPassword(cleanPass);
    const id = `adm-${Date.now()}`;
    store.db
      .prepare('INSERT INTO admin_accounts (id, email, role, password_hash, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(id, cleanEmail, mappedRole, hash, new Date().toISOString());

    const token = signToken(
      { sub: id, role: mappedRole, name: mappedRole === 'ADMIN' ? 'Studio Owner' : 'Support Staff', email: cleanEmail },
      getJwtSigningSecret(store)
    );
    store.addAuditLog(`Initialized first-run admin account (${cleanEmail})`, 'Security');
    setAuthCookie(req, res, token);
    res.status(201).json({
      success: true,
      data: { token, role: mappedRole === 'ADMIN' ? 'Owner' : 'Support Staff', email: cleanEmail },
    });
  });

  router.post('/auth/admin/login', authRateLimit, (req: Request, res: Response) => {
    const { email, password, requestedRole } = req.body as {
      email?: string;
      password?: string;
      requestedRole?: 'Owner' | 'Support Staff';
    };
    const cleanEmail = String(email || '').trim().toLowerCase();
    const lockKey = `${req.ip}:${cleanEmail}`;
    const lock = adminLoginFailures.get(lockKey);
    if (lock && Date.now() < lock.lockedUntil) {
      res.status(429).json({
        success: false,
        message: 'Too many failed admin sign-in attempts. Please wait 10 minutes before retrying.',
      });
      return;
    }

    if (!cleanEmail || !password) {
      res.status(400).json({ success: false, message: 'Email and passcode are required.' });
      return;
    }

    const envPass = isRealEnvValue(process.env.ADMIN_PASSCODE) ? process.env.ADMIN_PASSCODE!.trim() : '';
    const acct = store.db
      .prepare('SELECT * FROM admin_accounts WHERE email = ?')
      .get(cleanEmail) as { id: string; email: string; role: 'ADMIN' | 'SUPPORT'; password_hash: string } | undefined;

    let verified = false;
    let role: 'ADMIN' | 'SUPPORT' = requestedRole === 'Support Staff' ? 'SUPPORT' : 'ADMIN';

    if (acct) {
      verified = verifyPassword(password, acct.password_hash);
      role = acct.role;
    } else if (envPass) {
      const a = Buffer.from(password);
      const b = Buffer.from(envPass);
      verified = a.length === b.length && crypto.timingSafeEqual(a, b);
    }

    if (!verified) {
      const nextCount = (lock?.count ?? 0) + 1;
      adminLoginFailures.set(lockKey, {
        count: nextCount,
        lockedUntil: nextCount >= 5 ? Date.now() + 10 * 60 * 1000 : 0,
      });
      res.status(401).json({ success: false, message: 'Invalid studio credentials.' });
      return;
    }

    adminLoginFailures.delete(lockKey);

    // Issue 6-digit 2FA server challenge
    const code = crypto.randomInt(100000, 999999).toString();
    const challengeId = `adm2fa-${crypto.randomUUID()}`;
    store.db
      .prepare(
        'INSERT INTO otp_challenges (id, target, otp_hash, attempts, expires_at, consumed, created_at) VALUES (?, ?, ?, 0, ?, 0, ?)'
      )
      .run(challengeId, `admin:${cleanEmail}:${role}`, hashPassword(code), Date.now() + 10 * 60 * 1000, new Date().toISOString());

    const isProd = process.env.NODE_ENV === 'production';
    const smtpReady = integrationsStatus().smtpConfigured;
    if (isProd && !smtpReady) {
      store.db.prepare('DELETE FROM otp_challenges WHERE id = ?').run(challengeId);
      res.status(503).json({
        success: false,
        message: 'Admin 2FA email delivery is not configured yet. Configure SMTP_HOST, SMTP_USER, and SMTP_PASS on the server.',
      });
      return;
    }

    res.json({
      success: true,
      data: {
        challengeId,
        role: role === 'ADMIN' ? 'Owner' : 'Support Staff',
        dev2faCode: smtpReady || isProd ? undefined : code,
      },
    });
  });

  router.post('/auth/admin/verify-2fa', authRateLimit, (req: Request, res: Response) => {
    const { challengeId, code } = req.body as { challengeId?: string; code?: string };
    const cleanCode = String(code || '').trim();
    const row = store.db
      .prepare('SELECT * FROM otp_challenges WHERE id = ?')
      .get(String(challengeId || '')) as
      | { id: string; target: string; otp_hash: string; attempts: number; expires_at: number; consumed: number }
      | undefined;

    if (!row || row.consumed === 1 || Date.now() > row.expires_at) {
      res.status(400).json({ success: false, message: '2FA challenge expired. Restart sign-in.' });
      return;
    }
    if (row.attempts >= 5) {
      store.db.prepare('UPDATE otp_challenges SET consumed = 1 WHERE id = ?').run(row.id);
      res.status(429).json({ success: false, message: 'Too many invalid 2FA attempts. Restart sign-in.' });
      return;
    }
    if (!verifyPassword(cleanCode, row.otp_hash)) {
      store.db.prepare('UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = ?').run(row.id);
      res.status(401).json({ success: false, message: 'Invalid 6-digit 2FA code.' });
      return;
    }
    store.db.prepare('UPDATE otp_challenges SET consumed = 1 WHERE id = ?').run(row.id);

    const [, email, roleStr] = row.target.split(':');
    const role = roleStr === 'SUPPORT' ? 'SUPPORT' : 'ADMIN';
    const token = signToken(
      {
        sub: `admin-${email}`,
        role,
        name: role === 'ADMIN' ? 'Studio Owner' : 'Support Staff',
        email,
      },
      getJwtSigningSecret(store)
    );
    store.addAuditLog(`Admin 2FA verified sign-in (${email} · ${role})`, 'Security');

    setAuthCookie(req, res, token);

    res.json({
      success: true,
      data: {
        token,
        role: role === 'ADMIN' ? 'Owner' : 'Support Staff',
        email,
      },
    });
  });

  // 3. Products, Variants, Categories & Media Upload Manager
  router.get('/categories', (_req: Request, res: Response) => {
    res.json({ success: true, data: store.getKv('categories', []) });
  });

  router.put('/categories', staffGuard, (req: Request, res: Response) => {
    const categories = req.body as CategoryConfig[];
    if (!Array.isArray(categories)) {
      res.status(400).json({ success: false, message: 'Categories array required.' });
      return;
    }
    store.setKv('categories', categories);
    store.addAuditLog(`Updated storefront category visibility/ordering (${categories.length} items)`, 'Admin');
    res.json({ success: true, data: categories });
  });

  router.get('/products', (req: Request, res: Response) => {
    const includeDemo = req.query.includeDemo === '1' && isStaffAuth(req);
    let list = includeDemo ? store.getProducts() : store.getPublicProducts();
    const { category, search, featuredGroup, bestSeller, featured } = req.query as Record<string, string>;
    if (category && category !== 'All') list = list.filter((p) => p.category === category);
    if (featuredGroup) list = list.filter((p) => p.featuredGroup === featuredGroup);
    if (bestSeller === 'true') list = list.filter((p) => p.isBestSeller);
    if (featured === 'true') list = list.filter((p) => Boolean(p.featuredGroup));
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.graha.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    res.json({ success: true, data: list });
  });

  router.get('/products/best-sellers', (_req: Request, res: Response) => {
    res.json({ success: true, data: store.getPublicProducts().filter((p) => p.isBestSeller) });
  });

  router.get('/products/featured', (_req: Request, res: Response) => {
    res.json({ success: true, data: store.getPublicProducts().filter((p) => Boolean(p.featuredGroup)) });
  });

  router.get('/products/top-rated', (_req: Request, res: Response) => {
    res.json({ success: true, data: store.getPublicProducts().slice(0, 6) });
  });

  router.get('/products/:id', (req: Request, res: Response) => {
    const prod = store.getProductById(req.params.id);
    if (!prod) {
      res.status(404).json({ success: false, message: 'Product not found.' });
      return;
    }
    if (!isStaffAuth(req) && (prod.publishStatus !== 'published' || (process.env.NODE_ENV === 'production' && store.isLegacyDemoProduct(prod)))) {
      res.status(404).json({ success: false, message: 'Product not found.' });
      return;
    }
    res.json({ success: true, data: prod });
  });

  router.post('/products', staffGuard, (req: Request, res: Response) => {
    const payload = req.body as Product;
    if (!payload?.name || !payload?.sku) {
      res.status(400).json({ success: false, message: 'Product name and SKU are required.' });
      return;
    }
    const id = payload.id || `prod-${Date.now()}`;
    const saved = store.upsertProduct({ ...payload, id });
    store.recordInventoryLedger({
      productId: saved.id,
      sku: saved.sku,
      productName: saved.name,
      delta: saved.stock,
      previousStock: 0,
      newStock: saved.stock,
      reason: 'Created SKU in Admin',
      actor: 'Admin',
    });
    store.addAuditLog(`Created product ${saved.name} (${saved.sku})`, 'Products');
    res.status(201).json({ success: true, data: saved });
  });

  router.put('/products/:id', staffGuard, (req: Request, res: Response) => {
    const existing = store.getProductById(req.params.id);
    const payload = req.body as Product;
    const prevStock = existing?.stock ?? 0;
    const saved = store.upsertProduct({ ...payload, id: req.params.id });
    if (saved.stock !== prevStock) {
      store.recordInventoryLedger({
        productId: saved.id,
        sku: saved.sku,
        productName: saved.name,
        delta: saved.stock - prevStock,
        previousStock: prevStock,
        newStock: saved.stock,
        reason: 'Admin Product / Variant Update',
        actor: 'Admin',
      });
    }
    store.addAuditLog(`Updated product ${saved.name} (${saved.sku})`, 'Products');
    res.json({ success: true, data: saved });
  });

  router.delete('/products/:id', staffGuard, (req: Request, res: Response) => {
    const existing = store.getProductById(req.params.id);
    if (!existing) {
      res.status(404).json({ success: false, message: 'Product not found.' });
      return;
    }
    store.deleteProduct(req.params.id);
    store.addAuditLog(`Deleted product ${existing.name} (${existing.sku})`, 'Products');
    res.json({ success: true });
  });

  router.get('/inventory-ledger', staffGuard, (_req: Request, res: Response) => {
    res.json({ success: true, data: store.getInventoryLedger(120) });
  });

  router.post('/media/upload', staffGuard, (req: Request, res: Response) => {
    const { filename, dataUrl } = req.body as { filename?: string; dataUrl?: string };
    if (!dataUrl || typeof dataUrl !== 'string') {
      res.status(400).json({ success: false, message: 'Missing file dataUrl.' });
      return;
    }
    const match = /^data:(image\/(?:png|jpeg|jpg|webp|gif)|application\/pdf);base64,(.+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ success: false, message: 'Unsupported file format. Upload PNG, JPG, WEBP, GIF, or PDF.' });
      return;
    }
    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.byteLength > 5 * 1024 * 1024) {
      res.status(413).json({ success: false, message: 'File exceeds 5MB limit.' });
      return;
    }
    const extMap: Record<string, string> = {
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/webp': 'webp',
      'image/gif': 'gif',
      'application/pdf': 'pdf',
    };
    const ext = extMap[mime] || 'bin';
    // Verify magic bytes match declared MIME type
    const hex = buffer.subarray(0, 12).toString('hex').toLowerCase();
    const sigValid =
      (mime === 'image/png' && hex.startsWith('89504e47')) ||
      ((mime === 'image/jpeg' || mime === 'image/jpg') && hex.startsWith('ffd8ff')) ||
      (mime === 'image/gif' && (hex.startsWith('474946383761') || hex.startsWith('474946383961'))) ||
      (mime === 'image/webp' && hex.startsWith('52494646') && buffer.subarray(8, 12).toString('ascii') === 'WEBP') ||
      (mime === 'application/pdf' && buffer.subarray(0, 5).toString('ascii') === '%PDF-');
    if (!sigValid) {
      res.status(400).json({ success: false, message: 'Uploaded file content does not match declared file format.' });
      return;
    }
    const uploadsDir = path.resolve(resolveUploadsDir());
    const safeName = `${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(uploadsDir, safeName);
    if (!targetPath.startsWith(uploadsDir + path.sep)) {
      res.status(400).json({ success: false, message: 'Invalid upload destination.' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    const url = `/uploads/studio/${safeName}`;
    store.addAuditLog(`Uploaded media asset ${filename || safeName}`, 'Media');
    res.status(201).json({ success: true, data: { url, mime, filename: filename || safeName } });
  });

  // 3B. Product 3D Asset Generation & Approval Pipeline
  router.post('/products/:id/3d/generate', staffGuard, async (req: AuthedRequest, res: Response) => {
    const prod = store.getProductById(req.params.id);
    if (!prod) {
      res.status(404).json({ success: false, message: 'Product not found.' });
      return;
    }
    const sourceImageUrl = String((req.body as { sourceImageUrl?: string })?.sourceImageUrl || prod.imageUrl || '').trim();
    const provider = (process.env.IMAGE_TO_3D_PROVIDER || '').trim() || 'external-api';
    const endpoint = (process.env.IMAGE_TO_3D_ENDPOINT || '').trim();
    const apiKey = (process.env.IMAGE_TO_3D_API_KEY || '').trim();

    if (!sourceImageUrl) {
      res.status(400).json({ success: false, message: 'Product has no source image URL to generate a 3D model from.' });
      return;
    }

    if (!isRealEnvValue(endpoint) || !isRealEnvValue(apiKey)) {
      const asset: Product3DAsset = {
        status: 'failed',
        sourceImageUrl,
        provider: 'unconfigured',
        notes:
          'External image-to-3D generation service is not configured. Set IMAGE_TO_3D_ENDPOINT and IMAGE_TO_3D_API_KEY on the server, or upload/attach an approved .glb/.gltf URL manually.',
        generatedAt: new Date().toISOString(),
      };
      const saved = store.upsertProduct({ ...prod, model3d: asset });
      store.addAuditLog(`3D generation requested for ${prod.sku} (service unconfigured)`, req.auth?.name || 'Admin');
      res.status(200).json({
        success: true,
        configured: false,
        data: saved,
        message: asset.notes,
      });
      return;
    }

    if (!isSafePublicHttpUrl(endpoint) || !isSafePublicHttpUrl(sourceImageUrl)) {
      res.status(400).json({
        success: false,
        message: 'Configured 3D endpoint and source image URL must be valid public HTTP(S) URLs.',
      });
      return;
    }

    try {
      const upstream = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          imageUrl: sourceImageUrl,
          productId: prod.id,
          sku: prod.sku,
          format: 'glb',
        }),
        signal: AbortSignal.timeout(15000),
      });
      const json = (await upstream.json().catch(() => ({}))) as { jobId?: string; id?: string; modelUrl?: string; message?: string };
      if (!upstream.ok) {
        const failedAsset: Product3DAsset = {
          status: 'failed',
          sourceImageUrl,
          provider,
          notes: json.message || `3D provider returned HTTP ${upstream.status}`,
          generatedAt: new Date().toISOString(),
        };
        const saved = store.upsertProduct({ ...prod, model3d: failedAsset });
        res.status(502).json({ success: false, data: saved, message: failedAsset.notes });
        return;
      }
      const asset: Product3DAsset = {
        status: json.modelUrl ? 'draft' : 'generating',
        modelUrl: json.modelUrl,
        sourceImageUrl,
        provider,
        jobId: json.jobId || json.id,
        notes: json.modelUrl ? 'Draft 3D model generated. Inspect carefully before approving for storefront.' : 'Generation job submitted to configured 3D provider.',
        generatedAt: new Date().toISOString(),
      };
      const saved = store.upsertProduct({ ...prod, model3d: asset });
      store.addAuditLog(`Started image-to-3D generation for ${prod.sku} (${asset.status})`, req.auth?.name || 'Admin');
      res.json({ success: true, configured: true, data: saved });
    } catch (err) {
      const notes = err instanceof Error ? err.message : 'Unable to contact 3D generation endpoint.';
      const saved = store.upsertProduct({
        ...prod,
        model3d: { status: 'failed', sourceImageUrl, provider, notes, generatedAt: new Date().toISOString() },
      });
      res.status(502).json({ success: false, data: saved, message: notes });
    }
  });

  router.put('/products/:id/3d/status', staffGuard, (req: AuthedRequest, res: Response) => {
    const prod = store.getProductById(req.params.id);
    if (!prod) {
      res.status(404).json({ success: false, message: 'Product not found.' });
      return;
    }
    const body = req.body as Partial<Product3DAsset>;
    const allowedStatuses = new Set(['none', 'generating', 'draft', 'approved', 'rejected', 'failed']);
    const nextStatus = body.status && allowedStatuses.has(body.status) ? body.status : prod.model3d?.status || 'none';
    const nextModelUrl = body.modelUrl !== undefined ? String(body.modelUrl || '').trim() : prod.model3d?.modelUrl;
    if (nextModelUrl && !/^https?:\/\/|^\/uploads\//i.test(nextModelUrl)) {
      res.status(400).json({ success: false, message: 'Model URL must be an https:// URL or /uploads/ path.' });
      return;
    }
    const asset: Product3DAsset = {
      ...prod.model3d,
      status: nextStatus,
      modelUrl: nextModelUrl || undefined,
      sourceImageUrl: body.sourceImageUrl ?? prod.model3d?.sourceImageUrl ?? prod.imageUrl,
      provider: body.provider ?? prod.model3d?.provider ?? 'manual',
      notes: body.notes ?? prod.model3d?.notes,
      approvedAt: nextStatus === 'approved' ? new Date().toISOString() : prod.model3d?.approvedAt,
      approvedBy: nextStatus === 'approved' ? req.auth?.name || 'Admin' : prod.model3d?.approvedBy,
    };
    const saved = store.upsertProduct({ ...prod, model3d: asset });
    store.addAuditLog(`Updated 3D asset status for ${prod.sku} -> ${nextStatus}`, req.auth?.name || 'Admin');
    res.json({ success: true, data: saved });
  });

  // 4. Coupons & Admin-Controlled Promotional Coupon Pop-up
  router.get('/coupons', (req: Request, res: Response) => {
    const all = store.getCoupons();
    res.json({ success: true, data: isStaffAuth(req) ? all : all.filter((c) => c.active) });
  });

  router.post('/coupons/validate', async (req: Request, res: Response) => {
    const { code, items, subtotal, customerPhone, customerEmail } = req.body as {
      code?: string;
      items?: CartItem[];
      subtotal?: number;
      customerPhone?: string;
      customerEmail?: string;
    };
    const products = store.getProducts();
    const coupons = store.getCoupons();
    const existingOrders = store.getOrders();
    const isFirstOrder = !existingOrders.some(
      (o) =>
        o.status !== 'Cancelled' &&
        ((customerPhone && o.customerPhone === customerPhone) ||
          (customerEmail && o.customerEmail.toLowerCase() === customerEmail.toLowerCase()))
    );
    const localMatched = coupons.some((c) => c.code.toUpperCase() === String(code || '').trim().toUpperCase());
    if (!localMatched && code?.trim()) {
      const remote = await callHostingerApi<{ discountAmount?: number; valid?: boolean; coupon?: { code?: string; type?: string; value?: number } }>(
        '/coupons/validate',
        {
          method: 'POST',
          body: JSON.stringify({ code: code.trim(), orderAmount: Number(subtotal || 0) }),
        }
      );
      if (remote.ok && remote.data) {
        const discount = Number(remote.data.discountAmount || 0);
        res.json({
          success: true,
          data: {
            valid: remote.data.valid !== false && discount > 0,
            discount,
            freeShipping: false,
            message: discount > 0 ? `Applied Hostinger coupon ${code.trim().toUpperCase()} (-₹${discount})` : 'Coupon validated.',
          },
        });
        return;
      }
    }
    const result = evaluateCoupon(coupons, code, items || [], products, Number(subtotal || 0), isFirstOrder);
    res.json({ success: true, data: result });
  });

  router.post('/coupons', staffGuard, (req: Request, res: Response) => {
    const coupon = req.body as PromoCoupon;
    if (!coupon?.code) {
      res.status(400).json({ success: false, message: 'Coupon code is required.' });
      return;
    }
    const saved = store.upsertCoupon(coupon);
    store.addAuditLog(`Saved coupon ${saved.code}`, 'Coupons');
    res.status(201).json({ success: true, data: saved });
  });

  router.put('/coupons/:code', staffGuard, (req: Request, res: Response) => {
    const saved = store.upsertCoupon({ ...(req.body as PromoCoupon), code: req.params.code });
    store.addAuditLog(`Updated coupon ${saved.code} (active: ${saved.active})`, 'Coupons');
    res.json({ success: true, data: saved });
  });

  router.delete('/coupons/:code', staffGuard, (req: Request, res: Response) => {
    store.deleteCoupon(req.params.code);
    store.addAuditLog(`Deleted coupon ${req.params.code}`, 'Coupons');
    res.json({ success: true });
  });

  router.get('/promotional-popup', (req: Request, res: Response) => {
    const popup = store.getKv<PromotionalPopupConfig>('promo_popup', INITIAL_PROMOTIONAL_POPUP);
    if (req.query.admin === '1') {
      if (!isStaffAuth(req)) {
        res.status(401).json({ success: false, message: 'Staff authentication required.' });
        return;
      }
      res.json({ success: true, data: popup });
      return;
    }
    const now = new Date().toISOString().slice(0, 10);
    const withinStart = !popup.startsAt || now >= popup.startsAt;
    const withinEnd = !popup.endsAt || now <= popup.endsAt;
    const isVisible = Boolean(popup.enabled && withinStart && withinEnd);
    res.json({
      success: true,
      data: isVisible ? popup : { ...popup, enabled: false },
    });
  });

  router.put('/promotional-popup', staffGuard, (req: Request, res: Response) => {
    const body = req.body as PromotionalPopupConfig;
    const saved: PromotionalPopupConfig = {
      ...INITIAL_PROMOTIONAL_POPUP,
      ...body,
      couponCode: String(body.couponCode || '').trim().toUpperCase(),
      updatedAt: new Date().toISOString(),
    };
    store.setKv('promo_popup', saved);
    store.addAuditLog(
      `Promotional coupon pop-up ${saved.enabled ? 'ENABLED' : 'DISABLED'} (${saved.couponCode || 'no code'})`,
      'Marketing'
    );
    res.json({ success: true, data: saved });
  });

  // 5. Settings & Shiprocket Serviceability (with mandatory upward ₹10 rounding)
  router.get('/settings', (_req: Request, res: Response) => {
    res.json({
      success: true,
      data: {
        settings: store.getKv<StudioSettings>('studio_settings', INITIAL_SETTINGS),
        shippingRules: store.getKv<ShippingRule>('shipping_rules', INITIAL_SHIPPING_RULE),
        whatsapp: store.getKv<WhatsAppConfig>('whatsapp', INITIAL_WHATSAPP_CONFIG),
        hero: store.getKv<HeroConfig>('hero', INITIAL_HERO_CONFIG),
        banners: store.getKv<ScheduledBanner[]>('banners', []),
        announcements: store.getKv('announcements', []),
        whyChooseUs: store.getKv<WhyChooseUsPoint[]>('why_choose_us', []),
        faqs: store.getKv<FaqItem[]>('faqs', []),
        seoConfigs: store.getKv<SeoConfigEntry[]>('seo_configs', []),
      },
    });
  });

  router.put('/settings', staffGuard, (req: AuthedRequest, res: Response) => {
    const body = req.body as Record<string, unknown>;
    if (body.studioSettings && req.auth?.role !== 'ADMIN') {
      res.status(403).json({ success: false, message: 'Only Business Owner can modify GST & core studio settings.' });
      return;
    }
    if (body.studioSettings) store.setKv('studio_settings', body.studioSettings);
    if (body.shippingRules) store.setKv('shipping_rules', body.shippingRules);
    if (body.whatsapp) store.setKv('whatsapp', body.whatsapp);
    if (body.hero) store.setKv('hero', body.hero);
    if (body.banners) store.setKv('banners', body.banners);
    if (body.announcements) store.setKv('announcements', body.announcements);
    if (body.whyChooseUs) store.setKv('why_choose_us', body.whyChooseUs);
    if (body.faqs) store.setKv('faqs', body.faqs);
    if (body.seoConfigs) store.setKv('seo_configs', body.seoConfigs);
    if (body.promoPopup) store.setKv('promo_popup', body.promoPopup);
    store.addAuditLog('Updated studio configuration & CMS settings', req.auth?.name || 'Admin');
    res.json({ success: true });
  });

  router.get('/settings/pincode/:pin', async (req: Request, res: Response) => {
    const rules = store.getKv<ShippingRule>('shipping_rules', INITIAL_SHIPPING_RULE);
    const orderValue = Number(req.query.orderValue || 0);
    const cod = req.query.cod === 'true' || req.query.cod === '1';
    const result = await lookupPinServiceabilityServer(req.params.pin, rules, orderValue, cod);
    res.json({ success: true, data: result });
  });

  // 6. Orders, Checkout, GST PDF Invoice, PayU & Shiprocket
  router.get('/orders', (req: Request, res: Response) => {
    const decoded = getDecodedAuth(req);
    if (!decoded) {
      res.status(401).json({ success: false, message: 'Authentication required to view orders.' });
      return;
    }
    const all = store.getOrders();
    if (decoded.role === 'ADMIN' || decoded.role === 'SUPPORT') {
      res.json({ success: true, data: all });
      return;
    }
    const own = all.filter(
      (o) =>
        (decoded.email && o.customerEmail.toLowerCase() === decoded.email.toLowerCase()) ||
        (decoded.phone && o.customerPhone.replace(/\D/g, '') === decoded.phone.replace(/\D/g, ''))
    );
    res.json({ success: true, data: own });
  });

  router.post('/orders', orderRateLimit, async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        idempotencyKey?: string;
        customerName: string;
        customerPhone: string;
        customerEmail: string;
        address: Address;
        items: CartItem[];
        couponCode?: string;
        applyFirstSignInDiscount?: boolean;
        paymentMethod: PaymentMethod;
        simulatePaymentFailure?: boolean;
        linkedPodId?: string;
      };
      if (!body?.items?.length || !body.customerName || !body.customerPhone || !body.address?.pincode) {
        res.status(400).json({ success: false, message: 'Complete contact, address, and cart items are required.' });
        return;
      }

      const rules = store.getKv<ShippingRule>('shipping_rules', INITIAL_SHIPPING_RULE);
      const pinCheck = await lookupPinServiceabilityServer(
        body.address.pincode,
        rules,
        0,
        body.paymentMethod === 'COD'
      );
      if (!pinCheck.serviceable) {
        res.status(400).json({ success: false, message: pinCheck.message });
        return;
      }

      const { order, duplicate } = store.createOrderTransactional({
        idempotencyKey: body.idempotencyKey,
        customerName: body.customerName,
        customerPhone: body.customerPhone,
        customerEmail: body.customerEmail || 'guest@astrologicalsolutions.in',
        address: {
          ...body.address,
          stateCode: body.address.stateCode || pinCheck.stateCode,
        },
        items: body.items,
        couponCode: body.couponCode,
        applyFirstSignInDiscount: Boolean(body.applyFirstSignInDiscount),
        originalShippingFare: pinCheck.originalFare ?? rules.restOfIndiaRate,
        paymentMethod: body.paymentMethod,
        simulatePaymentFailure: process.env.NODE_ENV !== 'production' && Boolean(body.simulatePaymentFailure),
        courierName: pinCheck.courierName,
        linkedPodId: body.linkedPodId,
      });

      res.status(duplicate ? 200 : 201).json({ success: true, duplicate, data: order });
    } catch (err) {
      res.status(400).json({
        success: false,
        message: err instanceof Error ? err.message : 'Unable to create order.',
      });
    }
  });

  router.post('/orders/:id/cancel', (req: Request, res: Response) => {
    const existing = store.getOrderById(req.params.id);
    if (!existing) {
      res.status(404).json({ success: false, message: 'Order not found.' });
      return;
    }
    if (!isOrderAuthorized(req, existing)) {
      res.status(403).json({ success: false, message: 'Not authorized to cancel this order.' });
      return;
    }
    const { reason } = (req.body || {}) as { reason?: string };
    const updated = store.cancelOrderTransactional(req.params.id, reason || 'Customer Cancelled');
    res.json({ success: true, data: updated });
  });

  router.post('/orders/:id/retry-payment', (req: Request, res: Response) => {
    try {
      const existing = store.getOrderById(req.params.id);
      if (!existing) {
        res.status(404).json({ success: false, message: 'Order not found.' });
        return;
      }
      if (!isOrderAuthorized(req, existing)) {
        res.status(403).json({ success: false, message: 'Not authorized to retry payment for this order.' });
        return;
      }
      const { method } = (req.body || {}) as { method?: PaymentMethod };
      const updated = store.retryOrderPaymentTransactional(req.params.id, method || 'UPI');
      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(400).json({
        success: false,
        message: err instanceof Error ? err.message : 'Payment retry failed.',
      });
    }
  });

  router.put('/orders/:id/status', staffGuard, (req: Request, res: Response) => {
    const ord = store.getOrderById(req.params.id);
    if (!ord) {
      res.status(404).json({ success: false, message: 'Order not found.' });
      return;
    }
    const { status, courierName, awb, fulfillmentNotes } = req.body as {
      status?: OrderStatus;
      courierName?: string;
      awb?: string;
      fulfillmentNotes?: string;
    };
    const nextStatus = status || ord.status;
    const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    const stageIdx = ord.timeline.findIndex((t) => t.stage === nextStatus);
    const nextTimeline = ord.timeline.map((t, idx) =>
      stageIdx >= 0 && idx <= stageIdx ? { ...t, done: true, time: t.done ? t.time : nowTime } : t
    );
    const updated: Order = {
      ...ord,
      status: nextStatus,
      courierName: courierName ?? ord.courierName,
      awb: awb ?? ord.awb,
      fulfillmentNotes: fulfillmentNotes ?? ord.fulfillmentNotes,
      timeline: nextTimeline,
    };
    store.saveOrder(updated);
    store.addAuditLog(`Updated ${ord.id} -> ${nextStatus}`, 'Orders');
    res.json({ success: true, data: updated });
  });

  router.put('/orders/:id/address', (req: Request, res: Response) => {
    const ord = store.getOrderById(req.params.id);
    if (!ord) {
      res.status(404).json({ success: false, message: 'Order not found.' });
      return;
    }
    if (!isOrderAuthorized(req, ord)) {
      res.status(403).json({ success: false, message: 'Not authorized to edit this order address.' });
      return;
    }
    if (!['Order Placed', 'Order Confirmed', 'Processing'].includes(ord.status)) {
      res.status(409).json({ success: false, message: 'Address cannot be edited once packed or shipped.' });
      return;
    }
    const addr = req.body as Address;
    const updated: Order = {
      ...ord,
      destination: `${addr.city}, ${addr.state}`,
      pincode: addr.pincode,
      shippingAddressText: `${addr.street}, ${addr.city}, ${addr.state} ${addr.pincode}`,
    };
    store.saveOrder(updated);
    res.json({ success: true, data: updated });
  });

  router.put('/orders/:id/reschedule', (req: Request, res: Response) => {
    const ord = store.getOrderById(req.params.id);
    if (!ord) {
      res.status(404).json({ success: false, message: 'Order not found.' });
      return;
    }
    if (!isOrderAuthorized(req, ord)) {
      res.status(403).json({ success: false, message: 'Not authorized to reschedule this order.' });
      return;
    }
    const { dateLabel } = req.body as { dateLabel?: string };
    const updated: Order = { ...ord, rescheduledDate: dateLabel };
    store.saveOrder(updated);
    res.json({ success: true, data: updated });
  });

  router.post('/orders/:id/return', (req: Request, res: Response) => {
    const ord = store.getOrderById(req.params.id);
    if (!ord) {
      res.status(404).json({ success: false, message: 'Order not found.' });
      return;
    }
    if (!isOrderAuthorized(req, ord)) {
      res.status(403).json({ success: false, message: 'Not authorized to modify this order.' });
      return;
    }
    const { type, reason, photoNote, adminStatus, reverseAwb } = req.body as ReturnReplacementRequest;
    const updated: Order = {
      ...ord,
      status: 'Return Requested',
      returnRequest: {
        type: type || 'Return',
        reason: reason || 'Customer Request',
        photoNote,
        requestedAt: new Date().toLocaleDateString('en-IN'),
        adminStatus: isStaffAuth(req) && adminStatus ? adminStatus : 'Pending Review',
        reverseAwb: isStaffAuth(req) ? reverseAwb : ord.returnRequest?.reverseAwb,
      },
    };
    store.saveOrder(updated);
    store.addAuditLog(`Recorded ${updated.returnRequest?.type} request on ${ord.id}`, 'Returns');
    res.json({ success: true, data: updated });
  });

  router.post('/orders/:id/email-logs', staffGuard, (req: Request, res: Response) => {
    const ord = store.getOrderById(req.params.id);
    if (!ord) {
      res.status(404).json({ success: false, message: 'Order not found.' });
      return;
    }
    const { channel, subject } = req.body as { channel: 'Email' | 'WhatsApp' | 'SMS'; subject: string };
    const updated: Order = {
      ...ord,
      emailLogs: [
        {
          id: `log-${Date.now()}`,
          subject,
          channel,
          status: 'Sent',
          timestamp: new Date().toLocaleString('en-IN'),
        },
        ...(ord.emailLogs ?? []),
      ],
    };
    store.saveOrder(updated);
    res.json({ success: true, data: updated });
  });

  // Real binary GST PDF Tax Invoice download (staff, owner token, or order idempotency key)
  router.get('/orders/:id/invoice', async (req: Request, res: Response) => {
    const rawId = decodeURIComponent(req.params.id);
    let order = store.getOrderById(rawId);
    if (!order && !rawId.startsWith('#')) {
      order = store.getOrderById(`#${rawId}`);
    }
    if (!order) {
      res.status(404).json({ success: false, message: 'Invoice order not found.' });
      return;
    }
    if (!isOrderAuthorized(req, order)) {
      res.status(403).json({ success: false, message: 'Sign in or provide your order token to download this invoice.' });
      return;
    }
    const settings = store.getKv<StudioSettings>('studio_settings', INITIAL_SETTINGS);
    const pdfBuffer = await buildOrderInvoicePdf(order, settings);
    const safeFile = order.id.replace(/[^a-zA-Z0-9_-]/g, '');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Tax-Invoice-${safeFile}.pdf"`);
    res.send(pdfBuffer);
  });

  router.post('/payments/refund', staffGuard, (req: Request, res: Response) => {
    const { orderId, amount, type } = req.body as { orderId: string; amount: number; type: 'Full' | 'Partial' };
    const ord = store.getOrderById(orderId);
    if (!ord) {
      res.status(404).json({ success: false, message: 'Order not found.' });
      return;
    }
    const refundId = `REF-${Math.floor(1000 + Math.random() * 8999)}`;
    store.db
      .prepare(
        'INSERT INTO refunds (id, order_id, item, amount, type, status, expected_timeline, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      )
      .run(
        refundId,
        ord.id,
        ord.productName,
        amount,
        type,
        'Processed to Source Account',
        '3–5 Business Days',
        new Date().toISOString()
      );
    store.db
      .prepare(
        'INSERT INTO payment_logs (id, order_id, gateway_ref, status, amount, method, customer_name, timestamp, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
      )
      .run(
        `pay-${Date.now()}`,
        ord.id,
        refundId,
        'Refunded',
        amount,
        ord.paymentMethod,
        ord.customerName,
        new Date().toLocaleString('en-IN'),
        new Date().toISOString()
      );
    const nextPayStatus: Order['paymentStatus'] = type === 'Full' ? 'Refunded' : 'Partially Refunded';
    store.saveOrder({ ...ord, paymentStatus: nextPayStatus });
    store.addAuditLog(`Processed ${type} refund ${refundId} (₹${amount}) on ${ord.id}`, 'Payments');
    res.status(201).json({ success: true, data: { refundId, paymentStatus: nextPayStatus } });
  });

  // 7. Reviews, Consultations, PoD & Support
  router.post('/reviews', publicFormLimit, (req: Request, res: Response) => {
    const rev = req.body as Partial<ReviewModerationItem>;
    const comment = String(rev.comment || '').trim();
    const customerName = String(rev.customerName || '').trim();
    const productId = String(rev.productId || '').trim();
    const ratingValue = Math.min(5, Math.max(1, Math.round(Number(rev.ratingValue) || 5)));

    if (!productId || !customerName || comment.length < 8) {
      res.status(400).json({
        success: false,
        message: 'Please provide your name, product, and a review of at least 8 characters.',
      });
      return;
    }

    // Spam guard: block identical duplicate comment on same product
    const existingRows = store.db
      .prepare('SELECT data_json FROM reviews WHERE product_id = ?')
      .all(productId) as { data_json: string }[];
    const duplicate = existingRows.some((r) => {
      const parsed = JSON.parse(r.data_json) as ReviewModerationItem;
      return (
        parsed.customerName.toLowerCase() === customerName.toLowerCase() &&
        parsed.comment.trim().toLowerCase() === comment.toLowerCase()
      );
    });
    if (duplicate) {
      res.status(409).json({ success: false, message: 'This review has already been submitted.' });
      return;
    }

    // Compute Verified Purchase strictly server-side from actual DB orders
    const decoded = getDecodedAuth(req);
    const orders = store.getOrders();
    const verifiedPurchase = Boolean(
      decoded &&
        orders.some(
          (o) =>
            o.status !== 'Cancelled' &&
            ((decoded.email && o.customerEmail.toLowerCase() === decoded.email.toLowerCase()) ||
              (decoded.phone && o.customerPhone.replace(/\D/g, '') === decoded.phone.replace(/\D/g, ''))) &&
            o.items.some((it) => it.productId === productId)
        )
    );

    const id = `rev-${Date.now()}-${Math.floor(Math.random() * 999)}`;
    const full: ReviewModerationItem = {
      id,
      productId,
      customerName,
      ratingValue,
      rating: `${ratingValue} ★`,
      comment,
      photoNote: rev.photoNote ? String(rev.photoNote).trim().slice(0, 120) : undefined,
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      verifiedPurchase,
      helpfulCount: 0,
      status: 'Pending',
      reports: [],
    };
    store.db
      .prepare('INSERT INTO reviews (id, product_id, status, data_json) VALUES (?, ?, ?, ?)')
      .run(full.id, full.productId, full.status, JSON.stringify(full));
    store.addAuditLog(`New review submitted for ${productId} by ${customerName} (pending moderation)`, 'Reviews');
    res.status(201).json({ success: true, data: full });
  });

  router.post('/reviews/:id/report', publicFormLimit, (req: Request, res: Response) => {
    const row = store.db.prepare('SELECT data_json FROM reviews WHERE id = ?').get(req.params.id) as { data_json?: string } | undefined;
    if (!row?.data_json) {
      res.status(404).json({ success: false, message: 'Review not found.' });
      return;
    }
    const reason = String((req.body as { reason?: string })?.reason || 'Inappropriate or spam content').trim().slice(0, 240);
    const parsed = JSON.parse(row.data_json) as ReviewModerationItem;
    const reports = [...(parsed.reports ?? []), { id: `rpt-${Date.now()}`, reason, reportedAt: new Date().toISOString() }];
    const next: ReviewModerationItem = { ...parsed, reports };
    store.db.prepare('UPDATE reviews SET data_json = ? WHERE id = ?').run(JSON.stringify(next), req.params.id);
    store.addAuditLog(`Review ${req.params.id} reported (${reason})`, 'Reviews');
    res.json({ success: true, data: next });
  });

  router.put('/reviews/:id', staffGuard, (req: Request, res: Response) => {
    const row = store.db.prepare('SELECT data_json FROM reviews WHERE id = ?').get(req.params.id) as { data_json?: string } | undefined;
    if (!row?.data_json) {
      res.status(404).json({ success: false, message: 'Review not found.' });
      return;
    }
    const existing = JSON.parse(row.data_json) as ReviewModerationItem;
    const body = (req.body || {}) as Partial<ReviewModerationItem>;
    const allowedStatuses = new Set<ReviewModerationItem['status']>(['Pending', 'Approved', 'Flagged']);
    const next: ReviewModerationItem = {
      ...existing,
      ...(body.status && allowedStatuses.has(body.status) ? { status: body.status } : {}),
      ...(body.adminReply !== undefined ? { adminReply: String(body.adminReply).slice(0, 1000) } : {}),
      ...(body.featuredOnHome !== undefined ? { featuredOnHome: Boolean(body.featuredOnHome) } : {}),
      id: existing.id,
      productId: existing.productId,
    };
    store.db
      .prepare('UPDATE reviews SET status = ?, data_json = ? WHERE id = ?')
      .run(next.status, JSON.stringify(next), req.params.id);
    store.addAuditLog(`Moderated review ${req.params.id} (${next.status})`, 'Reviews');
    res.json({ success: true, data: next });
  });

  router.put('/reviews/:id/helpful', publicFormLimit, (req: Request, res: Response) => {
    const row = store.db.prepare('SELECT data_json FROM reviews WHERE id = ?').get(req.params.id) as { data_json?: string } | undefined;
    if (!row?.data_json) {
      res.status(404).json({ success: false });
      return;
    }
    const parsed = JSON.parse(row.data_json) as ReviewModerationItem;
    const next = { ...parsed, helpfulCount: parsed.helpfulCount + 1 };
    store.db.prepare('UPDATE reviews SET data_json = ? WHERE id = ?').run(JSON.stringify(next), req.params.id);
    res.json({ success: true, data: next });
  });

  router.post('/consultations', publicFormLimit, (req: Request, res: Response) => {
    const body = req.body as Omit<ConsultationBooking, 'id' | 'createdAt' | 'status'>;
    const booking: ConsultationBooking = {
      ...body,
      id: `CON-${Math.floor(1000 + Math.random() * 8999)}`,
      paymentStatus: 'Enquiry Pending',
      status: 'Pending Admin Review',
      createdAt: new Date().toISOString(),
    };
    store.db
      .prepare('INSERT INTO consultations (id, status, date, data_json) VALUES (?, ?, ?, ?)')
      .run(booking.id, booking.status, booking.date, JSON.stringify(booking));
    store.addAuditLog(`Booked consultation ${booking.id} (${booking.service})`, 'Consultations');
    res.status(201).json({ success: true, data: booking });
  });

  router.put('/consultations/:id/status', staffGuard, (req: Request, res: Response) => {
    const row = store.db.prepare('SELECT data_json FROM consultations WHERE id = ?').get(req.params.id) as { data_json?: string } | undefined;
    if (!row?.data_json) {
      res.status(404).json({ success: false });
      return;
    }
    const existing = JSON.parse(row.data_json) as ConsultationBooking;
    const body = (req.body || {}) as Partial<ConsultationBooking>;
    const next: ConsultationBooking = {
      ...existing,
      ...(body.status ? { status: body.status } : {}),
      ...(body.date ? { date: body.date } : {}),
      ...(body.slotLabel ? { slotLabel: body.slotLabel } : {}),
      ...(body.paymentStatus ? { paymentStatus: body.paymentStatus } : {}),
      id: existing.id,
      createdAt: existing.createdAt,
    };
    store.db.prepare('UPDATE consultations SET status = ?, data_json = ? WHERE id = ?').run(next.status, JSON.stringify(next), req.params.id);
    res.json({ success: true, data: next });
  });

  router.put('/consultations/config', staffGuard, (req: Request, res: Response) => {
    const { services, consultants, blockedDates } = req.body as {
      services?: ConsultationService[];
      consultants?: ConsultantProfile[];
      blockedDates?: string[];
    };
    if (services) store.setKv('consultation_services', services);
    if (consultants) store.setKv('consultants', consultants);
    if (blockedDates) store.setKv('blocked_dates', blockedDates);
    res.json({ success: true });
  });

  // Product on Demand + Quote + Customer Accept/Decline (Approve creates linked Order!)
  router.get('/product-on-demand', staffGuard, (_req: Request, res: Response) => {
    const rows = store.db.prepare('SELECT data_json FROM pod_requests ORDER BY created_at DESC').all() as { data_json: string }[];
    res.json({ success: true, data: rows.map((r) => JSON.parse(r.data_json) as ProductOnDemandRequest) });
  });

  router.post('/product-on-demand', publicFormLimit, (req: Request, res: Response) => {
    const body = req.body as Omit<ProductOnDemandRequest, 'id' | 'status' | 'createdAt'>;
    const item: ProductOnDemandRequest = {
      ...body,
      id: `POD-${Math.floor(1000 + Math.random() * 8999)}`,
      status: 'Pending Review',
      createdAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    };
    store.db
      .prepare('INSERT INTO pod_requests (id, status, created_at, data_json) VALUES (?, ?, ?, ?)')
      .run(item.id, item.status, new Date().toISOString(), JSON.stringify(item));
    store.addAuditLog(`Submitted PoD request ${item.id} (${item.productTitle})`, 'PoD');
    res.status(201).json({ success: true, data: item });
  });

  router.post('/product-on-demand/:id/quote', staffGuard, (req: Request, res: Response) => {
    const row = store.db.prepare('SELECT data_json FROM pod_requests WHERE id = ?').get(req.params.id) as { data_json?: string } | undefined;
    if (!row?.data_json) {
      res.status(404).json({ success: false, message: 'PoD request not found.' });
      return;
    }
    const existing = JSON.parse(row.data_json) as ProductOnDemandRequest;
    const { price, timeline, status, notes } = req.body as {
      price: number;
      timeline: string;
      status: ProductOnDemandRequest['status'];
      notes?: string;
    };
    const next: ProductOnDemandRequest = {
      ...existing,
      quotedPrice: Number(price),
      estimatedTimeline: timeline,
      status: status || 'Quoted',
      adminNotes: notes,
    };
    store.db.prepare('UPDATE pod_requests SET status = ?, data_json = ? WHERE id = ?').run(next.status, JSON.stringify(next), req.params.id);
    store.addAuditLog(`Quoted PoD ${next.id} at ₹${price}`, 'PoD');
    res.json({ success: true, data: next });
  });

  router.post('/product-on-demand/:id/decision', (req: Request, res: Response) => {
    const row = store.db.prepare('SELECT data_json FROM pod_requests WHERE id = ?').get(req.params.id) as { data_json?: string } | undefined;
    if (!row?.data_json) {
      res.status(404).json({ success: false, message: 'PoD request not found.' });
      return;
    }
    const pod = JSON.parse(row.data_json) as ProductOnDemandRequest;
    const decoded = getDecodedAuth(req);
    const staff = Boolean(decoded && (decoded.role === 'ADMIN' || decoded.role === 'SUPPORT'));
    const ownerMatch = Boolean(
      decoded &&
        ((decoded.email && pod.email && decoded.email.toLowerCase() === pod.email.toLowerCase()) ||
          (decoded.phone && pod.phone && decoded.phone.replace(/\D/g, '') === pod.phone.replace(/\D/g, '')))
    );
    if (process.env.NODE_ENV === 'production' && !staff && !ownerMatch) {
      res.status(403).json({ success: false, message: 'Sign in with the email or phone tied to this quote to accept or decline it.' });
      return;
    }
    const { decision, reason, address, paymentMethod } = req.body as {
      decision: 'accepted' | 'declined';
      reason?: string;
      address?: Address;
      paymentMethod?: PaymentMethod;
    };
    if (decision === 'declined') {
      const updated: ProductOnDemandRequest = {
        ...pod,
        customerDecision: 'declined',
        declineReason: reason || 'Customer declined quote',
        status: 'Declined',
      };
      store.db.prepare('UPDATE pod_requests SET status = ?, data_json = ? WHERE id = ?').run(updated.status, JSON.stringify(updated), pod.id);
      store.addAuditLog(`Customer declined PoD quote ${pod.id}`, 'PoD');
      res.json({ success: true, data: { pod: updated, order: null } });
      return;
    }

    if (!pod.quotedPrice || pod.quotedPrice <= 0) {
      res.status(400).json({ success: false, message: 'Admin must quote a price before customer can accept.' });
      return;
    }
    // Create a linked custom Order for the accepted PoD quote
    const settings = store.getKv<StudioSettings>('studio_settings', INITIAL_SETTINGS);
    const rules = store.getKv<ShippingRule>('shipping_rules', INITIAL_SHIPPING_RULE);
    const orderId = `#ALS-POD-${Date.now().toString().slice(-5)}`;
    const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    const placedDate = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    const chosenMethod: PaymentMethod = paymentMethod || 'UPI';
    const unitPrice = pod.quotedPrice;
    const gstAmount = Math.round((unitPrice * (settings.defaultGstPercent || 3)) / (100 + (settings.defaultGstPercent || 3)));
    const codFee = chosenMethod === 'COD' ? rules.codCharge : 0;
    const customOrder: Order = {
      id: orderId,
      linkedPodId: pod.id,
      placedDate,
      createdAt: new Date().toISOString(),
      customerName: pod.customerName,
      customerPhone: pod.phone,
      customerEmail: pod.email,
      destination: address ? `${address.city}, ${address.state}` : 'Custom Dispatch',
      pincode: address?.pincode || '251001',
      shippingAddressText: address
        ? `${address.street}, ${address.city}, ${address.state} ${address.pincode}`
        : 'Custom studio order dispatch address on profile',
      billingAddressText: address
        ? `${address.street}, ${address.city}, ${address.state} ${address.pincode}`
        : 'Custom studio order dispatch address on profile',
      productId: pod.id,
      productName: `[Custom Sourcing] ${pod.productTitle}`,
      subtitle: `${pod.category} · ${pod.sizeSpec} · ${pod.desiredMaterial}`,
      items: [
        {
          productId: pod.id,
          sku: pod.id,
          name: `[Custom] ${pod.productTitle}`,
          variantLabel: `${pod.sizeSpec} · ${pod.desiredMaterial}`,
          quantity: pod.quantity,
          unitPrice: Math.round(unitPrice / Math.max(1, pod.quantity)),
          unitMrp: Math.round(unitPrice / Math.max(1, pod.quantity)),
          customNotes: pod.adminNotes || pod.estimatedTimeline,
          imageKey: 'rudraksha',
        },
      ],
      quantity: pod.quantity,
      labCert: 'Custom Lab Certification upon Sourcing',
      courierName: 'Shiprocket Priority Insured',
      awb: 'Custom Production Queue',
      subtotal: unitPrice,
      couponDiscount: 0,
      firstSignInDiscount: 0,
      originalShippingFare: 0,
      shippingFee: 0,
      codFee,
      gstAmount,
      cgstAmount: Math.floor(gstAmount / 2),
      sgstAmount: gstAmount - Math.floor(gstAmount / 2),
      igstAmount: 0,
      amount: unitPrice + codFee,
      paymentMethod: chosenMethod,
      paymentStatus: chosenMethod === 'COD' ? 'Pending COD' : process.env.NODE_ENV === 'production' ? 'Pending Payment' : 'Paid',
      transactionId: `${chosenMethod}-POD-${Date.now().toString().slice(-5)}`,
      status: process.env.NODE_ENV === 'production' && chosenMethod !== 'COD' ? 'Order Placed' : 'Processing',
      timeline: [
        { stage: 'Order Placed', time: `${placedDate}, ${nowTime}`, done: true },
        { stage: 'Order Confirmed', time: `${placedDate}, ${nowTime}`, done: true },
        { stage: 'Processing', time: `Sourcing (${pod.estimatedTimeline || 'In Progress'})`, done: true },
        { stage: 'Shipped', time: 'Awaiting Lab QC', done: false },
        { stage: 'Delivered', time: 'Scheduled', done: false },
      ],
      imageKey: 'rudraksha',
    };

    store.saveOrder(customOrder);
    const updatedPod: ProductOnDemandRequest = {
      ...pod,
      customerDecision: 'accepted',
      linkedOrderId: customOrder.id,
      status: 'Approved & In Production',
    };
    store.db.prepare('UPDATE pod_requests SET status = ?, data_json = ? WHERE id = ?').run(updatedPod.status, JSON.stringify(updatedPod), pod.id);
    store.addAuditLog(`Customer accepted PoD quote ${pod.id} -> Linked Order ${customOrder.id}`, 'PoD');
    res.json({ success: true, data: { pod: updatedPod, order: customOrder } });
  });

  router.post('/support', publicFormLimit, (req: Request, res: Response) => {
    const body = req.body as { name: string; email: string; orderId?: string; message: string };
    const ticket: SupportTicket = {
      id: `TKT-${Math.floor(1000 + Math.random() * 8999)}`,
      name: body.name,
      email: body.email,
      orderId: body.orderId,
      message: body.message,
      createdAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      ticketStatus: 'open',
      status: 'Received',
      replies: [],
    };
    store.db
      .prepare('INSERT INTO support_tickets (id, ticket_status, data_json) VALUES (?, ?, ?)')
      .run(ticket.id, ticket.ticketStatus, JSON.stringify(ticket));
    res.status(201).json({ success: true, data: ticket });
  });

  router.post('/support/:id/reply', (req: Request, res: Response) => {
    const row = store.db.prepare('SELECT data_json FROM support_tickets WHERE id = ?').get(req.params.id) as { data_json?: string } | undefined;
    if (!row?.data_json) {
      res.status(404).json({ success: false });
      return;
    }
    const t = JSON.parse(row.data_json) as SupportTicket;
    const decoded = getDecodedAuth(req);
    const staff = Boolean(decoded && (decoded.role === 'ADMIN' || decoded.role === 'SUPPORT'));
    const ownerMatch = Boolean(decoded?.email && t.email?.toLowerCase() === decoded.email.toLowerCase());
    if (!staff && !ownerMatch) {
      res.status(403).json({ success: false, message: 'Authentication required to reply to this ticket.' });
      return;
    }
    const { message, sender } = req.body as { message: string; sender?: 'Customer' | 'Studio Support' };
    const next: SupportTicket = {
      ...t,
      replies: [
        ...t.replies,
        {
          sender: staff ? sender || 'Studio Support' : 'Customer',
          message,
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
        },
      ],
    };
    store.db.prepare('UPDATE support_tickets SET data_json = ? WHERE id = ?').run(JSON.stringify(next), t.id);
    res.json({ success: true, data: next });
  });

  router.put('/support/:id/status', staffGuard, (req: Request, res: Response) => {
    const row = store.db.prepare('SELECT data_json FROM support_tickets WHERE id = ?').get(req.params.id) as { data_json?: string } | undefined;
    if (!row?.data_json) {
      res.status(404).json({ success: false });
      return;
    }
    const t = JSON.parse(row.data_json) as SupportTicket;
    const { ticketStatus } = req.body as { ticketStatus: SupportTicket['ticketStatus'] };
    const statusMap: Record<SupportTicket['ticketStatus'], SupportTicket['status']> = {
      open: 'Received',
      pending: 'In Review',
      resolved: 'Resolved',
      closed: 'Closed',
    };
    const next: SupportTicket = { ...t, ticketStatus, status: statusMap[ticketStatus] };
    store.db.prepare('UPDATE support_tickets SET ticket_status = ?, data_json = ? WHERE id = ?').run(ticketStatus, JSON.stringify(next), t.id);
    res.json({ success: true, data: next });
  });

  router.post('/contact', publicFormLimit, (req: Request, res: Response) => {
    const body = req.body as Omit<ContactSubmission, 'id' | 'submittedAt' | 'status'>;
    const entry: ContactSubmission = {
      ...body,
      id: `CNT-${Math.floor(1000 + Math.random() * 8999)}`,
      submittedAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      status: 'Unread',
    };
    store.db
      .prepare('INSERT INTO contact_submissions (id, status, data_json) VALUES (?, ?, ?)')
      .run(entry.id, entry.status, JSON.stringify(entry));
    void callHostingerApi('/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: body.name,
        email: body.email,
        phone: body.phone,
        subject: body.subject || 'Studio Inquiry',
        message: body.message,
      }),
    });
    res.status(201).json({ success: true, data: entry });
  });

  router.post('/newsletter', publicFormLimit, (req: Request, res: Response) => {
    const { email, topics, consentAccepted } = req.body as { email: string; topics: string[]; consentAccepted: boolean };
    if (!email || !consentAccepted) {
      res.status(400).json({ success: false, message: 'Email and DPDP consent are required.' });
      return;
    }
    const sub: NewsletterSubscriber = {
      email: email.trim().toLowerCase(),
      topics: topics || ['All Updates'],
      consentAccepted: true,
      subscribedAt: new Date().toLocaleDateString('en-IN'),
      status: 'Active',
    };
    store.db
      .prepare('INSERT INTO newsletter_subscribers (email, data_json) VALUES (?, ?) ON CONFLICT(email) DO UPDATE SET data_json = excluded.data_json')
      .run(sub.email, JSON.stringify(sub));
    res.status(201).json({ success: true, data: sub });
  });

  router.put('/contact/:id/status', staffGuard, (req: Request, res: Response) => {
    const row = store.db.prepare('SELECT data_json FROM contact_submissions WHERE id = ?').get(req.params.id) as { data_json?: string } | undefined;
    if (!row?.data_json) {
      res.status(404).json({ success: false, message: 'Contact submission not found.' });
      return;
    }
    const existing = JSON.parse(row.data_json) as ContactSubmission;
    const { status } = req.body as { status: ContactSubmission['status'] };
    const next: ContactSubmission = { ...existing, status };
    store.db.prepare('UPDATE contact_submissions SET status = ?, data_json = ? WHERE id = ?').run(status, JSON.stringify(next), req.params.id);
    res.json({ success: true, data: next });
  });

  router.patch('/newsletter/:email/unsubscribe', staffGuard, (req: Request, res: Response) => {
    const targetEmail = decodeURIComponent(req.params.email).trim().toLowerCase();
    const row = store.db.prepare('SELECT data_json FROM newsletter_subscribers WHERE email = ?').get(targetEmail) as { data_json?: string } | undefined;
    if (!row?.data_json) {
      res.status(404).json({ success: false, message: 'Subscriber not found.' });
      return;
    }
    const existing = JSON.parse(row.data_json) as NewsletterSubscriber;
    const next: NewsletterSubscriber = { ...existing, status: 'Unsubscribed' };
    store.db.prepare('UPDATE newsletter_subscribers SET data_json = ? WHERE email = ?').run(JSON.stringify(next), targetEmail);
    res.json({ success: true, data: next });
  });

  // 8. Admin Analytics, Customer Roles, Backup & Restore
  router.put('/users/:id/role', ownerGuard, (req: Request, res: Response) => {
    const row = store.db.prepare('SELECT data_json FROM customers WHERE id = ?').get(req.params.id) as { data_json?: string } | undefined;
    if (!row?.data_json) {
      res.status(404).json({ success: false });
      return;
    }
    const cust = JSON.parse(row.data_json) as CustomerRecord;
    const { role } = req.body as { role: CustomerRecord['role'] };
    const next = { ...cust, role };
    store.db.prepare('UPDATE customers SET data_json = ? WHERE id = ?').run(JSON.stringify(next), req.params.id);
    store.addAuditLog(`Changed role of ${cust.name} to ${role}`, 'Security');
    res.json({ success: true, data: next });
  });

  router.get('/admin/analytics', staffGuard, (req: Request, res: Response) => {
    const range = String(req.query.range || '30d');
    const customFrom = req.query.from ? new Date(String(req.query.from)).getTime() : null;
    const customTo = req.query.to ? new Date(String(req.query.to)).getTime() + 86400000 : null;
    const now = Date.now();
    const daysMap: Record<string, number> = { today: 1, '7d': 7, '30d': 30, '90d': 90 };
    const windowDays = daysMap[range] ?? 30;
    const startMs = customFrom ?? now - windowDays * 86400000;
    const endMs = customTo ?? now + 86400000;

    const allOrders = store.getOrders();
    const ordersInRange = allOrders.filter((o) => {
      const ts = o.createdAt ? new Date(o.createdAt).getTime() : now;
      return ts >= startMs && ts <= endMs;
    });

    const nonCancelled = ordersInRange.filter((o) => o.status !== 'Cancelled');
    const totalSales = nonCancelled.reduce((s, o) => s + o.amount, 0);
    const totalOrders = ordersInRange.length;
    const pendingOrders = ordersInRange.filter((o) =>
      ['Order Placed', 'Order Confirmed', 'Processing', 'Packed'].includes(o.status)
    ).length;
    const deliveredOrders = ordersInRange.filter((o) => o.status === 'Delivered').length;
    const cancelledOrders = ordersInRange.filter((o) => o.status === 'Cancelled').length;
    const averageOrderValue = nonCancelled.length > 0 ? Math.round(totalSales / nonCancelled.length) : 0;

    const bucketMap = new Map<string, { label: string; revenue: number; orders: number }>();
    const pointsCount = Math.min(14, Math.max(5, windowDays));
    for (let i = pointsCount - 1; i >= 0; i--) {
      const d = new Date(now - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      bucketMap.set(key, {
        label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        revenue: 0,
        orders: 0,
      });
    }
    for (const o of nonCancelled) {
      const key = (o.createdAt || new Date().toISOString()).slice(0, 10);
      const b = bucketMap.get(key);
      if (b) {
        b.revenue += o.amount;
        b.orders += 1;
      }
    }

    const skuSales = new Map<string, { productId: string; name: string; units: number; revenue: number }>();
    for (const o of nonCancelled) {
      for (const item of o.items) {
        const cur = skuSales.get(item.productId) || { productId: item.productId, name: item.name, units: 0, revenue: 0 };
        cur.units += item.quantity;
        cur.revenue += item.unitPrice * item.quantity;
        skuSales.set(item.productId, cur);
      }
    }

    const topProducts = [...skuSales.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 6);
    const lowStockProducts = store.getProducts().filter((p) => p.stock <= (p.lowStockThreshold ?? 5));

    res.json({
      success: true,
      data: {
        range,
        totalSales,
        totalOrders,
        pendingOrders,
        deliveredOrders,
        cancelledOrders,
        totalCustomers: (store.db.prepare('SELECT COUNT(*) as cnt FROM customers').get() as { cnt: number }).cnt,
        averageOrderValue,
        revenueTrend: [...bucketMap.values()],
        topProducts,
        lowStockProductsCount: lowStockProducts.length,
        paymentSummary: {
          prepaidRevenue: nonCancelled.filter((o) => o.paymentMethod !== 'COD').reduce((s, o) => s + o.amount, 0),
          codRevenue: nonCancelled.filter((o) => o.paymentMethod === 'COD').reduce((s, o) => s + o.amount, 0),
        },
        shippingSummary: {
          totalShippingCollected: nonCancelled.reduce((s, o) => s + o.shippingFee, 0),
          freeShippingOrders: nonCancelled.filter((o) => o.shippingFee === 0).length,
          shippedCount: ordersInRange.filter((o) => ['Shipped', 'Out for Delivery', 'Delivered'].includes(o.status)).length,
        },
      },
    });
  });

  router.get('/admin/backup', ownerGuard, (_req: Request, res: Response) => {
    res.json({
      success: true,
      exportedAt: new Date().toISOString(),
      data: store.getFullSnapshot(),
    });
  });

  router.get('/admin/backup/download', ownerGuard, (_req: Request, res: Response) => {
    const artifact = createBackup(store.db);
    res.download(artifact.backupPath, artifact.fileName, (err) => {
      if (err) {
        store.addAuditLog(`Failed to download SQLite backup: ${err.message}`, 'Owner');
        res.status(500).json({ success: false, message: 'Unable to prepare backup download.' });
      }
    });
  });

  router.get('/admin/backup/list', ownerGuard, (_req: Request, res: Response) => {
    const backups = listBackups().map((b) => ({
      fileName: b.fileName,
      sizeBytes: b.sizeBytes,
      createdAt: b.createdAt,
      validation: validateBackup(b.backupPath),
    }));
    res.json({ success: true, data: backups });
  });

  router.post('/admin/restore', ownerGuard, (req: Request, res: Response) => {
    const snap = req.body as {
      products?: Product[];
      coupons?: PromoCoupon[];
      settings?: StudioSettings;
      shippingRules?: ShippingRule;
      promoPopup?: PromotionalPopupConfig;
    };
    if (Array.isArray(snap.products)) {
      for (const p of snap.products) store.upsertProduct(p);
    }
    if (Array.isArray(snap.coupons)) {
      for (const c of snap.coupons) store.upsertCoupon(c);
    }
    if (snap.settings) store.setKv('studio_settings', snap.settings);
    if (snap.shippingRules) store.setKv('shipping_rules', snap.shippingRules);
    if (snap.promoPopup) store.setKv('promo_popup', snap.promoPopup);
    store.addAuditLog('Restored studio configuration from JSON backup', 'Owner');
    res.json({ success: true });
  });

  router.post('/admin/backup/upload', ownerGuard, (req: Request, res: Response) => {
    const { dataUrl, fileName } = req.body as { dataUrl?: string; fileName?: string };
    if (!dataUrl || typeof dataUrl !== 'string') {
      res.status(400).json({ success: false, message: 'Missing file dataUrl.' });
      return;
    }
    const match = /^data:application\/octet-stream;base64,(.+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ success: false, message: 'Unsupported file format. Upload a .db SQLite backup as base64 octet-stream.' });
      return;
    }
    const buffer = Buffer.from(match[1], 'base64');
    if (buffer.byteLength > 50 * 1024 * 1024) {
      res.status(413).json({ success: false, message: 'Backup exceeds 50MB limit.' });
      return;
    }
    const safeName = String(fileName || `als-restore-${Date.now()}.db`).replace(/[^A-Za-z0-9._-]/g, '_');
    const stagedDir = path.join(resolveBackupDir(), 'staged');
    fs.mkdirSync(stagedDir, { recursive: true });
    const stagedPath = path.join(stagedDir, safeName);
    fs.writeFileSync(stagedPath, buffer);
    const validation = validateBackup(stagedPath);
    if (!validation.valid) {
      try { fs.unlinkSync(stagedPath); } catch {}
      res.status(400).json({ success: false, message: validation.error || 'Uploaded backup failed integrity validation.', validation });
      return;
    }
    store.addAuditLog(`Staged SQLite backup for restore (${safeName}, ${buffer.byteLength} bytes)`, 'Owner');
    res.json({ success: true, data: { fileName: safeName, stagedPath, validation } });
  });

  router.post('/admin/backup/restore', ownerGuard, (req: Request, res: Response) => {
    const { fileName } = req.body as { fileName?: string };
    if (!fileName) {
      res.status(400).json({ success: false, message: 'fileName is required.' });
      return;
    }
    const safeName = String(fileName).replace(/[^A-Za-z0-9._-]/g, '_');
    const stagedPath = path.join(resolveBackupDir(), 'staged', safeName);
    if (!fs.existsSync(stagedPath)) {
      res.status(404).json({ success: false, message: 'Staged backup not found.' });
      return;
    }
    const validation = validateBackup(stagedPath);
    if (!validation.valid) {
      try { fs.unlinkSync(stagedPath); } catch {}
      res.status(400).json({ success: false, message: validation.error || 'Staged backup failed integrity validation.', validation });
      return;
    }
    store.reopen(stagedPath);
    try { fs.unlinkSync(stagedPath); } catch {}
    store.addAuditLog(`Restored SQLite database from backup ${safeName} and reopened connection`, 'Owner');
    res.json({ success: true, data: { restored: true, targetDbPath: store.dbPath, validation } });
  });

  // Turso remote backup (disaster recovery only). Export-only: production SQLite is never overwritten.
  router.get('/admin/turso/status', ownerGuard, (_req: Request, res: Response) => {
    res.json({
      success: true,
      configured: isTursoConfigured(),
      note: 'Export-only replica. Production SQLite database is never overwritten by Turso data.',
    });
  });

  router.post('/admin/turso/export', ownerGuard, async (_req: Request, res: Response) => {
    if (!isTursoConfigured()) {
      res.status(503).json({
        success: false,
        message: 'Turso is not configured. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.',
      });
      return;
    }
    const result = await exportSqliteToTurso(store);
    if (result.ok) {
      store.addAuditLog(`Manual SQLite -> Turso backup exported (${result.exportedTables.join(', ')})`, 'Turso Backup');
      res.json({ success: true, data: result });
    } else {
      store.addAuditLog(`Manual SQLite -> Turso backup failed: ${result.error}`, 'Turso Backup');
      res.status(502).json({ success: false, message: result.error || 'Turso export failed' });
    }
  });

  const verifyPayuCallback = (body: Record<string, string>, key: string, salt: string): boolean => {
    const { status = '', txnid = '', amount = '', productinfo = '', firstname = '', email = '', hash = '', additionalCharges = '' } = body;
    if (!hash) return false;
    const seq = `${additionalCharges ? `${additionalCharges}|` : ''}${salt}|${status}|||||||||||${email}|${firstname}|${productinfo}|${amount}|${txnid}|${key}`;
    const expectedHex = crypto.createHash('sha512').update(seq).digest('hex');
    const a = Buffer.from(expectedHex.toLowerCase(), 'utf8');
    const b = Buffer.from(hash.trim().toLowerCase(), 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  };

  router.post('/payments/payu/initiate', paymentRateLimit, (req: Request, res: Response) => {
    const key = process.env.PAYU_MERCHANT_KEY?.trim() || '';
    const salt = process.env.PAYU_MERCHANT_SALT?.trim() || '';
    if (process.env.PAYU_MODE === 'mock' || !isRealEnvValue(key) || !isRealEnvValue(salt)) {
      res.json({
        success: true,
        configured: false,
        mode: process.env.PAYU_MODE === 'mock' ? 'mock' : 'unconfigured',
        message: 'PayU is running in local sandbox/mock mode until PAYU_MERCHANT_KEY and PAYU_MERCHANT_SALT are configured.',
      });
      return;
    }
    const { orderId, amount, productinfo, firstname, email, phone } = req.body as {
      orderId: string;
      amount: number;
      productinfo: string;
      firstname: string;
      email: string;
      phone: string;
    };
    const dbOrder = orderId ? store.getOrderById(orderId) : undefined;
    if (!dbOrder) {
      res.status(404).json({ success: false, message: 'Order not found for PayU payment initiation.' });
      return;
    }
    if (!isOrderAuthorized(req, dbOrder)) {
      res.status(403).json({ success: false, message: 'Not authorized to initiate payment for this order.' });
      return;
    }
    // Always enforce authoritative server-side order total (never trust client-supplied amount)
    const authoritativeAmount = Number(dbOrder.amount || 0);
    if (amount !== undefined && Math.abs(Number(amount) - authoritativeAmount) > 0.01) {
      logEvent('warn', 'payu_amount_mismatch_blocked', { orderId: dbOrder.id, clientAmount: amount, serverAmount: authoritativeAmount });
    }
    const formattedAmount = authoritativeAmount.toFixed(2);
    const safeProductInfo = String(productinfo || dbOrder.productName || 'Order').slice(0, 100);
    const safeFirstName = String(firstname || dbOrder.customerName || 'Customer').slice(0, 60);
    const safeEmail = String(email || dbOrder.customerEmail || '').slice(0, 120);
    const safePhone = String(phone || dbOrder.customerPhone || '').slice(0, 20);
    const seq = `${key}|${dbOrder.id}|${formattedAmount}|${safeProductInfo}|${safeFirstName}|${safeEmail}|||||||||||${salt}`;
    const hash = crypto.createHash('sha512').update(seq).digest('hex');
    const baseAction = process.env.PAYU_MODE === 'production' ? 'https://secure.payu.in/_payment' : 'https://test.payu.in/_payment';
    res.json({
      success: true,
      configured: true,
      action: baseAction,
      params: {
        key,
        txnid: dbOrder.id,
        amount: formattedAmount,
        productinfo: safeProductInfo,
        firstname: safeFirstName,
        email: safeEmail,
        phone: safePhone,
        surl: process.env.PAYU_SURL || '',
        furl: process.env.PAYU_FURL || '',
        hash,
      },
    });
  });

  const handlePayuResultCallback = (forcedOutcome?: 'success' | 'failure') => (req: Request, res: Response) => {
    const key = process.env.PAYU_MERCHANT_KEY?.trim() || '';
    const salt = process.env.PAYU_MERCHANT_SALT?.trim() || '';
    if (!isRealEnvValue(key) || !isRealEnvValue(salt)) {
      res.status(503).json({ success: false, message: 'PayU credentials not configured.' });
      return;
    }
    const payload = (req.body || {}) as Record<string, string>;
    if (!verifyPayuCallback(payload, key, salt)) {
      res.status(401).json({ success: false, message: 'PayU response hash verification failed.' });
      return;
    }
    const txnid = String(payload.txnid || '');
    const isPaid = forcedOutcome ? forcedOutcome === 'success' : payload.status === 'success';
    const ord = txnid ? store.getOrderById(txnid) : undefined;
    if (ord) {
      store.saveOrder({
        ...ord,
        paymentStatus: isPaid ? 'Paid' : 'Failed',
        status: isPaid ? 'Order Confirmed' : ord.status,
      });
    }
    if (forcedOutcome) {
      res.redirect(302, `/#/payment-status?orderId=${encodeURIComponent(txnid)}&status=${isPaid ? 'success' : 'failure'}`);
      return;
    }
    res.json({ success: true });
  };

  router.post('/payments/payu/webhook', handlePayuResultCallback());
  router.post('/payments/payu/success', handlePayuResultCallback('success'));
  router.post('/payments/payu/failure', handlePayuResultCallback('failure'));

  router.post('/payments/razorpay/initiate', paymentRateLimit, async (req: Request, res: Response) => {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
    if (!isRealEnvValue(keyId) || !isRealEnvValue(keySecret)) {
      res.json({
        success: true,
        configured: false,
        mode: 'unconfigured',
        message: 'Razorpay is in placeholder/unconfigured mode until live RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are provided.',
      });
      return;
    }
    const { orderId } = req.body as { orderId?: string; amount?: number };
    const dbOrder = orderId ? store.getOrderById(orderId) : undefined;
    if (!dbOrder) {
      res.status(404).json({ success: false, message: 'Order not found for Razorpay payment initiation.' });
      return;
    }
    if (!isOrderAuthorized(req, dbOrder)) {
      res.status(403).json({ success: false, message: 'Not authorized to initiate payment for this order.' });
      return;
    }
    // Always enforce authoritative server-side order amount
    const amountPaise = Math.max(100, Math.round(Number(dbOrder.amount || 0) * 100));
    try {
      const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;
      const rzpResp = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: orderId || `rcpt-${Date.now()}`,
        }),
        signal: AbortSignal.timeout(6000),
      });
      const rzpData = await rzpResp.json();
      if (!rzpResp.ok) {
        res.status(502).json({ success: false, message: 'Razorpay order creation failed.', details: rzpData });
        return;
      }
      res.json({ success: true, configured: true, keyId, razorpayOrder: rzpData });
    } catch {
      res.status(502).json({ success: false, message: 'Unable to reach Razorpay API.' });
    }
  });

  router.post('/payments/razorpay/webhook', (req: Request, res: Response) => {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || '';
    if (!isRealEnvValue(webhookSecret)) {
      res.status(503).json({ success: false, message: 'Razorpay webhook secret is not configured.' });
      return;
    }
    const sig = String(req.headers['x-razorpay-signature'] || '');
    const rawBuf = (req as Request & { rawBody?: Buffer }).rawBody;
    const rawPayload = rawBuf ? rawBuf.toString('utf8') : JSON.stringify(req.body || {});
    const expected = crypto.createHmac('sha256', webhookSecret).update(rawPayload).digest('hex');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (!sig || sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      res.status(401).json({ success: false, message: 'Razorpay webhook signature verification failed.' });
      return;
    }
    const event = String((req.body as { event?: string })?.event || '');
    const receipt = String((req.body as { payload?: { order?: { entity?: { receipt?: string } } } })?.payload?.order?.entity?.receipt || '');
    if (receipt) {
      const ord = store.getOrderById(receipt);
      if (ord) {
        const paid = event === 'payment.captured' || event === 'order.paid';
        const failed = event === 'payment.failed';
        if (paid || failed) {
          store.saveOrder({
            ...ord,
            paymentStatus: paid ? 'Paid' : 'Failed',
            status: paid ? 'Order Confirmed' : ord.status,
          });
        }
      }
    }
    res.json({ success: true });
  });

  router.post('/orders/:id/shiprocket/create', staffGuard, async (req: Request, res: Response) => {
    const ord = store.getOrderById(req.params.id);
    if (!ord) {
      res.status(404).json({ success: false, message: 'Order not found.' });
      return;
    }
    const { manualAwb, courierName } = (req.body || {}) as { manualAwb?: string; courierName?: string };
    const srConfigured = hasShiprocketCredentials() && isRealEnvValue(process.env.SHIPROCKET_PICKUP_LOCATION);
    const srMockMode = process.env.NODE_ENV !== 'production' && !srConfigured && process.env.SHIPROCKET_DRIVER !== 'live';
    if (!srConfigured && !srMockMode && !manualAwb) {
      res.status(400).json({
        success: false,
        shiprocketConfigured: false,
        message: 'Shiprocket API credentials are not configured. Configure SHIPROCKET_* env vars or supply a manual AWB.',
      });
      return;
    }
    const assignedAwb = manualAwb || (srConfigured ? `SR-${Date.now().toString().slice(-7)}` : `MOCK-SR-${Date.now().toString().slice(-6)}`);
    const updated: Order = {
      ...ord,
      awb: assignedAwb,
      courierName: courierName || ord.courierName,
      status: 'Shipped',
      timeline: ord.timeline.map((t) => (['Order Placed', 'Order Confirmed', 'Processing', 'Shipped'].includes(t.stage) ? { ...t, done: true } : t)),
    };
    store.saveOrder(updated);
    store.addAuditLog(
      `Booked dispatch AWB ${assignedAwb} for ${ord.id}${srConfigured ? '' : ' (Manual/Sandbox Mode)'}`,
      'Logistics'
    );
    res.json({ success: true, data: updated, shiprocketLive: srConfigured, shiprocketMock: !srConfigured && srMockMode });
  });

  router.post('/articles', staffGuard, (req: Request, res: Response) => {
    const art = req.body as JournalArticle;
    const id = art.id || `art-${Date.now()}`;
    const full = { ...art, id };
    store.db
      .prepare(
        `INSERT INTO articles (id, slug, status, data_json) VALUES (?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET slug = excluded.slug, status = excluded.status, data_json = excluded.data_json`
      )
      .run(full.id, full.slug, full.status, JSON.stringify(full));
    store.addAuditLog(`Saved Vedic Journal article "${full.title}"`, 'CMS');
    res.status(201).json({ success: true, data: full });
  });

  router.delete('/articles/:id', staffGuard, (req: Request, res: Response) => {
    store.deleteArticle(req.params.id);
    store.addAuditLog(`Deleted Vedic Journal article ${req.params.id}`, 'CMS');
    res.json({ success: true });
  });

  // 8. In-House Sales & Outsourced Partner Sales Management (Admin/Staff Only)
  router.get('/admin/sales/in-house', staffGuard, (_req: Request, res: Response) => {
    res.json({ success: true, data: store.getInHouseSales() });
  });

  router.post('/admin/sales/in-house', staffGuard, (req: AuthedRequest, res: Response) => {
    try {
      const body = req.body as Partial<InHouseSale>;
      if (!body.customerName?.trim() || !Array.isArray(body.items) || body.items.length === 0) {
        res.status(400).json({ success: false, message: 'Customer name and at least one item are required.' });
        return;
      }
      const subtotal = body.items.reduce((s, it) => s + Math.max(0, Number(it.unitPrice) || 0) * Math.max(1, Number(it.quantity) || 1), 0);
      const discountAmount = Math.max(0, Math.min(subtotal, Math.round(Number(body.discountAmount) || 0)));
      const taxPercent = Math.max(0, Math.min(28, Number(body.taxPercent ?? 3)));
      const afterDiscount = Math.max(0, subtotal - discountAmount);
      const taxAmount = Math.round((afterDiscount * taxPercent) / (100 + taxPercent));
      const totalAmount = afterDiscount;
      const nowIso = new Date().toISOString();
      const id = body.id || `ihs-${Date.now()}`;
      const invoiceNo = body.invoiceNo?.trim() || `INV-IH-${Date.now().toString().slice(-6)}`;
      const sale: InHouseSale = {
        id,
        invoiceNo,
        saleDate: body.saleDate || nowIso.slice(0, 10),
        customerName: body.customerName.trim(),
        customerPhone: String(body.customerPhone || '').trim(),
        customerEmail: String(body.customerEmail || '').trim(),
        salesChannel: body.salesChannel || 'Walk-in Studio',
        items: body.items.map((it) => ({
          productId: it.productId,
          sku: String(it.sku || 'MANUAL').trim(),
          name: String(it.name || 'Item').trim(),
          quantity: Math.max(1, Math.round(Number(it.quantity) || 1)),
          unitPrice: Math.max(0, Math.round(Number(it.unitPrice) || 0)),
        })),
        subtotal,
        discountAmount,
        taxPercent,
        taxAmount,
        totalAmount,
        paymentMethod: body.paymentMethod || 'UPI',
        paymentStatus: body.paymentStatus || 'Paid',
        deductInventory: Boolean(body.deductInventory),
        notes: body.notes?.trim() || undefined,
        createdBy: req.auth?.name || 'Admin',
        createdAt: nowIso,
      };
      store.upsertInHouseSale(sale);
      if (sale.deductInventory) {
        for (const it of sale.items) {
          if (!it.productId) continue;
          const prod = store.getProductById(it.productId);
          if (!prod) continue;
          const prevStock = prod.stock;
          const nextStock = Math.max(0, prevStock - it.quantity);
          store.upsertProduct({ ...prod, stock: nextStock });
          store.recordInventoryLedger({
            productId: prod.id,
            sku: prod.sku,
            productName: prod.name,
            delta: -it.quantity,
            previousStock: prevStock,
            newStock: nextStock,
            reason: `In-house Sale ${sale.invoiceNo}`,
            actor: sale.createdBy,
          });
        }
      }
      store.addAuditLog(`Created in-house sale ${sale.invoiceNo} (₹${sale.totalAmount})`, sale.createdBy);
      res.status(201).json({ success: true, data: sale });
    } catch (err) {
      res.status(400).json({ success: false, message: err instanceof Error ? err.message : 'Unable to save in-house sale.' });
    }
  });

  router.put('/admin/sales/in-house/:id', staffGuard, (req: Request, res: Response) => {
    const all = store.getInHouseSales();
    const existing = all.find((s) => s.id === req.params.id);
    if (!existing) {
      res.status(404).json({ success: false, message: 'In-house sale not found.' });
      return;
    }
    const updated: InHouseSale = {
      ...existing,
      ...(req.body as Partial<InHouseSale>),
      id: existing.id,
      createdAt: existing.createdAt,
      createdBy: existing.createdBy,
    };
    store.upsertInHouseSale(updated);
    res.json({ success: true, data: updated });
  });

  router.delete('/admin/sales/in-house/:id', staffGuard, (req: Request, res: Response) => {
    store.deleteInHouseSale(req.params.id);
    res.json({ success: true });
  });

  router.get('/admin/sales/partners', staffGuard, (_req: Request, res: Response) => {
    res.json({ success: true, data: store.getSalesPartners() });
  });

  router.post('/admin/sales/partners', staffGuard, (req: AuthedRequest, res: Response) => {
    const body = req.body as Partial<SalesPartner>;
    if (!body.name?.trim()) {
      res.status(400).json({ success: false, message: 'Partner name is required.' });
      return;
    }
    const partner: SalesPartner = {
      id: body.id || `ptr-${Date.now()}`,
      name: body.name.trim(),
      businessName: body.businessName?.trim() || undefined,
      contactPhone: String(body.contactPhone || '').trim(),
      contactEmail: String(body.contactEmail || '').trim(),
      partnerType: body.partnerType || 'Outsourced Seller',
      commissionType: body.commissionType === 'fixed' ? 'fixed' : 'percentage',
      commissionRate: Math.max(0, Number(body.commissionRate) || 0),
      status: body.status === 'Paused' ? 'Paused' : 'Active',
      createdAt: body.createdAt || new Date().toISOString(),
    };
    store.upsertSalesPartner(partner);
    store.addAuditLog(`Saved sales partner ${partner.name}`, req.auth?.name || 'Admin');
    res.status(201).json({ success: true, data: partner });
  });

  router.delete('/admin/sales/partners/:id', staffGuard, (req: Request, res: Response) => {
    store.deleteSalesPartner(req.params.id);
    res.json({ success: true });
  });

  router.get('/admin/sales/outsourced', staffGuard, (_req: Request, res: Response) => {
    res.json({ success: true, data: store.getOutsourcedSales() });
  });

  router.post('/admin/sales/outsourced', staffGuard, (req: AuthedRequest, res: Response) => {
    try {
      const body = req.body as Partial<OutsourcedSale>;
      if (!body.partnerId || !body.orderRef?.trim() || !body.itemSummary?.trim()) {
        res.status(400).json({ success: false, message: 'Partner, order reference, and item summary are required.' });
        return;
      }
      const partner = store.getSalesPartners().find((p) => p.id === body.partnerId);
      if (!partner) {
        res.status(404).json({ success: false, message: 'Selected sales partner not found.' });
        return;
      }
      const grossAmount = Math.max(0, Math.round(Number(body.grossAmount) || 0));
      const commissionType = body.commissionType || partner.commissionType;
      const commissionRate = body.commissionRate !== undefined ? Math.max(0, Number(body.commissionRate)) : partner.commissionRate;
      const commissionAmount =
        commissionType === 'fixed'
          ? Math.min(grossAmount, Math.round(commissionRate))
          : Math.round((grossAmount * commissionRate) / 100);
      const sale: OutsourcedSale = {
        id: body.id || `outs-${Date.now()}`,
        partnerId: partner.id,
        partnerName: partner.name,
        orderRef: body.orderRef.trim().toUpperCase(),
        saleDate: body.saleDate || new Date().toISOString().slice(0, 10),
        customerName: body.customerName?.trim() || undefined,
        itemSummary: body.itemSummary.trim(),
        grossAmount,
        commissionType,
        commissionRate,
        commissionAmount,
        netPayableToPartner: Math.max(0, commissionAmount),
        orderStatus: body.orderStatus || 'Confirmed',
        settlementStatus: body.settlementStatus || 'Unsettled',
        notes: body.notes?.trim() || undefined,
        createdAt: body.createdAt || new Date().toISOString(),
      };
      store.upsertOutsourcedSale(sale);
      store.addAuditLog(`Recorded outsourced sale ${sale.orderRef} (${partner.name}, comm ₹${commissionAmount})`, req.auth?.name || 'Admin');
      res.status(201).json({ success: true, data: sale });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save outsourced sale.';
      const status = /UNIQUE constraint/i.test(msg) ? 409 : 400;
      res.status(status).json({
        success: false,
        message: status === 409 ? 'Duplicate order reference for this partner.' : msg,
      });
    }
  });

  router.put('/admin/sales/outsourced/:id', staffGuard, (req: Request, res: Response) => {
    const existing = store.getOutsourcedSales().find((s) => s.id === req.params.id);
    if (!existing) {
      res.status(404).json({ success: false, message: 'Outsourced sale not found.' });
      return;
    }
    const updated: OutsourcedSale = {
      ...existing,
      ...(req.body as Partial<OutsourcedSale>),
      id: existing.id,
      partnerId: existing.partnerId,
      createdAt: existing.createdAt,
    };
    store.upsertOutsourcedSale(updated);
    res.json({ success: true, data: updated });
  });

  router.delete('/admin/sales/outsourced/:id', staffGuard, (req: Request, res: Response) => {
    store.deleteOutsourcedSale(req.params.id);
    res.json({ success: true });
  });

  router.get('/admin/sales/payouts', staffGuard, (_req: Request, res: Response) => {
    res.json({ success: true, data: store.getPartnerPayouts() });
  });

  router.post('/admin/sales/payouts', staffGuard, (req: AuthedRequest, res: Response) => {
    const body = req.body as Partial<PartnerPayout>;
    const partner = store.getSalesPartners().find((p) => p.id === body.partnerId);
    if (!partner || !body.referenceNo?.trim() || !(Number(body.amount) > 0)) {
      res.status(400).json({ success: false, message: 'Valid partner, payout reference, and positive amount are required.' });
      return;
    }
    const payout: PartnerPayout = {
      id: `payp-${Date.now()}`,
      partnerId: partner.id,
      partnerName: partner.name,
      referenceNo: body.referenceNo.trim(),
      amount: Math.round(Number(body.amount)),
      payoutDate: body.payoutDate || new Date().toISOString().slice(0, 10),
      method: body.method || 'UPI',
      saleIds: Array.isArray(body.saleIds) ? body.saleIds : [],
      notes: body.notes?.trim() || undefined,
      createdBy: req.auth?.name || 'Admin',
      createdAt: new Date().toISOString(),
    };
    const saved = store.createPartnerPayoutTransactional(payout);
    res.status(201).json({ success: true, data: saved });
  });

  // 26. Free Kundali PDF Export (Vector North Indian Chart via pdfkit)
  router.post('/kundali/pdf', pdfRateLimit, async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as Partial<KundaliPdfPayload>;
      if (!body.dob || !body.tob || !Array.isArray(body.planets) || body.planets.length === 0) {
        res.status(400).json({ success: false, message: 'Complete Kundali chart data is required for PDF export.' });
        return;
      }
      const safePayload: KundaliPdfPayload = {
        name: String(body.name || 'Jatak').slice(0, 80),
        gender: String(body.gender || 'Unspecified').slice(0, 24),
        dob: String(body.dob).slice(0, 20),
        tob: String(body.tob).slice(0, 20),
        place: String(body.place || 'India').slice(0, 80),
        lat: Number(body.lat) || 28.6139,
        lon: Number(body.lon) || 77.209,
        ayanamsa: Number(body.ayanamsa) || 24.0,
        lagnaIndex: Math.max(0, Math.min(11, Math.trunc(Number(body.lagnaIndex) || 0))),
        lagnaName: String(body.lagnaName || 'Mesha').slice(0, 40),
        lagnaDeg: Number(body.lagnaDeg) || 0,
        moonName: String(body.moonName || '').slice(0, 40),
        sunName: String(body.sunName || '').slice(0, 40),
        nakshatra: String(body.nakshatra || '').slice(0, 60),
        pada: Math.max(1, Math.min(4, Math.trunc(Number(body.pada) || 1))),
        mulank: Math.max(1, Math.min(9, Math.trunc(Number(body.mulank) || 1))),
        bhagyank: Math.max(1, Math.min(9, Math.trunc(Number(body.bhagyank) || 1))),
        planets: body.planets.slice(0, 12).map((p) => ({
          code: String(p.code || '').slice(0, 4),
          name: String(p.name || '').slice(0, 32),
          rashi: String(p.rashi || '').slice(0, 32),
          degreeInRashi: Number(p.degreeInRashi) || 0,
          house: Math.max(1, Math.min(12, Math.trunc(Number(p.house) || 1))),
          nakshatra: String(p.nakshatra || '').slice(0, 60),
          pada: Math.max(1, Math.min(4, Math.trunc(Number(p.pada) || 1))),
        })),
      };
      const pdfBuffer = await buildKundaliPdf(safePayload);
      const safeFile = safePayload.name.replace(/[^a-zA-Z0-9_-]+/g, '_') || 'Kundali';
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="Kundali_${safeFile}_${safePayload.dob}.pdf"`);
      res.send(pdfBuffer);
    } catch (err) {
      res.status(500).json({ success: false, message: (err as Error).message || 'Could not generate Kundali PDF.' });
    }
  });

  return router;
}
