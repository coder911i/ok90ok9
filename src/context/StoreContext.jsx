import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  INITIAL_ADDRESSES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_BANNERS,
  INITIAL_CATEGORIES,
  INITIAL_CONSULTANTS,
  INITIAL_CONSULTATION_SERVICES,
  INITIAL_CONSULTATION_SLOTS,
  INITIAL_FAQ_ITEMS,
  INITIAL_HERO_CONFIG,
  INITIAL_PROFILE,
  INITIAL_PROMOTIONAL_POPUP,
  INITIAL_SEO_CONFIGS,
  INITIAL_SETTINGS,
  INITIAL_SHIPPING_RULE,
  INITIAL_WHATSAPP_CONFIG,
  INITIAL_WHY_CHOOSE_US
} from "../data/seedData";
import {
  applySeoHead,
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildOrganizationSchema,
  buildProductSchema,
  initGa4Tag,
  trackAnalyticsEvent
} from "../services/analytics";
import { requestGoogleSignIn } from "../services/googleAuth";
import {
  apiClient,
  checkPinServiceability,
  setInMemoryAuthToken
} from "../services/apiClient";
const BAG_STORAGE_KEY = "astro_logical_shopper_bag_v5";
const DEFAULT_STATE = {
  products: [],
  categories: INITIAL_CATEGORIES,
  orders: [],
  paymentLog: [],
  refunds: [],
  profile: INITIAL_PROFILE,
  addresses: INITIAL_ADDRESSES,
  cart: [],
  wishlist: [],
  recentlyViewed: [],
  tickets: [],
  contactSubmissions: [],
  announcements: INITIAL_ANNOUNCEMENTS,
  banners: INITIAL_BANNERS,
  articles: [],
  customers: [],
  reviews: [],
  coupons: [],
  promoPopup: INITIAL_PROMOTIONAL_POPUP,
  consultations: [],
  consultationServices: INITIAL_CONSULTATION_SERVICES,
  consultants: INITIAL_CONSULTANTS,
  consultationSlots: INITIAL_CONSULTATION_SLOTS,
  blockedDates: [],
  podRequests: [],
  heroConfig: INITIAL_HERO_CONFIG,
  whyChooseUs: INITIAL_WHY_CHOOSE_US,
  whatsappConfig: INITIAL_WHATSAPP_CONFIG,
  subscribers: [],
  faqItems: INITIAL_FAQ_ITEMS,
  shippingRules: INITIAL_SHIPPING_RULE,
  seoConfigs: INITIAL_SEO_CONFIGS,
  settings: INITIAL_SETTINGS,
  auditLog: [],
  inventoryLedger: [],
  inHouseSales: [],
  salesPartners: [],
  outsourcedSales: [],
  partnerPayouts: [],
  adminAuthenticated: false,
  adminRole: "Owner",
  bestSellerMode: "auto",
  backupSchedule: "Daily 02:00 IST",
  lastBackupAt: ""
};
function loadShopperBag() {
  try {
    const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}
function sanitizeShopperCart(cart) {
  if (!Array.isArray(cart)) return [];
  return cart.map((item) => {
    if (item && item.sku === "ALS-RUD-05-6MM" && item.imageKey === "tulsiMala") {
      return { ...item, imageKey: "rudraksha" };
    }
    return item;
  });
}
function sanitizeSeedAddresses(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(
    (a) =>
      !(
        (a?.id === "addr-1" && a?.pincode === "110054") ||
        (a?.id === "addr-2" && a?.pincode === "251001") ||
        a?.label === "Muzaffarnagar Studio"
      )
  );
}
function sanitizeSeedProfile(rawProfile) {
  const merged = rawProfile ? { ...DEFAULT_STATE.profile, ...rawProfile } : { ...DEFAULT_STATE.profile };
  if (merged.email === "aarav.sharma@example.in") merged.email = "";
  if (merged.fullName === "Aarav Sharma") merged.fullName = "";
  if (merged.phone === "+91 98100 44210" || merged.phone === "+919810044210") merged.phone = "";
  if (!merged.isSignedIn) {
    merged.email = "";
    merged.fullName = "";
    merged.phone = "";
  }
  return merged;
}
function initStateWithBag() {
  const bag = loadShopperBag();
  return {
    ...DEFAULT_STATE,
    cart: sanitizeShopperCart(bag.cart ?? DEFAULT_STATE.cart),
    wishlist: bag.wishlist ?? DEFAULT_STATE.wishlist,
    recentlyViewed: bag.recentlyViewed ?? DEFAULT_STATE.recentlyViewed,
    addresses: sanitizeSeedAddresses(bag.addresses ?? DEFAULT_STATE.addresses),
    profile: sanitizeSeedProfile(bag.profile)
  };
}
const VALID_ROUTES = [
  "auth",
  "payment-status",
  "not-found",
  "home",
  "shop",
  "product",
  "cart",
  "wishlist",
  "orders",
  "profile",
  "contact",
  "faq",
  "numerology",
  "vastu",
  "astrology",
  "kundali",
  "about",
  "product-on-demand",
  "legal",
  "journal",
  "article",
  "admin-login",
  "admin-dashboard",
  "admin-products",
  "admin-sales",
  "admin-orders",
  "admin-payments",
  "admin-customers",
  "admin-cms",
  "admin-reports",
  "admin-settings"
];
function parseRouteFromHash() {
  if (typeof window === "undefined") return "home";
  const rawHash = window.location.hash.replace(/^#\/?/, "").split("?")[0];
  if (!rawHash) return "home";
  const clean = rawHash;
  return VALID_ROUTES.includes(clean) ? clean : "not-found";
}
const StoreContext = createContext(null);
const StoreProvider = ({ children }) => {
  const [state, setState] = useState(initStateWithBag);
  const [backendStatus, setBackendStatus] = useState("loading");
  const [backendError, setBackendError] = useState(null);
  const [integrationsStatus, setIntegrationsStatus] = useState({
    payuConfigured: false,
    shiprocketConfigured: false,
    smsConfigured: false,
    whatsappConfigured: false,
    googleOAuthConfigured: false,
    smtpConfigured: false,
    googleBusinessReviewConfigured: false
  });
  const [route, setRoute] = useState(parseRouteFromHash);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("All");
  const [selectedSubcategoryFilter, setSelectedSubcategoryFilter] = useState("");
  const [selectedFeaturedGroup, setSelectedFeaturedGroup] = useState("");
  const [selectedArticleSlug, setSelectedArticleSlug] = useState("");
  const [selectedConsultationService, setSelectedConsultationService] = useState("Astrology");
  const [selectedLegalDoc, setSelectedLegalDoc] = useState("privacy");
  const [searchQuery, setSearchQuery] = useState("");
  const [guestOrderKeys, setGuestOrderKeys] = useState(() => loadShopperBag().guestOrderKeys ?? {});
  const [buyNowItem, setBuyNowItem] = useState(null);
  const [lastMiniCartToast, setLastMiniCartToast] = useState(null);
  const [lastPaymentOrderId, setLastPaymentOrderId] = useState(null);
  const hydrateFromBackend = useCallback(async () => {
    setBackendStatus("loading");
    setBackendError(null);
    const res = await apiClient.fetchBootstrap();
    if (!res.ok || !res.data) {
      setBackendStatus("error");
      setBackendError(res.message || "Unable to sync storefront database.");
      return;
    }
    const snap = res.data;
    setIntegrationsStatus(snap.integrations);
    setState((prev) => {
      const session = snap.session;
      const isStaff = session?.role === "ADMIN" || session?.role === "SUPPORT";
      const isCust = session?.role === "CUSTOMER";
      return {
        ...prev,
        products: snap.products,
        categories: snap.categories.length > 0 ? snap.categories : prev.categories,
        heroConfig: snap.hero ?? prev.heroConfig,
        banners: snap.banners ?? [],
        announcements: snap.announcements ?? [],
        whyChooseUs: snap.whyChooseUs ?? prev.whyChooseUs,
        whatsappConfig: snap.whatsapp ?? prev.whatsappConfig,
        faqItems: snap.faqs ?? prev.faqItems,
        shippingRules: snap.shippingRules ?? prev.shippingRules,
        seoConfigs: snap.seoConfigs ?? prev.seoConfigs,
        settings: snap.settings ?? prev.settings,
        promoPopup: snap.promoPopup ?? INITIAL_PROMOTIONAL_POPUP,
        coupons: snap.coupons ?? [],
        orders: snap.orders ?? [],
        paymentLog: snap.paymentLog ?? [],
        refunds: snap.refunds ?? [],
        customers: snap.customers ?? [],
        reviews: snap.reviews ?? [],
        consultationServices: snap.consultationServices ?? prev.consultationServices,
        consultants: snap.consultants ?? prev.consultants,
        blockedDates: snap.blockedDates ?? [],
        consultations: snap.consultations ?? [],
        podRequests: snap.podRequests ?? [],
        tickets: snap.tickets ?? [],
        contactSubmissions: snap.contacts ?? [],
        subscribers: snap.newsletter ?? [],
        articles: snap.articles ?? [],
        auditLog: snap.auditLog ?? [],
        inventoryLedger: snap.inventoryLedger ?? [],
        bestSellerMode: snap.bestSellerMode ?? prev.bestSellerMode,
        inHouseSales: snap.inHouseSales ?? (isStaff ? prev.inHouseSales : []),
        salesPartners: snap.salesPartners ?? (isStaff ? prev.salesPartners : []),
        outsourcedSales: snap.outsourcedSales ?? (isStaff ? prev.outsourcedSales : []),
        partnerPayouts: snap.partnerPayouts ?? (isStaff ? prev.partnerPayouts : []),
        adminAuthenticated: isStaff ? true : prev.adminAuthenticated,
        adminRole: session?.role === "SUPPORT" ? "Support Staff" : session?.role === "ADMIN" ? "Owner" : prev.adminRole,
        profile: isCust ? {
          ...prev.profile,
          isSignedIn: true,
          fullName: session.name || prev.profile.fullName,
          email: session.email || prev.profile.email,
          phone: session.phone || prev.profile.phone
        } : prev.profile
      };
    });
    if (snap.products.length > 0) {
      setSelectedProductId((cur) => cur && snap.products.some((p) => p.id === cur) ? cur : snap.products[0].id);
    }
    if (snap.articles.length > 0) {
      setSelectedArticleSlug((cur) => cur && snap.articles.some((a) => a.slug === cur) ? cur : snap.articles[0].slug);
    }
    setBackendStatus("ready");
  }, []);
  useEffect(() => {
    void hydrateFromBackend();
  }, [hydrateFromBackend]);
  useEffect(() => {
    try {
      const bag = {
        cart: state.cart,
        wishlist: state.wishlist,
        recentlyViewed: state.recentlyViewed,
        addresses: state.addresses,
        profile: state.profile,
        guestOrderKeys
      };
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
    }
  }, [state.cart, state.wishlist, state.recentlyViewed, state.addresses, state.profile, guestOrderKeys]);
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRouteFromHash());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);
  useEffect(() => {
    const seoMatch = state.seoConfigs.find((s) => s.route === route);
    const activeProd = state.products.find((p) => p.id === selectedProductId);
    const schemas = [
      buildOrganizationSchema(state.settings.supportEmail, state.settings.dispatchAddress),
      buildBreadcrumbSchema(route, route.replace(/-/g, " ").toUpperCase())
    ];
    if (route === "product" && activeProd) {
      const prodRevs = state.reviews.filter((r) => r.productId === activeProd.id && r.status === "Approved");
      const avg = prodRevs.length ? prodRevs.reduce((s, r) => s + r.ratingValue, 0) / prodRevs.length : null;
      schemas.push(buildProductSchema(activeProd, avg, prodRevs.length));
      applySeoHead(
        {
          title: activeProd.seoTitle || `${activeProd.name} (${activeProd.sku}) | AstroLogical Solutions`,
          description: activeProd.seoDescription || activeProd.description,
          canonicalPath: `product/${activeProd.slug || activeProd.id}`,
          ogImage: activeProd.imageUrl
        },
        schemas
      );
    } else if (route === "article") {
      const activeArt = state.articles.find((a) => a.slug === selectedArticleSlug);
      if (activeArt) {
        schemas.push(buildArticleSchema(activeArt));
        applySeoHead(
          {
            title: activeArt.seoTitle || `${activeArt.title} | AstroLogical Solutions Journal`,
            description: activeArt.seoDescription || activeArt.excerpt,
            canonicalPath: `article/${activeArt.slug}`,
            ogImage: activeArt.imageUrl
          },
          schemas
        );
      }
    } else if (route === "kundali") {
      schemas.push({
        "@type": "WebApplication",
        name: "Free Kundali Maker (Lahiri Ayanamsa) — AstroLogical Solutions",
        applicationCategory: "LifestyleApplication",
        operatingSystem: "All",
        offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
        inLanguage: ["en-IN", "hi-IN", "ta-IN"]
      });
      applySeoHead(
        {
          title: "Free Janma Kundali Maker (Lahiri Ayanamsa) | AstroLogical Solutions",
          description: "Generate your Lagna Kundali, Moon sign, Nakshatra, Mulank, planetary positions, and downloadable PDF summary instantly with Lahiri Ayanamsa calculations.",
          canonicalPath: "kundali"
        },
        schemas
      );
    } else {
      if (route === "faq" && state.faqItems.length > 0) {
        schemas.push(buildFaqSchema(state.faqItems));
      }
      const privateRoute = route.startsWith("admin-") || ["auth", "cart", "orders", "profile", "wishlist", "payment-status"].includes(route);
      applySeoHead(
        {
          title: seoMatch?.metaTitle ?? "AstroLogical Solutions — Vedic Astrology, Consultations & Spiritual Products",
          description: seoMatch?.metaDescription ?? "Vedic astrology consultations, free Kundali maker, numerology, Vastu guidance, and authentic spiritual products at AstroLogical Solutions.",
          canonicalPath: privateRoute ? route : seoMatch?.canonicalSlug ?? route,
          noindex: privateRoute
        },
        schemas
      );
    }
    trackAnalyticsEvent("page_view", { page_path: route });
  }, [route, selectedProductId, selectedArticleSlug, state.products, state.articles, state.reviews, state.faqItems, state.seoConfigs, state.settings.dispatchAddress, state.settings.supportEmail]);
  useEffect(() => {
    initGa4Tag(state.settings.ga4MeasurementId, state.settings.ga4Enabled !== false);
  }, [state.settings.ga4MeasurementId, state.settings.ga4Enabled]);
  const appendAudit = (prev, actor, action) => {
    const now = /* @__PURE__ */ new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return [{ id: `aud-${Date.now()}`, timestamp: `${hh}:${mm} IST · ${actor}`, actor, action }, ...prev.auditLog].slice(0, 40);
  };
  const navigate = (nextRoute, opts) => {
    if (opts?.productId) {
      setSelectedProductId(opts.productId);
      setState((prev) => ({
        ...prev,
        recentlyViewed: [opts.productId, ...prev.recentlyViewed.filter((id) => id !== opts.productId)].slice(0, 6)
      }));
    }
    if (opts?.categoryFilter !== void 0) {
      const cf = String(opts.categoryFilter || "");
      const normalized =
        cf.toLowerCase() === "pooja-essentials" || cf.toLowerCase() === "namastubhyam"
          ? "Pooja Essentials"
          : opts.categoryFilter;
      setSelectedCategoryFilter(normalized);
    }
    if (opts?.subcategoryFilter !== void 0) setSelectedSubcategoryFilter(opts.subcategoryFilter);
    if (opts?.featuredGroup !== void 0) setSelectedFeaturedGroup(opts.featuredGroup);
    if (opts?.articleSlug) setSelectedArticleSlug(opts.articleSlug);
    if (opts?.consultationService) setSelectedConsultationService(opts.consultationService);
    if (opts?.legalDoc) setSelectedLegalDoc(opts.legalDoc);
    if (opts?.searchQuery !== void 0) setSearchQuery(opts.searchQuery);
    if (opts?.orderId) setLastPaymentOrderId(opts.orderId);
    setRoute(nextRoute);
    if (typeof window !== "undefined" && window.location.hash !== `#/${nextRoute}`) {
      window.location.hash = `#/${nextRoute}`;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const buildCartItem = (productId, opts) => {
    const prod = state.products.find((p) => p.id === productId);
    if (!prod || prod.stockStatus === "out_of_stock") return null;
    const variant = (opts?.variantId ? prod.variants.find((v) => v.id === opts.variantId) : void 0) ?? prod.variants.find((v) => v.available && v.stock > 0) ?? prod.variants[0];
    const availableStock = variant ? variant.stock : prod.stock;
    if (availableStock <= 0 || variant && !variant.available) return null;
    const qty = Math.min(Math.max(prod.minQty || 1, opts?.quantity ?? 1), Math.min(prod.maxQty || 10, availableStock));
    const customInches = variant?.braceletSize === "Custom" ? opts?.customBraceletInches?.trim() || "7.2 in" : void 0;
    const customCharge = variant?.braceletSize === "Custom" ? variant.customSizeCharge ?? 200 : 0;
    const unitPrice = variant ? variant.price : prod.price;
    const unitMrp = variant ? variant.mrp : prod.mrp;
    const sku = variant ? variant.sku : prod.sku;
    const optsSummary = opts?.selectedOptions ? Object.entries(opts.selectedOptions).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(" · ") : "";
    const baseLabel = variant ? customInches ? `${variant.label} (${customInches})` : variant.label : prod.subtitle;
    const variantLabel = optsSummary ? `${baseLabel} · ${optsSummary}` : baseLabel;
    const optKey = opts?.selectedOptions ? Object.values(opts.selectedOptions).join("-") : "";
    const lineId = `${prod.id}::${variant?.id ?? "base"}${customInches ? `::${customInches}` : ""}${optKey ? `::${optKey}` : ""}`;
    return {
      lineId,
      productId: prod.id,
      variantId: variant?.id,
      sku,
      variantLabel,
      mukhi: variant?.mukhi,
      beadSizeMm: variant?.beadSizeMm,
      braceletSize: variant?.braceletSize,
      customBraceletInches: customInches,
      customSizeCharge: customCharge,
      selectedOptions: opts?.selectedOptions,
      quantity: qty,
      unitPrice,
      unitMrp,
      energizeRequested: opts?.energizeRequested ?? true,
      imageKey: variant?.imageKey ?? prod.imageKey
    };
  };
  const addToCart = (productId, opts) => {
    const newItem = buildCartItem(productId, opts);
    if (!newItem) return;
    setBuyNowItem(null);
    setState((prev) => {
      const existing = prev.cart.find((c) => c.lineId === newItem.lineId);
      const nextCart = existing ? prev.cart.map((c) => c.lineId === newItem.lineId ? { ...c, quantity: c.quantity + newItem.quantity } : c) : [...prev.cart, newItem];
      return { ...prev, cart: nextCart };
    });
    const prod = state.products.find((p) => p.id === productId);
    trackAnalyticsEvent("add_to_cart", { item_id: newItem.sku, item_name: prod?.name, value: newItem.unitPrice * newItem.quantity });
    setLastMiniCartToast(`${prod?.name ?? "Item"} (${newItem.variantLabel}) added · SKU ${newItem.sku}`);
  };
  const startBuyNow = (productId, opts) => {
    const item = buildCartItem(productId, opts);
    if (!item) return;
    setBuyNowItem(item);
    trackAnalyticsEvent("begin_checkout", { mode: "buy_now", sku: item.sku, value: item.unitPrice * item.quantity });
    navigate("cart");
  };
  const clearBuyNow = () => setBuyNowItem(null);
  const updateCartQuantity = (lineId, delta) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((c) => {
        if (c.lineId !== lineId) return c;
        const prod = prev.products.find((p) => p.id === c.productId);
        const variant = prod?.variants.find((v) => v.id === c.variantId);
        const maxAllowed = Math.min(prod?.maxQty ?? 10, variant?.stock ?? prod?.stock ?? 10);
        return { ...c, quantity: Math.min(maxAllowed, Math.max(0, c.quantity + delta)) };
      }).filter((c) => c.quantity > 0)
    }));
  };
  const setCartQuantityDirect = (lineId, qty) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((c) => {
        if (c.lineId !== lineId) return c;
        const prod = prev.products.find((p) => p.id === c.productId);
        const variant = prod?.variants.find((v) => v.id === c.variantId);
        const maxAllowed = Math.min(prod?.maxQty ?? 10, variant?.stock ?? prod?.stock ?? 10);
        const clamped = Math.max(1, Math.min(maxAllowed, qty));
        return { ...c, quantity: clamped };
      })
    }));
  };
  const removeFromCart = (lineId) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.lineId !== lineId)
    }));
  };
  const toggleWishlist = (productId) => {
    setState((prev) => ({
      ...prev,
      wishlist: prev.wishlist.includes(productId) ? prev.wishlist.filter((id) => id !== productId) : [...prev.wishlist, productId]
    }));
  };
  const verifyPinCode = (pincode, orderValue, country = "India") =>
    checkPinServiceability(pincode, orderValue, state.shippingRules, country);
  const verifyPinCodeRemote = async (pincode, orderValue, cod = false, country = "India") => {
    const clean = String(pincode || "").trim();
    const isIndia = !country || country.toLowerCase() === "india";
    if ((isIndia && clean.replace(/\D/g, "").length !== 6) || (!isIndia && clean.length < 3)) {
      return checkPinServiceability(clean, orderValue, state.shippingRules, country);
    }
    const res = await apiClient.checkPincode(clean, orderValue, cod, country);
    if (res.ok && res.data) {
      return res.data;
    }
    return {
      pincode: clean,
      serviceable: false,
      apiError: true,
      city: "",
      state: "",
      stateCode: "",
      estimatedDays: 0,
      estimatedDateLabel: "Unavailable",
      originalFare: 0,
      roundedFare: 0,
      shippingFee: 0,
      roundingSource: "shiprocket_error",
      codAvailable: false,
      codFee: state.shippingRules.codCharge,
      courierName: "Unavailable",
      dispatchSla: "Unable to verify live courier rate.",
      message: res.message || "Unable to fetch live shipping rate right now. Please retry."
    };
  };
  const validateCouponRemote = async (code, subtotal, customerPhone, customerEmail) => {
    const res = await apiClient.validateCoupon({
      code,
      items: state.cart,
      subtotal,
      customerPhone,
      customerEmail
    });
    if (res.ok && res.data) return res.data;
    return { valid: false, discount: 0, freeShipping: false, message: res.message || "Unable to validate coupon." };
  };
  const placeOrder = async (input) => {
    const activeLines = input.useBuyNowOnly && buyNowItem ? [buyNowItem] : state.cart;
    if (activeLines.length === 0) return { ok: false, error: "Your bag is empty." };
    const addressPayload = {
      id: `addr-${Date.now()}`,
      label: "Shipping",
      street: input.shippingAddressText,
      city: input.city,
      state: input.state,
      stateCode: input.stateCode,
      pincode: input.pincode,
      isDefault: true
    };
    const res = await apiClient.createOrder({
      idempotencyKey: input.idempotencyKey || `ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      customerEmail: input.customerEmail.trim() || "guest@astrologicalsolutions.in",
      address: addressPayload,
      items: activeLines,
      couponCode: input.couponCode,
      applyFirstSignInDiscount: Boolean(
        input.applyGoogleDiscount && state.profile.authProvider === "Google OAuth" && state.profile.googleFirstDiscountEligible
      ),
      paymentMethod: input.paymentMethod,
      simulatePaymentFailure: Boolean(input.simulatePaymentFailure)
    });
    if (!res.ok || !res.data) {
      return { ok: false, error: res.message || "Unable to place order with server." };
    }
    const created = res.data;
    if (created.idempotencyKey) {
      setGuestOrderKeys((prev) => ({ ...prev, [created.id]: created.idempotencyKey }));
    }
    setLastPaymentOrderId(created.id);
    await hydrateFromBackend();
    if (created.paymentStatus === "Failed") {
      return {
        ok: false,
        paymentFailedOrder: created,
        error: "Gateway payment could not be captured. Your order is held securely — retry payment without re-entering your bag."
      };
    }
    if (input.useBuyNowOnly) {
      setBuyNowItem(null);
    } else {
      setState((prev) => ({
        ...prev,
        cart: [],
        profile: created.firstSignInDiscount && created.firstSignInDiscount > 0 ? { ...prev.profile, googleFirstDiscountEligible: false } : prev.profile
      }));
    }
    trackAnalyticsEvent("purchase", { transaction_id: created.id, value: created.amount, currency: "INR" });
    return { ok: true, order: created };
  };
  const getOrderKey = (orderId) => {
    const match = state.orders.find((o) => o.id === orderId);
    return match?.idempotencyKey || guestOrderKeys[orderId];
  };
  const retryOrderPayment = async (orderId, method) => {
    const res = await apiClient.retryPayment(orderId, method, getOrderKey(orderId));
    if (!res.ok || !res.data) return null;
    await hydrateFromBackend();
    setState((prev) => ({ ...prev, cart: [] }));
    return res.data;
  };
  const cancelOrder = async (orderId, reason = "Customer requested cancellation before dispatch") => {
    const res = await apiClient.cancelOrder(orderId, reason, getOrderKey(orderId));
    if (res.ok && res.data) {
      await hydrateFromBackend();
    }
  };
  const requestReturnOrReplacement = async (orderId, req) => {
    const res = await apiClient.submitOrderReturn(orderId, req, getOrderKey(orderId));
    if (res.ok && res.data) {
      await hydrateFromBackend();
    }
  };
  const updateOrderAddress = async (orderId, shippingAddressText, pincode, destination) => {
    const [city, stateName] = destination.split(",").map((s) => s.trim());
    await apiClient.updateOrderAddress(
      orderId,
      {
        id: `addr-edit`,
        label: "Updated Delivery",
        street: shippingAddressText,
        city: city || destination,
        state: stateName || "India",
        stateCode: "09",
        pincode,
        isDefault: false
      },
      getOrderKey(orderId)
    );
    await hydrateFromBackend();
  };
  const rescheduleOrderDelivery = async (orderId, date) => {
    await apiClient.rescheduleOrderDelivery(orderId, date, getOrderKey(orderId));
    await hydrateFromBackend();
  };
  const downloadOrderInvoice = async (orderId) => apiClient.downloadOrderInvoicePdf(orderId, getOrderKey(orderId));
  const signInWithGoogle = async () => {
    const authConfig = await apiClient.getAuthConfig().catch(() => ({ ok: false, data: void 0 }));
    const clientId = authConfig?.data?.googleClientId || import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
    const resAuth = await requestGoogleSignIn(clientId);
    if (!resAuth.ok || !resAuth.idToken) {
      return {
        ok: false,
        message: resAuth.message || "Unable to complete Google Sign-In."
      };
    }
    const res = await apiClient.googleSignIn({
      idToken: resAuth.idToken,
      email: resAuth.email,
      name: resAuth.name
    });
    if (!res.ok || !res.data) {
      return {
        ok: false,
        message: res.message || "Backend could not verify your Google Sign-In session."
      };
    }
    setInMemoryAuthToken(res.data.token);
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        isSignedIn: true,
        authProvider: "Google OAuth",
        email: res.data.email || resAuth.email || prev.profile.email,
        fullName: res.data.fullName || resAuth.name || prev.profile.fullName,
        googleFirstDiscountEligible: res.data.firstSignInDiscountEligible,
        sessions: [
          { id: `sess-${Date.now()}`, device: "Google Sign-In · Web Browser", location: "India", lastActive: "Just now", current: true },
          ...prev.profile.sessions.map((s) => ({ ...s, current: false }))
        ]
      }
    }));
    trackAnalyticsEvent("login", { method: "google" });
    await hydrateFromBackend();
    return { ok: true };
  };
  const signInWithOtp = (phone, name) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        fullName: name?.trim() || prev.profile.fullName,
        phone: phone.trim() || prev.profile.phone,
        isSignedIn: true,
        authProvider: "Mobile OTP",
        sessions: [
          { id: `sess-${Date.now()}`, device: "Mobile OTP Verified · Browser", location: "India", lastActive: "Just now", current: true },
          ...prev.profile.sessions.map((s) => ({ ...s, current: false }))
        ]
      }
    }));
    void hydrateFromBackend();
  };
  const signOutCustomer = () => {
    setInMemoryAuthToken(null);
    void apiClient.logout();
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, isSignedIn: false, authProvider: "Guest" }
    }));
  };
  const logoutAllDevices = () => {
    void apiClient.logoutAll().finally(() => {
      setInMemoryAuthToken(null);
    });
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        isSignedIn: false,
        authProvider: "Guest",
        sessions: prev.profile.sessions.slice(0, 1).map((s) => ({ ...s, lastActive: "Signed out all devices" }))
      }
    }));
  };
  const updateProfile = (profile) => {
    setState((prev) => ({ ...prev, profile }));
  };
  const addAddress = (address) => {
    setState((prev) => {
      const id = `addr-${Date.now()}`;
      const base = address.isDefault ? prev.addresses.map((a) => ({ ...a, isDefault: false })) : prev.addresses;
      return { ...prev, addresses: [...base, { ...address, id }] };
    });
  };
  const updateAddress = (address) => {
    setState((prev) => ({
      ...prev,
      addresses: prev.addresses.map((a) => {
        if (a.id === address.id) return address;
        return address.isDefault ? { ...a, isDefault: false } : a;
      })
    }));
  };
  const deleteAddress = (id) => {
    setState((prev) => ({
      ...prev,
      addresses: prev.addresses.filter((a) => a.id !== id)
    }));
  };
  const submitProductReview = async (input) => {
    const res = await apiClient.submitReview({
      productId: input.productId,
      customerName: input.customerName.trim(),
      ratingValue: input.ratingValue,
      comment: input.comment.trim(),
      photoNote: input.photoNote?.trim() || void 0
    });
    if (!res.ok || !res.data) {
      return { ok: false, verifiedPurchase: false, message: res.message || "Unable to submit review." };
    }
    const created = res.data;
    setState((prev) => ({
      ...prev,
      reviews: [created, ...prev.reviews.filter((r) => r.id !== created.id)],
      auditLog: appendAudit(
        prev,
        "Storefront",
        `New review submitted by ${created.customerName} (${created.verifiedPurchase ? "Verified Buyer" : "Pending Check"})`
      )
    }));
    return {
      ok: true,
      verifiedPurchase: created.verifiedPurchase,
      pendingModeration: created.status !== "Approved",
      message: created.status === "Approved" ? "Review published." : "Thank you! Your review is submitted for moderation."
    };
  };
  const voteReviewHelpful = (reviewId) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r)
    }));
    void apiClient.voteReviewHelpful(reviewId);
  };
  const reportReview = async (reviewId, reason) => {
    const res = await apiClient.reportReview(reviewId, reason);
    if (!res.ok || !res.data) {
      return { ok: false, message: res.message || "Could not report review." };
    }
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => r.id === reviewId ? res.data : r)
    }));
    return { ok: true, message: "Thank you. This review has been flagged for moderator inspection." };
  };
  const submitSupportTicket = (ticket) => {
    const created = {
      ...ticket,
      id: `#SUP-${4092 + state.tickets.length}`,
      createdAt: "Just now",
      ticketStatus: "open",
      status: "Received",
      replies: []
    };
    setState((prev) => ({
      ...prev,
      tickets: [created, ...prev.tickets],
      auditLog: appendAudit(prev, "Support", `Ticket ${created.id} submitted by ${created.name}`)
    }));
    void apiClient.createSupportTicket(ticket).then((r) => {
      if (r.ok && r.data) void hydrateFromBackend();
    });
    return created;
  };
  const customerReplySupportTicket = (ticketId, message) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map(
        (t) => t.id === ticketId ? {
          ...t,
          ticketStatus: "open",
          status: "Received",
          replies: [...t.replies, { sender: "Customer", message, timestamp: "Just now" }]
        } : t
      )
    }));
    void apiClient.replySupportTicket(ticketId, message, "Customer");
  };
  const submitContactForm = (entry) => {
    const created = {
      ...entry,
      id: `#CNT-${702 + state.contactSubmissions.length}`,
      submittedAt: (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
      status: "Unread"
    };
    setState((prev) => ({
      ...prev,
      contactSubmissions: [created, ...prev.contactSubmissions],
      auditLog: appendAudit(prev, "Storefront", `New Contact Inquiry ${created.id} from ${created.name}`)
    }));
    void apiClient.submitContactForm(entry).then((r) => {
      if (r.ok && r.data) void hydrateFromBackend();
    });
    return created;
  };
  const subscribeNewsletter = (email, topics) => {
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      return { ok: false, message: "Please enter a valid email address." };
    }
    if (state.subscribers.some((s) => s.email.toLowerCase() === clean && s.status === "Active")) {
      return { ok: false, message: "This email is already subscribed to AstroLogical Solutions updates." };
    }
    const entry = {
      email: clean,
      topics: topics.length > 0 ? topics : ["New products", "Offers"],
      consentAccepted: true,
      subscribedAt: (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
      status: "Active"
    };
    setState((prev) => ({
      ...prev,
      subscribers: [entry, ...prev.subscribers.filter((s) => s.email.toLowerCase() !== clean)]
    }));
    void apiClient.subscribeNewsletter({ email: clean, topics: entry.topics, consentAccepted: true });
    trackAnalyticsEvent("newsletter_subscribe", { topics: entry.topics });
    return { ok: true, message: "Subscribed! Every email includes a one-click unsubscribe preference." };
  };
  const unsubscribeNewsletter = (email) => {
    setState((prev) => ({
      ...prev,
      subscribers: prev.subscribers.map((s) => s.email.toLowerCase() === email.toLowerCase() ? { ...s, status: "Unsubscribed" } : s)
    }));
    void apiClient.unsubscribeNewsletter(email);
  };
  const bookConsultation = (input) => {
    const created = {
      ...input,
      id: `#CON-${2042 + state.consultations.length}`,
      status: input.isCustomRequest || input.paymentMode === "Enquiry Only" ? "Pending Admin Review" : "Confirmed",
      createdAt: "Just now"
    };
    setState((prev) => ({
      ...prev,
      consultations: [created, ...prev.consultations],
      consultationSlots: prev.consultationSlots.map(
        (sl) => sl.timeLabel === input.slotLabel ? { ...sl, bookedCount: Math.min(sl.maxCapacity, sl.bookedCount + 1) } : sl
      ),
      auditLog: appendAudit(prev, "Vaidik Vidhya", `Consultation ${created.id} (${created.service}) booked by ${created.customerName}`)
    }));
    void apiClient.createConsultation(input).then((r) => {
      if (r.ok && r.data) void hydrateFromBackend();
    });
    trackAnalyticsEvent("book_consultation", { service: created.service, fee: created.fee });
    return created;
  };
  const rescheduleConsultation = (bookingId, newDate, newSlotLabel) => {
    setState((prev) => ({
      ...prev,
      consultations: prev.consultations.map(
        (b) => b.id === bookingId ? { ...b, date: newDate, slotLabel: newSlotLabel, status: "Rescheduled" } : b
      ),
      auditLog: appendAudit(prev, "Customer", `Rescheduled consultation ${bookingId} to ${newDate} · ${newSlotLabel}`)
    }));
    void apiClient.updateConsultationStatus(bookingId, { date: newDate, slotLabel: newSlotLabel, status: "Rescheduled" });
  };
  const cancelConsultation = (bookingId) => {
    setState((prev) => ({
      ...prev,
      consultations: prev.consultations.map((b) => b.id === bookingId ? { ...b, status: "Cancelled" } : b),
      auditLog: appendAudit(prev, "Customer", `Cancelled consultation ${bookingId}`)
    }));
    void apiClient.updateConsultationStatus(bookingId, { status: "Cancelled" });
  };
  const submitConsultationFeedback = (bookingId, rating, comment) => {
    setState((prev) => ({
      ...prev,
      consultations: prev.consultations.map(
        (b) => b.id === bookingId ? { ...b, feedbackRating: rating, feedbackComment: comment, status: "Completed" } : b
      )
    }));
    void apiClient.updateConsultationStatus(bookingId, { feedbackRating: rating, feedbackComment: comment, status: "Completed" });
  };
  const submitPodRequest = (input) => {
    const created = {
      ...input,
      id: `#POD-${110 + state.podRequests.length}`,
      status: "Pending Review",
      createdAt: "Just now"
    };
    setState((prev) => ({
      ...prev,
      podRequests: [created, ...prev.podRequests],
      auditLog: appendAudit(prev, "Product on Demand", `Custom request ${created.id} (${created.productTitle}) submitted`)
    }));
    void apiClient.createProductOnDemand(input).then((r) => {
      if (r.ok && r.data) void hydrateFromBackend();
    });
    trackAnalyticsEvent("submit_pod_request", { category: created.category });
    return created;
  };
  const decidePodRequest = async (id, decision, opts) => {
    const res = await apiClient.decidePodQuote(id, {
      decision,
      reason: opts?.reason,
      address: opts?.address,
      paymentMethod: opts?.paymentMethod
    });
    if (!res.ok || !res.data) {
      return { ok: false, message: res.message || "Unable to process quote decision." };
    }
    await hydrateFromBackend();
    return { ok: true, order: res.data.order };
  };
  const updatePromoPopup = async (cfg) => {
    setState((prev) => ({ ...prev, promoPopup: cfg }));
    await apiClient.savePromotionalPopup(cfg);
    await hydrateFromBackend();
  };
  const loginAdmin = (role = "Owner") => {
    setState((prev) => ({
      ...prev,
      adminAuthenticated: true,
      adminRole: role,
      auditLog: appendAudit(prev, role === "Owner" ? "Maniesh RK" : "Operations Staff", `Signed in (${role}) via 2FA Gate`)
    }));
  };
  const setAdminRole = (role) => {
    setState((prev) => ({
      ...prev,
      adminRole: role,
      auditLog: appendAudit(prev, "Role Switch", `Switched active admin role to ${role}`)
    }));
  };
  const logoutAdmin = () => {
    setInMemoryAuthToken(null);
    void apiClient.logout();
    setState((prev) => ({ ...prev, adminAuthenticated: false }));
    navigate("admin-login");
  };
  const uploadStudioMedia = async (filename, dataUrl) => {
    const res = await apiClient.uploadStudioMedia(filename, dataUrl);
    if (!res.ok || !res.data) {
      return { ok: false, message: res.message || "Upload failed" };
    }
    return { ok: true, url: res.data.url };
  };
  const addProduct = (input) => {
    const mrp = Math.max(input.price, input.mrp ?? Math.round(input.price * 1.2));
    const sku = input.sku.trim() || `ALS-NEW-${state.products.length + 1}`;
    const imgKey = input.category === "Gemstones" ? "yellowSapphire" : input.category === "Pooja Essentials" ? "shriYantra" : input.category === "Crystals" ? "crystalTree" : input.category === "Bracelets" ? "tulsiMala" : "rudraksha";
    const mediaGallery = input.mediaItems && input.mediaItems.length > 0 ? input.mediaItems : [{ id: `med-${Date.now()}`, label: "Primary View", imageKey: imgKey, caption: input.name.trim(), alt: input.name.trim(), isPrimary: true }];
    const primaryMedia = mediaGallery.find((m) => m.isPrimary) ?? mediaGallery[0];
    const variants = input.variants && input.variants.length > 0 ? input.variants : [
      {
        id: `var-${Date.now()}`,
        sku,
        label: "Standard Studio Grade",
        mrp,
        price: Math.max(100, input.price),
        stock: 10,
        imageKey: imgKey,
        available: true
      }
    ];
    const totalStock = variants.reduce((s, v) => s + v.stock, 0);
    const newProduct = {
      id: `prod-${Date.now()}`,
      sku,
      name: input.name.trim(),
      subtitle: "Studio Certified · New Catalogue Item",
      brand: "AstroLogical Solutions",
      category: input.category,
      subcategory: input.subcategory || "General Collection",
      graha: input.graha || "Guru (Jupiter)",
      mrp,
      price: Math.max(100, input.price),
      gstPercent: 3,
      stock: totalStock,
      stockStatus: totalStock === 0 ? "out_of_stock" : totalStock <= 4 ? "limited_stock" : "in_stock",
      publishStatus: "published",
      minQty: 1,
      maxQty: 10,
      isNewArrival: true,
      tags: [input.category.toLowerCase()],
      relatedIds: [],
      isDemo: false,
      labStandard: input.category === "Rudraksh" ? "Soft X-Ray Tested" : "Gemological Lab Tested",
      certNumber: `LC-${9950 + state.products.length}`,
      certificateAvailable: input.certificateAvailable ?? false,
      authenticity: {
        identification: input.name.trim(),
        naturalStatus: input.naturalStatus ?? "Natural",
        source: "Verified Studio Batch",
        testingInfo: "Studio physical & optical verification prior to sealing."
      },
      imageKey: primaryMedia?.imageKey ?? imgKey,
      imageUrl: primaryMedia?.url,
      gallery: mediaGallery,
      threeModelKind: input.category === "Gemstones" ? "gemstone" : input.category === "Pooja Essentials" ? "yantra" : "rudraksha",
      description: input.description || "Newly catalogued authentic Vedic artifact.",
      variants,
      specifications: {
        origin: "India / Nepal Studio Sourcing",
        weight: "Standard Studio Grade",
        energized: "Optional traditional blessing (free)"
      }
    };
    setState((prev) => ({
      ...prev,
      products: [newProduct, ...prev.products],
      auditLog: appendAudit(prev, "Maniesh RK", `Added SKU ${newProduct.sku} (${newProduct.name})`)
    }));
    void apiClient.createProduct(newProduct).then(() => void hydrateFromBackend());
  };
  const updateProduct = (product) => {
    const primary = product.gallery.find((g) => g.isPrimary) ?? product.gallery[0];
    const normalized = {
      ...product,
      imageKey: primary?.imageKey ?? product.imageKey,
      imageUrl: primary?.url ?? product.imageUrl
    };
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => p.id === normalized.id ? normalized : p),
      auditLog: appendAudit(prev, "Maniesh RK", `Updated product ${normalized.sku} (${normalized.name})`)
    }));
    void apiClient.updateProduct(normalized.id, normalized).then(() => void hydrateFromBackend());
  };
  const duplicateProduct = (productId) => {
    const src = state.products.find((p) => p.id === productId);
    if (!src) return;
    const copy = {
      ...src,
      id: `prod-${Date.now()}`,
      sku: `${src.sku}-COPY`,
      name: `${src.name} (Copy)`,
      publishStatus: "draft"
    };
    setState((prev) => ({
      ...prev,
      products: [copy, ...prev.products],
      auditLog: appendAudit(prev, "Maniesh RK", `Duplicated ${src.sku} as draft ${copy.sku}`)
    }));
    void apiClient.createProduct(copy).then(() => void hydrateFromBackend());
  };
  const deleteProduct = (productId) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
      auditLog: appendAudit(prev, "Maniesh RK", `Removed product ${productId} from catalogue`)
    }));
    void apiClient.deleteProduct(productId).then(() => void hydrateFromBackend());
  };
  const bulkImportProductsCsv = (csvText) => {
    const lines = csvText.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.toLowerCase().startsWith("sku,"));
    let addedCount = 0;
    const imported = [];
    for (const row of lines) {
      const cols = row.split(",").map((c) => c.trim());
      if (cols.length < 4) continue;
      const [sku, name, catRaw, priceRaw, mrpRaw, stockRaw] = cols;
      const price = Math.max(100, Number(priceRaw) || 1500);
      const mrp = Math.max(price, Number(mrpRaw) || Math.round(price * 1.2));
      const stock = Math.max(0, Number(stockRaw) || 10);
      const category = state.categories.find((c) => c.id.toLowerCase() === catRaw.toLowerCase())?.id ?? "Pooja Essentials";
      const item = {
        id: `prod-csv-${Date.now()}-${addedCount}`,
        sku: sku || `ALS-CSV-${state.products.length + addedCount + 1}`,
        name: name || "Imported Studio Item",
        subtitle: "CSV Imported Studio Item",
        brand: "AstroLogical Solutions",
        category,
        subcategory: "General Collection",
        graha: "Guru (Jupiter)",
        mrp,
        price,
        gstPercent: 3,
        stock,
        stockStatus: stock === 0 ? "out_of_stock" : stock <= 4 ? "limited_stock" : "in_stock",
        publishStatus: "published",
        minQty: 1,
        maxQty: 10,
        isNewArrival: true,
        tags: [category.toLowerCase(), "spreadsheet-import"],
        relatedIds: [],
        isDemo: false,
        labStandard: "Studio Verified",
        certNumber: `CSV-${900 + state.products.length + addedCount}`,
        certificateAvailable: false,
        authenticity: {
          identification: name || "Imported Studio Item",
          naturalStatus: "Natural",
          source: "Verified Studio Batch",
          testingInfo: "Studio physical inspection prior to dispatch."
        },
        imageKey: "shriYantra",
        gallery: [{ label: "Primary View", imageKey: "shriYantra", caption: name || "Studio Item" }],
        description: "Imported via Admin CSV Bulk Uploader.",
        variants: [
          {
            id: `var-csv-${Date.now()}-${addedCount}`,
            sku: sku || `ALS-CSV-${addedCount}`,
            label: "Standard Grade",
            mrp,
            price,
            stock,
            imageKey: "shriYantra",
            available: stock > 0
          }
        ],
        specifications: { origin: "India Studio Sourcing" }
      };
      imported.push(item);
      void apiClient.createProduct(item);
      addedCount++;
    }
    if (addedCount > 0) {
      setState((prev) => ({
        ...prev,
        products: [...imported, ...prev.products],
        auditLog: appendAudit(prev, "Maniesh RK", `Bulk imported ${addedCount} products via CSV`)
      }));
    }
    return addedCount;
  };
  const adjustStock = (productId, delta, variantId) => {
    const target = state.products.find((p) => p.id === productId);
    if (!target) return;
    let updatedProduct;
    if (variantId) {
      const nextVars = target.variants.map(
        (v) => v.id === variantId ? { ...v, stock: Math.max(0, v.stock + delta), available: Math.max(0, v.stock + delta) > 0 } : v
      );
      const totalVStock = nextVars.reduce((s, v) => s + v.stock, 0);
      updatedProduct = {
        ...target,
        variants: nextVars,
        stock: totalVStock,
        stockStatus: totalVStock === 0 ? "out_of_stock" : totalVStock <= 4 ? "limited_stock" : "in_stock"
      };
    } else {
      const nextStock = Math.max(0, target.stock + delta);
      updatedProduct = {
        ...target,
        stock: nextStock,
        stockStatus: nextStock === 0 ? "out_of_stock" : nextStock <= 4 ? "limited_stock" : "in_stock"
      };
    }
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => p.id === productId ? updatedProduct : p),
      auditLog: appendAudit(prev, "Maniesh RK", `Adjusted inventory for ${target.sku}`)
    }));
    void apiClient.updateProduct(productId, updatedProduct).then(() => void refreshInventoryLedger());
  };
  const refreshInventoryLedger = async () => {
    const res = await apiClient.fetchInventoryLedger();
    if (res.ok && res.data) {
      setState((prev) => ({ ...prev, inventoryLedger: res.data }));
    }
  };
  const toggleCategoryVisibility = (catId) => {
    const next = state.categories.map((c) => c.id === catId ? { ...c, visible: !c.visible } : c);
    setState((prev) => ({ ...prev, categories: next }));
    void apiClient.saveCategories(next);
  };
  const updateCategoryConfig = (cat) => {
    const next = state.categories.map((c) => c.id === cat.id ? cat : c);
    setState((prev) => ({
      ...prev,
      categories: next,
      auditLog: appendAudit(prev, "Maniesh RK", `Updated category settings for ${cat.label}`)
    }));
    void apiClient.saveCategories(next);
  };
  const addCategoryConfig = (cat) => {
    const next = [...state.categories, cat];
    setState((prev) => ({
      ...prev,
      categories: next,
      auditLog: appendAudit(prev, "Maniesh RK", `Added category ${cat.label}`)
    }));
    void apiClient.saveCategories(next);
  };
  const updateOrderStatus = (orderId, status, awb, notes) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => {
        if (o.id !== orderId) return o;
        const stagesOrder = [
          "Order Placed",
          "Order Confirmed",
          "Processing",
          "Packed",
          "Shipped",
          "Out for Delivery",
          "Delivered"
        ];
        const reachedIdx = stagesOrder.indexOf(status);
        return {
          ...o,
          status,
          awb: awb?.trim() || o.awb,
          fulfillmentNotes: notes !== void 0 ? notes : o.fulfillmentNotes,
          timeline: o.timeline.map((t) => {
            const idx = stagesOrder.indexOf(t.stage);
            return idx !== -1 && idx <= reachedIdx ? { ...t, done: true, time: t.done ? t.time : "Updated just now" } : t;
          })
        };
      }),
      auditLog: appendAudit(prev, "Operations", `Order ${orderId} updated to ${status}`)
    }));
    void apiClient.updateOrderStatus(orderId, { status, awb, fulfillmentNotes: notes });
  };
  const bulkUpdateOrderStatus = (orderIds, status) => {
    orderIds.forEach((id) => updateOrderStatus(id, status));
  };
  const processRefund = async (orderId, amount, type, idempotencyKey) => {
    const key = idempotencyKey || `ref-${orderId}-${Math.round(Number(amount) * 100)}-${Date.now()}`;
    const res = await apiClient.processRefund(orderId, amount, type, key);
    if (!res.ok) {
      return { ok: false, message: res.message || "Refund request failed." };
    }
    await hydrateFromBackend();
    return {
      ok: true,
      duplicate: Boolean(res.duplicate),
      status: res.data?.status || "Refund Pending",
      paymentStatus: res.data?.paymentStatus || "Refund Pending",
      gatewayConfirmed: Boolean(res.data?.gatewayConfirmed),
      refundId: res.data?.refundId
    };
  };
  const resolveReturnRequest = (orderId, decision, reverseAwb) => {
    const target = state.orders.find((o) => o.id === orderId);
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map(
        (o) => o.id === orderId && o.returnRequest ? { ...o, returnRequest: { ...o.returnRequest, adminStatus: decision, reverseAwb: reverseAwb ?? o.returnRequest.reverseAwb } } : o
      ),
      auditLog: appendAudit(prev, "Operations", `Return/Replacement ${orderId}: ${decision}`)
    }));
    if (target?.returnRequest) {
      void apiClient.submitOrderReturn(orderId, {
        ...target.returnRequest,
        adminStatus: decision,
        reverseAwb: reverseAwb ?? target.returnRequest.reverseAwb
      });
    }
  };
  const sendOrderNotificationLog = (orderId, channel, subject) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map(
        (o) => o.id === orderId ? {
          ...o,
          emailLogs: [
            {
              id: `log-${Date.now()}`,
              subject,
              channel,
              status: "Sent",
              timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) + " IST"
            },
            ...o.emailLogs ?? []
          ]
        } : o
      ),
      auditLog: appendAudit(prev, "Notifications", `Sent ${channel} (${subject}) for ${orderId}`)
    }));
    void apiClient.addOrderEmailLog(orderId, channel, subject);
  };
  const moderateReview = (reviewId, decision, adminReply, featuredOnHome) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map(
        (r) => r.id === reviewId ? {
          ...r,
          status: decision,
          adminReply: adminReply !== void 0 ? adminReply : r.adminReply,
          featuredOnHome: featuredOnHome !== void 0 ? featuredOnHome : r.featuredOnHome
        } : r
      ),
      auditLog: appendAudit(prev, "Maniesh RK", `Review ${reviewId} marked ${decision}`)
    }));
    void apiClient.moderateReview(reviewId, { status: decision, adminReply, featuredOnHome });
  };
  const updateCustomerRole = (customerId, role) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => c.id === customerId ? { ...c, role } : c),
      auditLog: appendAudit(prev, "Owner", `Updated account ${customerId} role to ${role}`)
    }));
    void apiClient.updateUserRole(customerId, role);
  };
  const toggleCoupon = (code) => {
    const target = state.coupons.find((c) => c.code === code);
    if (!target) return;
    const nextCoupon = { ...target, active: !target.active };
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) => c.code === code ? nextCoupon : c),
      auditLog: appendAudit(prev, "Maniesh RK", `Toggled promo code ${code}`)
    }));
    void apiClient.updateCoupon(code, nextCoupon);
  };
  const addCoupon = (coupon) => {
    const full = { ...coupon, redemptions: 0 };
    setState((prev) => ({
      ...prev,
      coupons: [full, ...prev.coupons],
      auditLog: appendAudit(prev, "Maniesh RK", `Created coupon ${coupon.code}`)
    }));
    void apiClient.saveCoupon(full);
  };
  const deleteCoupon = (code) => {
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.filter((c) => c.code !== code),
      auditLog: appendAudit(prev, "Maniesh RK", `Deleted coupon ${code}`)
    }));
    void apiClient.deleteCoupon(code);
  };
  const publishArticle = (input) => {
    const slug = input.slug?.trim() || input.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const catLabel = input.category === "rudraksha" ? "Rudraksh" : input.category === "gemstones" ? "Gemstones" : "Rituals";
    const existing = input.id ? state.articles.find((a) => a.id === input.id) : void 0;
    const newArticle = {
      id: existing?.id || `art-${Date.now()}`,
      slug: slug || `article-${Date.now()}`,
      category: input.category,
      categoryLabel: catLabel,
      readTime: existing?.readTime || "5 Min Read",
      title: input.title,
      excerpt: input.excerpt,
      author: existing?.author || "Maniesh RK Sharma",
      reads: existing?.reads || 0,
      status: input.status || "Live",
      tags: input.tags ?? existing?.tags ?? [catLabel],
      scheduledAt: input.scheduledAt,
      seoTitle: input.seoTitle,
      seoDescription: input.seoDescription,
      contentHtml: input.contentHtml,
      imageKey: input.category === "gemstones" ? "yellowSapphire" : input.category === "rituals" ? "shriYantra" : "rudraksha",
      imageUrl: input.imageUrl ?? existing?.imageUrl,
      relatedProductId: input.relatedProductId ?? existing?.relatedProductId ?? "",
      sections: existing?.sections?.length ? existing.sections : [{ heading: "Editorial Overview", body: input.excerpt }],
      callout: existing?.callout || "Published via AstroLogical Solutions Editorial CMS."
    };
    setState((prev) => ({
      ...prev,
      articles: existing ? prev.articles.map((a) => a.id === existing.id ? newArticle : a) : [newArticle, ...prev.articles],
      auditLog: appendAudit(prev, "Editorial CMS", `${existing ? "Updated" : "Published"} article: ${input.title}`)
    }));
    void apiClient.publishArticle(newArticle).then(() => void hydrateFromBackend());
  };
  const deleteArticle = async (articleId) => {
    setState((prev) => ({
      ...prev,
      articles: prev.articles.filter((a) => a.id !== articleId),
      auditLog: appendAudit(prev, "Editorial CMS", `Deleted article ${articleId}`)
    }));
    await apiClient.deleteArticle(articleId);
  };
  const updateProduct3DStatus = async (productId, payload) => {
    const res = await apiClient.updateProduct3DStatus(productId, payload);
    if (!res.ok) return { ok: false, message: res.message || "Failed to update 3D asset." };
    await hydrateFromBackend();
    return { ok: true };
  };
  const refreshSalesData = async () => {
    const [ih, sp, os, pp] = await Promise.all([
      apiClient.fetchInHouseSales(),
      apiClient.fetchSalesPartners(),
      apiClient.fetchOutsourcedSales(),
      apiClient.fetchPartnerPayouts()
    ]);
    setState((prev) => ({
      ...prev,
      inHouseSales: ih.ok && ih.data ? ih.data : prev.inHouseSales,
      salesPartners: sp.ok && sp.data ? sp.data : prev.salesPartners,
      outsourcedSales: os.ok && os.data ? os.data : prev.outsourcedSales,
      partnerPayouts: pp.ok && pp.data ? pp.data : prev.partnerPayouts
    }));
  };
  const saveInHouseSale = async (sale) => {
    const res = await apiClient.saveInHouseSale(sale);
    if (!res.ok) return { ok: false, message: res.message || "Could not save in-house sale." };
    await Promise.all([refreshSalesData(), hydrateFromBackend()]);
    return { ok: true };
  };
  const deleteInHouseSale = async (id) => {
    const res = await apiClient.deleteInHouseSale(id);
    if (!res.ok) return { ok: false, message: res.message || "Could not delete sale." };
    await refreshSalesData();
    return { ok: true };
  };
  const saveSalesPartner = async (partner) => {
    const res = await apiClient.saveSalesPartner(partner);
    if (!res.ok) return { ok: false, message: res.message || "Could not save sales partner." };
    await refreshSalesData();
    return { ok: true };
  };
  const deleteSalesPartner = async (id) => {
    const res = await apiClient.deleteSalesPartner(id);
    if (!res.ok) return { ok: false, message: res.message || "Could not delete sales partner." };
    await refreshSalesData();
    return { ok: true };
  };
  const saveOutsourcedSale = async (sale) => {
    const res = await apiClient.saveOutsourcedSale(sale);
    if (!res.ok) return { ok: false, message: res.message || "Could not save outsourced sale." };
    await refreshSalesData();
    return { ok: true };
  };
  const updateOutsourcedSale = async (id, sale) => {
    const res = await apiClient.updateOutsourcedSale(id, sale);
    if (!res.ok) return { ok: false, message: res.message || "Could not update outsourced sale." };
    await refreshSalesData();
    return { ok: true };
  };
  const deleteOutsourcedSale = async (id) => {
    const res = await apiClient.deleteOutsourcedSale(id);
    if (!res.ok) return { ok: false, message: res.message || "Could not delete outsourced sale." };
    await refreshSalesData();
    return { ok: true };
  };
  const createPartnerPayout = async (payload) => {
    const res = await apiClient.createPartnerPayout(payload);
    if (!res.ok) return { ok: false, message: res.message || "Could not settle payout." };
    await refreshSalesData();
    return { ok: true };
  };
  const updateHeroConfig = (heroConfig) => {
    setState((prev) => ({ ...prev, heroConfig }));
    void apiClient.saveSettings({ hero: heroConfig });
  };
  const addBanner = (banner) => {
    const next = [{ ...banner, id: `ban-${Date.now()}` }, ...state.banners];
    setState((prev) => ({
      ...prev,
      banners: next,
      auditLog: appendAudit(prev, "CMS", `Added scheduled banner "${banner.title}"`)
    }));
    void apiClient.saveSettings({ banners: next });
  };
  const toggleBanner = (id) => {
    const next = state.banners.map((b) => b.id === id ? { ...b, active: !b.active } : b);
    setState((prev) => ({ ...prev, banners: next }));
    void apiClient.saveSettings({ banners: next });
  };
  const addAnnouncement = (ann) => {
    const next = [{ ...ann, id: `ann-${Date.now()}` }, ...state.announcements];
    setState((prev) => ({
      ...prev,
      announcements: next,
      auditLog: appendAudit(prev, "CMS", `Published top announcement bar`)
    }));
    void apiClient.saveSettings({ announcements: next });
  };
  const toggleAnnouncement = (id) => {
    const next = state.announcements.map((a) => a.id === id ? { ...a, active: !a.active } : a);
    setState((prev) => ({ ...prev, announcements: next }));
    void apiClient.saveSettings({ announcements: next });
  };
  const updateWhyChooseUs = (whyChooseUs) => {
    setState((prev) => ({ ...prev, whyChooseUs }));
    void apiClient.saveSettings({ whyChooseUs });
  };
  const updateWhatsAppConfig = (whatsappConfig) => {
    setState((prev) => ({ ...prev, whatsappConfig }));
    void apiClient.saveSettings({ whatsapp: whatsappConfig });
  };
  const updateFaqItems = (faqItems) => {
    setState((prev) => ({ ...prev, faqItems }));
    void apiClient.saveSettings({ faqs: faqItems });
  };
  const updateShippingRules = (shippingRules) => {
    setState((prev) => ({ ...prev, shippingRules, auditLog: appendAudit(prev, "Owner", "Updated Shiprocket shipping & COD rules") }));
    void apiClient.saveSettings({ shippingRules });
  };
  const updateSeoConfig = (entry) => {
    const next = state.seoConfigs.some((s) => s.route === entry.route) ? state.seoConfigs.map((s) => s.route === entry.route ? entry : s) : [entry, ...state.seoConfigs];
    setState((prev) => ({ ...prev, seoConfigs: next }));
    void apiClient.saveSettings({ seoConfigs: next });
  };
  const updateConsultationService = (svc) => {
    const next = state.consultationServices.map((s) => s.id === svc.id ? svc : s);
    setState((prev) => ({ ...prev, consultationServices: next }));
    void apiClient.saveConsultationConfig({ services: next });
  };
  const addConsultant = (c) => {
    const next = [...state.consultants, { ...c, id: `cons-${Date.now()}` }];
    setState((prev) => ({
      ...prev,
      consultants: next,
      auditLog: appendAudit(prev, "Consultation Admin", `Added consultant ${c.name}`)
    }));
    void apiClient.saveConsultationConfig({ consultants: next });
  };
  const deleteConsultant = (id) => {
    const next = state.consultants.filter((c) => c.id !== id);
    setState((prev) => ({
      ...prev,
      consultants: next,
      auditLog: appendAudit(prev, "Consultation Admin", `Removed consultant ${id}`)
    }));
    void apiClient.saveConsultationConfig({ consultants: next });
  };
  const toggleBlockedDate = (date) => {
    const next = state.blockedDates.includes(date) ? state.blockedDates.filter((d) => d !== date) : [...state.blockedDates, date];
    setState((prev) => ({ ...prev, blockedDates: next }));
    void apiClient.saveConsultationConfig({ blockedDates: next });
  };
  const updateConsultationStatus = (bookingId, status) => {
    setState((prev) => ({
      ...prev,
      consultations: prev.consultations.map((b) => b.id === bookingId ? { ...b, status } : b),
      auditLog: appendAudit(prev, "Consultation Admin", `Updated booking ${bookingId} to ${status}`)
    }));
    void apiClient.updateConsultationStatus(bookingId, { status });
  };
  const quotePodRequest = (id, quotedPrice, estimatedTimeline, status, adminNotes) => {
    setState((prev) => ({
      ...prev,
      podRequests: prev.podRequests.map(
        (r) => r.id === id ? { ...r, quotedPrice, estimatedTimeline, status, adminNotes } : r
      ),
      auditLog: appendAudit(prev, "Maniesh RK", `Updated PoD request ${id} (${status})`)
    }));
    void apiClient.quoteProductOnDemand(id, { price: quotedPrice, timeline: estimatedTimeline, status, notes: adminNotes });
  };
  const replySupportTicket = (ticketId, message) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map(
        (t) => t.id === ticketId ? {
          ...t,
          ticketStatus: "pending",
          status: "In Review",
          replies: [...t.replies, { sender: "Studio Support", message, timestamp: "Just now" }]
        } : t
      )
    }));
    void apiClient.replySupportTicket(ticketId, message, "Studio Support");
  };
  const updateSupportTicketStatus = (ticketId, ticketStatus) => {
    const labelMap = {
      open: "Received",
      pending: "In Review",
      resolved: "Resolved",
      closed: "Closed"
    };
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map(
        (t) => t.id === ticketId ? { ...t, ticketStatus, status: labelMap[ticketStatus] } : t
      ),
      auditLog: appendAudit(prev, "Support", `Ticket ${ticketId} marked ${ticketStatus}`)
    }));
    void apiClient.updateSupportTicketStatus(ticketId, ticketStatus);
  };
  const markContactSubmissionStatus = (id, status) => {
    setState((prev) => ({
      ...prev,
      contactSubmissions: prev.contactSubmissions.map((c) => c.id === id ? { ...c, status } : c)
    }));
    void apiClient.updateContactStatus(id, status);
  };
  const setBestSellerMode = (bestSellerMode) => {
    setState((prev) => ({
      ...prev,
      bestSellerMode,
      auditLog: appendAudit(prev, "Owner", `Switched Best Seller mode to ${bestSellerMode}`)
    }));
    void apiClient.saveSettings({ bestSellerMode });
  };
  const setBackupSchedule = (backupSchedule) => setState((prev) => ({
    ...prev,
    backupSchedule,
    auditLog: appendAudit(prev, "Owner", `Updated automated backup schedule to ${backupSchedule}`)
  }));
  const updateSettings = (settings) => {
    setState((prev) => ({
      ...prev,
      settings,
      auditLog: appendAudit(prev, "Maniesh RK", "Updated storefront GST, SLA & notification templates")
    }));
    void apiClient.saveSettings({ studioSettings: settings });
  };
  const exportBackupJson = async () => {
    const res = await apiClient.fetchBackupJson();
    const nowLabel = (/* @__PURE__ */ new Date()).toLocaleString("en-IN");
    setState((prev) => ({ ...prev, lastBackupAt: nowLabel }));
    if (res.ok && res.data) {
      return JSON.stringify(res.data, null, 2);
    }
    return JSON.stringify(state, null, 2);
  };
  const restoreBackupJson = async (raw) => {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed.products && !parsed.settings) return false;
      const res = await apiClient.restoreBackupJson(parsed);
      if (!res.ok) return false;
      await hydrateFromBackend();
      return true;
    } catch {
      return false;
    }
  };
  const resetDemoData = () => {
    window.localStorage.removeItem(BAG_STORAGE_KEY);
    setBuyNowItem(null);
    void hydrateFromBackend();
  };
  const value = useMemo(
    () => ({
      ...state,
      route,
      backendStatus,
      backendError,
      integrationsStatus,
      retryBootstrap: hydrateFromBackend,
      selectedProductId,
      selectedCategoryFilter,
      selectedSubcategoryFilter,
      selectedFeaturedGroup,
      selectedArticleSlug,
      selectedConsultationService,
      selectedLegalDoc,
      searchQuery,
      buyNowItem,
      lastMiniCartToast,
      lastPaymentOrderId,
      setLastPaymentOrderId,
      navigate,
      setSearchQuery,
      setSelectedCategoryFilter,
      setSelectedSubcategoryFilter,
      setSelectedFeaturedGroup,
      setSelectedLegalDoc,
      dismissMiniCartToast: () => setLastMiniCartToast(null),
      addToCart,
      startBuyNow,
      clearBuyNow,
      updateCartQuantity,
      setCartQuantityDirect,
      removeFromCart,
      toggleWishlist,
      verifyPinCode,
      verifyPinCodeRemote,
      validateCouponRemote,
      placeOrder,
      retryOrderPayment,
      getOrderKey,
      cancelOrder,
      updateOrderAddress,
      rescheduleOrderDelivery,
      requestReturnOrReplacement,
      downloadOrderInvoice,
      signInWithGoogle,
      signInWithOtp,
      signOutCustomer,
      logoutAllDevices,
      updateProfile,
      addAddress,
      updateAddress,
      deleteAddress,
      submitProductReview,
      voteReviewHelpful,
      reportReview,
      submitSupportTicket,
      customerReplySupportTicket,
      submitContactForm,
      subscribeNewsletter,
      unsubscribeNewsletter,
      bookConsultation,
      rescheduleConsultation,
      cancelConsultation,
      submitConsultationFeedback,
      submitPodRequest,
      decidePodRequest,
      updatePromoPopup,
      loginAdmin,
      setAdminRole,
      logoutAdmin,
      uploadStudioMedia,
      addProduct,
      updateProduct,
      duplicateProduct,
      deleteProduct,
      bulkImportProductsCsv,
      adjustStock,
      refreshInventoryLedger,
      toggleCategoryVisibility,
      updateCategoryConfig,
      addCategoryConfig,
      updateOrderStatus,
      bulkUpdateOrderStatus,
      sendOrderNotificationLog,
      processRefund,
      resolveReturnRequest,
      moderateReview,
      updateCustomerRole,
      toggleCoupon,
      addCoupon,
      deleteCoupon,
      publishArticle,
      deleteArticle,
      updateProduct3DStatus,
      refreshSalesData,
      saveInHouseSale,
      deleteInHouseSale,
      saveSalesPartner,
      deleteSalesPartner,
      saveOutsourcedSale,
      updateOutsourcedSale,
      deleteOutsourcedSale,
      createPartnerPayout,
      updateHeroConfig,
      addBanner,
      toggleBanner,
      addAnnouncement,
      toggleAnnouncement,
      updateWhyChooseUs,
      updateWhatsAppConfig,
      updateFaqItems,
      updateShippingRules,
      updateSeoConfig,
      updateConsultationService,
      addConsultant,
      deleteConsultant,
      toggleBlockedDate,
      updateConsultationStatus,
      quotePodRequest,
      replySupportTicket,
      updateSupportTicketStatus,
      markContactSubmissionStatus,
      setBestSellerMode,
      setBackupSchedule,
      updateSettings,
      exportBackupJson,
      restoreBackupJson,
      resetDemoData
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      state,
      route,
      backendStatus,
      backendError,
      integrationsStatus,
      selectedProductId,
      selectedCategoryFilter,
      selectedSubcategoryFilter,
      selectedFeaturedGroup,
      selectedArticleSlug,
      selectedConsultationService,
      selectedLegalDoc,
      searchQuery,
      buyNowItem,
      lastMiniCartToast,
      lastPaymentOrderId
    ]
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};
function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
export {
  StoreProvider,
  useStore
};
