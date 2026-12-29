import { isRealEnvValue } from "./env.js";
function roundShiprocketFareUpTo10(rawFare) {
  if (!Number.isFinite(rawFare) || rawFare <= 0) return 0;
  const normalized = Math.round(rawFare * 100) / 100;
  return Math.ceil(normalized / 10) * 10;
}
const PIN_CATALOG = {
  "251001": { city: "Muzaffarnagar", state: "Uttar Pradesh", stateCode: "09", days: 2, cod: true },
  "110001": { city: "New Delhi", state: "Delhi", stateCode: "07", days: 3, cod: true },
  "201301": { city: "Noida", state: "Uttar Pradesh", stateCode: "09", days: 2, cod: true },
  "400001": { city: "Mumbai", state: "Maharashtra", stateCode: "27", days: 4, cod: true },
  "560001": { city: "Bengaluru", state: "Karnataka", stateCode: "29", days: 4, cod: true },
  "600001": { city: "Chennai", state: "Tamil Nadu", stateCode: "33", days: 5, cod: true },
  "700001": { city: "Kolkata", state: "West Bengal", stateCode: "19", days: 4, cod: true },
  "302001": { city: "Jaipur", state: "Rajasthan", stateCode: "08", days: 3, cod: true },
  "380001": { city: "Ahmedabad", state: "Gujarat", stateCode: "24", days: 4, cod: true },
  "500001": { city: "Hyderabad", state: "Telangana", stateCode: "36", days: 4, cod: true }
};
const STATE_BY_PREFIX = {
  "1": { state: "Delhi / Haryana / Punjab", stateCode: "07", zone: "north", days: 3 },
  "2": { state: "Uttar Pradesh / Uttarakhand", stateCode: "09", zone: "north", days: 3 },
  "3": { state: "Rajasthan / Gujarat", stateCode: "08", zone: "rest", days: 4 },
  "4": { state: "Maharashtra / MP", stateCode: "27", zone: "rest", days: 4 },
  "5": { state: "Karnataka / Telangana / AP", stateCode: "29", zone: "rest", days: 4 },
  "6": { state: "Tamil Nadu / Kerala", stateCode: "33", zone: "rest", days: 5 },
  "7": { state: "West Bengal / Odisha / North-East", stateCode: "19", zone: "remote", days: 6 },
  "8": { state: "Bihar / Jharkhand", stateCode: "10", zone: "rest", days: 4 },
  "9": { state: "Special Postal / Remote Sector", stateCode: "01", zone: "remote", days: 6 }
};
const PIN_PREFIX_ZONE = {
  "11": { city: "New Delhi", state: "Delhi", stateCode: "07", zone: "north", days: 3 },
  "12": { city: "Gurugram", state: "Haryana", stateCode: "06", zone: "north", days: 3 },
  "13": { city: "Chandigarh", state: "Chandigarh", stateCode: "04", zone: "north", days: 3 },
  "14": { city: "Ludhiana", state: "Punjab", stateCode: "03", zone: "north", days: 3 },
  "20": { city: "Noida", state: "Uttar Pradesh", stateCode: "09", zone: "north", days: 2 },
  "22": { city: "Lucknow", state: "Uttar Pradesh", stateCode: "09", zone: "north", days: 3 },
  "24": { city: "Dehradun", state: "Uttarakhand", stateCode: "05", zone: "north", days: 3 },
  "25": { city: "Muzaffarnagar", state: "Uttar Pradesh", stateCode: "09", zone: "north", days: 3 },
  "30": { city: "Jaipur", state: "Rajasthan", stateCode: "08", zone: "rest", days: 3 },
  "38": { city: "Ahmedabad", state: "Gujarat", stateCode: "24", zone: "rest", days: 4 },
  "40": { city: "Mumbai", state: "Maharashtra", stateCode: "27", zone: "rest", days: 4 },
  "41": { city: "Pune", state: "Maharashtra", stateCode: "27", zone: "rest", days: 4 },
  "44": { city: "Nagpur", state: "Maharashtra", stateCode: "27", zone: "rest", days: 4 },
  "45": { city: "Indore", state: "Madhya Pradesh", stateCode: "23", zone: "rest", days: 4 },
  "50": { city: "Hyderabad", state: "Telangana", stateCode: "36", zone: "rest", days: 4 },
  "56": { city: "Bengaluru", state: "Karnataka", stateCode: "29", zone: "rest", days: 4 },
  "60": { city: "Chennai", state: "Tamil Nadu", stateCode: "33", zone: "rest", days: 5 },
  "68": { city: "Kochi", state: "Kerala", stateCode: "32", zone: "rest", days: 5 },
  "70": { city: "Kolkata", state: "West Bengal", stateCode: "19", zone: "remote", days: 4 },
  "75": { city: "Bhubaneswar", state: "Odisha", stateCode: "21", zone: "remote", days: 5 },
  "78": { city: "Guwahati", state: "Assam", stateCode: "18", zone: "remote", days: 6 },
  "80": { city: "Patna", state: "Bihar", stateCode: "10", zone: "rest", days: 4 }
};
const BLOCKED_PIN_PREFIXES = ["000"];
let cachedShiprocketToken = null;
const rateCache = /* @__PURE__ */ new Map();
function hasShiprocketCredentials() {
  return Boolean(
    isRealEnvValue(process.env.SHIPROCKET_EMAIL) && isRealEnvValue(process.env.SHIPROCKET_PASSWORD) && isRealEnvValue(process.env.SHIPROCKET_PICKUP_POSTCODE)
  );
}
async function getShiprocketToken() {
  const email = process.env.SHIPROCKET_EMAIL?.trim() || "";
  const password = process.env.SHIPROCKET_PASSWORD?.trim() || "";
  if (!isRealEnvValue(email) || !isRealEnvValue(password)) return null;
  if (cachedShiprocketToken && cachedShiprocketToken.expiresAt > Date.now()) {
    return cachedShiprocketToken.token;
  }
  const resp = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      password
    }),
    signal: AbortSignal.timeout(4e3)
  });
  if (!resp.ok) return null;
  const data = await resp.json();
  if (!data.token) return null;
  cachedShiprocketToken = { token: data.token, expiresAt: Date.now() + 8 * 60 * 60 * 1e3 };
  return data.token;
}
async function fetchLiveShiprocketRate(pincode, cod) {
  if (!hasShiprocketCredentials()) {
    return { status: "unconfigured" };
  }
  const cacheKey = `${pincode}:${cod ? 1 : 0}`;
  const cached = rateCache.get(cacheKey);
  if (cached && Date.now() - cached.fetchedAt < 6 * 60 * 60 * 1e3) {
    return { status: "ok", payload: cached.payload };
  }
  try {
    const token = await getShiprocketToken();
    if (!token) {
      return { status: "api_error", message: "Unable to authenticate with Shiprocket shipping API." };
    }
    const pickup = encodeURIComponent(process.env.SHIPROCKET_PICKUP_POSTCODE.trim());
    const delivery = encodeURIComponent(pincode);
    const weight = encodeURIComponent(process.env.SHIPROCKET_DEFAULT_WEIGHT_KG || "0.5");
    const url = `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?pickup_postcode=${pickup}&delivery_postcode=${delivery}&weight=${weight}&cod=${cod ? 1 : 0}`;
    const resp = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(4e3)
    });
    if (!resp.ok) {
      return { status: "api_error", message: `Shiprocket rate service returned HTTP ${resp.status}.` };
    }
    const json = await resp.json();
    const companies = json.data?.available_courier_companies || [];
    if (companies.length === 0) {
      return { status: "not_serviceable", message: `PIN ${pincode} is currently unserviceable via Shiprocket.` };
    }
    const sorted = [...companies].sort(
      (a, b) => Number(a.rate ?? a.freight_charge ?? 9999) - Number(b.rate ?? b.freight_charge ?? 9999)
    );
    const best = sorted[0];
    const freight = Number(best.rate ?? best.freight_charge ?? 0);
    if (!Number.isFinite(freight) || freight <= 0) {
      return { status: "api_error", message: "Shiprocket returned an invalid shipping rate for this PIN." };
    }
    const payload = {
      freight,
      courier: best.courier_name || "Shiprocket Courier",
      days: Number(best.estimated_delivery_days || 4),
      cod: Number(best.cod ?? 1) === 1
    };
    rateCache.set(cacheKey, { fetchedAt: Date.now(), payload });
    return { status: "ok", payload };
  } catch (err) {
    return {
      status: "api_error",
      message: err instanceof Error ? err.message : "Unable to reach Shiprocket shipping API right now."
    };
  }
}
async function lookupPinServiceabilityServer(rawPin, rules, orderValue = 0, codRequested = false, country = "India") {
  const cleanCountry = String(country || "India").trim() || "India";
  const isIndia = cleanCountry.toLowerCase() === "india";
  if (!isIndia) {
    const cleanIntl = String(rawPin || "").replace(/[^a-zA-Z0-9\s-]/g, "").trim().toUpperCase().slice(0, 12);
    if (cleanIntl.length < 3) {
      return {
        pincode: cleanIntl,
        country: cleanCountry,
        serviceable: false,
        shiprocketConfigured: false,
        shiprocketLive: false,
        apiError: false,
        city: cleanCountry,
        state: cleanCountry,
        stateCode: "EX",
        estimatedDays: 0,
        estimatedDateLabel: "Not available",
        originalFare: 0,
        roundedFare: 0,
        shippingFee: 0,
        roundingSource: "international_zone_rule",
        codAvailable: false,
        codFee: rules.codCharge,
        courierName: "DHL / Aramex Worldwide",
        dispatchSla: `Enter your ${cleanCountry} postal code (at least 3 characters).`,
        message: `Please enter a valid postal / ZIP code for ${cleanCountry}.`
      };
    }
    const intlRate = Number(rules?.internationalRate ?? 1490);
    const roundedFare = roundShiprocketFareUpTo10(intlRate);
    const days = 10;
    const eta = new Date(Date.now() + days * 864e5);
    const estimatedDateLabel = eta.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short"
    });
    return {
      pincode: cleanIntl,
      country: cleanCountry,
      serviceable: true,
      shiprocketConfigured: false,
      shiprocketLive: false,
      apiError: false,
      city: cleanCountry,
      state: cleanCountry,
      stateCode: "EX",
      estimatedDays: days,
      estimatedDateLabel,
      originalFare: intlRate,
      roundedFare,
      shippingFee: roundedFare,
      roundingSource: "international_zone_rule",
      codAvailable: false,
      codFee: rules.codCharge,
      courierName: "DHL / Aramex Worldwide Insured",
      dispatchSla: "Insured worldwide express dispatch within 24–48 hours",
      message: `Worldwide insured delivery to ${cleanCountry} (${cleanIntl}). Shipping ₹${roundedFare}. Est. by ${estimatedDateLabel}.`
    };
  }
  const clean = String(rawPin || "").replace(/\D/g, "").slice(0, 6);
  const shiprocketConfigured = hasShiprocketCredentials();
  if (clean.length !== 6 || BLOCKED_PIN_PREFIXES.some((p) => clean.startsWith(p))) {
    return {
      pincode: clean,
      country: "India",
      serviceable: false,
      shiprocketConfigured,
      shiprocketLive: false,
      apiError: false,
      city: "Unserviceable PIN",
      state: "N/A",
      stateCode: "00",
      estimatedDays: 0,
      estimatedDateLabel: "Not available",
      originalFare: 0,
      roundedFare: 0,
      shippingFee: 0,
      roundingSource: "zone_rule",
      codAvailable: false,
      codFee: rules.codCharge,
      courierName: "Unavailable",
      dispatchSla: "Delivery is currently unavailable to this PIN.",
      message: "Please enter a valid 6-digit Indian PIN code."
    };
  }
  const catalog = PIN_CATALOG[clean];
  const zoneInfo = PIN_PREFIX_ZONE[clean.slice(0, 2)] ?? STATE_BY_PREFIX[clean[0]] ?? { city: "India", state: "India", stateCode: "07", zone: "rest", days: 4 };
  const city = catalog?.city ?? zoneInfo.city ?? `PIN ${clean} Region`;
  const state = catalog?.state ?? zoneInfo.state;
  const stateCode = catalog?.stateCode ?? zoneInfo.stateCode;
  const liveResult = await fetchLiveShiprocketRate(clean, codRequested);
  if (liveResult.status === "api_error") {
    return {
      pincode: clean,
      serviceable: false,
      shiprocketConfigured: true,
      shiprocketLive: false,
      apiError: true,
      city,
      state,
      stateCode,
      estimatedDays: 0,
      estimatedDateLabel: "Unavailable",
      originalFare: 0,
      roundedFare: 0,
      shippingFee: 0,
      roundingSource: "shiprocket_error",
      codAvailable: false,
      codFee: rules.codCharge,
      courierName: "Shiprocket Unavailable",
      dispatchSla: "Live Shiprocket rate check failed.",
      message: "Unable to fetch live Shiprocket shipping rate right now. Please retry shortly."
    };
  }
  if (liveResult.status === "not_serviceable") {
    return {
      pincode: clean,
      serviceable: false,
      shiprocketConfigured: true,
      shiprocketLive: true,
      apiError: false,
      city,
      state,
      stateCode,
      estimatedDays: 0,
      estimatedDateLabel: "Not serviceable",
      originalFare: 0,
      roundedFare: 0,
      shippingFee: 0,
      roundingSource: "shiprocket_not_serviceable",
      codAvailable: false,
      codFee: rules.codCharge,
      courierName: "Unavailable via Shiprocket",
      dispatchSla: "Delivery is currently unavailable to this PIN via Shiprocket.",
      message: liveResult.message || `PIN ${clean} is currently unserviceable via Shiprocket.`
    };
  }
  const liveQuote = liveResult.status === "ok" ? liveResult.payload : null;
  const originalFare = liveQuote ? liveQuote.freight : zoneInfo.zone === "north" ? rules.northZoneRate : zoneInfo.zone === "remote" ? rules.remoteZoneRate : rules.restOfIndiaRate;
  const roundedFare = roundShiprocketFareUpTo10(originalFare);
  const qualifiesFreeShipping = orderValue >= rules.freeShippingThreshold && orderValue > 0;
  const effectiveShippingFee = qualifiesFreeShipping ? 0 : roundedFare;
  const days = liveQuote?.days || catalog?.days || zoneInfo.days;
  const eta = new Date(Date.now() + days * 864e5);
  const estimatedDateLabel = eta.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
  const codAllowedByValue = orderValue === 0 || orderValue <= rules.codMaxOrderValue;
  const codAvailable = (liveQuote ? liveQuote.cod : catalog?.cod ?? zoneInfo.zone !== "remote") && codAllowedByValue;
  const courierName = liveQuote ? liveQuote.courier : "Standard Studio Dispatch";
  return {
    pincode: clean,
    serviceable: true,
    shiprocketConfigured,
    shiprocketLive: Boolean(liveQuote),
    apiError: false,
    city,
    state,
    stateCode,
    estimatedDays: days,
    estimatedDateLabel,
    originalFare,
    roundedFare,
    shippingFee: effectiveShippingFee,
    roundingSource: liveQuote ? "shiprocket" : "configured_zone_rule",
    codAvailable,
    codFee: rules.codCharge,
    courierName,
    dispatchSla: "Dispatched from Muzaffarnagar HQ within 24–48 hours",
    message: qualifiesFreeShipping ? `Free insured shipping unlocked to ${city}, ${state}. Est. delivery by ${estimatedDateLabel}.` : `Serviceable via ${courierName} to ${city}, ${state}. Shipping ₹${roundedFare}. Est. by ${estimatedDateLabel}.`
  };
}
async function createLiveShiprocketOrder(order) {
  if (!hasShiprocketCredentials()) {
    return { ok: false, message: "Shiprocket credentials are not configured." };
  }
  try {
    const token = await getShiprocketToken();
    if (!token) {
      return { ok: false, message: "Unable to authenticate with Shiprocket API." };
    }
    const cleanPhone = String(order.customerPhone || "").replace(/\D/g, "").slice(-10) || "9999999999";
    const [firstName, ...restName] = String(order.customerName || "Customer").trim().split(/\s+/);
    const lastName = restName.join(" ") || "Patron";
    const payload = {
      order_id: order.id.replace("#", ""),
      order_date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 16).replace("T", " "),
      pickup_location: process.env.SHIPROCKET_PICKUP_LOCATION?.trim() || "Home",
      billing_customer_name: firstName,
      billing_last_name: lastName,
      billing_address: order.billingAddressText || order.shippingAddressText,
      billing_city: order.destination.split(",")[0]?.trim() || "New Delhi",
      billing_pincode: order.pincode,
      billing_state: order.destination.split(",")[1]?.trim() || "Delhi",
      billing_country: order.country || "India",
      billing_email: order.customerEmail,
      billing_phone: cleanPhone,
      shipping_is_billing: true,
      order_items: order.items.map((item) => ({
        name: `${item.name} (${item.variantLabel})`.slice(0, 120),
        sku: item.sku,
        units: item.quantity,
        selling_price: item.unitPrice
      })),
      payment_method: order.paymentMethod === "COD" ? "COD" : "Prepaid",
      sub_total: order.amount,
      length: 14,
      breadth: 10,
      height: 6,
      weight: Number(process.env.SHIPROCKET_DEFAULT_WEIGHT_KG || "0.5") || 0.5
    };
    const createResp = await fetch("https://apiv2.shiprocket.in/v1/external/orders/create/adhoc", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8e3)
    });
    const createJson = await createResp.json().catch(() => ({}));
    if (!createResp.ok || !createJson.shipment_id) {
      return { ok: false, message: createJson.message || `Shiprocket order creation failed (HTTP ${createResp.status}).` };
    }
    let awb = createJson.awb_code || "";
    let courierName = createJson.courier_name || "";
    if (!awb) {
      const awbResp = await fetch("https://apiv2.shiprocket.in/v1/external/courier/assign/awb", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ shipment_id: createJson.shipment_id }),
        signal: AbortSignal.timeout(6e3)
      });
      if (awbResp.ok) {
        const awbJson = await awbResp.json().catch(() => ({}));
        awb = awbJson.response?.data?.awb_code || "";
        courierName = awbJson.response?.data?.courier_name || courierName;
      }
    }
    return {
      ok: true,
      shipmentId: createJson.shipment_id,
      awb: awb || `SR-SHP-${createJson.shipment_id}`,
      courierName: courierName || order.courierName
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Shiprocket network failure." };
  }
}
export {
  createLiveShiprocketOrder,
  hasShiprocketCredentials,
  lookupPinServiceabilityServer,
  roundShiprocketFareUpTo10
};
