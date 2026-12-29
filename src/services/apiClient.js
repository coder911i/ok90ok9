const API_BASE = (import.meta.env?.VITE_API_BASE_URL || "").replace(/\/$/, "");
const V1_PREFIX = `${API_BASE}/api/v1`;
let inMemoryAuthToken = null;
function setInMemoryAuthToken(token) {
  inMemoryAuthToken = token;
}
function getInMemoryAuthToken() {
  return inMemoryAuthToken;
}
function roundShippingFareUpTo10(rawFare) {
  if (!Number.isFinite(rawFare) || rawFare <= 0) return 0;
  const normalized = Math.round(rawFare * 100) / 100;
  return Math.ceil(normalized / 10) * 10;
}
const PIN_ZONE_MAP = {
  "11": { city: "New Delhi", state: "Delhi", stateCode: "DL", days: 3, zone: "North" },
  "12": { city: "Gurugram", state: "Haryana", stateCode: "HR", days: 3, zone: "North" },
  "13": { city: "Chandigarh", state: "Punjab & Haryana", stateCode: "PB", days: 3, zone: "North" },
  "14": { city: "Ludhiana", state: "Punjab", stateCode: "PB", days: 3, zone: "North" },
  "20": { city: "Noida", state: "Uttar Pradesh", stateCode: "UP", days: 2, zone: "North" },
  "22": { city: "Lucknow", state: "Uttar Pradesh", stateCode: "UP", days: 3, zone: "North" },
  "24": { city: "Dehradun", state: "Uttarakhand", stateCode: "UK", days: 3, zone: "North" },
  "25": { city: "Muzaffarnagar", state: "Uttar Pradesh", stateCode: "UP", days: 2, zone: "North" },
  "30": { city: "Jaipur", state: "Rajasthan", stateCode: "RJ", days: 3, zone: "North" },
  "38": { city: "Ahmedabad", state: "Gujarat", stateCode: "GJ", days: 4, zone: "West" },
  "40": { city: "Mumbai", state: "Maharashtra", stateCode: "MH", days: 4, zone: "West" },
  "41": { city: "Pune", state: "Maharashtra", stateCode: "MH", days: 4, zone: "West" },
  "44": { city: "Nagpur", state: "Maharashtra", stateCode: "MH", days: 4, zone: "West" },
  "45": { city: "Indore", state: "Madhya Pradesh", stateCode: "MP", days: 4, zone: "West" },
  "50": { city: "Hyderabad", state: "Telangana", stateCode: "TS", days: 4, zone: "South" },
  "56": { city: "Bengaluru", state: "Karnataka", stateCode: "KA", days: 4, zone: "South" },
  "60": { city: "Chennai", state: "Tamil Nadu", stateCode: "TN", days: 5, zone: "South" },
  "68": { city: "Kochi", state: "Kerala", stateCode: "KL", days: 5, zone: "South" },
  "70": { city: "Kolkata", state: "West Bengal", stateCode: "WB", days: 4, zone: "East" },
  "75": { city: "Bhubaneswar", state: "Odisha", stateCode: "OD", days: 5, zone: "East" },
  "78": { city: "Guwahati", state: "Assam", stateCode: "AS", days: 6, zone: "Remote" },
  "80": { city: "Patna", state: "Bihar", stateCode: "BR", days: 4, zone: "East" }
};
const BLOCKED_PIN_PREFIXES = ["000"];
function checkPinServiceability(pincode, orderValue, shippingRules, country = "India") {
  const raw = String(pincode || "").trim();
  const isIndia = !country || country.trim().toLowerCase() === "india";
  if (!isIndia) {
    const cleanIntl = raw.replace(/[^a-zA-Z0-9\s-]/g, "").trim().toUpperCase().slice(0, 12);
    if (cleanIntl.length < 3) {
      return {
        pincode: cleanIntl,
        country,
        pending: cleanIntl.length === 0,
        serviceable: false,
        city: "",
        state: "",
        stateCode: "EX",
        estimatedDays: 0,
        estimatedDateLabel: "",
        originalFare: 0,
        roundedFare: 0,
        shippingFee: 0,
        roundingSource: "international_zone_rule",
        codAvailable: false,
        codFee: 0,
        courierName: "DHL / Aramex Worldwide Express",
        dispatchSla: `Enter your ${country} postal code to check international delivery.`,
        message: cleanIntl.length === 0 ? `Enter your ${country} postal / ZIP code for worldwide dispatch rate.` : `Enter a valid ${country} postal / ZIP code (at least 3 characters).`
      };
    }
    const intlRate = Number(shippingRules?.internationalRate ?? 1490);
    const roundedFare = roundShippingFareUpTo10(intlRate);
    const eta = new Date(Date.now() + 10 * 864e5);
    const etaLabel = eta.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    return {
      pincode: cleanIntl,
      country,
      pending: false,
      serviceable: true,
      city: "",
      state: country,
      stateCode: "EX",
      estimatedDays: 10,
      estimatedDateLabel: etaLabel,
      originalFare: intlRate,
      roundedFare,
      shippingFee: roundedFare,
      roundingSource: "international_zone_rule",
      codAvailable: false,
      codFee: 0,
      courierName: "DHL / Aramex Worldwide Insured",
      dispatchSla: "Insured worldwide express dispatch within 24–48 hrs",
      message: `Worldwide insured shipping available to ${country} (${cleanIntl}) · ₹${roundedFare} · Est. by ${etaLabel} (Prepaid)`
    };
  }
  const clean = raw.replace(/\D/g, "").slice(0, 6);
  if (clean.length !== 6) {
    return {
      pincode: clean,
      country: "India",
      pending: clean.length === 0,
      serviceable: false,
      city: "",
      state: "",
      stateCode: "",
      estimatedDays: 0,
      estimatedDateLabel: "",
      originalFare: 0,
      roundedFare: 0,
      shippingFee: 0,
      roundingSource: "zone_rule",
      codAvailable: false,
      codFee: 0,
      courierName: "Shiprocket Priority",
      dispatchSla: "Enter any 6-digit Indian PIN code or switch Country for worldwide shipping",
      message: clean.length === 0 ? "Enter your 6-digit delivery PIN code (or choose Worldwide Country) to check delivery." : "Please enter all 6 digits of your Indian delivery PIN code."
    };
  }
  if (BLOCKED_PIN_PREFIXES.some((p) => clean.startsWith(p)) || clean.startsWith("0")) {
    return {
      pincode: clean,
      country: "India",
      pending: false,
      serviceable: false,
      city: "",
      state: "",
      stateCode: "",
      estimatedDays: 0,
      estimatedDateLabel: "",
      originalFare: 0,
      roundedFare: 0,
      shippingFee: 0,
      roundingSource: "zone_rule",
      codAvailable: false,
      codFee: 0,
      courierName: "Shiprocket",
      dispatchSla: "Unavailable",
      message: `PIN ${clean} is not a valid Indian PIN code (Indian PINs begin with 1–9).`
    };
  }
  const prefix = clean.slice(0, 2);
  const zoneInfo = PIN_ZONE_MAP[prefix] ?? {
    city: "",
    state: Number(clean[0]) <= 3 ? "North India" : Number(clean[0]) <= 6 ? "West / South India" : "East & North-East India",
    stateCode: Number(clean[0]) === 2 ? "UP" : "IN",
    days: Number(clean[0]) >= 7 ? 5 : 4,
    zone: Number(clean[0]) >= 7 ? "East" : "West"
  };
  const eta = new Date(Date.now() + (zoneInfo.days + 1) * 864e5);
  const etaLabel = eta.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const qualifiesFree = orderValue > 0 && orderValue >= shippingRules.freeShippingThreshold;
  const originalFare = zoneInfo.zone === "North" ? shippingRules.northZoneRate : zoneInfo.zone === "Remote" ? shippingRules.remoteZoneRate : shippingRules.restOfIndiaRate;
  const roundedFare = roundShippingFareUpTo10(originalFare);
  const shippingFee = qualifiesFree ? 0 : roundedFare;
  const codAvailable = (orderValue === 0 || orderValue <= shippingRules.codMaxOrderValue) && zoneInfo.zone !== "Remote";
  const locationLabel = [zoneInfo.city, zoneInfo.state].filter(Boolean).join(", ");
  return {
    pincode: clean,
    country: "India",
    pending: false,
    serviceable: true,
    city: zoneInfo.city,
    state: zoneInfo.state,
    stateCode: zoneInfo.stateCode,
    estimatedDays: zoneInfo.days,
    estimatedDateLabel: etaLabel,
    originalFare,
    roundedFare,
    shippingFee,
    roundingSource: "zone_rule",
    codAvailable,
    codFee: codAvailable ? shippingRules.codCharge : 0,
    courierName: orderValue >= 1e4 ? "BlueDart Air (Shiprocket Insured)" : "Delhivery Express (Shiprocket)",
    dispatchSla: "Insured pan-India dispatch within 24–48 hrs after quality check",
    message: qualifiesFree ? `Free insured shipping unlocked to ${locationLabel || `PIN ${clean}`}. Est. delivery by ${etaLabel}.` : `Serviceable to ${locationLabel || `PIN ${clean}`} · Shipping ₹${roundedFare} · Est. delivery by ${etaLabel}`
  };
}
function calculateGstBreakdown(taxableAmount, customerStateCode, taxPercent = 3) {
  const cleanCode = customerStateCode.trim().toUpperCase();
  const isIntraState = cleanCode === "UP" || cleanCode === "09" || cleanCode.includes("UTTAR PRADESH");
  const taxRate = taxPercent / 100;
  const baseValue = Math.round(taxableAmount / (1 + taxRate));
  const totalTax = taxableAmount - baseValue;
  return {
    isIntraState,
    baseValue,
    totalTax,
    cgst: isIntraState ? Math.floor(totalTax / 2) : 0,
    sgst: isIntraState ? totalTax - Math.floor(totalTax / 2) : 0,
    igst: isIntraState ? 0 : totalTax,
    taxPercent
  };
}
async function requestApi(path, init) {
  try {
    const headers = {
      "Content-Type": "application/json",
      ...init?.headers
    };
    if (inMemoryAuthToken) {
      headers["Authorization"] = `Bearer ${inMemoryAuthToken}`;
    }
    const res = await fetch(`${V1_PREFIX}${path}`, {
      credentials: "include",
      ...init,
      headers
    });
    const contentType = res.headers.get("content-type") || "";
    const json = contentType.includes("application/json") ? await res.json() : null;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        message: json?.message || `Request failed (${res.status})`,
        raw: json
      };
    }
    return {
      ok: true,
      status: res.status,
      data: json && "data" in json ? json.data : json,
      duplicate: Boolean(json?.duplicate),
      raw: json
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      message: err instanceof Error ? err.message : "Network connection error"
    };
  }
}
const apiClient = {
  // Health & Bootstrap
  fetchHealth: () => requestApi("/health"),
  fetchBootstrap: () => requestApi("/bootstrap"),
  // Auth & OTP & Admin 2FA
  getAuthConfig: () => requestApi("/auth/config"),
  sendOtp: (payload) => requestApi(
    "/auth/otp/send",
    { method: "POST", body: JSON.stringify(payload) }
  ),
  verifyOtp: (payload) => requestApi("/auth/otp/verify", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  googleSignIn: (payload) => requestApi("/auth/google", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  loginCustomer: (payload) => requestApi("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  signupCustomer: (payload) => requestApi("/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  syncHostinger: () => requestApi(
    "/admin/hostinger-sync",
    { method: "POST" }
  ),
  getMe: () => requestApi("/auth/me"),
  logout: () => requestApi("/auth/logout", { method: "POST" }),
  logoutAll: () => requestApi("/auth/logout-all", { method: "POST" }),
  // Admin Login / Bootstrap / 2FA
  getAdminAuthStatus: () => requestApi("/auth/admin/status"),
  bootstrapAdmin: (payload) => requestApi("/auth/admin/bootstrap", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  loginAdminCredentials: (payload) => requestApi("/auth/admin/login", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  verifyAdmin2fa: (payload) => requestApi("/auth/admin/verify-2fa", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  // Products, Categories, Inventory & Media Upload
  fetchCategories: () => requestApi("/categories"),
  saveCategories: (categories) => requestApi("/categories", { method: "PUT", body: JSON.stringify(categories) }),
  fetchProducts: (query) => requestApi(`/products${query ? `?${query}` : ""}`),
  createProduct: (product) => requestApi("/products", { method: "POST", body: JSON.stringify(product) }),
  updateProduct: (id, product) => requestApi(`/products/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(product) }),
  deleteProduct: (id) => requestApi(`/products/${encodeURIComponent(id)}`, { method: "DELETE" }),
  fetchInventoryLedger: () => requestApi("/inventory-ledger"),
  uploadStudioMedia: (filename, dataUrl) => requestApi("/media/upload", {
    method: "POST",
    body: JSON.stringify({ filename, dataUrl })
  }),
  updateProduct3DStatus: (productId, payload) => requestApi(`/products/${encodeURIComponent(productId)}/3d/status`, {
    method: "PUT",
    body: JSON.stringify(payload)
  }),
  // Coupons & Admin-Controlled Promotional Coupon Pop-up
  fetchCoupons: () => requestApi("/coupons"),
  validateCoupon: (payload) => requestApi("/coupons/validate", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  saveCoupon: (coupon) => requestApi("/coupons", { method: "POST", body: JSON.stringify(coupon) }),
  updateCoupon: (code, coupon) => requestApi(`/coupons/${encodeURIComponent(code)}`, { method: "PUT", body: JSON.stringify(coupon) }),
  deleteCoupon: (code) => requestApi(`/coupons/${encodeURIComponent(code)}`, { method: "DELETE" }),
  getPromotionalPopup: (admin = false) => requestApi(`/promotional-popup${admin ? "?admin=1" : ""}`),
  savePromotionalPopup: (cfg) => requestApi("/promotional-popup", { method: "PUT", body: JSON.stringify(cfg) }),
  // Settings & PIN Serviceability
  saveSettings: (payload) => requestApi("/settings", { method: "PUT", body: JSON.stringify(payload) }),
  checkPincode: (pin, orderValue = 0, cod = false, country = "India") => requestApi(
    `/settings/pincode/${encodeURIComponent(pin)}?orderValue=${encodeURIComponent(String(orderValue))}&cod=${cod ? "1" : "0"}&country=${encodeURIComponent(country || "India")}`
  ),
  // Orders, Checkout, GST Invoice PDF, PayU & Shiprocket
  fetchOrders: () => requestApi("/orders"),
  createOrder: (payload) => requestApi("/orders", { method: "POST", body: JSON.stringify(payload) }),
  cancelOrder: (orderId, reason, orderKey) => requestApi(`/orders/${encodeURIComponent(orderId)}/cancel`, {
    method: "POST",
    headers: orderKey ? { "x-order-key": orderKey } : void 0,
    body: JSON.stringify({ reason })
  }),
  retryPayment: (orderId, method, orderKey) => requestApi(`/orders/${encodeURIComponent(orderId)}/retry-payment`, {
    method: "POST",
    headers: orderKey ? { "x-order-key": orderKey } : void 0,
    body: JSON.stringify({ method })
  }),
  updateOrderStatus: (orderId, payload) => requestApi(`/orders/${encodeURIComponent(orderId)}/status`, { method: "PUT", body: JSON.stringify(payload) }),
  updateOrderAddress: (orderId, addr, orderKey) => requestApi(`/orders/${encodeURIComponent(orderId)}/address`, {
    method: "PUT",
    headers: orderKey ? { "x-order-key": orderKey } : void 0,
    body: JSON.stringify(addr)
  }),
  rescheduleOrderDelivery: (orderId, dateLabel, orderKey) => requestApi(`/orders/${encodeURIComponent(orderId)}/reschedule`, {
    method: "PUT",
    headers: orderKey ? { "x-order-key": orderKey } : void 0,
    body: JSON.stringify({ dateLabel })
  }),
  submitOrderReturn: (orderId, req, orderKey) => requestApi(`/orders/${encodeURIComponent(orderId)}/return`, {
    method: "POST",
    headers: orderKey ? { "x-order-key": orderKey } : void 0,
    body: JSON.stringify(req)
  }),
  addOrderEmailLog: (orderId, channel, subject) => requestApi(`/orders/${encodeURIComponent(orderId)}/email-logs`, { method: "POST", body: JSON.stringify({ channel, subject }) }),
  createShiprocketShipment: (orderId, payload) => requestApi(`/orders/${encodeURIComponent(orderId)}/shiprocket/create`, { method: "POST", body: JSON.stringify(payload || {}) }),
  initiatePayU: (payload, orderKey) => requestApi("/payments/payu/initiate", {
    method: "POST",
    headers: orderKey ? { "x-order-key": orderKey } : void 0,
    body: JSON.stringify(payload)
  }),
  getOrderInvoiceUrl: (orderId, orderKey) => `${V1_PREFIX}/orders/${encodeURIComponent(orderId)}/invoice${orderKey ? `?orderKey=${encodeURIComponent(orderKey)}` : ""}`,
  downloadOrderInvoicePdf: async (orderId, orderKey) => {
    try {
      const headers = {};
      if (inMemoryAuthToken) headers["Authorization"] = `Bearer ${inMemoryAuthToken}`;
      if (orderKey) headers["x-order-key"] = orderKey;
      const resp = await fetch(`${V1_PREFIX}/orders/${encodeURIComponent(orderId)}/invoice`, {
        credentials: "include",
        headers
      });
      if (!resp.ok) {
        return { ok: false, message: "Unable to generate PDF invoice for this order." };
      }
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const safeFile = orderId.replace(/[^a-zA-Z0-9_-]/g, "");
      a.href = url;
      a.download = `Tax-Invoice-${safeFile}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err instanceof Error ? err.message : "PDF download failed." };
    }
  },
  processRefund: (orderId, amount, type, idempotencyKey) => requestApi("/payments/refund", {
    method: "POST",
    body: JSON.stringify({ orderId, amount, type, ...(idempotencyKey ? { idempotencyKey } : {}) })
  }),
  // Reviews, Consultations, PoD & Support
  submitReview: (rev) => requestApi("/reviews", { method: "POST", body: JSON.stringify(rev) }),
  moderateReview: (id, payload) => requestApi(`/reviews/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(payload) }),
  voteReviewHelpful: (id) => requestApi(`/reviews/${encodeURIComponent(id)}/helpful`, { method: "PUT" }),
  reportReview: (id, reason) => requestApi(`/reviews/${encodeURIComponent(id)}/report`, {
    method: "POST",
    body: JSON.stringify({ reason })
  }),
  createConsultation: (payload) => requestApi("/consultations", { method: "POST", body: JSON.stringify(payload) }),
  updateConsultationStatus: (id, payload) => requestApi(`/consultations/${encodeURIComponent(id)}/status`, { method: "PUT", body: JSON.stringify(payload) }),
  saveConsultationConfig: (payload) => requestApi("/consultations/config", { method: "PUT", body: JSON.stringify(payload) }),
  createProductOnDemand: (payload) => requestApi("/product-on-demand", { method: "POST", body: JSON.stringify(payload) }),
  quoteProductOnDemand: (id, payload) => requestApi(`/product-on-demand/${encodeURIComponent(id)}/quote`, { method: "POST", body: JSON.stringify(payload) }),
  decidePodQuote: (id, payload) => requestApi(`/product-on-demand/${encodeURIComponent(id)}/decision`, {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  createSupportTicket: (payload) => requestApi("/support", { method: "POST", body: JSON.stringify(payload) }),
  replySupportTicket: (id, message, sender) => requestApi(`/support/${encodeURIComponent(id)}/reply`, { method: "POST", body: JSON.stringify({ message, sender }) }),
  updateSupportTicketStatus: (id, ticketStatus) => requestApi(`/support/${encodeURIComponent(id)}/status`, { method: "PUT", body: JSON.stringify({ ticketStatus }) }),
  submitContactForm: (payload) => requestApi("/contact", { method: "POST", body: JSON.stringify(payload) }),
  updateContactStatus: (id, status) => requestApi(`/contact/${encodeURIComponent(id)}/status`, { method: "PUT", body: JSON.stringify({ status }) }),
  subscribeNewsletter: (payload) => requestApi("/newsletter", { method: "POST", body: JSON.stringify(payload) }),
  unsubscribeNewsletter: (email) => requestApi("/newsletter/unsubscribe", { method: "POST", body: JSON.stringify({ email }) }),
  publishArticle: (article) => requestApi("/articles", { method: "POST", body: JSON.stringify(article) }),
  deleteArticle: (id) => requestApi(`/articles/${encodeURIComponent(id)}`, { method: "DELETE" }),
  // Sales Management (In-house & Outsourced Partner Sales)
  fetchInHouseSales: () => requestApi("/admin/sales/in-house"),
  saveInHouseSale: (sale) => requestApi("/admin/sales/in-house", { method: "POST", body: JSON.stringify(sale) }),
  deleteInHouseSale: (id) => requestApi(`/admin/sales/in-house/${encodeURIComponent(id)}`, { method: "DELETE" }),
  fetchSalesPartners: () => requestApi("/admin/sales/partners"),
  saveSalesPartner: (partner) => requestApi("/admin/sales/partners", { method: "POST", body: JSON.stringify(partner) }),
  deleteSalesPartner: (id) => requestApi(`/admin/sales/partners/${encodeURIComponent(id)}`, { method: "DELETE" }),
  fetchOutsourcedSales: () => requestApi("/admin/sales/outsourced"),
  saveOutsourcedSale: (sale) => requestApi("/admin/sales/outsourced", { method: "POST", body: JSON.stringify(sale) }),
  updateOutsourcedSale: (id, sale) => requestApi(`/admin/sales/outsourced/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(sale) }),
  deleteOutsourcedSale: (id) => requestApi(`/admin/sales/outsourced/${encodeURIComponent(id)}`, { method: "DELETE" }),
  fetchPartnerPayouts: () => requestApi("/admin/sales/payouts"),
  createPartnerPayout: (payload) => requestApi("/admin/sales/payouts", { method: "POST", body: JSON.stringify(payload) }),
  updateUserRole: (id, role) => requestApi(`/users/${encodeURIComponent(id)}/role`, { method: "PUT", body: JSON.stringify({ role }) }),
  fetchAdminAnalytics: (range, from, to) => {
    const params = new URLSearchParams({ range });
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    return requestApi(`/admin/analytics?${params.toString()}`);
  },
  fetchBackupJson: () => requestApi("/admin/backup"),
  restoreBackupJson: (payload) => requestApi("/admin/restore", { method: "POST", body: JSON.stringify(payload) }),
  // Kundali Maker Leads & Chart Export
  recordKundaliLead: (lead) => requestApi("/kundali/leads", { method: "POST", body: JSON.stringify(lead) }),
  fetchKundaliLeads: (limit = 200) => requestApi(`/kundali/leads?limit=${limit}`),
  downloadKundaliLeadPdf: async (leadId, filename = "Kundali.pdf") => {
    try {
      const token = inMemoryAuthToken || "";
      const res = await fetch(`${V1_PREFIX}/kundali/leads/${encodeURIComponent(leadId)}/pdf`, {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!res.ok) return false;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return true;
    } catch {
      return false;
    }
  }
};
export {
  apiClient,
  calculateGstBreakdown,
  checkPinServiceability,
  getInMemoryAuthToken,
  roundShippingFareUpTo10,
  setInMemoryAuthToken
};
