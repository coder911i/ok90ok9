import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Router } from "express";
import {
  INITIAL_HERO_CONFIG,
  INITIAL_PROMOTIONAL_POPUP,
  INITIAL_SETTINGS,
  INITIAL_SHIPPING_RULE,
  INITIAL_WHATSAPP_CONFIG
} from "../../src/data/seedData.js";
import { callHostingerApi, getHostingerSyncState, syncFromHostinger } from "../services/hostingerBridge.js";
import {
  extractBearerToken,
  getJwtSigningSecret,
  hashPassword,
  isTokenRevoked,
  requireAdminOwner,
  requireAuth,
  requireStaff,
  revokeSubjectTokens,
  signToken,
  verifyPassword,
  verifyToken
} from "../utils/auth.js";
import { buildOrderInvoicePdf } from "../utils/invoicePdf.js";
import { buildKundaliPdf } from "../utils/kundaliPdf.js";
import { isRealEnvValue, resolveUploadsDir } from "../utils/env.js";
import {
  isSmtpConfigured,
  sendConsultationConfirmationEmail,
  sendOrderConfirmationEmail,
  sendOtpEmail
} from "../utils/mailer.js";
import { evaluateCoupon, rehydrateAuthoritativeCartItems } from "../utils/pricing.js";
import { logEvent } from "../utils/logger.js";
import { createRateLimiter } from "../utils/rateLimit.js";
import { createLiveShiprocketOrder, hasShiprocketCredentials, lookupPinServiceabilityServer } from "../utils/shipping.js";
import { createBackup, validateBackup, listBackups, resolveBackupDir } from "../utils/sqliteBackup.js";
const adminLoginFailures = /* @__PURE__ */ new Map();
const GA4_MEASUREMENT_RE = /^G-[A-Z0-9]{6,16}$/;
const ALLOWED_GA4_EVENTS = /* @__PURE__ */ new Set([
  "page_view",
  "view_item",
  "add_to_cart",
  "add_to_wishlist",
  "begin_checkout",
  "purchase",
  "book_consultation",
  "newsletter_subscribe",
  "submit_pod_request",
  "login",
  "search",
  "ga4_test_ping"
]);
function sanitizeGa4IdServer(raw) {
  const clean = String(raw || "").trim().toUpperCase();
  return GA4_MEASUREMENT_RE.test(clean) ? clean : "";
}
function createApiV1Router(store) {
  const router = Router();
  const authGuard = requireAuth(store);
  const staffGuard = requireStaff(store);
  const ownerGuard = requireAdminOwner(store);
  const authRateLimit = createRateLimiter({ windowMs: 15 * 6e4, max: 30, keyPrefix: "auth" });
  const otpSendLimit = createRateLimiter({ windowMs: 10 * 6e4, max: 10, keyPrefix: "otp" });
  const orderRateLimit = createRateLimiter({ windowMs: 5 * 6e4, max: 40, keyPrefix: "orders" });
  const pdfRateLimit = createRateLimiter({ windowMs: 5 * 6e4, max: 25, keyPrefix: "pdf" });
  const publicFormLimit = createRateLimiter({ windowMs: 10 * 6e4, max: 30, keyPrefix: "forms" });
  const paymentRateLimit = createRateLimiter({ windowMs: 5 * 6e4, max: 40, keyPrefix: "pay" });
  router.use((req, res, next) => {
    if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
      next();
      return;
    }
    if (req.path.includes("/webhook") || req.path.includes("/payu/success") || req.path.includes("/payu/failure")) {
      next();
      return;
    }
    const hasBearer = Boolean(req.headers.authorization && req.headers.authorization.startsWith("Bearer "));
    const hasAuthCookie = Boolean(req.headers.cookie && req.headers.cookie.includes("als_token="));
    if (!hasBearer && hasAuthCookie) {
      const originHeader = req.headers.origin;
      const customHeader = req.headers["x-requested-with"];
      if (originHeader) {
        try {
          const originHost = new URL(originHeader).host.toLowerCase();
          const expectedHost = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim().toLowerCase();
          if (expectedHost && originHost !== expectedHost && !customHeader) {
            res.status(403).json({ success: false, message: "Cross-origin cookie mutation blocked." });
            return;
          }
        } catch {
          res.status(403).json({ success: false, message: "Invalid request origin." });
          return;
        }
      }
    }
    next();
  });
  const integrationsStatus = () => ({
    payuConfigured: Boolean(
      process.env.PAYU_MODE !== "mock" && isRealEnvValue(process.env.PAYU_MERCHANT_KEY) && isRealEnvValue(process.env.PAYU_MERCHANT_SALT)
    ),
    shiprocketConfigured: hasShiprocketCredentials(),
    smsConfigured: false,
    whatsappConfigured: Boolean(
      isRealEnvValue(process.env.WHATSAPP_PHONE_NUMBER_ID) && isRealEnvValue(process.env.WHATSAPP_ACCESS_TOKEN) && process.env.MESSAGING_DRIVER !== "disabled"
    ),
    googleOAuthConfigured: Boolean(isRealEnvValue(process.env.GOOGLE_CLIENT_ID)),
    ga4Configured: Boolean(
      sanitizeGa4IdServer(store.getKv("studio_settings", INITIAL_SETTINGS).ga4MeasurementId) || sanitizeGa4IdServer(process.env.GA4_MEASUREMENT_ID)
    ),
    smtpConfigured: Boolean(
      isRealEnvValue(process.env.SMTP_HOST) && isRealEnvValue(process.env.SMTP_USER) && isRealEnvValue(process.env.SMTP_PASS)
    ),
    googleBusinessReviewConfigured: Boolean(
      isRealEnvValue(process.env.GOOGLE_BUSINESS_REVIEW_URL) || Boolean(store.getKv("studio_settings", INITIAL_SETTINGS).googleBusinessReviewUrl)
    )
  });
  const getDecodedAuth = (req) => {
    const token = extractBearerToken(req);
    if (!token) return null;
    const decoded = verifyToken(token, getJwtSigningSecret(store));
    if (!decoded || isTokenRevoked(store, decoded)) return null;
    return decoded;
  };
  const isStaffAuth = (req) => {
    const decoded = getDecodedAuth(req);
    return Boolean(decoded && (decoded.role === "ADMIN" || decoded.role === "SUPPORT"));
  };
  const isOrderAuthorized = (req, ord) => {
    const decoded = getDecodedAuth(req);
    if (decoded && (decoded.role === "ADMIN" || decoded.role === "SUPPORT")) return true;
    if (decoded) {
      if (decoded.email && ord.customerEmail && decoded.email.toLowerCase() === ord.customerEmail.toLowerCase()) return true;
      if (decoded.phone && ord.customerPhone && decoded.phone.replace(/\D/g, "") === ord.customerPhone.replace(/\D/g, "")) return true;
    }
    const orderKey = String(req.headers["x-order-key"] || req.query.orderKey || "").trim();
    if (orderKey && ord.idempotencyKey && orderKey === ord.idempotencyKey) return true;
    return false;
  };
  const setAuthCookie = (req, res, token) => {
    const isHttps = req.secure || String(req.headers["x-forwarded-proto"] || "").includes("https");
    res.cookie("als_token", token, {
      httpOnly: true,
      sameSite: isHttps ? "none" : "lax",
      secure: isHttps,
      partitioned: isHttps,
      maxAge: 7 * 86400 * 1e3,
      path: "/"
    });
  };
  router.get("/health", (_req, res) => {
    const dbHealth = store.healthCheck();
    res.json({
      success: true,
      status: dbHealth.ok ? "ok" : "degraded",
      database: store.isTursoActive ? "turso" : "sqlite",
      driver: store.databaseDriver,
      persistence: store.persistenceMode,
      ...store.tursoHostLabel ? { tursoHost: store.tursoHostLabel } : {},
      schemaVersion: dbHealth.schemaVersion,
      productsCount: store.getPublicProducts().length,
      integrations: integrationsStatus(),
      hostingerBackend: getHostingerSyncState()
    });
  });
  router.get("/ready", (_req, res) => {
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
        driver: store.databaseDriver,
        persistence: store.persistenceMode,
        schemaVersion: dbHealth.schemaVersion,
        tableCount: dbHealth.tableCount,
        uploadsWritable
      }
    });
  });
  router.get("/bootstrap", (req, res) => {
    const decoded = getDecodedAuth(req);
    const isOwner = Boolean(decoded && decoded.role === "ADMIN");
    const staff = Boolean(decoded && (decoded.role === "ADMIN" || decoded.role === "SUPPORT"));
    const full = store.getFullSnapshot();
    const publicProducts = store.getPublicProducts();
    const safeOrders = staff ? full.orders : decoded ? full.orders.filter(
      (o) => decoded.email && o.customerEmail.toLowerCase() === decoded.email.toLowerCase() || decoded.phone && o.customerPhone.replace(/\D/g, "") === decoded.phone.replace(/\D/g, "")
    ) : [];
    const safeReviews = isOwner ? full.reviews : full.reviews.filter((r) => r.status === "Approved" && !store.isLegacyDemoReview(r));
    const safeArticles = isOwner ? full.articles : full.articles.filter((a) => a.status === "Live" && !store.isLegacyDemoArticle(a));
    const publicCoupons = isOwner ? full.coupons : full.coupons.filter((c) => c.active);
    const nowDate = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const popupVisible = full.promoPopup.enabled && (!full.promoPopup.startsAt || nowDate >= full.promoPopup.startsAt) && (!full.promoPopup.endsAt || nowDate <= full.promoPopup.endsAt);
    const safeSettings = {
      ...full.settings,
      googleBusinessReviewUrl: full.settings.googleBusinessReviewUrl || (isRealEnvValue(process.env.GOOGLE_BUSINESS_REVIEW_URL) ? process.env.GOOGLE_BUSINESS_REVIEW_URL.trim() : ""),
      ga4MeasurementId: sanitizeGa4IdServer(full.settings.ga4MeasurementId) || sanitizeGa4IdServer(process.env.GA4_MEASUREMENT_ID),
      ga4Enabled: full.settings.ga4Enabled !== false,
      ga4EnhancedEcommerce: full.settings.ga4EnhancedEcommerce !== false
    };
    res.json({
      success: true,
      data: {
        ...full,
        products: isOwner ? full.products : publicProducts,
        coupons: publicCoupons,
        orders: safeOrders,
        paymentLog: isOwner ? full.paymentLog : [],
        refunds: isOwner ? full.refunds : [],
        customers: isOwner ? full.customers : [],
        reviews: safeReviews,
        consultations: staff ? full.consultations : decoded?.email ? full.consultations.filter((c) => c.customerEmail?.toLowerCase() === decoded.email?.toLowerCase()) : [],
        podRequests: isOwner ? full.podRequests : [],
        tickets: staff ? full.tickets : decoded?.email ? full.tickets.filter((t) => t.email?.toLowerCase() === decoded.email?.toLowerCase()) : [],
        contacts: staff ? full.contacts : [],
        newsletter: isOwner ? full.newsletter : [],
        articles: safeArticles,
        auditLog: isOwner ? full.auditLog : [],
        inventoryLedger: isOwner ? full.inventoryLedger : [],
        inHouseSales: isOwner ? full.inHouseSales ?? [] : [],
        salesPartners: isOwner ? full.salesPartners ?? [] : [],
        outsourcedSales: isOwner ? full.outsourcedSales ?? [] : [],
        partnerPayouts: isOwner ? full.partnerPayouts ?? [] : [],
        promoPopup: isOwner || popupVisible ? full.promoPopup : { ...full.promoPopup, enabled: false },
        settings: safeSettings,
        integrations: integrationsStatus(),
        hostingerBackend: getHostingerSyncState(),
        session: decoded ? { role: decoded.role, name: decoded.name, email: decoded.email, phone: decoded.phone } : null
      }
    });
  });
  router.post("/admin/hostinger-sync", ownerGuard, async (_req, res) => {
    const state = await syncFromHostinger(store);
    store.addAuditLog(`Synced ${state.syncedProducts} products & ${state.syncedBlogs} blogs from Hostinger backend`, "Hostinger Sync");
    res.json({ success: state.reachable, data: state });
  });
  router.get("/auth/config", (_req, res) => {
    const settings = store.getKv("studio_settings", INITIAL_SETTINGS);
    res.json({
      success: true,
      data: {
        phoneOtpRequired: process.env.PHONE_OTP_REQUIRED === "true",
        googleClientId: isRealEnvValue(process.env.GOOGLE_CLIENT_ID) ? process.env.GOOGLE_CLIENT_ID.trim() : "",
        ga4MeasurementId: sanitizeGa4IdServer(settings.ga4MeasurementId) || sanitizeGa4IdServer(process.env.GA4_MEASUREMENT_ID),
        ...integrationsStatus()
      }
    });
  });
  router.get("/auth/me", (req, res) => {
    const decoded = getDecodedAuth(req);
    if (!decoded) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }
    res.json({ success: true, data: decoded });
  });
  router.post("/auth/logout", (req, res) => {
    const isHttps = req.secure || String(req.headers["x-forwarded-proto"] || "").includes("https");
    res.clearCookie("als_token", { path: "/", sameSite: isHttps ? "none" : "lax", secure: isHttps });
    res.json({ success: true });
  });
  router.post("/auth/logout-all", authGuard, (req, res) => {
    revokeSubjectTokens(store, req.auth);
    const isHttps = req.secure || String(req.headers["x-forwarded-proto"] || "").includes("https");
    res.clearCookie("als_token", { path: "/", sameSite: isHttps ? "none" : "lax", secure: isHttps });
    store.addAuditLog(`Revoked all active sessions for ${req.auth?.email || req.auth?.phone || req.auth?.sub}`, "Security");
    res.json({ success: true, message: "All active sessions have been revoked." });
  });
  router.post("/auth/login", authRateLimit, async (req, res) => {
    const { email, password } = req.body;
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail || !password) {
      res.status(400).json({ success: false, message: "Please provide email and password." });
      return;
    }
    const remote = await callHostingerApi("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: cleanEmail, password })
    });
    if (!remote.ok) {
      res.status(remote.status || 401).json({
        success: false,
        message: remote.message || "Invalid email or password."
      });
      return;
    }
    const remoteUser = remote.data?.user;
    const fullName = remoteUser?.name || cleanEmail.split("@")[0];
    const localToken = signToken(
      {
        sub: remoteUser?.id || `hostinger-${cleanEmail}`,
        role: "CUSTOMER",
        name: fullName,
        email: remoteUser?.email || cleanEmail,
        phone: remoteUser?.phone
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
        phone: remoteUser?.phone || ""
      }
    });
  });
  router.post("/auth/signup", authRateLimit, async (req, res) => {
    const { name, email, password, phone } = req.body;
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!name?.trim() || !cleanEmail || !password) {
      res.status(400).json({ success: false, message: "Please provide name, email, and password." });
      return;
    }
    const remote = await callHostingerApi("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ name: name.trim(), email: cleanEmail, password, phone })
    });
    if (!remote.ok) {
      res.status(remote.status || 400).json({
        success: false,
        message: remote.message || "Unable to register account."
      });
      return;
    }
    const fullName = remote.data?.user?.name || name.trim();
    const localToken = signToken(
      {
        sub: remote.data?.user?.id || `hostinger-${cleanEmail}`,
        role: "CUSTOMER",
        name: fullName,
        email: cleanEmail,
        phone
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
        phone: phone || ""
      }
    });
  });
  router.post("/auth/otp/send", otpSendLimit, async (req, res) => {
    const { phone, email } = req.body;
    const target = String(phone || email || "").trim();
    if (!target || target.length < 6) {
      res.status(400).json({ success: false, message: "Enter a valid 10-digit mobile number or email address." });
      return;
    }
    const otp = crypto.randomInt(1e5, 999999).toString();
    const challengeId = `otp-${crypto.randomUUID()}`;
    const otpHash = hashPassword(otp);
    const expiresAt = Date.now() + 10 * 60 * 1e3;
    store.db.prepare(
      "INSERT INTO otp_challenges (id, target, otp_hash, attempts, expires_at, consumed, created_at) VALUES (?, ?, ?, 0, ?, 0, ?)"
    ).run(challengeId, target, otpHash, expiresAt, (/* @__PURE__ */ new Date()).toISOString());
    let delivery = "preview";
    const isEmailTarget = Boolean(email?.trim()) || target.includes("@");
    if (isEmailTarget && isSmtpConfigured()) {
      const sent = await sendOtpEmail(target, otp, "Account Login");
      if (sent.ok) delivery = "smtp";
    } else if (!isEmailTarget && isRealEnvValue(process.env.WHATSAPP_PHONE_NUMBER_ID) && isRealEnvValue(process.env.WHATSAPP_ACCESS_TOKEN) && process.env.MESSAGING_DRIVER !== "disabled" && phone) {
      try {
        const cleanPhone = phone.replace(/\D/g, "");
        const toWa = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
        const tplName = isRealEnvValue(process.env.WHATSAPP_OTP_TEMPLATE_NAME) ? process.env.WHATSAPP_OTP_TEMPLATE_NAME.trim() : "";
        const waBody = tplName ? {
          messaging_product: "whatsapp",
          to: toWa,
          type: "template",
          template: {
            name: tplName,
            language: { code: process.env.WHATSAPP_OTP_TEMPLATE_LANG?.trim() || "en" },
            components: [
              {
                type: "body",
                parameters: [{ type: "text", text: otp }]
              }
            ]
          }
        } : {
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: toWa,
          type: "text",
          text: {
            preview_url: false,
            body: `Namaste! Your AstroLogical Solutions verification OTP is ${otp}. Valid for 10 minutes. Do not share it with anyone.`
          }
        };
        const waResp = await fetch(
          `https://graph.facebook.com/v20.0/${process.env.WHATSAPP_PHONE_NUMBER_ID.trim()}/messages`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN.trim()}`
            },
            body: JSON.stringify(waBody),
            signal: AbortSignal.timeout(5e3)
          }
        );
        if (waResp.ok) delivery = "whatsapp";
      } catch {
        delivery = "preview";
      }
    }
    if (delivery === "preview" && process.env.NODE_ENV === "production") {
      store.db.prepare("DELETE FROM otp_challenges WHERE id = ?").run(challengeId);
      res.status(503).json({
        success: false,
        message: isEmailTarget ? "Email OTP delivery is not configured yet. Configure SMTP_HOST, SMTP_USER, and SMTP_PASS (Gmail or Hostinger) or sign in with Google." : "Mobile/WhatsApp OTP is not configured yet. Please use Email OTP or Google Sign-In."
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
        ...delivery === "preview" && process.env.NODE_ENV !== "production" ? { devOtp: otp } : {}
      }
    });
  });
  router.post("/auth/otp/verify", authRateLimit, (req, res) => {
    const { challengeId, target, otp, fullName, email } = req.body;
    const cleanOtp = String(otp || "").trim();
    if (!cleanOtp || cleanOtp.length !== 6) {
      res.status(400).json({ success: false, message: "Please enter the 6-digit OTP." });
      return;
    }
    const row = challengeId ? store.db.prepare("SELECT * FROM otp_challenges WHERE id = ?").get(challengeId) : store.db.prepare("SELECT * FROM otp_challenges WHERE target = ? AND consumed = 0 ORDER BY rowid DESC LIMIT 1").get(String(target || "").trim());
    if (!row || row.consumed === 1) {
      res.status(400).json({ success: false, message: "OTP challenge not found or already used. Request a new OTP." });
      return;
    }
    if (Date.now() > row.expires_at) {
      res.status(400).json({ success: false, message: "OTP expired. Please request a fresh code." });
      return;
    }
    if (row.attempts >= 5) {
      res.status(429).json({ success: false, message: "Too many incorrect OTP attempts. Request a new code." });
      return;
    }
    const matches = verifyPassword(cleanOtp, row.otp_hash);
    if (!matches) {
      store.db.prepare("UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = ?").run(row.id);
      res.status(400).json({ success: false, message: "Invalid 6-digit OTP." });
      return;
    }
    store.db.prepare("UPDATE otp_challenges SET consumed = 1 WHERE id = ?").run(row.id);
    const customerPhone = row.target.includes("@") ? "" : row.target;
    const customerEmail = email || (row.target.includes("@") ? row.target : "");
    const resolvedName = fullName?.trim() || "Devotee";
    const existingCust = store.db.prepare("SELECT * FROM customers WHERE phone = ? OR (email != '' AND email = ?)").get(customerPhone, customerEmail);
    if (!existingCust) {
      const cust = {
        id: `cust-${Date.now()}`,
        name: resolvedName,
        email: customerEmail || "guest@astrologicalsolutions.in",
        phone: customerPhone || "+91 00000 00000",
        city: "India",
        ordersCount: 0,
        lifetimeValue: 0,
        tier: "Verified",
        role: "CUSTOMER"
      };
      store.db.prepare("INSERT INTO customers (id, email, phone, data_json) VALUES (?, ?, ?, ?)").run(cust.id, cust.email, cust.phone, JSON.stringify(cust));
    }
    const token = signToken(
      {
        sub: existingCust ? JSON.parse(existingCust.data_json).id : `user-${Date.now()}`,
        role: "CUSTOMER",
        name: resolvedName,
        email: customerEmail,
        phone: customerPhone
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
        fullName: resolvedName
      }
    });
  });
  router.post("/auth/google", authRateLimit, async (req, res) => {
    const { idToken, email, name } = req.body;
    const hasGoogleClientId = isRealEnvValue(process.env.GOOGLE_CLIENT_ID);
    let verifiedEmail = email?.trim().toLowerCase() || "";
    let verifiedName = name?.trim() || "";
    let verifiedUid = "";
    if (hasGoogleClientId) {
      if (!idToken) {
        res.status(400).json({ success: false, message: "Google ID token is required." });
        return;
      }
      try {
        const resp = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`, {
          signal: AbortSignal.timeout(5e3)
        });
        if (!resp.ok) {
          res.status(401).json({ success: false, message: "Invalid or expired Google credential token." });
          return;
        }
        const payload = await resp.json();
        if (payload.aud !== process.env.GOOGLE_CLIENT_ID.trim() || !payload.email) {
          res.status(401).json({ success: false, message: "Google client audience mismatch." });
          return;
        }
        verifiedEmail = payload.email.toLowerCase();
        verifiedName = payload.name || verifiedEmail.split("@")[0];
        verifiedUid = payload.sub || "";
      } catch (err) {
        res.status(401).json({
          success: false,
          message: err instanceof Error ? err.message : "Unable to verify Google Sign-In token."
        });
        return;
      }
    } else if (process.env.NODE_ENV === "production") {
      res.status(503).json({
        success: false,
        message: "Google Sign-In is not configured on this server yet. Set GOOGLE_CLIENT_ID."
      });
      return;
    }
    if (!verifiedEmail) {
      res.status(400).json({ success: false, message: "Email is required for Google sign-in." });
      return;
    }
    const resolvedName = verifiedName || verifiedEmail.split("@")[0] || "Devotee";
    const hasPriorOrder = store.getOrders().some((o) => o.customerEmail && o.customerEmail.toLowerCase() === verifiedEmail.toLowerCase());
    const token = signToken(
      {
        sub: verifiedUid ? `google-${verifiedUid}` : `google-${verifiedEmail}`,
        role: "CUSTOMER",
        name: resolvedName,
        email: verifiedEmail,
        authProvider: "Google OAuth"
      },
      getJwtSigningSecret(store)
    );
    setAuthCookie(req, res, token);
    res.json({
      success: true,
      data: {
        token,
        email: verifiedEmail,
        fullName: resolvedName,
        firstSignInDiscountEligible: !hasPriorOrder
      }
    });
  });
  router.get("/auth/admin/status", (_req, res) => {
    const row = store.db.prepare("SELECT COUNT(*) as cnt FROM admin_accounts").get();
    const envPassConfigured = isRealEnvValue(process.env.ADMIN_PASSCODE);
    const bootstrapSecretConfigured = isRealEnvValue(process.env.ADMIN_BOOTSTRAP_SECRET) && process.env.ADMIN_BOOTSTRAP_SECRET.trim().length >= 16;
    res.json({
      success: true,
      data: {
        bootstrapRequired: row.cnt === 0 && !envPassConfigured,
        envPasscodeConfigured: envPassConfigured,
        setupSecretRequired: process.env.NODE_ENV === "production",
        bootstrapSecretConfigured
      }
    });
  });
  router.post("/auth/admin/bootstrap", authRateLimit, (req, res) => {
    const { email, passcode, role, setupSecret } = req.body || {};
    const existing = store.db.prepare("SELECT COUNT(*) as cnt FROM admin_accounts").get();
    if (existing.cnt > 0 || isRealEnvValue(process.env.ADMIN_PASSCODE)) {
      res.status(409).json({ success: false, message: "Admin access is already configured. Please sign in." });
      return;
    }
    if (process.env.NODE_ENV === "production") {
      const expectedSecret = process.env.ADMIN_BOOTSTRAP_SECRET?.trim() || "";
      if (!isRealEnvValue(expectedSecret) || expectedSecret.length < 16) {
        res.status(403).json({
          success: false,
          message: "Production admin bootstrap is disabled. Set ADMIN_PASSCODE or a one-time ADMIN_BOOTSTRAP_SECRET (16+ chars)."
        });
        return;
      }
      const providedSecret = String(setupSecret || req.headers["x-setup-secret"] || "").trim();
      const expectedBuf = Buffer.from(expectedSecret, "utf8");
      const providedBuf = Buffer.from(providedSecret, "utf8");
      if (expectedBuf.length !== providedBuf.length || !crypto.timingSafeEqual(expectedBuf, providedBuf)) {
        res.status(403).json({
          success: false,
          message: "Invalid or missing bootstrap setup secret."
        });
        return;
      }
    }
    const defaultAdminEmail = isRealEnvValue(process.env.ADMIN_EMAIL) ? process.env.ADMIN_EMAIL.trim() : "support@astrologicalsolutions.in";
    const cleanEmail = String(email || defaultAdminEmail).trim().toLowerCase();
    const cleanPass = String(passcode || "");
    if (!cleanEmail.includes("@") || cleanPass.length < 8) {
      res.status(400).json({ success: false, message: "Use a valid email and passcode of at least 8 characters." });
      return;
    }
    const mappedRole = role === "Support Staff" ? "SUPPORT" : "ADMIN";
    const hash = hashPassword(cleanPass);
    const id = `adm-${Date.now()}`;
    store.db.prepare("INSERT INTO admin_accounts (id, email, role, password_hash, created_at) VALUES (?, ?, ?, ?, ?)").run(id, cleanEmail, mappedRole, hash, (/* @__PURE__ */ new Date()).toISOString());
    const token = signToken(
      { sub: id, role: mappedRole, name: mappedRole === "ADMIN" ? "Studio Owner" : "Support Staff", email: cleanEmail },
      getJwtSigningSecret(store)
    );
    store.addAuditLog(`Initialized first-run admin account (${cleanEmail})`, "Security");
    setAuthCookie(req, res, token);
    res.status(201).json({
      success: true,
      data: {
        token,
        role: mappedRole === "ADMIN" ? "Owner" : "Support Staff",
        email: cleanEmail,
        twoFactorRecommended: true
      }
    });
  });
  router.post("/auth/admin/login", authRateLimit, async (req, res) => {
    const { email, password, requestedRole } = req.body;
    const cleanEmail = String(email || "").trim().toLowerCase();
    const lockKey = `${req.ip}:${cleanEmail}`;
    const lock = adminLoginFailures.get(lockKey);
    if (lock && Date.now() < lock.lockedUntil) {
      res.status(429).json({
        success: false,
        message: "Too many failed admin sign-in attempts. Please wait 10 minutes before retrying."
      });
      return;
    }
    if (!cleanEmail || !password) {
      res.status(400).json({ success: false, message: "Email and passcode are required." });
      return;
    }
    const envPass = isRealEnvValue(process.env.ADMIN_PASSCODE) ? process.env.ADMIN_PASSCODE.trim() : "";
    const acct = store.db.prepare("SELECT * FROM admin_accounts WHERE email = ?").get(cleanEmail);
    let verified = false;
    let role = requestedRole === "Support Staff" ? "SUPPORT" : "ADMIN";
    const configuredAdminEmail = (isRealEnvValue(process.env.ADMIN_EMAIL) ? process.env.ADMIN_EMAIL.trim() : "support@astrologicalsolutions.in").toLowerCase();
    if (acct) {
      verified = verifyPassword(password, acct.password_hash);
      role = acct.role;
    } else if (envPass && cleanEmail === configuredAdminEmail) {
      const a = Buffer.from(password);
      const b = Buffer.from(envPass);
      verified = a.length === b.length && crypto.timingSafeEqual(a, b);
    }
    if (!verified) {
      const nextCount = (lock?.count ?? 0) + 1;
      adminLoginFailures.set(lockKey, {
        count: nextCount,
        lockedUntil: nextCount >= 5 ? Date.now() + 10 * 60 * 1e3 : 0
      });
      res.status(401).json({ success: false, message: "Invalid studio credentials." });
      return;
    }
    adminLoginFailures.delete(lockKey);
    const code = crypto.randomInt(1e5, 999999).toString();
    const challengeId = `adm2fa-${crypto.randomUUID()}`;
    store.db.prepare(
      "INSERT INTO otp_challenges (id, target, otp_hash, attempts, expires_at, consumed, created_at) VALUES (?, ?, ?, 0, ?, 0, ?)"
    ).run(challengeId, `admin:${cleanEmail}:${role}`, hashPassword(code), Date.now() + 10 * 60 * 1e3, (/* @__PURE__ */ new Date()).toISOString());
    const isProd = process.env.NODE_ENV === "production";
    const smtpReady = isSmtpConfigured();
    if (isProd && !smtpReady) {
      store.db.prepare("DELETE FROM otp_challenges WHERE id = ?").run(challengeId);
      res.status(503).json({
        success: false,
        message: "Admin 2FA email delivery is not configured yet. Configure SMTP_HOST, SMTP_USER, and SMTP_PASS on the server."
      });
      return;
    }
    if (smtpReady) {
      const sent = await sendOtpEmail(cleanEmail, code, "Admin Portal 2FA");
      if (!sent.ok && isProd) {
        store.db.prepare("DELETE FROM otp_challenges WHERE id = ?").run(challengeId);
        res.status(502).json({
          success: false,
          message: `Failed to send Admin 2FA email via SMTP: ${sent.error || "Unknown error"}`
        });
        return;
      }
    }
    res.json({
      success: true,
      data: {
        challengeId,
        role: role === "ADMIN" ? "Owner" : "Support Staff",
        dev2faCode: smtpReady || isProd ? void 0 : code
      }
    });
  });
  router.post("/auth/admin/verify-2fa", authRateLimit, (req, res) => {
    const { challengeId, code } = req.body;
    const cleanCode = String(code || "").trim();
    const row = store.db.prepare("SELECT * FROM otp_challenges WHERE id = ?").get(String(challengeId || ""));
    if (!row || row.consumed === 1 || Date.now() > row.expires_at) {
      res.status(400).json({ success: false, message: "2FA challenge expired. Restart sign-in." });
      return;
    }
    if (row.attempts >= 5) {
      store.db.prepare("UPDATE otp_challenges SET consumed = 1 WHERE id = ?").run(row.id);
      res.status(429).json({ success: false, message: "Too many invalid 2FA attempts. Restart sign-in." });
      return;
    }
    if (!verifyPassword(cleanCode, row.otp_hash)) {
      store.db.prepare("UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = ?").run(row.id);
      res.status(401).json({ success: false, message: "Invalid 6-digit 2FA code." });
      return;
    }
    store.db.prepare("UPDATE otp_challenges SET consumed = 1 WHERE id = ?").run(row.id);
    const [, email, roleStr] = row.target.split(":");
    const role = roleStr === "SUPPORT" ? "SUPPORT" : "ADMIN";
    const token = signToken(
      {
        sub: `admin-${email}`,
        role,
        name: role === "ADMIN" ? "Studio Owner" : "Support Staff",
        email
      },
      getJwtSigningSecret(store)
    );
    store.addAuditLog(`Admin 2FA verified sign-in (${email} · ${role})`, "Security");
    setAuthCookie(req, res, token);
    res.json({
      success: true,
      data: {
        token,
        role: role === "ADMIN" ? "Owner" : "Support Staff",
        email
      }
    });
  });
  router.get("/categories", (_req, res) => {
    res.json({ success: true, data: store.getKv("categories", []) });
  });
  router.put("/categories", ownerGuard, (req, res) => {
    const categories = req.body;
    if (!Array.isArray(categories)) {
      res.status(400).json({ success: false, message: "Categories array required." });
      return;
    }
    store.setKv("categories", categories);
    store.addAuditLog(`Updated storefront category visibility/ordering (${categories.length} items)`, "Admin");
    res.json({ success: true, data: categories });
  });
  router.get("/products", (req, res) => {
    const includeDemo = req.query.includeDemo === "1" && isStaffAuth(req);
    let list = includeDemo ? store.getProducts() : store.getPublicProducts();
    const { category, search, featuredGroup, bestSeller, featured } = req.query;
    if (category && category !== "All") list = list.filter((p) => p.category === category);
    if (featuredGroup) list = list.filter((p) => p.featuredGroup === featuredGroup);
    if (bestSeller === "true") list = list.filter((p) => p.isBestSeller);
    if (featured === "true") list = list.filter((p) => Boolean(p.featuredGroup));
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.graha.toLowerCase().includes(q) || p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    res.json({ success: true, data: list });
  });
  router.get("/products/best-sellers", (_req, res) => {
    res.json({ success: true, data: store.getPublicProducts().filter((p) => p.isBestSeller) });
  });
  router.get("/products/featured", (_req, res) => {
    res.json({ success: true, data: store.getPublicProducts().filter((p) => Boolean(p.featuredGroup)) });
  });
  router.get("/products/top-rated", (_req, res) => {
    res.json({ success: true, data: store.getPublicProducts().slice(0, 6) });
  });
  router.get("/products/:id", (req, res) => {
    const prod = store.getProductById(req.params.id);
    if (!prod) {
      res.status(404).json({ success: false, message: "Product not found." });
      return;
    }
    if (!isStaffAuth(req) && (prod.publishStatus !== "published" || process.env.NODE_ENV === "production" && store.isLegacyDemoProduct(prod))) {
      res.status(404).json({ success: false, message: "Product not found." });
      return;
    }
    res.json({ success: true, data: prod });
  });
  router.post("/products", ownerGuard, (req, res) => {
    const payload = req.body;
    if (!payload?.name || !payload?.sku) {
      res.status(400).json({ success: false, message: "Product name and SKU are required." });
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
      reason: "Created SKU in Admin",
      actor: "Admin"
    });
    store.addAuditLog(`Created product ${saved.name} (${saved.sku})`, "Products");
    res.status(201).json({ success: true, data: saved });
  });
  router.put("/products/:id", ownerGuard, (req, res) => {
    const existing = store.getProductById(req.params.id);
    const payload = req.body;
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
        reason: "Admin Product / Variant Update",
        actor: "Admin"
      });
    }
    store.addAuditLog(`Updated product ${saved.name} (${saved.sku})`, "Products");
    res.json({ success: true, data: saved });
  });
  router.delete("/products/:id", ownerGuard, (req, res) => {
    const existing = store.getProductById(req.params.id);
    if (!existing) {
      res.status(404).json({ success: false, message: "Product not found." });
      return;
    }
    store.deleteProduct(req.params.id);
    store.addAuditLog(`Deleted product ${existing.name} (${existing.sku})`, "Products");
    res.json({ success: true });
  });
  router.get("/inventory-ledger", ownerGuard, (_req, res) => {
    res.json({ success: true, data: store.getInventoryLedger(120) });
  });
  router.post("/media/upload", ownerGuard, async (req, res, next) => {
    try {
      const { filename, dataUrl } = req.body;
    if (!dataUrl || typeof dataUrl !== "string") {
      res.status(400).json({ success: false, message: "Missing file dataUrl." });
      return;
    }
    const match = /^data:(image\/(?:png|jpeg|jpg|webp|gif)|application\/pdf);base64,(.+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ success: false, message: "Unsupported file format. Upload PNG, JPG, WEBP, GIF, or PDF." });
      return;
    }
    const mime = match[1];
    const buffer = Buffer.from(match[2], "base64");
    if (buffer.byteLength > 5 * 1024 * 1024) {
      res.status(413).json({ success: false, message: "File exceeds 5MB limit." });
      return;
    }
    const extMap = {
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/jpg": "jpg",
      "image/webp": "webp",
      "image/gif": "gif",
      "application/pdf": "pdf"
    };
    const ext = extMap[mime] || "bin";
    const hex = buffer.subarray(0, 12).toString("hex").toLowerCase();
    const sigValid = mime === "image/png" && hex.startsWith("89504e47") || (mime === "image/jpeg" || mime === "image/jpg") && hex.startsWith("ffd8ff") || mime === "image/gif" && (hex.startsWith("474946383761") || hex.startsWith("474946383961")) || mime === "image/webp" && hex.startsWith("52494646") && buffer.subarray(8, 12).toString("ascii") === "WEBP" || mime === "application/pdf" && buffer.subarray(0, 5).toString("ascii") === "%PDF-";
    if (!sigValid) {
      res.status(400).json({ success: false, message: "Uploaded file content does not match declared file format." });
      return;
    }
    const uploadsDir = path.resolve(resolveUploadsDir());
    const safeName = `${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(uploadsDir, safeName);
    if (!targetPath.startsWith(uploadsDir + path.sep)) {
      res.status(400).json({ success: false, message: "Invalid upload destination." });
      return;
    }
      await fs.promises.writeFile(targetPath, buffer);
      const url = `/uploads/studio/${safeName}`;
      store.addAuditLog(`Uploaded media asset ${filename || safeName}`, "Media");
      res.status(201).json({ success: true, data: { url, mime, filename: filename || safeName } });
    } catch (err) {
      next(err);
    }
  });
  router.put("/products/:id/3d/status", ownerGuard, (req, res) => {
    const prod = store.getProductById(req.params.id);
    if (!prod) {
      res.status(404).json({ success: false, message: "Product not found." });
      return;
    }
    const body = req.body;
    const allowedStatuses = /* @__PURE__ */ new Set(["none", "generating", "draft", "approved", "rejected", "failed"]);
    const nextStatus = body.status && allowedStatuses.has(body.status) ? body.status : prod.model3d?.status || "none";
    const nextModelUrl = body.modelUrl !== void 0 ? String(body.modelUrl || "").trim() : prod.model3d?.modelUrl;
    if (nextModelUrl && !/^https?:\/\/|^\/uploads\//i.test(nextModelUrl)) {
      res.status(400).json({ success: false, message: "Model URL must be an https:// URL or /uploads/ path." });
      return;
    }
    const asset = {
      ...prod.model3d,
      status: nextStatus,
      modelUrl: nextModelUrl || void 0,
      sourceImageUrl: body.sourceImageUrl ?? prod.model3d?.sourceImageUrl ?? prod.imageUrl,
      provider: body.provider ?? prod.model3d?.provider ?? "manual",
      notes: body.notes ?? prod.model3d?.notes,
      approvedAt: nextStatus === "approved" ? (/* @__PURE__ */ new Date()).toISOString() : prod.model3d?.approvedAt,
      approvedBy: nextStatus === "approved" ? req.auth?.name || "Admin" : prod.model3d?.approvedBy
    };
    const saved = store.upsertProduct({ ...prod, model3d: asset });
    store.addAuditLog(`Updated 3D asset status for ${prod.sku} -> ${nextStatus}`, req.auth?.name || "Admin");
    res.json({ success: true, data: saved });
  });
  router.get("/coupons", (req, res) => {
    const all = store.getCoupons();
    res.json({ success: true, data: isStaffAuth(req) ? all : all.filter((c) => c.active) });
  });
  router.post("/coupons/validate", async (req, res) => {
    const { code, items, subtotal, customerPhone, customerEmail } = req.body;
    const products = store.getProducts();
    const coupons = store.getCoupons();
    const existingOrders = store.getOrders();
    const isFirstOrder = !existingOrders.some(
      (o) => o.status !== "Cancelled" && (customerPhone && o.customerPhone === customerPhone || customerEmail && o.customerEmail.toLowerCase() === customerEmail.toLowerCase())
    );
    const safeItems = Array.isArray(items) && items.length > 0 ? rehydrateAuthoritativeCartItems(items, products) : [];
    const effectiveSubtotal = safeItems.length > 0 ? safeItems.reduce((sum, item) => sum + (item.unitPrice + (item.customSizeCharge ?? 0)) * item.quantity, 0) : Number(subtotal || 0);
    const localMatched = coupons.some((c) => c.code.toUpperCase() === String(code || "").trim().toUpperCase());
    if (!localMatched && code?.trim()) {
      const remote = await callHostingerApi(
        "/coupons/validate",
        {
          method: "POST",
          body: JSON.stringify({ code: code.trim(), orderAmount: effectiveSubtotal })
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
            message: discount > 0 ? `Applied coupon ${code.trim().toUpperCase()} (-₹${discount})` : "Coupon validated."
          }
        });
        return;
      }
    }
    const result = evaluateCoupon(coupons, code, safeItems, products, effectiveSubtotal, isFirstOrder);
    res.json({ success: true, data: result });
  });
  router.post("/coupons", ownerGuard, (req, res) => {
    const coupon = req.body;
    if (!coupon?.code) {
      res.status(400).json({ success: false, message: "Coupon code is required." });
      return;
    }
    const saved = store.upsertCoupon(coupon);
    store.addAuditLog(`Saved coupon ${saved.code}`, "Coupons");
    res.status(201).json({ success: true, data: saved });
  });
  router.put("/coupons/:code", ownerGuard, (req, res) => {
    const saved = store.upsertCoupon({ ...req.body, code: req.params.code });
    store.addAuditLog(`Updated coupon ${saved.code} (active: ${saved.active})`, "Coupons");
    res.json({ success: true, data: saved });
  });
  router.delete("/coupons/:code", ownerGuard, (req, res) => {
    store.deleteCoupon(req.params.code);
    store.addAuditLog(`Deleted coupon ${req.params.code}`, "Coupons");
    res.json({ success: true });
  });
  router.get("/promotional-popup", (req, res) => {
    const popup = store.getKv("promo_popup", INITIAL_PROMOTIONAL_POPUP);
    if (req.query.admin === "1") {
      if (!isStaffAuth(req)) {
        res.status(401).json({ success: false, message: "Staff authentication required." });
        return;
      }
      res.json({ success: true, data: popup });
      return;
    }
    const now = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const withinStart = !popup.startsAt || now >= popup.startsAt;
    const withinEnd = !popup.endsAt || now <= popup.endsAt;
    const isVisible = Boolean(popup.enabled && withinStart && withinEnd);
    res.json({
      success: true,
      data: isVisible ? popup : { ...popup, enabled: false }
    });
  });
  router.put("/promotional-popup", ownerGuard, (req, res) => {
    const body = req.body;
    const saved = {
      ...INITIAL_PROMOTIONAL_POPUP,
      ...body,
      couponCode: String(body.couponCode || "").trim().toUpperCase(),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.setKv("promo_popup", saved);
    store.addAuditLog(
      `Promotional coupon pop-up ${saved.enabled ? "ENABLED" : "DISABLED"} (${saved.couponCode || "no code"})`,
      "Marketing"
    );
    res.json({ success: true, data: saved });
  });
  router.get("/settings", (_req, res) => {
    res.json({
      success: true,
      data: {
        settings: store.getKv("studio_settings", INITIAL_SETTINGS),
        shippingRules: store.getKv("shipping_rules", INITIAL_SHIPPING_RULE),
        whatsapp: store.getKv("whatsapp", INITIAL_WHATSAPP_CONFIG),
        hero: store.getKv("hero", INITIAL_HERO_CONFIG),
        banners: store.getKv("banners", []),
        announcements: store.getKv("announcements", []),
        whyChooseUs: store.getKv("why_choose_us", []),
        faqs: store.getKv("faqs", []),
        seoConfigs: store.getKv("seo_configs", [])
      }
    });
  });
  router.put("/settings", ownerGuard, (req, res) => {
    const body = req.body;
    if (body.studioSettings && req.auth?.role !== "ADMIN") {
      res.status(403).json({ success: false, message: "Only Business Owner can modify GST & core studio settings." });
      return;
    }
    if (body.studioSettings && typeof body.studioSettings === "object") {
      const nextSettings = { ...body.studioSettings };
      if (nextSettings.ga4MeasurementId && String(nextSettings.ga4MeasurementId).trim() !== "") {
        const sanitized = sanitizeGa4IdServer(nextSettings.ga4MeasurementId);
        if (!sanitized) {
          res.status(400).json({
            success: false,
            message: "Invalid GA4 Measurement ID. Expected format G-XXXXXXXXXX."
          });
          return;
        }
        nextSettings.ga4MeasurementId = sanitized;
      } else {
        nextSettings.ga4MeasurementId = "";
      }
      store.setKv("studio_settings", nextSettings);
    }
    if (body.shippingRules) store.setKv("shipping_rules", body.shippingRules);
    if (body.whatsapp) store.setKv("whatsapp", body.whatsapp);
    if (body.hero) store.setKv("hero", body.hero);
    if (body.banners) store.setKv("banners", body.banners);
    if (body.announcements) store.setKv("announcements", body.announcements);
    if (body.whyChooseUs) store.setKv("why_choose_us", body.whyChooseUs);
    if (body.faqs) store.setKv("faqs", body.faqs);
    if (body.seoConfigs) store.setKv("seo_configs", body.seoConfigs);
    if (body.promoPopup) store.setKv("promo_popup", body.promoPopup);
    if (body.bestSellerMode === "auto" || body.bestSellerMode === "manual") {
      store.setKv("best_seller_mode", body.bestSellerMode);
    }
    store.addAuditLog("Updated studio configuration & CMS settings", req.auth?.name || "Admin");
    res.json({ success: true });
  });
  router.get("/settings/pincode/:pin", async (req, res) => {
    const rules = store.getKv("shipping_rules", INITIAL_SHIPPING_RULE);
    const orderValue = Number(req.query.orderValue || 0);
    const cod = req.query.cod === "true" || req.query.cod === "1";
    const country = typeof req.query.country === "string" ? req.query.country : "India";
    const result = await lookupPinServiceabilityServer(req.params.pin, rules, orderValue, cod, country);
    if (result.apiError) {
      res.status(503).json({ success: false, message: result.message, data: result });
      return;
    }
    res.json({ success: true, data: result });
  });
  router.get("/orders", (req, res) => {
    const decoded = getDecodedAuth(req);
    if (!decoded) {
      res.status(401).json({ success: false, message: "Authentication required to view orders." });
      return;
    }
    const all = store.getOrders();
    if (decoded.role === "ADMIN" || decoded.role === "SUPPORT") {
      res.json({ success: true, data: all });
      return;
    }
    const own = all.filter(
      (o) => decoded.email && o.customerEmail.toLowerCase() === decoded.email.toLowerCase() || decoded.phone && o.customerPhone.replace(/\D/g, "") === decoded.phone.replace(/\D/g, "")
    );
    res.json({ success: true, data: own });
  });
  router.post("/orders", orderRateLimit, async (req, res) => {
    try {
      const body = req.body;
      if (!body?.items?.length || !body.customerName || !body.customerPhone || !body.address?.pincode) {
        res.status(400).json({ success: false, message: "Complete contact, address, and cart items are required." });
        return;
      }
      const authoritativeItems = rehydrateAuthoritativeCartItems(body.items, store.getProducts());
      const authoritativeSubtotal = authoritativeItems.reduce(
        (sum, item) => sum + (item.unitPrice + (item.customSizeCharge ?? 0)) * item.quantity,
        0
      );
      const rules = store.getKv("shipping_rules", INITIAL_SHIPPING_RULE);
      const pinCheck = await lookupPinServiceabilityServer(
        body.address.pincode,
        rules,
        authoritativeSubtotal,
        body.paymentMethod === "COD",
        body.address.country || "India"
      );
      if (!pinCheck.serviceable) {
        res.status(400).json({ success: false, message: pinCheck.message });
        return;
      }
      if (body.paymentMethod === "COD" && !pinCheck.codAvailable) {
        res.status(400).json({
          success: false,
          message: authoritativeSubtotal > rules.codMaxOrderValue
            ? `Cash on Delivery is limited to orders up to ₹${Number(rules.codMaxOrderValue).toLocaleString("en-IN")}. Please choose an online payment method.`
            : `Cash on Delivery is not available for PIN ${body.address.pincode}. Please choose an online payment method.`
        });
        return;
      }
      const decoded = getDecodedAuth(req);
      const googleFirstSignInVerified = Boolean(
        body.applyFirstSignInDiscount && decoded?.authProvider === "Google OAuth"
      );
      const { order, duplicate } = store.createOrderTransactional({
        idempotencyKey: body.idempotencyKey,
        customerName: body.customerName,
        customerPhone: body.customerPhone,
        customerEmail: body.customerEmail || "guest@astrologicalsolutions.in",
        address: {
          ...body.address,
          stateCode: body.address.stateCode || pinCheck.stateCode
        },
        items: body.items,
        couponCode: body.couponCode,
        applyFirstSignInDiscount: googleFirstSignInVerified,
        originalShippingFare: pinCheck.originalFare ?? rules.restOfIndiaRate,
        paymentMethod: body.paymentMethod,
        simulatePaymentFailure: process.env.NODE_ENV !== "production" && Boolean(body.simulatePaymentFailure),
        courierName: pinCheck.courierName,
        linkedPodId: body.linkedPodId
      });
      if (!duplicate) {
        void sendOrderConfirmationEmail(order).catch(() => {});
      }
      res.status(duplicate ? 200 : 201).json({ success: true, duplicate, data: order });
    } catch (err) {
      res.status(400).json({
        success: false,
        message: err instanceof Error ? err.message : "Unable to create order."
      });
    }
  });
  router.post("/orders/:id/cancel", (req, res) => {
    const existing = store.getOrderById(req.params.id);
    if (!existing) {
      res.status(404).json({ success: false, message: "Order not found." });
      return;
    }
    if (!isOrderAuthorized(req, existing)) {
      res.status(403).json({ success: false, message: "Not authorized to cancel this order." });
      return;
    }
    const cancellableByCustomer = /* @__PURE__ */ new Set(["Order Placed", "Order Confirmed", "Processing", "Packed"]);
    if (!isStaffAuth(req) && !cancellableByCustomer.has(existing.status)) {
      res.status(409).json({
        success: false,
        message: `Orders in "${existing.status}" status cannot be cancelled online. Please request a return or contact support.`
      });
      return;
    }
    const { reason } = req.body || {};
    const updated = store.cancelOrderTransactional(req.params.id, reason || "Customer Cancelled");
    res.json({ success: true, data: updated });
  });
  router.post("/orders/:id/retry-payment", (req, res) => {
    try {
      const existing = store.getOrderById(req.params.id);
      if (!existing) {
        res.status(404).json({ success: false, message: "Order not found." });
        return;
      }
      if (!isOrderAuthorized(req, existing)) {
        res.status(403).json({ success: false, message: "Not authorized to retry payment for this order." });
        return;
      }
      const { method } = req.body || {};
      const updated = store.retryOrderPaymentTransactional(req.params.id, method || "UPI");
      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(400).json({
        success: false,
        message: err instanceof Error ? err.message : "Payment retry failed."
      });
    }
  });
  router.put("/orders/:id/status", staffGuard, (req, res) => {
    const ord = store.getOrderById(req.params.id);
    if (!ord) {
      res.status(404).json({ success: false, message: "Order not found." });
      return;
    }
    const { status, courierName, awb, fulfillmentNotes } = req.body;
    const nextStatus = status || ord.status;
    const nowTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
    const stageIdx = ord.timeline.findIndex((t) => t.stage === nextStatus);
    const nextTimeline = ord.timeline.map(
      (t, idx) => stageIdx >= 0 && idx <= stageIdx ? { ...t, done: true, time: t.done ? t.time : nowTime } : t
    );
    const baseOrder = nextStatus === "Returned"
      ? store.restoreOrderStockTransactional(ord.id, fulfillmentNotes || "Return Received") || ord
      : ord;
    const updated = {
      ...baseOrder,
      status: nextStatus,
      courierName: courierName ?? baseOrder.courierName,
      awb: awb ?? baseOrder.awb,
      fulfillmentNotes: fulfillmentNotes ?? baseOrder.fulfillmentNotes,
      timeline: nextTimeline
    };
    store.saveOrder(updated);
    store.addAuditLog(`Updated ${ord.id} -> ${nextStatus}`, "Orders");
    res.json({ success: true, data: updated });
  });
  router.put("/orders/:id/address", (req, res) => {
    const ord = store.getOrderById(req.params.id);
    if (!ord) {
      res.status(404).json({ success: false, message: "Order not found." });
      return;
    }
    if (!isOrderAuthorized(req, ord)) {
      res.status(403).json({ success: false, message: "Not authorized to edit this order address." });
      return;
    }
    if (!["Order Placed", "Order Confirmed", "Processing"].includes(ord.status)) {
      res.status(409).json({ success: false, message: "Address cannot be edited once packed or shipped." });
      return;
    }
    const addr = req.body;
    const updated = {
      ...ord,
      destination: `${addr.city}, ${addr.state}`,
      pincode: addr.pincode,
      shippingAddressText: `${addr.street}, ${addr.city}, ${addr.state} ${addr.pincode}`
    };
    store.saveOrder(updated);
    res.json({ success: true, data: updated });
  });
  router.put("/orders/:id/reschedule", (req, res) => {
    const ord = store.getOrderById(req.params.id);
    if (!ord) {
      res.status(404).json({ success: false, message: "Order not found." });
      return;
    }
    if (!isOrderAuthorized(req, ord)) {
      res.status(403).json({ success: false, message: "Not authorized to reschedule this order." });
      return;
    }
    const { dateLabel } = req.body;
    const updated = { ...ord, rescheduledDate: dateLabel };
    store.saveOrder(updated);
    res.json({ success: true, data: updated });
  });
  router.post("/orders/:id/return", (req, res) => {
    const ord = store.getOrderById(req.params.id);
    if (!ord) {
      res.status(404).json({ success: false, message: "Order not found." });
      return;
    }
    if (!isOrderAuthorized(req, ord)) {
      res.status(403).json({ success: false, message: "Not authorized to modify this order." });
      return;
    }
    if (!isStaffAuth(req)) {
      if (ord.status !== "Delivered") {
        res.status(409).json({
          success: false,
          message: "Return or replacement requests can only be submitted after the order is Delivered."
        });
        return;
      }
      if (ord.createdAt && Date.now() - new Date(ord.createdAt).getTime() > 7 * 864e5) {
        res.status(409).json({
          success: false,
          message: "The 7-day return and replacement window for this order has expired."
        });
        return;
      }
    }
    const { type, reason, photoNote, adminStatus, reverseAwb } = req.body;
    const updated = {
      ...ord,
      status: "Return Requested",
      returnRequest: {
        type: type || "Return",
        reason: reason || "Customer Request",
        photoNote,
        requestedAt: (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN"),
        adminStatus: isStaffAuth(req) && adminStatus ? adminStatus : "Pending Review",
        reverseAwb: isStaffAuth(req) ? reverseAwb : ord.returnRequest?.reverseAwb
      }
    };
    store.saveOrder(updated);
    store.addAuditLog(`Recorded ${updated.returnRequest?.type} request on ${ord.id}`, "Returns");
    res.json({ success: true, data: updated });
  });
  router.post("/orders/:id/email-logs", staffGuard, (req, res) => {
    const ord = store.getOrderById(req.params.id);
    if (!ord) {
      res.status(404).json({ success: false, message: "Order not found." });
      return;
    }
    const { channel, subject } = req.body;
    const updated = {
      ...ord,
      emailLogs: [
        {
          id: `log-${Date.now()}`,
          subject,
          channel,
          status: "Sent",
          timestamp: (/* @__PURE__ */ new Date()).toLocaleString("en-IN")
        },
        ...ord.emailLogs ?? []
      ]
    };
    store.saveOrder(updated);
    res.json({ success: true, data: updated });
  });
  router.get("/orders/:id/invoice", async (req, res) => {
    const rawId = decodeURIComponent(req.params.id);
    let order = store.getOrderById(rawId);
    if (!order && !rawId.startsWith("#")) {
      order = store.getOrderById(`#${rawId}`);
    }
    if (!order) {
      res.status(404).json({ success: false, message: "Invoice order not found." });
      return;
    }
    if (!isOrderAuthorized(req, order)) {
      res.status(403).json({ success: false, message: "Sign in or provide your order token to download this invoice." });
      return;
    }
    const settings = store.getKv("studio_settings", INITIAL_SETTINGS);
    const pdfBuffer = await buildOrderInvoicePdf(order, settings);
    const safeFile = order.id.replace(/[^a-zA-Z0-9_-]/g, "");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="Tax-Invoice-${safeFile}.pdf"`);
    res.send(pdfBuffer);
  });
  const callPayuRefund = async ({ key, salt, mihpayid, refundToken, amount }) => {
    const endpoint = process.env.PAYU_MODE === "production"
      ? "https://info.payu.in/merchant/postservice.php?form=2"
      : "https://test.payu.in/merchant/postservice.php?form=2";
    const command = "cancel_refund_transaction";
    const var1 = String(mihpayid).trim();
    const var2 = String(refundToken).trim();
    const var3 = Number(amount).toFixed(2);
    const hash = crypto.createHash("sha512").update(`${key}|${command}|${var1}|${salt}`).digest("hex");
    const body = new URLSearchParams({ key, command, var1, var2, var3, hash });
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      signal: AbortSignal.timeout(15e3)
    });
    const rawText = await response.text();
    let parsed = null;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }
    if (!response.ok || !parsed) {
      return { ok: false, message: `PayU refund API returned HTTP ${response.status}.`, raw: parsed };
    }
    const ok = Number(parsed.status) === 1;
    return {
      ok,
      requestId: parsed.request_id || "",
      bankRefNum: parsed.bank_ref_num || "",
      message: String(parsed.msg || (ok ? "Refund Request Queued" : "PayU refund rejected."))
    };
  };
  router.post("/payments/refund", ownerGuard, async (req, res) => {
    const { orderId, amount: rawAmount, type: requestedType, idempotencyKey: bodyIdemKey } = req.body || {};
    const ord = store.getOrderById(String(orderId || ""));
    if (!ord) {
      res.status(404).json({ success: false, message: "Order not found." });
      return;
    }
    const amount = Math.round(Number(rawAmount) * 100) / 100;
    if (!Number.isFinite(amount) || amount <= 0) {
      res.status(400).json({ success: false, message: "Refund amount must be a positive number." });
      return;
    }
    const idemKey = String(bodyIdemKey || req.headers["x-idempotency-key"] || "").trim();
    const idemMap = store.getKv("refund_idempotency", {});
    if (idemKey && idemMap[idemKey]) {
      res.status(200).json({ success: true, duplicate: true, data: idemMap[idemKey] });
      return;
    }
    const blockedPayStatuses = /* @__PURE__ */ new Set(["Failed", "Pending Payment", "Pending", "Pending COD"]);
    if (ord.paymentMethod !== "COD" && blockedPayStatuses.has(ord.paymentStatus)) {
      res.status(409).json({
        success: false,
        message: `Cannot issue a gateway refund while payment status is "${ord.paymentStatus}".`
      });
      return;
    }
    const recentDup = store.db.prepare(
      "SELECT id, amount, status, created_at FROM refunds WHERE order_id = ? AND status NOT LIKE 'Failed%' ORDER BY created_at DESC LIMIT 1"
    ).get(ord.id);
    if (recentDup && Math.abs(Number(recentDup.amount) - amount) <= 0.01 && Date.now() - new Date(recentDup.created_at).getTime() < 6e4) {
      res.status(409).json({
        success: false,
        message: `Duplicate refund request blocked. Refund ${recentDup.id} (${recentDup.status}) was already submitted less than 1 minute ago.`
      });
      return;
    }
    const refundedRow = store.db.prepare(
      "SELECT COALESCE(SUM(amount), 0) AS total FROM refunds WHERE order_id = ? AND status NOT LIKE 'Failed%'"
    ).get(ord.id);
    const alreadyRefunded = Number(refundedRow?.total || 0);
    const capturedAmount = Number(ord.amount || 0);
    const remaining = Math.max(0, Math.round((capturedAmount - alreadyRefunded) * 100) / 100);
    if (alreadyRefunded + amount > capturedAmount + 0.01) {
      res.status(409).json({
        success: false,
        message: `Refund exceeds remaining refundable balance (₹${remaining.toFixed(2)} remaining out of ₹${capturedAmount.toFixed(2)}).`
      });
      return;
    }
    const type = alreadyRefunded + amount >= capturedAmount - 0.01 ? "Full" : requestedType === "Full" && alreadyRefunded === 0 && Math.abs(amount - capturedAmount) <= 0.01 ? "Full" : "Partial";
    const refundId = `REF-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 899)}`;
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const nowLabel = (/* @__PURE__ */ new Date()).toLocaleString("en-IN");
    if (ord.paymentMethod === "COD") {
      const nextPayStatus = type === "Full" ? "Refund Pending" : "Partially Refund Pending";
      const refundStatus = "Manual Refund Pending";
      store.db.prepare(
        "INSERT INTO refunds (id, order_id, item, amount, type, status, expected_timeline, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      ).run(refundId, ord.id, ord.productName, amount, type, refundStatus, "Pending manual bank/UPI transfer", nowIso);
      store.db.prepare(
        "INSERT INTO payment_logs (id, order_id, gateway_ref, status, amount, method, customer_name, timestamp, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).run(`pay-${Date.now()}`, ord.id, refundId, "Refund Pending", amount, ord.paymentMethod, ord.customerName, nowLabel, nowIso);
      store.saveOrder({ ...ord, paymentStatus: nextPayStatus });
      const data = { refundId, status: refundStatus, paymentStatus: nextPayStatus, gatewayConfirmed: false };
      if (idemKey) store.setKv("refund_idempotency", { ...idemMap, [idemKey]: data });
      store.addAuditLog(`Recorded ${type} manual COD refund ${refundId} (₹${amount}) on ${ord.id}`, "Payments");
      res.status(201).json({ success: true, data });
      return;
    }
    const key = process.env.PAYU_MERCHANT_KEY?.trim() || "";
    const salt = process.env.PAYU_MERCHANT_SALT?.trim() || "";
    if (process.env.PAYU_MODE === "mock" || !isRealEnvValue(key) || !isRealEnvValue(salt)) {
      res.status(503).json({
        success: false,
        status: "unconfigured",
        message: "PayU refund API is not configured. Configure PAYU_MERCHANT_KEY and PAYU_MERCHANT_SALT before processing online refunds."
      });
      return;
    }
    if (!ord.payuMihpayid) {
      res.status(409).json({
        success: false,
        message: "Order is missing the verified PayU transaction ID (mihpayid). Reconcile PayU callback before issuing a refund."
      });
      return;
    }
    let gatewayResult;
    try {
      gatewayResult = await callPayuRefund({
        key,
        salt,
        mihpayid: ord.payuMihpayid,
        refundToken: refundId,
        amount
      });
    } catch (err) {
      gatewayResult = { ok: false, message: err instanceof Error ? err.message : "PayU refund request failed." };
    }
    if (!gatewayResult.ok) {
      const failStatus = `Failed: ${String(gatewayResult.message || "Gateway rejected").slice(0, 120)}`;
      store.db.prepare(
        "INSERT INTO refunds (id, order_id, item, amount, type, status, expected_timeline, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      ).run(refundId, ord.id, ord.productName, amount, type, failStatus, "Retry after resolving gateway error", nowIso);
      store.addAuditLog(`PayU refund ${refundId} failed for ${ord.id}: ${gatewayResult.message}`, "Payments");
      res.status(502).json({
        success: false,
        message: `PayU refund failed: ${gatewayResult.message}`,
        data: { refundId, status: failStatus, paymentStatus: ord.paymentStatus, gatewayConfirmed: false }
      });
      return;
    }
    const nextPayStatus = type === "Full" ? "Refund Pending" : "Partially Refund Pending";
    const refundStatus = "Refund Pending";
    store.db.prepare(
      "INSERT INTO refunds (id, order_id, item, amount, type, status, expected_timeline, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    ).run(refundId, ord.id, ord.productName, amount, type, refundStatus, "Queued at PayU · 3–5 business days after settlement", nowIso);
    store.db.prepare(
      "INSERT INTO payment_logs (id, order_id, gateway_ref, status, amount, method, customer_name, timestamp, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).run(`pay-${Date.now()}`, ord.id, gatewayResult.requestId || refundId, "Refund Pending", amount, ord.paymentMethod, ord.customerName, nowLabel, nowIso);
    store.saveOrder({ ...ord, paymentStatus: nextPayStatus });
    const data = {
      refundId,
      status: refundStatus,
      paymentStatus: nextPayStatus,
      payuRequestId: gatewayResult.requestId || undefined,
      gatewayMessage: gatewayResult.message,
      gatewayConfirmed: false
    };
    if (idemKey) store.setKv("refund_idempotency", { ...idemMap, [idemKey]: data });
    store.addAuditLog(`Queued PayU ${type} refund ${refundId} (₹${amount}) on ${ord.id}`, "Payments");
    res.status(201).json({ success: true, data });
  });
  router.post("/reviews", publicFormLimit, (req, res) => {
    const rev = req.body;
    const comment = String(rev.comment || "").trim();
    const customerName = String(rev.customerName || "").trim();
    const productId = String(rev.productId || "").trim();
    const ratingValue = Math.min(5, Math.max(1, Math.round(Number(rev.ratingValue) || 5)));
    if (!productId || !customerName || comment.length < 8) {
      res.status(400).json({
        success: false,
        message: "Please provide your name, product, and a review of at least 8 characters."
      });
      return;
    }
    const existingRows = store.db.prepare("SELECT data_json FROM reviews WHERE product_id = ?").all(productId);
    const duplicate = existingRows.some((r) => {
      const parsed = JSON.parse(r.data_json);
      return parsed.customerName.toLowerCase() === customerName.toLowerCase() && parsed.comment.trim().toLowerCase() === comment.toLowerCase();
    });
    if (duplicate) {
      res.status(409).json({ success: false, message: "This review has already been submitted." });
      return;
    }
    const decoded = getDecodedAuth(req);
    const orders = store.getOrders();
    const verifiedPurchase = Boolean(
      decoded && orders.some(
        (o) => o.status !== "Cancelled" && (decoded.email && o.customerEmail.toLowerCase() === decoded.email.toLowerCase() || decoded.phone && o.customerPhone.replace(/\D/g, "") === decoded.phone.replace(/\D/g, "")) && o.items.some((it) => it.productId === productId)
      )
    );
    const id = `rev-${Date.now()}-${Math.floor(Math.random() * 999)}`;
    const full = {
      id,
      productId,
      customerName,
      ratingValue,
      rating: `${ratingValue} ★`,
      comment,
      photoNote: rev.photoNote ? String(rev.photoNote).trim().slice(0, 120) : void 0,
      date: (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
      verifiedPurchase,
      helpfulCount: 0,
      status: "Pending",
      reports: []
    };
    store.db.prepare("INSERT INTO reviews (id, product_id, status, data_json) VALUES (?, ?, ?, ?)").run(full.id, full.productId, full.status, JSON.stringify(full));
    store.addAuditLog(`New review submitted for ${productId} by ${customerName} (pending moderation)`, "Reviews");
    res.status(201).json({ success: true, data: full });
  });
  router.post("/reviews/:id/report", publicFormLimit, (req, res) => {
    const row = store.db.prepare("SELECT data_json FROM reviews WHERE id = ?").get(req.params.id);
    if (!row?.data_json) {
      res.status(404).json({ success: false, message: "Review not found." });
      return;
    }
    const reason = String(req.body?.reason || "Inappropriate or spam content").trim().slice(0, 240);
    const parsed = JSON.parse(row.data_json);
    const reports = [...parsed.reports ?? [], { id: `rpt-${Date.now()}`, reason, reportedAt: (/* @__PURE__ */ new Date()).toISOString() }];
    const next = { ...parsed, reports };
    store.db.prepare("UPDATE reviews SET data_json = ? WHERE id = ?").run(JSON.stringify(next), req.params.id);
    store.addAuditLog(`Review ${req.params.id} reported (${reason})`, "Reviews");
    res.json({ success: true, data: next });
  });
  router.put("/reviews/:id", ownerGuard, (req, res) => {
    const row = store.db.prepare("SELECT data_json FROM reviews WHERE id = ?").get(req.params.id);
    if (!row?.data_json) {
      res.status(404).json({ success: false, message: "Review not found." });
      return;
    }
    const existing = JSON.parse(row.data_json);
    const body = req.body || {};
    const allowedStatuses = /* @__PURE__ */ new Set(["Pending", "Approved", "Flagged"]);
    const next = {
      ...existing,
      ...body.status && allowedStatuses.has(body.status) ? { status: body.status } : {},
      ...body.adminReply !== void 0 ? { adminReply: String(body.adminReply).slice(0, 1e3) } : {},
      ...body.featuredOnHome !== void 0 ? { featuredOnHome: Boolean(body.featuredOnHome) } : {},
      id: existing.id,
      productId: existing.productId
    };
    store.db.prepare("UPDATE reviews SET status = ?, data_json = ? WHERE id = ?").run(next.status, JSON.stringify(next), req.params.id);
    store.addAuditLog(`Moderated review ${req.params.id} (${next.status})`, "Reviews");
    res.json({ success: true, data: next });
  });
  router.put("/reviews/:id/helpful", publicFormLimit, (req, res) => {
    const row = store.db.prepare("SELECT data_json FROM reviews WHERE id = ?").get(req.params.id);
    if (!row?.data_json) {
      res.status(404).json({ success: false });
      return;
    }
    const parsed = JSON.parse(row.data_json);
    const next = { ...parsed, helpfulCount: parsed.helpfulCount + 1 };
    store.db.prepare("UPDATE reviews SET data_json = ? WHERE id = ?").run(JSON.stringify(next), req.params.id);
    res.json({ success: true, data: next });
  });
  router.post("/consultations", publicFormLimit, (req, res) => {
    const body = req.body;
    if (!body?.date || !body?.slotLabel || !body?.service || !body?.customerName || !body?.customerPhone) {
      res.status(400).json({ success: false, message: "Service, date, slot, name, and phone are required." });
      return;
    }
    const blockedDates = store.getKv("blocked_dates", []);
    if (blockedDates.includes(body.date)) {
      res.status(409).json({ success: false, message: "Selected consultation date is blocked. Please pick another date." });
      return;
    }
    const slots = store.getKv("consultation_slots", []);
    const matchedSlot = slots.find((s) => s.timeLabel === body.slotLabel);
    if (matchedSlot) {
      const existingOnSlot = store.db.prepare("SELECT data_json FROM consultations WHERE date = ? AND status != ?").all(body.date, "Cancelled").map((r) => JSON.parse(r.data_json)).filter((b) => b.slotLabel === body.slotLabel).length;
      if (existingOnSlot >= Math.max(1, matchedSlot.maxCapacity)) {
        res.status(409).json({
          success: false,
          message: `The ${body.slotLabel} slot on ${body.date} is full. Please choose another time slot.`
        });
        return;
      }
    }
    const booking = {
      ...body,
      id: `CON-${Math.floor(1e3 + Math.random() * 8999)}`,
      paymentStatus: body.paymentMode === "Online Gateway" && process.env.NODE_ENV !== "production" ? "Paid" : "Enquiry Pending",
      status: body.paymentMode === "Online Gateway" && process.env.NODE_ENV !== "production" ? "Confirmed" : "Pending Admin Review",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.db.prepare("INSERT INTO consultations (id, status, date, data_json) VALUES (?, ?, ?, ?)").run(booking.id, booking.status, booking.date, JSON.stringify(booking));
    store.addAuditLog(`Booked consultation ${booking.id} (${booking.service})`, "Consultations");
    void sendConsultationConfirmationEmail(booking).catch(() => {});
    res.status(201).json({ success: true, data: booking });
  });
  router.put("/consultations/:id/status", (req, res) => {
    const row = store.db.prepare("SELECT data_json FROM consultations WHERE id = ?").get(req.params.id);
    if (!row?.data_json) {
      res.status(404).json({ success: false, message: "Consultation booking not found." });
      return;
    }
    const existing = JSON.parse(row.data_json);
    const decoded = getDecodedAuth(req);
    const staff = Boolean(decoded && (decoded.role === "ADMIN" || decoded.role === "SUPPORT"));
    const customerOwner = Boolean(
      decoded && (decoded.email && existing.customerEmail && decoded.email.toLowerCase() === existing.customerEmail.toLowerCase() || decoded.phone && existing.customerPhone && decoded.phone.replace(/\D/g, "") === existing.customerPhone.replace(/\D/g, ""))
    );
    if (!staff && !customerOwner) {
      res.status(403).json({ success: false, message: "Sign in with the booking email or phone to update this consultation." });
      return;
    }
    const body = req.body || {};
    const customerAllowedStatuses = /* @__PURE__ */ new Set(["Rescheduled", "Cancelled"]);
    const nextStatus = body.status && (staff || customerAllowedStatuses.has(body.status)) ? body.status : existing.status;
    const nextDate = body.date || existing.date;
    const nextSlot = body.slotLabel || existing.slotLabel;
    if (nextStatus !== "Cancelled" && (nextDate !== existing.date || nextSlot !== existing.slotLabel)) {
      const blockedDates = store.getKv("blocked_dates", []);
      if (blockedDates.includes(nextDate)) {
        res.status(409).json({ success: false, message: "Selected reschedule date is unavailable." });
        return;
      }
      const slots = store.getKv("consultation_slots", []);
      const matchedSlot = slots.find((s) => s.timeLabel === nextSlot);
      if (matchedSlot) {
        const existingOnSlot = store.db.prepare("SELECT id, data_json FROM consultations WHERE date = ? AND status != ?").all(nextDate, "Cancelled").filter((r) => r.id !== existing.id).map((r) => JSON.parse(r.data_json)).filter((b) => b.slotLabel === nextSlot).length;
        if (existingOnSlot >= Math.max(1, matchedSlot.maxCapacity)) {
          res.status(409).json({
            success: false,
            message: `The ${nextSlot} slot on ${nextDate} is full. Please choose another time slot.`
          });
          return;
        }
      }
    }
    const next = {
      ...existing,
      status: nextStatus,
      date: nextDate,
      slotLabel: nextSlot,
      ...staff && body.paymentStatus ? { paymentStatus: body.paymentStatus } : {},
      ...typeof body.feedbackRating === "number" ? { feedbackRating: Math.min(5, Math.max(1, Math.round(body.feedbackRating))) } : {},
      ...body.feedbackComment !== void 0 ? { feedbackComment: String(body.feedbackComment).slice(0, 800) } : {},
      id: existing.id,
      createdAt: existing.createdAt
    };
    store.db.prepare("UPDATE consultations SET status = ?, date = ?, data_json = ? WHERE id = ?").run(next.status, next.date, JSON.stringify(next), req.params.id);
    store.addAuditLog(`Updated consultation ${next.id} -> ${next.status}`, staff ? "Consultations" : "Customer Self-Service");
    res.json({ success: true, data: next });
  });
  router.put("/consultations/config", ownerGuard, (req, res) => {
    const { services, consultants, blockedDates } = req.body;
    if (services) store.setKv("consultation_services", services);
    if (consultants) store.setKv("consultants", consultants);
    if (blockedDates) store.setKv("blocked_dates", blockedDates);
    res.json({ success: true });
  });
  router.get("/product-on-demand", staffGuard, (_req, res) => {
    const rows = store.db.prepare("SELECT data_json FROM pod_requests ORDER BY created_at DESC").all();
    res.json({ success: true, data: rows.map((r) => JSON.parse(r.data_json)) });
  });
  router.post("/product-on-demand", publicFormLimit, (req, res) => {
    const body = req.body;
    const item = {
      ...body,
      id: `POD-${Math.floor(1e3 + Math.random() * 8999)}`,
      status: "Pending Review",
      createdAt: (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    };
    store.db.prepare("INSERT INTO pod_requests (id, status, created_at, data_json) VALUES (?, ?, ?, ?)").run(item.id, item.status, (/* @__PURE__ */ new Date()).toISOString(), JSON.stringify(item));
    store.addAuditLog(`Submitted PoD request ${item.id} (${item.productTitle})`, "PoD");
    res.status(201).json({ success: true, data: item });
  });
  router.post("/product-on-demand/:id/quote", staffGuard, (req, res) => {
    const row = store.db.prepare("SELECT data_json FROM pod_requests WHERE id = ?").get(req.params.id);
    if (!row?.data_json) {
      res.status(404).json({ success: false, message: "PoD request not found." });
      return;
    }
    const existing = JSON.parse(row.data_json);
    const { price, timeline, status, notes } = req.body;
    const next = {
      ...existing,
      quotedPrice: Number(price),
      estimatedTimeline: timeline,
      status: status || "Quoted",
      adminNotes: notes
    };
    store.db.prepare("UPDATE pod_requests SET status = ?, data_json = ? WHERE id = ?").run(next.status, JSON.stringify(next), req.params.id);
    store.addAuditLog(`Quoted PoD ${next.id} at ₹${price}`, "PoD");
    res.json({ success: true, data: next });
  });
  router.post("/product-on-demand/:id/decision", (req, res) => {
    const row = store.db.prepare("SELECT data_json FROM pod_requests WHERE id = ?").get(req.params.id);
    if (!row?.data_json) {
      res.status(404).json({ success: false, message: "PoD request not found." });
      return;
    }
    const pod = JSON.parse(row.data_json);
    const decoded = getDecodedAuth(req);
    const staff = Boolean(decoded && (decoded.role === "ADMIN" || decoded.role === "SUPPORT"));
    const ownerMatch = Boolean(
      decoded && (decoded.email && pod.email && decoded.email.toLowerCase() === pod.email.toLowerCase() || decoded.phone && pod.phone && decoded.phone.replace(/\D/g, "") === pod.phone.replace(/\D/g, ""))
    );
    if (process.env.NODE_ENV === "production" && !staff && !ownerMatch) {
      res.status(403).json({ success: false, message: "Sign in with the email or phone tied to this quote to accept or decline it." });
      return;
    }
    const { decision, reason, address, paymentMethod } = req.body;
    if (decision === "declined") {
      const updated = {
        ...pod,
        customerDecision: "declined",
        declineReason: reason || "Customer declined quote",
        status: "Declined"
      };
      store.db.prepare("UPDATE pod_requests SET status = ?, data_json = ? WHERE id = ?").run(updated.status, JSON.stringify(updated), pod.id);
      store.addAuditLog(`Customer declined PoD quote ${pod.id}`, "PoD");
      res.json({ success: true, data: { pod: updated, order: null } });
      return;
    }
    if (!pod.quotedPrice || pod.quotedPrice <= 0) {
      res.status(400).json({ success: false, message: "Admin must quote a price before customer can accept." });
      return;
    }
    const settings = store.getKv("studio_settings", INITIAL_SETTINGS);
    const rules = store.getKv("shipping_rules", INITIAL_SHIPPING_RULE);
    const orderId = `#ALS-POD-${Date.now().toString().slice(-5)}`;
    const nowTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
    const placedDate = (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    const chosenMethod = paymentMethod || "UPI";
    const unitPrice = pod.quotedPrice;
    const gstAmount = Math.round(unitPrice * (settings.defaultGstPercent || 3) / (100 + (settings.defaultGstPercent || 3)));
    const codFee = chosenMethod === "COD" ? rules.codCharge : 0;
    const customOrder = {
      id: orderId,
      linkedPodId: pod.id,
      placedDate,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      customerName: pod.customerName,
      customerPhone: pod.phone,
      customerEmail: pod.email,
      destination: address ? `${address.city}, ${address.state}` : "Custom Dispatch",
      pincode: address?.pincode || "251001",
      shippingAddressText: address ? `${address.street}, ${address.city}, ${address.state} ${address.pincode}` : "Custom studio order dispatch address on profile",
      billingAddressText: address ? `${address.street}, ${address.city}, ${address.state} ${address.pincode}` : "Custom studio order dispatch address on profile",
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
          imageKey: "rudraksha"
        }
      ],
      quantity: pod.quantity,
      labCert: "Custom Lab Certification upon Sourcing",
      courierName: "Shiprocket Priority Insured",
      awb: "Custom Production Queue",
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
      paymentStatus: chosenMethod === "COD" ? "Pending COD" : process.env.NODE_ENV === "production" ? "Pending Payment" : "Paid",
      transactionId: `${chosenMethod}-POD-${Date.now().toString().slice(-5)}`,
      status: process.env.NODE_ENV === "production" && chosenMethod !== "COD" ? "Order Placed" : "Processing",
      timeline: [
        { stage: "Order Placed", time: `${placedDate}, ${nowTime}`, done: true },
        { stage: "Order Confirmed", time: `${placedDate}, ${nowTime}`, done: true },
        { stage: "Processing", time: `Sourcing (${pod.estimatedTimeline || "In Progress"})`, done: true },
        { stage: "Shipped", time: "Awaiting Lab QC", done: false },
        { stage: "Delivered", time: "Scheduled", done: false }
      ],
      imageKey: "rudraksha"
    };
    store.saveOrder(customOrder);
    const updatedPod = {
      ...pod,
      customerDecision: "accepted",
      linkedOrderId: customOrder.id,
      status: "Approved & In Production"
    };
    store.db.prepare("UPDATE pod_requests SET status = ?, data_json = ? WHERE id = ?").run(updatedPod.status, JSON.stringify(updatedPod), pod.id);
    store.addAuditLog(`Customer accepted PoD quote ${pod.id} -> Linked Order ${customOrder.id}`, "PoD");
    res.json({ success: true, data: { pod: updatedPod, order: customOrder } });
  });
  router.post("/support", publicFormLimit, (req, res) => {
    const body = req.body;
    const ticket = {
      id: `TKT-${Math.floor(1e3 + Math.random() * 8999)}`,
      name: body.name,
      email: body.email,
      orderId: body.orderId,
      message: body.message,
      createdAt: (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
      ticketStatus: "open",
      status: "Received",
      replies: []
    };
    store.db.prepare("INSERT INTO support_tickets (id, ticket_status, data_json) VALUES (?, ?, ?)").run(ticket.id, ticket.ticketStatus, JSON.stringify(ticket));
    res.status(201).json({ success: true, data: ticket });
  });
  router.post("/support/:id/reply", (req, res) => {
    const row = store.db.prepare("SELECT data_json FROM support_tickets WHERE id = ?").get(req.params.id);
    if (!row?.data_json) {
      res.status(404).json({ success: false });
      return;
    }
    const t = JSON.parse(row.data_json);
    const decoded = getDecodedAuth(req);
    const staff = Boolean(decoded && (decoded.role === "ADMIN" || decoded.role === "SUPPORT"));
    const ownerMatch = Boolean(decoded?.email && t.email?.toLowerCase() === decoded.email.toLowerCase());
    if (!staff && !ownerMatch) {
      res.status(403).json({ success: false, message: "Authentication required to reply to this ticket." });
      return;
    }
    const { message, sender } = req.body;
    const next = {
      ...t,
      replies: [
        ...t.replies,
        {
          sender: staff ? sender || "Studio Support" : "Customer",
          message,
          timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })
        }
      ]
    };
    store.db.prepare("UPDATE support_tickets SET data_json = ? WHERE id = ?").run(JSON.stringify(next), t.id);
    res.json({ success: true, data: next });
  });
  router.put("/support/:id/status", staffGuard, (req, res) => {
    const row = store.db.prepare("SELECT data_json FROM support_tickets WHERE id = ?").get(req.params.id);
    if (!row?.data_json) {
      res.status(404).json({ success: false });
      return;
    }
    const t = JSON.parse(row.data_json);
    const { ticketStatus } = req.body;
    const statusMap = {
      open: "Received",
      pending: "In Review",
      resolved: "Resolved",
      closed: "Closed"
    };
    const next = { ...t, ticketStatus, status: statusMap[ticketStatus] };
    store.db.prepare("UPDATE support_tickets SET ticket_status = ?, data_json = ? WHERE id = ?").run(ticketStatus, JSON.stringify(next), t.id);
    res.json({ success: true, data: next });
  });
  router.post("/contact", publicFormLimit, (req, res) => {
    const body = req.body;
    const entry = {
      ...body,
      id: `CNT-${Math.floor(1e3 + Math.random() * 8999)}`,
      submittedAt: (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
      status: "Unread"
    };
    store.db.prepare("INSERT INTO contact_submissions (id, status, data_json) VALUES (?, ?, ?)").run(entry.id, entry.status, JSON.stringify(entry));
    void callHostingerApi("/contact", {
      method: "POST",
      body: JSON.stringify({
        name: body.name,
        email: body.email,
        phone: body.phone,
        subject: body.subject || "Studio Inquiry",
        message: body.message
      })
    });
    res.status(201).json({ success: true, data: entry });
  });
  router.post("/newsletter", publicFormLimit, (req, res) => {
    const { email, topics, consentAccepted } = req.body;
    if (!email || !consentAccepted) {
      res.status(400).json({ success: false, message: "Email and DPDP consent are required." });
      return;
    }
    const sub = {
      email: email.trim().toLowerCase(),
      topics: topics || ["All Updates"],
      consentAccepted: true,
      subscribedAt: (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN"),
      status: "Active"
    };
    store.db.prepare("INSERT INTO newsletter_subscribers (email, data_json) VALUES (?, ?) ON CONFLICT(email) DO UPDATE SET data_json = excluded.data_json").run(sub.email, JSON.stringify(sub));
    res.status(201).json({ success: true, data: sub });
  });
  router.put("/contact/:id/status", staffGuard, (req, res) => {
    const row = store.db.prepare("SELECT data_json FROM contact_submissions WHERE id = ?").get(req.params.id);
    if (!row?.data_json) {
      res.status(404).json({ success: false, message: "Contact submission not found." });
      return;
    }
    const existing = JSON.parse(row.data_json);
    const { status } = req.body;
    const next = { ...existing, status };
    store.db.prepare("UPDATE contact_submissions SET status = ?, data_json = ? WHERE id = ?").run(status, JSON.stringify(next), req.params.id);
    res.json({ success: true, data: next });
  });
  router.post("/newsletter/unsubscribe", publicFormLimit, (req, res) => {
    const targetEmail = String(req.body?.email || "").trim().toLowerCase();
    if (!targetEmail || !targetEmail.includes("@")) {
      res.status(400).json({ success: false, message: "Valid email is required." });
      return;
    }
    const row = store.db.prepare("SELECT data_json FROM newsletter_subscribers WHERE email = ?").get(targetEmail);
    if (!row?.data_json) {
      res.status(404).json({ success: false, message: "Subscriber not found." });
      return;
    }
    const existing = JSON.parse(row.data_json);
    const next = { ...existing, status: "Unsubscribed" };
    store.db.prepare("UPDATE newsletter_subscribers SET data_json = ? WHERE email = ?").run(JSON.stringify(next), targetEmail);
    res.json({ success: true, data: next });
  });
  router.patch("/newsletter/:email/unsubscribe", ownerGuard, (req, res) => {
    const targetEmail = decodeURIComponent(req.params.email).trim().toLowerCase();
    const row = store.db.prepare("SELECT data_json FROM newsletter_subscribers WHERE email = ?").get(targetEmail);
    if (!row?.data_json) {
      res.status(404).json({ success: false, message: "Subscriber not found." });
      return;
    }
    const existing = JSON.parse(row.data_json);
    const next = { ...existing, status: "Unsubscribed" };
    store.db.prepare("UPDATE newsletter_subscribers SET data_json = ? WHERE email = ?").run(JSON.stringify(next), targetEmail);
    res.json({ success: true, data: next });
  });
  router.put("/users/:id/role", ownerGuard, (req, res) => {
    const row = store.db.prepare("SELECT data_json FROM customers WHERE id = ?").get(req.params.id);
    if (!row?.data_json) {
      res.status(404).json({ success: false });
      return;
    }
    const cust = JSON.parse(row.data_json);
    const { role } = req.body;
    const next = { ...cust, role };
    store.db.prepare("UPDATE customers SET data_json = ? WHERE id = ?").run(JSON.stringify(next), req.params.id);
    store.addAuditLog(`Changed role of ${cust.name} to ${role}`, "Security");
    res.json({ success: true, data: next });
  });
  const analyticsIngestLimit = createRateLimiter({ windowMs: 6e4, max: 180, keyPrefix: "ga4" });
  router.post("/analytics/event", analyticsIngestLimit, (req, res) => {
    const body = req.body;
    const eventName = String(body?.eventName || "").trim();
    if (!ALLOWED_GA4_EVENTS.has(eventName)) {
      res.status(400).json({ success: false, message: "Unsupported analytics event name." });
      return;
    }
    const pagePath = String(body?.pagePath || "/home").replace(/[^a-zA-Z0-9/_?#=-]/g, "").slice(0, 120) || "/home";
    const sessionId = String(body?.sessionId || "anon").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48) || "anon";
    const value = typeof body?.value === "number" && Number.isFinite(body.value) ? Math.max(0, body.value) : 0;
    const measurementId = sanitizeGa4IdServer(body?.measurementId);
    const rawParams = body?.params && typeof body.params === "object" && !Array.isArray(body.params) ? body.params : {};
    const safeParams = Object.fromEntries(
      Object.entries(rawParams).slice(0, 12).map(([k, v]) => [String(k).slice(0, 40), typeof v === "string" ? v.slice(0, 140) : v])
    );
    store.recordAnalyticsEvent({
      id: `ga4-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
      eventName,
      pagePath,
      sessionId,
      value,
      measurementId,
      params: safeParams,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    res.status(202).json({ success: true });
  });
  router.get("/admin/analytics", ownerGuard, (req, res) => {
    const range = String(req.query.range || "30d");
    const customFrom = req.query.from ? new Date(String(req.query.from)).getTime() : null;
    const customTo = req.query.to ? new Date(String(req.query.to)).getTime() + 864e5 : null;
    const now = Date.now();
    const daysMap = { today: 1, "7d": 7, "30d": 30, "90d": 90 };
    const windowDays = daysMap[range] ?? 30;
    const startMs = customFrom ?? now - windowDays * 864e5;
    const endMs = customTo ?? now + 864e5;
    const allOrders = store.getOrders();
    const ordersInRange = allOrders.filter((o) => {
      const ts = o.createdAt ? new Date(o.createdAt).getTime() : now;
      return ts >= startMs && ts <= endMs;
    });
    const nonCancelled = ordersInRange.filter((o) => o.status !== "Cancelled");
    const totalSales = nonCancelled.reduce((s, o) => s + o.amount, 0);
    const totalOrders = ordersInRange.length;
    const pendingOrders = ordersInRange.filter(
      (o) => ["Order Placed", "Order Confirmed", "Processing", "Packed"].includes(o.status)
    ).length;
    const deliveredOrders = ordersInRange.filter((o) => o.status === "Delivered").length;
    const cancelledOrders = ordersInRange.filter((o) => o.status === "Cancelled").length;
    const averageOrderValue = nonCancelled.length > 0 ? Math.round(totalSales / nonCancelled.length) : 0;
    const bucketMap = /* @__PURE__ */ new Map();
    const pointsCount = Math.min(14, Math.max(5, windowDays));
    for (let i = pointsCount - 1; i >= 0; i--) {
      const d = new Date(now - i * 864e5);
      const key = d.toISOString().slice(0, 10);
      bucketMap.set(key, {
        label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        revenue: 0,
        orders: 0
      });
    }
    for (const o of nonCancelled) {
      const key = (o.createdAt || (/* @__PURE__ */ new Date()).toISOString()).slice(0, 10);
      const b = bucketMap.get(key);
      if (b) {
        b.revenue += o.amount;
        b.orders += 1;
      }
    }
    const skuSales = /* @__PURE__ */ new Map();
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
    const studioSettings = store.getKv("studio_settings", INITIAL_SETTINGS);
    const ga4MeasurementId = sanitizeGa4IdServer(studioSettings.ga4MeasurementId) || sanitizeGa4IdServer(process.env.GA4_MEASUREMENT_ID);
    const ga4Summary = store.getGa4AnalyticsSummary(
      new Date(startMs).toISOString(),
      new Date(endMs).toISOString(),
      ga4MeasurementId,
      studioSettings.ga4Enabled !== false,
      studioSettings.ga4EnhancedEcommerce !== false
    );
    res.json({
      success: true,
      data: {
        range,
        totalSales,
        totalOrders,
        pendingOrders,
        deliveredOrders,
        cancelledOrders,
        totalCustomers: store.db.prepare("SELECT COUNT(*) as cnt FROM customers").get().cnt,
        averageOrderValue,
        revenueTrend: [...bucketMap.values()],
        topProducts,
        lowStockProductsCount: lowStockProducts.length,
        paymentSummary: {
          prepaidRevenue: nonCancelled.filter((o) => o.paymentMethod !== "COD").reduce((s, o) => s + o.amount, 0),
          codRevenue: nonCancelled.filter((o) => o.paymentMethod === "COD").reduce((s, o) => s + o.amount, 0)
        },
        shippingSummary: {
          totalShippingCollected: nonCancelled.reduce((s, o) => s + o.shippingFee, 0),
          freeShippingOrders: nonCancelled.filter((o) => o.shippingFee === 0).length,
          shippedCount: ordersInRange.filter((o) => ["Shipped", "Out for Delivery", "Delivered"].includes(o.status)).length
        },
        ga4: ga4Summary
      }
    });
  });
  router.get("/admin/backup", ownerGuard, (_req, res) => {
    res.json({
      success: true,
      exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
      data: store.getFullSnapshot()
    });
  });
  router.post("/admin/restore", ownerGuard, (req, res) => {
    const snap = req.body;
    if (!snap || typeof snap !== "object" || Array.isArray(snap)) {
      res.status(400).json({ success: false, message: "Invalid backup JSON payload." });
      return;
    }
    let restoredSections = 0;
    if (Array.isArray(snap.products)) {
      for (const p of snap.products) {
        if (p?.id && p?.sku && p?.name) store.upsertProduct(p);
      }
      restoredSections += 1;
    }
    if (Array.isArray(snap.coupons)) {
      for (const c of snap.coupons) {
        if (c?.code) store.upsertCoupon(c);
      }
      restoredSections += 1;
    }
    if (Array.isArray(snap.categories)) {
      store.setKv("categories", snap.categories);
      restoredSections += 1;
    }
    if (snap.hero && typeof snap.hero === "object") {
      store.setKv("hero", snap.hero);
      restoredSections += 1;
    }
    if (Array.isArray(snap.banners)) {
      store.setKv("banners", snap.banners);
      restoredSections += 1;
    }
    if (Array.isArray(snap.announcements)) {
      store.setKv("announcements", snap.announcements);
      restoredSections += 1;
    }
    if (Array.isArray(snap.whyChooseUs)) {
      store.setKv("why_choose_us", snap.whyChooseUs);
      restoredSections += 1;
    }
    if (snap.whatsapp && typeof snap.whatsapp === "object") {
      store.setKv("whatsapp", snap.whatsapp);
      restoredSections += 1;
    }
    if (Array.isArray(snap.faqs)) {
      store.setKv("faqs", snap.faqs);
      restoredSections += 1;
    }
    if (snap.settings && typeof snap.settings === "object") {
      store.setKv("studio_settings", snap.settings);
      restoredSections += 1;
    }
    if (snap.shippingRules && typeof snap.shippingRules === "object") {
      store.setKv("shipping_rules", snap.shippingRules);
      restoredSections += 1;
    }
    if (snap.promoPopup && typeof snap.promoPopup === "object") {
      store.setKv("promo_popup", snap.promoPopup);
      restoredSections += 1;
    }
    if (restoredSections === 0) {
      res.status(400).json({ success: false, message: "Backup JSON contained no recognized store collections." });
      return;
    }
    store.addAuditLog(`Restored ${restoredSections} store sections from JSON backup`, "Owner");
    res.json({ success: true, restoredSections });
  });
  router.get("/admin/backup/download", ownerGuard, (_req, res) => {
    const artifact = createBackup(store.db);
    res.download(artifact.backupPath, artifact.fileName, (err) => {
      if (err) {
        store.addAuditLog(`Failed to download SQLite backup: ${err.message}`, "Owner");
        if (!res.headersSent) res.status(500).json({ success: false, message: "Unable to prepare backup download." });
      }
    });
  });
  router.get("/admin/backup/list", ownerGuard, (_req, res) => {
    const backups = listBackups().map((b) => ({
      fileName: b.fileName,
      sizeBytes: b.sizeBytes,
      createdAt: b.createdAt,
      validation: validateBackup(b.backupPath)
    }));
    res.json({ success: true, data: backups });
  });
  router.post("/admin/backup/upload", ownerGuard, (req, res) => {
    const { dataUrl, fileName } = req.body || {};
    if (!dataUrl || typeof dataUrl !== "string") {
      res.status(400).json({ success: false, message: "Missing file dataUrl." });
      return;
    }
    const match = /^data:application\/octet-stream;base64,(.+)$/s.exec(dataUrl);
    if (!match) {
      res.status(400).json({ success: false, message: "Upload a .db SQLite backup as base64 octet-stream." });
      return;
    }
    const buffer = Buffer.from(match[1], "base64");
    if (buffer.byteLength > 50 * 1024 * 1024) {
      res.status(413).json({ success: false, message: "Backup exceeds 50MB limit." });
      return;
    }
    const safeName = String(fileName || `als-restore-${Date.now()}.db`).replace(/[^A-Za-z0-9._-]/g, "_");
    const stagedDir = path.join(resolveBackupDir(), "staged");
    fs.mkdirSync(stagedDir, { recursive: true });
    const stagedPath = path.join(stagedDir, safeName);
    fs.writeFileSync(stagedPath, buffer);
    const validation = validateBackup(stagedPath);
    if (!validation.valid) {
      try {
        fs.unlinkSync(stagedPath);
      } catch {}
      res.status(400).json({ success: false, message: validation.error || "Uploaded backup failed integrity validation.", validation });
      return;
    }
    store.addAuditLog(`Staged SQLite backup for restore (${safeName}, ${buffer.byteLength} bytes)`, "Owner");
    res.json({ success: true, data: { fileName: safeName, validation } });
  });
  router.post("/admin/backup/restore", ownerGuard, async (req, res) => {
    const { fileName } = req.body || {};
    if (!fileName) {
      res.status(400).json({ success: false, message: "fileName is required." });
      return;
    }
    const safeName = String(fileName).replace(/[^A-Za-z0-9._-]/g, "_");
    const stagedPath = path.join(resolveBackupDir(), "staged", safeName);
    if (!fs.existsSync(stagedPath)) {
      res.status(404).json({ success: false, message: "Staged backup not found." });
      return;
    }
    if (!validateBackup(stagedPath).valid) {
      try {
        fs.unlinkSync(stagedPath);
      } catch {}
      res.status(400).json({ success: false, message: "Staged backup failed integrity validation." });
      return;
    }
    try {
      const result = await store.reopenFromBackup(stagedPath);
      try {
        fs.unlinkSync(stagedPath);
      } catch {}
      store.addAuditLog(`Restored SQLite database from backup ${safeName} and reopened connection`, "Owner");
      res.json({ success: true, data: result });
    } catch (err) {
      res.status(500).json({ success: false, message: err instanceof Error ? err.message : "Restore failed" });
    }
  });
  router.get("/admin/turso/status", ownerGuard, (_req, res) => {
    res.json({
      success: true,
      data: store.getTursoStatus(),
      note: "Turso is a one-way backup replica in backup role. Production SQLite is never overwritten by Turso data."
    });
  });
  router.post("/admin/turso/export", ownerGuard, async (_req, res) => {
    if (!store.isTursoActive) {
      res.status(503).json({ success: false, message: "Turso is not configured." });
      return;
    }
    if (store.tursoRole === "primary") {
      res.status(409).json({ success: false, message: "Turso is the primary/source of truth. SQLite-to-Turso export is only allowed in backup role." });
      return;
    }
    try {
      const result = await store.exportFullTursoSnapshot();
      if (result.ok) {
        store.addAuditLog(`Manual full SQLite -> Turso backup exported (${result.tablesBackedUp} tables)`, "Turso Backup");
        res.json({ success: true, data: result });
      } else {
        res.status(502).json({ success: false, message: result.error });
      }
    } catch (err) {
      res.status(502).json({ success: false, message: err instanceof Error ? err.message : "Turso export failed" });
    }
  });
  const verifyPayuCallback = (body, key, salt) => {
    const { status = "", txnid = "", amount = "", productinfo = "", firstname = "", email = "", hash = "", additionalCharges = "" } = body;
    if (!hash) return false;
    const seq = `${additionalCharges ? `${additionalCharges}|` : ""}${salt}|${status}|||||||||||${email}|${firstname}|${productinfo}|${amount}|${txnid}|${key}`;
    const expectedHex = crypto.createHash("sha512").update(seq).digest("hex");
    const a = Buffer.from(expectedHex.toLowerCase(), "utf8");
    const b = Buffer.from(hash.trim().toLowerCase(), "utf8");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  };
  router.post("/payments/payu/initiate", paymentRateLimit, (req, res) => {
    const key = process.env.PAYU_MERCHANT_KEY?.trim() || "";
    const salt = process.env.PAYU_MERCHANT_SALT?.trim() || "";
    if (process.env.PAYU_MODE === "mock" || !isRealEnvValue(key) || !isRealEnvValue(salt)) {
      res.json({
        success: true,
        configured: false,
        mode: process.env.PAYU_MODE === "mock" ? "mock" : "unconfigured",
        message: "PayU is running in local sandbox/mock mode until PAYU_MERCHANT_KEY and PAYU_MERCHANT_SALT are configured."
      });
      return;
    }
    const { orderId, amount, productinfo, firstname, email, phone } = req.body;
    const dbOrder = orderId ? store.getOrderById(orderId) : void 0;
    if (!dbOrder) {
      res.status(404).json({ success: false, message: "Order not found for PayU payment initiation." });
      return;
    }
    if (!isOrderAuthorized(req, dbOrder)) {
      res.status(403).json({ success: false, message: "Not authorized to initiate payment for this order." });
      return;
    }
    const authoritativeAmount = Number(dbOrder.amount || 0);
    if (amount !== void 0 && Math.abs(Number(amount) - authoritativeAmount) > 0.01) {
      logEvent("warn", "payu_amount_mismatch_blocked", { orderId: dbOrder.id, clientAmount: amount, serverAmount: authoritativeAmount });
    }
    const formattedAmount = authoritativeAmount.toFixed(2);
    const safeProductInfo = String(productinfo || dbOrder.productName || "Order").slice(0, 100);
    const safeFirstName = String(firstname || dbOrder.customerName || "Customer").slice(0, 60);
    const safeEmail = String(email || dbOrder.customerEmail || "").slice(0, 120);
    const safePhone = String(phone || dbOrder.customerPhone || "").slice(0, 20);
    const seq = `${key}|${dbOrder.id}|${formattedAmount}|${safeProductInfo}|${safeFirstName}|${safeEmail}|||||||||||${salt}`;
    const hash = crypto.createHash("sha512").update(seq).digest("hex");
    const baseAction = process.env.PAYU_MODE === "production" ? "https://secure.payu.in/_payment" : "https://test.payu.in/_payment";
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
        surl: process.env.PAYU_SURL || "",
        furl: process.env.PAYU_FURL || "",
        hash
      }
    });
  });
  const handlePayuResultCallback = (forcedOutcome) => (req, res) => {
    const key = process.env.PAYU_MERCHANT_KEY?.trim() || "";
    const salt = process.env.PAYU_MERCHANT_SALT?.trim() || "";
    if (!isRealEnvValue(key) || !isRealEnvValue(salt)) {
      res.status(503).json({ success: false, message: "PayU credentials not configured." });
      return;
    }
    const payload = req.body || {};
    if (!verifyPayuCallback(payload, key, salt)) {
      res.status(401).json({ success: false, message: "PayU response hash verification failed." });
      return;
    }
    const txnid = String(payload.txnid || "");
    const statusOk = String(payload.status || "").toLowerCase() === "success";
    const isPaid = forcedOutcome === "failure" ? false : statusOk;
    const getPayuRedirectUrl = (statusLabel) => {
      const configuredOrigins = (process.env.FRONTEND_URL || "")
        .split(",")
        .map((s) => s.trim().replace(/\/+$/, ""))
        .filter((s) => /^https?:\/\//i.test(s));
      const reqHost = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim().toLowerCase();
      const targetOrigin = configuredOrigins.find((orig) => {
        try {
          return new URL(orig).host.toLowerCase() !== reqHost;
        } catch {
          return false;
        }
      }) || "";
      return `${targetOrigin}/#/payment-status?orderId=${encodeURIComponent(txnid)}&status=${statusLabel}`;
    };
    if (txnid) {
      const dbOrder = store.getOrderById(txnid);
      if (isPaid && dbOrder && payload.amount !== void 0 && Math.abs(Number(payload.amount) - Number(dbOrder.amount)) > 0.01) {
        logEvent("warn", "payu_callback_amount_mismatch", { orderId: txnid, callbackAmount: payload.amount, orderAmount: dbOrder.amount });
        store.reconcileOrderPaymentTransactional(txnid, false, String(payload.mihpayid || payload.bank_ref_num || txnid), "PayU");
        if (forcedOutcome) {
          res.redirect(302, getPayuRedirectUrl("failure"));
          return;
        }
        res.status(409).json({ success: false, message: "PayU callback amount mismatch." });
        return;
      }
      store.reconcileOrderPaymentTransactional(
        txnid,
        isPaid,
        String(payload.mihpayid || payload.bank_ref_num || txnid),
        "PayU"
      );
    }
    if (forcedOutcome) {
      res.redirect(302, getPayuRedirectUrl(isPaid ? "success" : "failure"));
      return;
    }
    res.json({ success: true });
  };
  router.post("/payments/payu/webhook", handlePayuResultCallback());
  router.post("/payments/payu/success", handlePayuResultCallback("success"));
  router.post("/payments/payu/failure", handlePayuResultCallback("failure"));
  router.post("/orders/:id/shiprocket/create", staffGuard, async (req, res) => {
    const ord = store.getOrderById(req.params.id);
    if (!ord) {
      res.status(404).json({ success: false, message: "Order not found." });
      return;
    }
    const { manualAwb, courierName } = req.body || {};
    const srConfigured = hasShiprocketCredentials();
    const srMockMode = process.env.NODE_ENV !== "production" && !srConfigured;
    if (!srConfigured && !srMockMode && !manualAwb) {
      res.status(400).json({
        success: false,
        shiprocketConfigured: false,
        message: "Shiprocket API credentials are not configured. Configure SHIPROCKET_* env vars or supply a manual AWB."
      });
      return;
    }
    let assignedAwb = manualAwb?.trim() || "";
    let assignedCourier = courierName?.trim() || ord.courierName;
    if (!assignedAwb && srConfigured) {
      const liveShipment = await createLiveShiprocketOrder(ord);
      if (!liveShipment.ok || !liveShipment.awb) {
        res.status(502).json({
          success: false,
          shiprocketLive: true,
          message: liveShipment.message || "Shiprocket order dispatch request failed."
        });
        return;
      }
      assignedAwb = liveShipment.awb;
      if (!courierName && liveShipment.courierName) {
        assignedCourier = liveShipment.courierName;
      }
    } else if (!assignedAwb) {
      assignedAwb = `MOCK-SR-${Date.now().toString().slice(-6)}`;
    }
    const updated = {
      ...ord,
      awb: assignedAwb,
      courierName: assignedCourier,
      status: "Shipped",
      timeline: ord.timeline.map((t) => ["Order Placed", "Order Confirmed", "Processing", "Shipped"].includes(t.stage) ? { ...t, done: true } : t)
    };
    store.saveOrder(updated);
    store.addAuditLog(
      `Booked dispatch AWB ${assignedAwb} for ${ord.id}${srConfigured ? "" : " (Manual/Sandbox Mode)"}`,
      "Logistics"
    );
    res.json({ success: true, data: updated, shiprocketLive: srConfigured, shiprocketMock: !srConfigured && srMockMode });
  });
  router.post("/articles", ownerGuard, (req, res) => {
    const art = req.body;
    const id = art.id || `art-${Date.now()}`;
    const full = { ...art, id };
    store.db.prepare(
      `INSERT INTO articles (id, slug, status, data_json) VALUES (?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET slug = excluded.slug, status = excluded.status, data_json = excluded.data_json`
    ).run(full.id, full.slug, full.status, JSON.stringify(full));
    store.addAuditLog(`Saved Vedic Journal article "${full.title}"`, "CMS");
    res.status(201).json({ success: true, data: full });
  });
  router.delete("/articles/:id", ownerGuard, (req, res) => {
    store.deleteArticle(req.params.id);
    store.addAuditLog(`Deleted Vedic Journal article ${req.params.id}`, "CMS");
    res.json({ success: true });
  });
  router.get("/admin/sales/in-house", ownerGuard, (_req, res) => {
    res.json({ success: true, data: store.getInHouseSales() });
  });
  router.post("/admin/sales/in-house", ownerGuard, (req, res) => {
    try {
      const body = req.body;
      if (!body.customerName?.trim() || !Array.isArray(body.items) || body.items.length === 0) {
        res.status(400).json({ success: false, message: "Customer name and at least one item are required." });
        return;
      }
      const subtotal = body.items.reduce((s, it) => s + Math.max(0, Number(it.unitPrice) || 0) * Math.max(1, Number(it.quantity) || 1), 0);
      const discountAmount = Math.max(0, Math.min(subtotal, Math.round(Number(body.discountAmount) || 0)));
      const taxPercent = Math.max(0, Math.min(28, Number(body.taxPercent ?? 3)));
      const afterDiscount = Math.max(0, subtotal - discountAmount);
      const taxAmount = Math.round(afterDiscount * taxPercent / (100 + taxPercent));
      const totalAmount = afterDiscount;
      const nowIso = (/* @__PURE__ */ new Date()).toISOString();
      const id = body.id || `ihs-${Date.now()}`;
      const invoiceNo = body.invoiceNo?.trim() || `INV-IH-${Date.now().toString().slice(-6)}`;
      const sale = {
        id,
        invoiceNo,
        saleDate: body.saleDate || nowIso.slice(0, 10),
        customerName: body.customerName.trim(),
        customerPhone: String(body.customerPhone || "").trim(),
        customerEmail: String(body.customerEmail || "").trim(),
        salesChannel: body.salesChannel || "Walk-in Studio",
        items: body.items.map((it) => ({
          productId: it.productId,
          sku: String(it.sku || "MANUAL").trim(),
          name: String(it.name || "Item").trim(),
          quantity: Math.max(1, Math.round(Number(it.quantity) || 1)),
          unitPrice: Math.max(0, Math.round(Number(it.unitPrice) || 0))
        })),
        subtotal,
        discountAmount,
        taxPercent,
        taxAmount,
        totalAmount,
        paymentMethod: body.paymentMethod || "UPI",
        paymentStatus: body.paymentStatus || "Paid",
        deductInventory: Boolean(body.deductInventory),
        notes: body.notes?.trim() || void 0,
        createdBy: req.auth?.name || "Admin",
        createdAt: nowIso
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
            actor: sale.createdBy
          });
        }
      }
      store.addAuditLog(`Created in-house sale ${sale.invoiceNo} (₹${sale.totalAmount})`, sale.createdBy);
      res.status(201).json({ success: true, data: sale });
    } catch (err) {
      res.status(400).json({ success: false, message: err instanceof Error ? err.message : "Unable to save in-house sale." });
    }
  });
  router.put("/admin/sales/in-house/:id", ownerGuard, (req, res) => {
    const all = store.getInHouseSales();
    const existing = all.find((s) => s.id === req.params.id);
    if (!existing) {
      res.status(404).json({ success: false, message: "In-house sale not found." });
      return;
    }
    const updated = {
      ...existing,
      ...req.body,
      id: existing.id,
      createdAt: existing.createdAt,
      createdBy: existing.createdBy
    };
    store.upsertInHouseSale(updated);
    res.json({ success: true, data: updated });
  });
  router.delete("/admin/sales/in-house/:id", ownerGuard, (req, res) => {
    store.deleteInHouseSale(req.params.id);
    res.json({ success: true });
  });
  router.get("/admin/sales/partners", ownerGuard, (_req, res) => {
    res.json({ success: true, data: store.getSalesPartners() });
  });
  router.post("/admin/sales/partners", ownerGuard, (req, res) => {
    const body = req.body;
    if (!body.name?.trim()) {
      res.status(400).json({ success: false, message: "Partner name is required." });
      return;
    }
    const partner = {
      id: body.id || `ptr-${Date.now()}`,
      name: body.name.trim(),
      businessName: body.businessName?.trim() || void 0,
      contactPhone: String(body.contactPhone || "").trim(),
      contactEmail: String(body.contactEmail || "").trim(),
      partnerType: body.partnerType || "Outsourced Seller",
      commissionType: body.commissionType === "fixed" ? "fixed" : "percentage",
      commissionRate: Math.max(0, Number(body.commissionRate) || 0),
      status: body.status === "Paused" ? "Paused" : "Active",
      createdAt: body.createdAt || (/* @__PURE__ */ new Date()).toISOString()
    };
    store.upsertSalesPartner(partner);
    store.addAuditLog(`Saved sales partner ${partner.name}`, req.auth?.name || "Admin");
    res.status(201).json({ success: true, data: partner });
  });
  router.delete("/admin/sales/partners/:id", ownerGuard, (req, res) => {
    store.deleteSalesPartner(req.params.id);
    res.json({ success: true });
  });
  router.get("/admin/sales/outsourced", ownerGuard, (_req, res) => {
    res.json({ success: true, data: store.getOutsourcedSales() });
  });
  router.post("/admin/sales/outsourced", ownerGuard, (req, res) => {
    try {
      const body = req.body;
      if (!body.partnerId || !body.orderRef?.trim() || !body.itemSummary?.trim()) {
        res.status(400).json({ success: false, message: "Partner, order reference, and item summary are required." });
        return;
      }
      const partner = store.getSalesPartners().find((p) => p.id === body.partnerId);
      if (!partner) {
        res.status(404).json({ success: false, message: "Selected sales partner not found." });
        return;
      }
      const grossAmount = Math.max(0, Math.round(Number(body.grossAmount) || 0));
      const commissionType = body.commissionType || partner.commissionType;
      const commissionRate = body.commissionRate !== void 0 ? Math.max(0, Number(body.commissionRate)) : partner.commissionRate;
      const commissionAmount = commissionType === "fixed" ? Math.min(grossAmount, Math.round(commissionRate)) : Math.round(grossAmount * commissionRate / 100);
      const sale = {
        id: body.id || `outs-${Date.now()}`,
        partnerId: partner.id,
        partnerName: partner.name,
        orderRef: body.orderRef.trim().toUpperCase(),
        saleDate: body.saleDate || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
        customerName: body.customerName?.trim() || void 0,
        itemSummary: body.itemSummary.trim(),
        grossAmount,
        commissionType,
        commissionRate,
        commissionAmount,
        netPayableToPartner: Math.max(0, commissionAmount),
        orderStatus: body.orderStatus || "Confirmed",
        settlementStatus: body.settlementStatus || "Unsettled",
        notes: body.notes?.trim() || void 0,
        createdAt: body.createdAt || (/* @__PURE__ */ new Date()).toISOString()
      };
      store.upsertOutsourcedSale(sale);
      store.addAuditLog(`Recorded outsourced sale ${sale.orderRef} (${partner.name}, comm ₹${commissionAmount})`, req.auth?.name || "Admin");
      res.status(201).json({ success: true, data: sale });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to save outsourced sale.";
      const status = /UNIQUE constraint/i.test(msg) ? 409 : 400;
      res.status(status).json({
        success: false,
        message: status === 409 ? "Duplicate order reference for this partner." : msg
      });
    }
  });
  router.put("/admin/sales/outsourced/:id", ownerGuard, (req, res) => {
    const existing = store.getOutsourcedSales().find((s) => s.id === req.params.id);
    if (!existing) {
      res.status(404).json({ success: false, message: "Outsourced sale not found." });
      return;
    }
    const updated = {
      ...existing,
      ...req.body,
      id: existing.id,
      partnerId: existing.partnerId,
      createdAt: existing.createdAt
    };
    store.upsertOutsourcedSale(updated);
    res.json({ success: true, data: updated });
  });
  router.delete("/admin/sales/outsourced/:id", ownerGuard, (req, res) => {
    store.deleteOutsourcedSale(req.params.id);
    res.json({ success: true });
  });
  router.get("/admin/sales/payouts", ownerGuard, (_req, res) => {
    res.json({ success: true, data: store.getPartnerPayouts() });
  });
  router.post("/admin/sales/payouts", ownerGuard, (req, res) => {
    const body = req.body;
    const partner = store.getSalesPartners().find((p) => p.id === body.partnerId);
    if (!partner || !body.referenceNo?.trim() || !(Number(body.amount) > 0)) {
      res.status(400).json({ success: false, message: "Valid partner, payout reference, and positive amount are required." });
      return;
    }
    const payout = {
      id: `payp-${Date.now()}`,
      partnerId: partner.id,
      partnerName: partner.name,
      referenceNo: body.referenceNo.trim(),
      amount: Math.round(Number(body.amount)),
      payoutDate: body.payoutDate || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
      method: body.method || "UPI",
      saleIds: Array.isArray(body.saleIds) ? body.saleIds : [],
      notes: body.notes?.trim() || void 0,
      createdBy: req.auth?.name || "Admin",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    const saved = store.createPartnerPayoutTransactional(payout);
    res.status(201).json({ success: true, data: saved });
  });
  router.post("/kundali/leads", pdfRateLimit, (req, res) => {
    try {
      const body = req.body || {};
      if (!body.dob || !body.tob) {
        res.status(400).json({ success: false, message: "Date and time of birth are required." });
        return;
      }
      const recorded = store.recordKundaliLead(body);
      store.addAuditLog(`Kundali generated for ${recorded.name} (${recorded.place})`, "Storefront Lead");
      res.status(201).json({ success: true, data: recorded });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message || "Could not record Kundali lead." });
    }
  });
  router.get("/kundali/leads", staffGuard, (req, res) => {
    const limit = Math.min(500, Math.max(1, Number(req.query.limit) || 150));
    const leads = store.getKundaliLeads(limit);
    res.json({ success: true, data: leads });
  });
  router.get("/kundali/leads/:id/pdf", staffGuard, async (req, res) => {
    try {
      const lead = store.getKundaliLeadById(req.params.id);
      if (!lead) {
        res.status(404).json({ success: false, message: "Kundali lead not found." });
        return;
      }
      const payload = {
        name: lead.name,
        gender: lead.gender,
        dob: lead.dob,
        tob: lead.tob,
        place: lead.place,
        lat: lead.lat,
        lon: lead.lon,
        ayanamsa: lead.ayanamsa || 24,
        lagnaIndex: lead.lagnaIndex || 0,
        lagnaName: lead.lagnaName,
        lagnaDeg: lead.lagnaDeg || 0,
        moonName: lead.moonName,
        sunName: lead.sunName || "",
        nakshatra: lead.nakshatra,
        pada: lead.pada || 1,
        mulank: lead.mulank || 1,
        bhagyank: lead.bhagyank || 1,
        planets: (lead.planets || []).map((p) => ({
          code: p.code,
          name: p.name,
          rashi: p.rashi,
          degreeInRashi: p.degreeInRashi || 0,
          house: p.house || 1,
          nakshatra: p.nakshatra || "",
          pada: p.pada || 1
        }))
      };
      const pdfBuffer = await buildKundaliPdf(payload);
      const safeFile = lead.name.replace(/[^a-zA-Z0-9_-]+/g, "_") || "Kundali";
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="Kundali_${safeFile}_${lead.dob}.pdf"`);
      res.send(pdfBuffer);
    } catch (err) {
      res.status(500).json({ success: false, message: err.message || "Could not export Kundali PDF." });
    }
  });
  router.post("/kundali/pdf", pdfRateLimit, async (req, res) => {
    try {
      const body = req.body || {};
      if (!body.dob || !body.tob || !Array.isArray(body.planets) || body.planets.length === 0) {
        res.status(400).json({ success: false, message: "Complete Kundali chart data is required for PDF export." });
        return;
      }
      const safePayload = {
        name: String(body.name || "Jatak").slice(0, 80),
        gender: String(body.gender || "Unspecified").slice(0, 24),
        dob: String(body.dob).slice(0, 20),
        tob: String(body.tob).slice(0, 20),
        place: String(body.place || "India").slice(0, 80),
        lat: Number(body.lat) || 28.6139,
        lon: Number(body.lon) || 77.209,
        ayanamsa: Number(body.ayanamsa) || 24,
        lagnaIndex: Math.max(0, Math.min(11, Math.trunc(Number(body.lagnaIndex) || 0))),
        lagnaName: String(body.lagnaName || "Mesha").slice(0, 40),
        lagnaDeg: Number(body.lagnaDeg) || 0,
        moonName: String(body.moonName || "").slice(0, 40),
        sunName: String(body.sunName || "").slice(0, 40),
        nakshatra: String(body.nakshatra || "").slice(0, 60),
        pada: Math.max(1, Math.min(4, Math.trunc(Number(body.pada) || 1))),
        mulank: Math.max(1, Math.min(9, Math.trunc(Number(body.mulank) || 1))),
        bhagyank: Math.max(1, Math.min(9, Math.trunc(Number(body.bhagyank) || 1))),
        planets: body.planets.slice(0, 12).map((p) => ({
          code: String(p.code || "").slice(0, 4),
          name: String(p.name || "").slice(0, 32),
          rashi: String(p.rashi || "").slice(0, 32),
          degreeInRashi: Number(p.degreeInRashi) || 0,
          house: Math.max(1, Math.min(12, Math.trunc(Number(p.house) || 1))),
          nakshatra: String(p.nakshatra || "").slice(0, 60),
          pada: Math.max(1, Math.min(4, Math.trunc(Number(p.pada) || 1)))
        }))
      };
      store.recordKundaliLead({
        name: safePayload.name,
        gender: safePayload.gender,
        dob: safePayload.dob,
        tob: safePayload.tob,
        place: safePayload.place,
        lat: safePayload.lat,
        lon: safePayload.lon,
        ayanamsa: safePayload.ayanamsa,
        lagnaName: safePayload.lagnaName,
        lagnaIndex: safePayload.lagnaIndex,
        lagnaDeg: safePayload.lagnaDeg,
        moonName: safePayload.moonName,
        sunName: safePayload.sunName,
        nakshatra: safePayload.nakshatra,
        pada: safePayload.pada,
        mulank: safePayload.mulank,
        bhagyank: safePayload.bhagyank,
        planets: safePayload.planets
      });
      const pdfBuffer = await buildKundaliPdf(safePayload);
      const safeFile = safePayload.name.replace(/[^a-zA-Z0-9_-]+/g, "_") || "Kundali";
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="Kundali_${safeFile}_${safePayload.dob}.pdf"`);
      res.send(pdfBuffer);
    } catch (err) {
      res.status(500).json({ success: false, message: err.message || "Could not generate Kundali PDF." });
    }
  });
  return router;
}
export {
  createApiV1Router
};
