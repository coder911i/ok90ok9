const GA4_ID_RE = /^G-[A-Z0-9]{6,16}$/;
let activeMeasurementId = "";
let ga4EnabledFlag = true;
function sanitizeGa4MeasurementId(raw) {
  const clean = String(raw || "").trim().toUpperCase();
  return GA4_ID_RE.test(clean) ? clean : "";
}
function getOrCreateSessionId() {
  if (typeof window === "undefined") return "ssr";
  try {
    const existing = window.sessionStorage.getItem("als_ga4_sid");
    if (existing && /^[a-zA-Z0-9_-]{8,48}$/.test(existing)) return existing;
    const next = `sid-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem("als_ga4_sid", next);
    return next;
  } catch {
    return "ephemeral";
  }
}
function initGa4Tag(measurementId, enabled = true) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return { active: false, measurementId: "" };
  }
  const envFallback = import.meta.env?.VITE_GA4_MEASUREMENT_ID;
  const resolvedId = sanitizeGa4MeasurementId(measurementId) || sanitizeGa4MeasurementId(envFallback);
  ga4EnabledFlag = enabled;
  const w = window;
  if (activeMeasurementId && activeMeasurementId !== resolvedId) {
    w[`ga-disable-${activeMeasurementId}`] = true;
  }
  if (!resolvedId || !enabled) {
    if (resolvedId) {
      w[`ga-disable-${resolvedId}`] = true;
    }
    activeMeasurementId = resolvedId;
    return { active: false, measurementId: resolvedId };
  }
  w[`ga-disable-${resolvedId}`] = false;
  if (!Array.isArray(w.dataLayer)) {
    w.dataLayer = [];
  }
  if (typeof w.gtag !== "function") {
    w.gtag = function gtag(...args) {
      w.dataLayer?.push(args);
    };
    w.gtag("js", /* @__PURE__ */ new Date());
  }
  const scriptId = "als-ga4-gtag-script";
  const expectedSrc = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(resolvedId)}`;
  let scriptEl = document.getElementById(scriptId);
  if (!scriptEl || scriptEl.src !== expectedSrc) {
    if (scriptEl) scriptEl.remove();
    scriptEl = document.createElement("script");
    scriptEl.id = scriptId;
    scriptEl.async = true;
    scriptEl.src = expectedSrc;
    document.head.appendChild(scriptEl);
  }
  if (activeMeasurementId !== resolvedId) {
    w.gtag("config", resolvedId, {
      send_page_view: false,
      anonymize_ip: true
    });
    activeMeasurementId = resolvedId;
  }
  return { active: true, measurementId: resolvedId };
}
function trackAnalyticsEvent(name, params = {}) {
  if (typeof window === "undefined") return;
  const w = window;
  const cleanParams = { ...params };
  if (ga4EnabledFlag && activeMeasurementId) {
    if (typeof w.gtag === "function") {
      w.gtag("event", name, cleanParams);
    } else if (Array.isArray(w.dataLayer)) {
      w.dataLayer.push({ event: name, ...cleanParams, timestamp: (/* @__PURE__ */ new Date()).toISOString() });
    }
  }
  const pagePath = typeof params.page_path === "string" && params.page_path ? params.page_path : window.location.hash.replace(/^#/, "") || "/home";
  const value = typeof params.value === "number" && Number.isFinite(params.value) ? params.value : 0;
  try {
    void fetch("/api/v1/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        eventName: name,
        pagePath: String(pagePath).slice(0, 120),
        sessionId: getOrCreateSessionId(),
        value,
        measurementId: activeMeasurementId,
        params: cleanParams
      })
    }).catch(() => void 0);
  } catch {
  }
}
const NOINDEX_PREFIXES = [
  "admin-",
  "auth",
  "cart",
  "orders",
  "profile",
  "wishlist",
  "payment-status"
];
function upsertMeta(attr, key, content) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}
function applySeoHead(meta, schemas) {
  if (typeof document === "undefined") return;
  const cleanPath = meta.canonicalPath.replace(/^\/+/, "");
  const shouldNoindex = Boolean(meta.noindex) || NOINDEX_PREFIXES.some((prefix) => cleanPath === prefix || cleanPath.startsWith(prefix));
  const canonicalUrl = `${window.location.origin}/#/${cleanPath}`;
  document.title = meta.title;
  upsertMeta("name", "description", meta.description);
  upsertMeta("name", "robots", shouldNoindex ? "noindex, nofollow" : "index, follow");
  upsertMeta("property", "og:title", meta.title);
  upsertMeta("property", "og:description", meta.description);
  upsertMeta("property", "og:url", canonicalUrl);
  upsertMeta("property", "og:type", "website");
  upsertMeta("property", "og:site_name", "AstroLogical Solutions");
  upsertMeta("property", "og:locale", "hi_IN");
  upsertMeta("property", "og:locale:alternate", "en_IN");
  upsertMeta("name", "twitter:card", meta.ogImage ? "summary_large_image" : "summary");
  upsertMeta("name", "twitter:title", meta.title);
  upsertMeta("name", "twitter:description", meta.description);
  if (meta.ogImage) {
    upsertMeta("property", "og:image", meta.ogImage);
    upsertMeta("name", "twitter:image", meta.ogImage);
  }
  let linkCanonical = document.querySelector('link[rel="canonical"]');
  if (!linkCanonical) {
    linkCanonical = document.createElement("link");
    linkCanonical.rel = "canonical";
    document.head.appendChild(linkCanonical);
  }
  linkCanonical.href = canonicalUrl;
  let scriptEl = document.getElementById("astro-structured-data");
  if (!scriptEl) {
    scriptEl = document.createElement("script");
    scriptEl.id = "astro-structured-data";
    scriptEl.type = "application/ld+json";
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": schemas
  });
}
function buildOrganizationSchema(supportEmail, dispatchAddress) {
  return {
    "@type": "Organization",
    name: "AstroLogical Solutions",
    url: typeof window !== "undefined" ? window.location.origin : "https://astrologicalsolutions.in",
    email: supportEmail,
    address: {
      "@type": "PostalAddress",
      streetAddress: dispatchAddress,
      addressLocality: "Muzaffarnagar",
      addressRegion: "Uttar Pradesh",
      postalCode: "251001",
      addressCountry: "IN"
    }
  };
}
function buildBreadcrumbSchema(route, label) {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://astrologicalsolutions.in";
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/#/home` },
      { "@type": "ListItem", position: 2, name: label, item: `${origin}/#/${route}` }
    ]
  };
}
function buildProductSchema(product, averageRating, reviewCount) {
  const schema = {
    "@type": "Product",
    name: product.seoTitle || product.name,
    sku: product.sku,
    description: product.seoDescription || product.description,
    category: product.category,
    brand: { "@type": "Brand", name: product.brand || "AstroLogical Solutions" },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability: product.stockStatus === "out_of_stock" || product.stock <= 0 ? "https://schema.org/OutOfStock" : product.stockStatus === "pre_order" ? "https://schema.org/PreOrder" : "https://schema.org/InStock"
    }
  };
  if (product.imageUrl) {
    schema.image = product.imageUrl;
  }
  if (averageRating && reviewCount > 0) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: averageRating.toFixed(1),
      reviewCount
    };
  }
  return schema;
}
function buildArticleSchema(article) {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://astrologicalsolutions.in";
  return {
    "@type": "Article",
    headline: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    author: { "@type": "Person", name: article.author || "AstroLogical Solutions Editorial" },
    publisher: { "@type": "Organization", name: "AstroLogical Solutions" },
    image: article.imageUrl || void 0,
    mainEntityOfPage: `${origin}/#/article`,
    keywords: article.tags?.join(", ") || article.categoryLabel
  };
}
function buildFaqSchema(faqs) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.filter((f) => f.question?.trim() && f.answer?.trim()).map((f) => ({
      "@type": "Question",
      name: f.question.trim(),
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer.trim()
      }
    }))
  };
}
export {
  applySeoHead,
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildOrganizationSchema,
  buildProductSchema,
  initGa4Tag,
  sanitizeGa4MeasurementId,
  trackAnalyticsEvent
};
