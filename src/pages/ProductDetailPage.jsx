import { useEffect, useMemo, useState } from "react";
import { ConfiguredCouriersRow } from "../components/CourierLogos";
import { QuickViewModal } from "../components/QuickViewModal";
import { CornerMandala } from "../components/ShopByRashiBanner";
import { SmartImage } from "../components/SmartImage";
import { StorefrontLayout } from "../components/StorefrontLayout";
import { getCategoryDisplayName, isNamastubhyamProduct, NamastubhyamLogoBadge } from "../components/SubcategoryIcon";
import { CouponBadgeStrip, formatCouponBenefit, getActiveCoupons } from "../components/ui/CouponBadgeStrip";
import { GlassButton } from "../components/ui/GlassButton";
import { GlassInput, GlassSelect, GlassTextarea } from "../components/ui/GlassInput";
import { ProductCard } from "../components/ui/ProductCard";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../data/seedData";
import { trackAnalyticsEvent } from "../services/analytics";
const ProductDetailPage = () => {
  const {
    products,
    reviews,
    coupons,
    shippingRules,
    recentlyViewed,
    selectedProductId,
    wishlist,
    profile,
    settings,
    addToCart,
    startBuyNow,
    toggleWishlist,
    verifyPinCode,
    verifyPinCodeRemote,
    submitProductReview,
    voteReviewHelpful,
    reportReview,
    navigate
  } = useStore();
  const product = products.find((p) => p.id === selectedProductId) ?? products[0];
  const [selectedOptions, setSelectedOptions] = useState({});
  const [optionError, setOptionError] = useState(null);
  const [reportedIds, setReportedIds] = useState({});
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const activeCoupons = useMemo(() => getActiveCoupons(coupons), [coupons]);
  const initialVariant = useMemo(() => {
    if (!product) return void 0;
    return product.variants.find((v) => v.beadSizeMm === 8 && v.mukhi === 5 && v.available) ?? product.variants.find((v) => v.available && v.stock > 0) ?? product.variants[0];
  }, [product]);
  const [selectedVariantId, setSelectedVariantId] = useState(initialVariant?.id);
  const [customBraceletInches, setCustomBraceletInches] = useState("7.2");
  const [quantity, setQuantity] = useState(product?.minQty || 1);
  const [energize, setEnergize] = useState(true);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [touchStartX, setTouchStartX] = useState(null);
  const [pinInput, setPinInput] = useState("");
  const [pinResult, setPinResult] = useState(null);
  const [pinChecking, setPinChecking] = useState(false);
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [reviewSort, setReviewSort] = useState("newest");
  const [revName, setRevName] = useState(profile.isSignedIn ? profile.fullName || "" : "");
  const [revStars, setRevStars] = useState(5);
  const [revText, setRevText] = useState("");
  const [revPhotoNote, setRevPhotoNote] = useState("");
  const [revNotice, setRevNotice] = useState(null);
  useEffect(() => {
    if (!product) return;
    setSelectedVariantId(initialVariant?.id);
    setSelectedOptions({});
    setOptionError(null);
    setQuantity(product.minQty || 1);
    setActiveGalleryIdx(0);
    setZoomActive(false);
    setZoomOrigin({ x: 50, y: 50 });
    const unitVal = initialVariant?.price ?? product.price;
    const trimmedPin = pinInput.trim();
    let cancelled = false;
    if (/^\d{6}$/.test(trimmedPin)) {
      setPinResult(verifyPinCode(trimmedPin, unitVal));
      void verifyPinCodeRemote(trimmedPin, unitVal).then((remoteRes) => {
        if (!cancelled) setPinResult(remoteRes);
      });
    } else {
      setPinResult(null);
    }
    trackAnalyticsEvent("view_item", {
      item_id: initialVariant?.sku ?? product.sku,
      item_name: product.name,
      value: unitVal
    });
    return () => {
      cancelled = true;
    };
  }, [product?.id]);
  const activeVariant = product ? product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0] : void 0;
  const gallerySlides = useMemo(() => {
    if (!product) return [];
    const base = [...product.gallery];
    if (activeVariant && base.length > 0) {
      base[0] = {
        ...base[0],
        imageKey: activeVariant.imageKey,
        url: activeVariant.imageUrl ?? base[0].url ?? product.imageUrl,
        caption: `${activeVariant.label} · SKU ${activeVariant.sku}`
      };
    }
    return base.length > 0 ? base : [{ label: "Primary View", imageKey: product.imageKey, url: product.imageUrl, alt: product.name, caption: product.name }];
  }, [activeVariant, product]);
  const productReviews = useMemo(() => {
    if (!product) return [];
    const list = reviews.filter((r) => r.productId === product.id && r.status === "Approved");
    return [...list].sort((a, b) => {
      if (reviewSort === "highest") return b.ratingValue - a.ratingValue;
      if (reviewSort === "helpful") return b.helpfulCount - a.helpfulCount;
      return 0;
    });
  }, [product, reviewSort, reviews]);
  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const explicit = products.filter((p) => product.relatedIds.includes(p.id) && p.id !== product.id);
    const categoryMatches = products.filter(
      (p) => p.category === product.category && p.id !== product.id && !product.relatedIds.includes(p.id)
    );
    return [...explicit, ...categoryMatches].sort((a, b) => (b.stock > 0 ? 1 : 0) - (a.stock > 0 ? 1 : 0)).slice(0, 4);
  }, [product, products]);
  if (!product) {
    return <StorefrontLayout>
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 py-16 text-center flex flex-col items-center gap-4">
          <h1 className="font-headline text-headline-md text-light-on-surface">Loading Product Details…</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            If this takes too long, return to our catalog to browse available products.
          </p>
          <GlassButton variant="primary" size="md" onClick={() => navigate("shop")}>
            Browse Shop
          </GlassButton>
        </main>
      </StorefrontLayout>;
  }
  const displayPrice = activeVariant ? activeVariant.price : product.price;
  const displayMrp = activeVariant ? activeVariant.mrp : product.mrp;
  const displaySku = activeVariant ? activeVariant.sku : product.sku;
  const displayStock = activeVariant ? activeVariant.stock : product.stock;
  const isPreOrder = product.stockStatus === "pre_order";
  const variantUnavailable = product.stockStatus === "out_of_stock" || !isPreOrder && displayStock <= 0 || (activeVariant ? !activeVariant.available && !isPreOrder : false);
  const customBraceletCharge = activeVariant?.braceletSize === "Custom" ? activeVariant.customSizeCharge ?? 200 : 0;
  const effectiveUnitPrice = displayPrice + customBraceletCharge;
  const effectiveDisplayMrp = displayMrp + customBraceletCharge;
  const discountAmount = Math.max(0, effectiveDisplayMrp - effectiveUnitPrice);
  const discountPercent = effectiveDisplayMrp > effectiveUnitPrice ? Math.round(discountAmount / effectiveDisplayMrp * 100) : 0;
  const maxAllowedQty = isPreOrder ? Math.max(1, product.maxQty || 10) : Math.max(1, Math.min(product.maxQty || 10, displayStock || 1));
  const safeQty = Math.min(Math.max(product.minQty || 1, quantity), maxAllowedQty);
  const wished = wishlist.includes(product.id);
  const safeGalleryIdx = Math.min(activeGalleryIdx, Math.max(0, gallerySlides.length - 1));
  const currentSlide = gallerySlides[safeGalleryIdx] ?? gallerySlides[0];
  const prevSlide = () => {
    setZoomActive(false);
    setActiveGalleryIdx((i) => (i - 1 + gallerySlides.length) % gallerySlides.length);
  };
  const nextSlide = () => {
    setZoomActive(false);
    setActiveGalleryIdx((i) => (i + 1) % gallerySlides.length);
  };
  const avgRating = productReviews.length > 0 ? (productReviews.reduce((s, r) => s + r.ratingValue, 0) / productReviews.length).toFixed(1) : null;
  const recentProducts = products.filter((p) => recentlyViewed.includes(p.id) && p.id !== product.id).slice(0, 4);
  const uniqueMukhis = Array.from(new Set(product.variants.map((v) => v.mukhi).filter(Boolean)));
  const uniqueBeadSizes = Array.from(new Set(product.variants.map((v) => v.beadSizeMm).filter(Boolean)));
  const handleSelectMukhi = (mukhi) => {
    const exactMatch = product.variants.find((v) => v.mukhi === mukhi && v.beadSizeMm === activeVariant?.beadSizeMm) ?? product.variants.find((v) => v.mukhi === mukhi);
    if (exactMatch) {
      setSelectedVariantId(exactMatch.id);
      setActiveGalleryIdx(0);
    }
  };
  const handleSelectBeadSize = (mm) => {
    const exactMatch = product.variants.find((v) => v.beadSizeMm === mm && v.mukhi === activeVariant?.mukhi) ?? product.variants.find((v) => v.beadSizeMm === mm);
    if (exactMatch) {
      setSelectedVariantId(exactMatch.id);
      setActiveGalleryIdx(0);
    }
  };
  const handleCheckPin = async (e) => {
    e.preventDefault();
    setPinChecking(true);
    try {
      const remoteRes = await verifyPinCodeRemote(pinInput, effectiveUnitPrice * safeQty);
      setPinResult(remoteRes);
    } finally {
      setPinChecking(false);
    }
  };
  const validateRequiredOptions = () => {
    const missing = (product.customOptions ?? []).filter(
      (opt) => opt.required && !String(selectedOptions[opt.name] || "").trim()
    );
    if (missing.length > 0) {
      setOptionError(`Please select required option: ${missing.map((m) => m.name).join(", ")}`);
      return false;
    }
    setOptionError(null);
    return true;
  };
  const handleAddToCart = () => {
    if (variantUnavailable || !validateRequiredOptions()) return;
    addToCart(product.id, {
      variantId: activeVariant?.id,
      quantity: safeQty,
      energizeRequested: energize,
      customBraceletInches: activeVariant?.braceletSize === "Custom" ? customBraceletInches : void 0,
      selectedOptions: Object.keys(selectedOptions).length > 0 ? selectedOptions : void 0
    });
  };
  const handleBuyNow = () => {
    if (variantUnavailable || !validateRequiredOptions()) return;
    startBuyNow(product.id, {
      variantId: activeVariant?.id,
      quantity: safeQty,
      energizeRequested: energize,
      customBraceletInches: activeVariant?.braceletSize === "Custom" ? customBraceletInches : void 0,
      selectedOptions: Object.keys(selectedOptions).length > 0 ? selectedOptions : void 0
    });
  };
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!revName.trim() || !revText.trim()) return;
    const res = await submitProductReview({
      productId: product.id,
      customerName: revName,
      ratingValue: revStars,
      comment: revText,
      photoNote: revPhotoNote
    });
    if (res.ok) {
      setRevText("");
      setRevPhotoNote("");
      setRevNotice(
        res.message || (res.verifiedPurchase ? "Submitted for moderation with Verified Purchase status." : "Thank you! Your review has been submitted for moderation.")
      );
    } else {
      setRevNotice(res.message || "Unable to submit review. Please try again.");
    }
  };
  const specRows = [
    { label: "Type", value: product.specifications.type },
    { label: "Selected Option", value: activeVariant?.label },
    { label: "SKU", value: displaySku },
    { label: "Size", value: product.specifications.size },
    { label: "Length", value: product.specifications.length },
    { label: "Weight", value: activeVariant?.weight ?? product.specifications.weight },
    { label: "Colour", value: product.specifications.colour },
    { label: "Material", value: activeVariant?.material ?? product.specifications.material },
    { label: "Shape", value: product.specifications.shape },
    {
      label: "Bead Size (mm)",
      value: activeVariant?.beadSizeMm ? `${activeVariant.beadSizeMm} mm` : product.specifications.beadSize
    },
    { label: "Bead Count", value: product.specifications.beadCount },
    { label: "Package Contents", value: product.specifications.packageContents },
    { label: "Origin", value: product.specifications.origin },
    { label: "Consecration", value: product.specifications.energized },
    ...product.specifications.customFields ?? []
  ].filter((r) => Boolean(r.value));
  return <StorefrontLayout>
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 pb-24 lg:pb-12 flex flex-col gap-8 md:gap-10">
        {
    /* Breadcrumb */
  }
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 font-label text-[11.5px] text-[#625B54]">
          <button type="button" onClick={() => navigate("home")} className="hover:text-[#221C18] py-1 cursor-pointer">
            Home
          </button>
          <span aria-hidden="true">/</span>
          <button
    type="button"
    onClick={() => navigate("shop", { categoryFilter: product.category })}
    className="hover:text-[#221C18] py-1 cursor-pointer"
  >
            {getCategoryDisplayName(product.category)}
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-[#221C18] font-semibold truncate max-w-[240px] sm:max-w-none">{product.name}</span>
        </nav>

        {
    /* Primary PDP Grid */
  }
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {
    /* Feature 18: Gallery + Zoom + Thumbnails */
  }
          <div className="lg:col-span-6 lg:sticky lg:top-24 flex flex-col gap-3.5 min-w-0">
            <div className="relative overflow-hidden rounded-[16px] border-[1.5px] border-[#DFCEB0] bg-[#FDFBF5]">
              <div
    className="relative overflow-hidden bg-light-surface-container-low select-none"
    onMouseMove={(e) => {
      if (!zoomActive) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = Math.max(0, Math.min(100, (e.clientX - rect.left) / rect.width * 100));
      const y = Math.max(0, Math.min(100, (e.clientY - rect.top) / rect.height * 100));
      setZoomOrigin({ x, y });
    }}
    onMouseLeave={() => {
      if (zoomActive) setZoomOrigin({ x: 50, y: 50 });
    }}
    onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
    onTouchEnd={(e) => {
      if (touchStartX === null) return;
      const endX = e.changedTouches[0]?.clientX ?? touchStartX;
      const diff = endX - touchStartX;
      if (Math.abs(diff) > 40 && gallerySlides.length > 1) {
        if (diff < 0) nextSlide();
        else prevSlide();
      }
      setTouchStartX(null);
    }}
  >
                <div
    role="button"
    tabIndex={0}
    aria-label={zoomActive ? "Reset image zoom" : "Zoom in to inspect texture"}
    onClick={() => setZoomActive((z) => !z)}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setZoomActive((z) => !z);
      }
    }}
    className={`w-full h-80 sm:h-[420px] md:h-[450px] p-3 sm:p-4 bg-[#FDFBF5] flex items-center justify-center overflow-hidden ${zoomActive ? "cursor-zoom-out" : "cursor-zoom-in"}`}
  >
                  <SmartImage
    imageKey={currentSlide.imageKey}
    src={currentSlide.url}
    variant="full"
    priority
    alt={currentSlide.alt || `${product.name} - ${currentSlide.label}`}
    style={zoomActive ? { transform: "scale(1.85)", transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%` } : void 0}
    className="w-full h-full object-contain transition-transform duration-200 ease-out"
  />
                </div>
                {isNamastubhyamProduct(product.category) && (
                  <NamastubhyamLogoBadge className="absolute bottom-3 right-3 z-10 w-20 h-14 sm:w-24 sm:h-16" />
                )}

                {gallerySlides.length > 1 && <>
                    <button
    type="button"
    onClick={prevSlide}
    aria-label="Previous product image"
    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-space-black/75 text-white flex items-center justify-center hover:bg-space-black cursor-pointer"
  >
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">chevron_left</span>
                    </button>
                    <button
    type="button"
    onClick={nextSlide}
    aria-label="Next product image"
    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-space-black/75 text-white flex items-center justify-center hover:bg-space-black cursor-pointer"
  >
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">chevron_right</span>
                    </button>
                  </>}

                <GlassButton
    variant="dark-glass"
    size="xs"
    onClick={() => {
      setZoomActive((z) => !z);
      setZoomOrigin({ x: 50, y: 50 });
    }}
    className="absolute bottom-3 left-3 !bg-space-black/80"
  >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {zoomActive ? "zoom_out" : "zoom_in"}
                  </span>
                  {zoomActive ? "Reset Zoom" : "Inspect Texture"}
                </GlassButton>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 px-1">
              <p className="font-mono text-xs text-light-on-surface-variant">{currentSlide.caption}</p>
              <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                {safeGalleryIdx + 1} / {gallerySlides.length}
              </span>
            </div>

            {
    /* Thumbnails */
  }
            <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
              {gallerySlides.map((slide, idx) => <button
    key={`${slide.label}-${idx}`}
    type="button"
    onClick={() => {
      setActiveGalleryIdx(idx);
      setZoomActive(false);
    }}
    className={`rounded-xl overflow-hidden border transition-all text-left cursor-pointer glass-subtle ${safeGalleryIdx === idx ? "border-[#C3A362] ring-2 ring-[#C3A362]/40 shadow-sm" : "border-white/75 opacity-80 hover:opacity-100"}`}
  >
                  <SmartImage imageKey={slide.imageKey} src={slide.url} alt={slide.alt || slide.label} className="w-full h-16 p-1 bg-[#FDFBF5] object-contain" />
                  <span className="block px-1.5 py-1 font-label text-[10px] truncate text-light-on-surface">{slide.label}</span>
                </button>)}
            </div>

            {
    /* Feature 15 & 16: Authenticity + Lab Certificate Status Card */
  }
            <div className="glass-card rounded-2xl p-5 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
                  Authenticity &amp; Certificate Status
                </span>
                <span
    className={`rounded-full px-3 py-0.5 font-label text-xs border ${product.certificateAvailable ? "bg-success/10 border-success/30 text-success" : "bg-white/75 border-light-outline-variant text-light-on-surface-variant"}`}
  >
                  {product.certificateAvailable ? "Certificate: Available" : "Certificate: Not Applicable"}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-body text-xs">
                <div>
                  <span className="text-light-on-surface-variant">Classification: </span>
                  <strong className="text-light-on-surface">{product.authenticity.naturalStatus}</strong>
                </div>
                <div>
                  <span className="text-light-on-surface-variant">Source: </span>
                  <strong className="text-light-on-surface">{product.authenticity.source}</strong>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-light-on-surface-variant">Verification Method: </span>
                  <span className="text-light-on-surface">{product.authenticity.testingInfo}</span>
                </div>
              </div>
              {product.certificateAvailable && <div className="pt-2.5 border-t border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-light-on-surface tabular-nums">
                    Lab: {product.certificateLab} · Serial #{product.certNumber}
                  </span>
                  <GlassButton variant="outline" size="xs" onClick={() => setCertModalOpen(true)}>
                    View / Print Certificate
                  </GlassButton>
                </div>}
            </div>
          </div>

          {
    /* Right Column: Title, MRP & Discount, Stock, Variants (Mukhi/Bead Size/Bracelet Size), Qty, Cart & Buy Now, Coupons, PIN Check */
  }
          <div className="relative overflow-hidden lg:col-span-6 rounded-[18px] bg-[radial-gradient(ellipse_at_top,#FFFDF8_0%,#FFFFFF_70%,#FAF4E8_100%)] border-[1.5px] border-[#DFCEB0] p-5 sm:p-7 flex flex-col gap-5 min-w-0">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[17px]">
              <div className="absolute inset-[5px] rounded-[13px] border border-[#C3A362]/30" />
              <CornerMandala className="absolute -top-20 -right-20 w-[160px] h-[160px] -scale-x-100 opacity-50" />
              <CornerMandala className="absolute -bottom-20 -left-20 w-[150px] h-[150px] -scale-y-100 opacity-35" />
            </div>
            <div className="relative z-10 flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-label text-[10.5px] sm:text-[11px] text-[#8B4726] uppercase tracking-[0.14em] font-semibold">
                    {getCategoryDisplayName(product.category)}{product.graha ? ` · ${product.graha}` : ""}
                  </span>
                  {product.isNewArrival && <span className="rounded-full bg-light-primary text-light-on-primary px-2.5 py-0.5 font-label text-[10px]">
                      New Arrival
                    </span>}
                </div>
                <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">SKU: {displaySku}</span>
              </div>

              <h1 className="font-display text-display-md-mobile md:text-headline-lg text-light-on-surface">
                {product.name}
              </h1>

              {avgRating && <span className="font-mono text-xs text-antique-gold tabular-nums">
                  {avgRating} ★ ({productReviews.length} real customer {productReviews.length === 1 ? "review" : "reviews"})
                </span>}

              {
    /* Feature 2: MRP, Selling Price, Auto Discount %, GST Note (Legal Metrology) */
  }
              <div className="flex flex-wrap items-baseline gap-3 pt-1">
                <span className="font-mono text-headline-md text-light-on-surface font-semibold tabular-nums">
                  {formatINR(effectiveUnitPrice)}
                </span>
                {displayMrp > effectiveUnitPrice && <>
                    <span className="font-mono text-body-md text-light-on-surface-variant line-through tabular-nums">
                      MRP {formatINR(displayMrp)}
                    </span>
                    <span className="rounded-full bg-success/10 border border-success/25 text-success px-2.5 py-0.5 font-label text-xs tabular-nums">
                      Save {formatINR(discountAmount)} ({discountPercent}% off)
                    </span>
                  </>}
              </div>
              <p className="font-body text-xs text-light-on-surface-variant tabular-nums">
                <strong className="font-semibold text-light-on-surface">Inclusive of all taxes</strong> ·{" "}
                <span>{product.gstPercent}% GST included</span> ·{" "}
                <span>{product.offerValidUntil ? `Offer valid till ${product.offerValidUntil}` : "Studio direct pricing"}</span>
              </p>

              {
    /* Feature 3: Live Stock Indicator per SKU */
  }
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <span
    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-label text-[11.5px] font-semibold border ${variantUnavailable ? "bg-error/10 border-error/25 text-error" : "bg-success/10 border-success/25 text-success"}`}
  >
                  <span>
                    {isPreOrder ? "Pre-Order" : variantUnavailable ? "Out of Stock" : "In Stock"}
                  </span>
                </span>
              </div>

              {
    /* Point-wise Product Description */
  }
              <ul className="space-y-1.5 pt-2 text-body-md text-light-on-surface-variant">
                {product.description.split(/\n+/).map((line) => line.replace(/^[•\-\s]+/, "").trim()).filter(Boolean).map((point, idx) => <li key={idx} className="flex items-start gap-2 leading-relaxed">
                      <span className="text-light-primary font-bold mt-0.5 shrink-0" aria-hidden="true">
                        •
                      </span>
                      <span>{point}</span>
                    </li>)}
              </ul>
            </div>

            {
    /* Feature 12 & 13: Dedicated Mukhi + Bead Size mm Selectors */
  }
            {(uniqueMukhis.length > 0 || uniqueBeadSizes.length > 0) && <div className="glass-subtle rounded-xl p-4 flex flex-col gap-4">
                {uniqueMukhis.length > 0 && <div className="flex flex-col gap-2">
                    <span className="font-label text-label-sm text-light-on-surface">
                      Mukhi Selection (1–24 Mukhi Range Available via Custom Studio)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {uniqueMukhis.map((m) => <GlassButton
    key={m}
    size="sm"
    variant={activeVariant?.mukhi === m ? "primary" : "secondary"}
    onClick={() => handleSelectMukhi(m)}
  >
                          {m} Mukhi
                        </GlassButton>)}
                    </div>
                  </div>}

                {uniqueBeadSizes.length > 0 && <div className="flex flex-col gap-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="font-title text-sm font-semibold text-light-on-surface">
                          Bead Size (mm)
                        </span>
                        <span className="font-mono text-sm font-bold text-light-primary tabular-nums">
                          {activeVariant?.beadSizeMm ?? 8} mm Selected
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-light-on-surface-variant">
                        Scale: 6 mm small · 8 mm standard · 12 mm bold
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {uniqueBeadSizes.map((mm) => {
    const matchVar = product.variants.find((v) => v.beadSizeMm === mm && v.mukhi === activeVariant?.mukhi) ?? product.variants.find((v) => v.beadSizeMm === mm);
    const oos = !matchVar || !matchVar.available || matchVar.stock <= 0;
    const active = activeVariant?.beadSizeMm === mm;
    return <GlassButton
      key={mm}
      size="sm"
      variant={active ? "primary" : oos ? "danger" : "secondary"}
      onClick={() => handleSelectBeadSize(mm)}
      className={`font-mono font-semibold tabular-nums min-h-[42px] ${oos && !active ? "line-through opacity-75" : ""}`}
    >
                            {mm} mm {oos ? "(OOS)" : ""}
                          </GlassButton>;
  })}
                    </div>
                  </div>}
              </div>}

            {
    /* Feature 4 & 14: Variant / Bracelet Size (S/M/L/XL/Custom + Wrist Guide) Selector */
  }
            {product.variants.length > 0 && <div className="flex flex-col gap-2.5">
                <span className="font-label text-label-sm text-light-on-surface">
                  {product.category === "Bracelets" ? "Wrist Size Selection (S / M / L / XL / Custom)" : "Variant / Mounting Option"}
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => {
    const active = v.id === activeVariant?.id;
    const oos = !v.available || v.stock <= 0;
    return <button
      key={v.id}
      type="button"
      onClick={() => {
        setSelectedVariantId(v.id);
        setActiveGalleryIdx(0);
      }}
      className={`rounded-xl px-3.5 py-2.5 font-label text-xs text-left border transition-all min-h-[44px] cursor-pointer ${active ? "border-light-primary bg-light-primary text-light-on-primary shadow-md" : oos ? "border-light-outline-variant bg-white/40 text-light-on-surface-variant opacity-60" : "glass-subtle hover:border-light-primary/60"}`}
    >
                        <span className="block font-semibold">{v.label}</span>
                        <span className="font-mono text-[11px] tabular-nums opacity-90">
                          {formatINR(v.price)} · {oos ? "Out of Stock" : "In Stock"}
                        </span>
                      </button>;
  })}
                </div>

                {activeVariant?.braceletSize && <div className="glass-subtle rounded-xl p-3.5 flex flex-col gap-2 text-xs">
                    <span className="font-label text-label-sm text-light-primary">
                      Wrist Measurement Guide (cm / inches)
                    </span>
                    <p className="font-mono text-light-on-surface-variant tabular-nums">
                      S: 15.2–16.3 cm (6.0–6.4 in) · M: 16.5–17.8 cm (6.5–7.0 in) · L: 18.0–19.3 cm (7.1–7.6 in) · XL: 19.5–21.1 cm (7.7–8.3 in)
                    </p>
                    {activeVariant.braceletSize === "Custom" && <GlassInput
    label="Enter Custom Wrist Size (inches or cm) — carried to studio fulfillment notes:"
    type="text"
    value={customBraceletInches}
    onChange={(e) => setCustomBraceletInches(e.target.value)}
    placeholder="e.g. 7.3 in / 18.5 cm"
    className="font-mono text-xs"
  />}
                  </div>}
              </div>}

            {
    /* Dynamic Admin-Configurable Product Options */
  }
            {(product.customOptions ?? []).length > 0 && <div className="rounded-xl border border-light-outline-variant/80 bg-light-surface-container-low/50 p-4 flex flex-col gap-3">
                {(product.customOptions ?? []).map((opt) => <div key={opt.id} className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-semibold text-light-on-surface">
                      {opt.name}
                      {opt.required && <span className="text-error ml-0.5">*</span>}
                    </span>
                    {opt.type === "text" ? <GlassInput
    type="text"
    value={selectedOptions[opt.name] || ""}
    onChange={(e) => {
      setSelectedOptions((prev) => ({ ...prev, [opt.name]: e.target.value }));
      setOptionError(null);
    }}
    placeholder={`Enter ${opt.name.toLowerCase()}...`}
  /> : opt.type === "size" || opt.type === "color" ? <div className="flex flex-wrap gap-2">
                        {opt.values.map((val) => {
    const active = selectedOptions[opt.name] === val;
    return <button
      key={val}
      type="button"
      onClick={() => {
        setSelectedOptions((prev) => ({ ...prev, [opt.name]: val }));
        setOptionError(null);
      }}
      className={`px-3.5 py-2 rounded-lg text-xs font-label font-semibold border transition-colors cursor-pointer ${active ? "bg-light-primary text-white border-light-primary" : "bg-white text-light-on-surface border-light-outline-variant hover:border-light-primary"}`}
    >
                              {val}
                            </button>;
  })}
                      </div> : <GlassSelect
    value={selectedOptions[opt.name] || ""}
    onChange={(e) => {
      setSelectedOptions((prev) => ({ ...prev, [opt.name]: e.target.value }));
      setOptionError(null);
    }}
  >
                        <option value="">Select {opt.name}</option>
                        {opt.values.map((val) => <option key={val} value={val}>
                            {val}
                          </option>)}
                      </GlassSelect>}
                  </div>)}
                {optionError && <p className="font-mono text-xs text-error">{optionError}</p>}
              </div>}

            <label className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface-variant cursor-pointer">
              <input
    type="checkbox"
    checked={energize}
    onChange={(e) => setEnergize(e.target.checked)}
    className="w-4 h-4 rounded border-light-outline text-light-primary focus:ring-light-primary"
  />
              <span>Add optional traditional blessing &amp; consecration (free)</span>
            </label>

            {
    /* Feature 5: Quantity Selector with direct input + live subtotal + min/max bounds */
  }
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-light-outline-variant/60 pt-4">
              <div className="flex items-center gap-3">
                <span className="font-label text-label-sm">Quantity</span>
                <div className="inline-flex items-center glass-subtle rounded-full p-0.5">
                  <button
    type="button"
    disabled={safeQty <= (product.minQty || 1)}
    onClick={() => setQuantity((q) => Math.max(product.minQty || 1, q - 1))}
    aria-label="Decrease quantity"
    className="w-9 h-9 rounded-full font-mono text-mono-md disabled:opacity-40 hover:bg-white/80 cursor-pointer"
  >
                    -
                  </button>
                  <input
    type="number"
    aria-label="Quantity input"
    min={product.minQty || 1}
    max={maxAllowedQty}
    value={safeQty}
    onChange={(e) => {
      const v = Number(e.target.value);
      if (!Number.isNaN(v)) setQuantity(Math.min(maxAllowedQty, Math.max(1, v)));
    }}
    className="w-12 text-center font-mono text-mono-md tabular-nums bg-transparent focus:outline-none"
  />
                  <button
    type="button"
    disabled={safeQty >= maxAllowedQty}
    onClick={() => setQuantity((q) => Math.min(maxAllowedQty, q + 1))}
    aria-label="Increase quantity"
    className="w-9 h-9 rounded-full font-mono text-mono-md disabled:opacity-40 hover:bg-white/80 cursor-pointer"
  >
                    +
                  </button>
                </div>
              </div>
              <div className="text-right">
                <span className="font-label text-xs text-light-on-surface-variant block">Item Subtotal</span>
                <span className="font-mono text-title-lg text-light-on-surface font-semibold tabular-nums">
                  {formatINR(effectiveUnitPrice * safeQty)}
                </span>
              </div>
            </div>

            {
    /* Feature 6, 7 & 8: One-Line Action Row — Buy Now, Wishlist, Add to Cart */
  }
            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-2 w-full min-w-0">
              <GlassButton
    variant="gold"
    size="lg"
    disabled={variantUnavailable}
    onClick={handleBuyNow}
    className="w-full min-w-0 whitespace-nowrap !px-2 sm:!px-5 text-xs sm:text-sm"
  >
                {isPreOrder ? "Pre-Order" : "Buy Now"}
              </GlassButton>
              <GlassButton
    variant={wished ? "danger" : "secondary"}
    size="lg"
    onClick={() => toggleWishlist(product.id)}
    aria-label={wished ? "Saved in Wishlist" : "Save to Wishlist"}
    className="shrink-0 whitespace-nowrap !px-3 sm:!px-4 text-xs sm:text-sm"
  >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {wished ? "favorite" : "favorite_border"}
                </span>
                <span className="hidden xs:inline sm:inline">{wished ? "Saved" : "Wishlist"}</span>
              </GlassButton>
              <GlassButton
    variant="primary"
    size="lg"
    disabled={variantUnavailable}
    onClick={handleAddToCart}
    className="w-full min-w-0 whitespace-nowrap !px-2 sm:!px-5 text-xs sm:text-sm"
  >
                {variantUnavailable ? "Unavailable" : isPreOrder ? "Pre-Order Cart" : "Add to Cart"}
              </GlassButton>
            </div>

            {
    /* Real Active Store Coupon Offers */
  }
            <CouponBadgeStrip coupons={coupons} variant="pdp" title="Available Offers" />

            {
    /* Feature 11: 6-digit PIN Code Delivery Date & COD Checker */
  }
            <div className="border border-[#E8E0D4] bg-[#FDFBF5] rounded-[6px] p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-title text-[13px] font-semibold text-[#221C18]">
                  Check Delivery Date
                </span>
                <span className="font-label text-[11px] text-[#625B54]">Pan-India Dispatch</span>
              </div>
              <form onSubmit={handleCheckPin} className="flex flex-row gap-2">
                <GlassInput
    type="text"
    maxLength={6}
    value={pinInput}
    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
    placeholder="Enter 6-digit PIN"
    containerClassName="flex-1 min-w-0"
    className="font-body tabular-nums"
  />
                <GlassButton type="submit" variant="primary" size="md" rounded="lg" disabled={pinChecking} className="shrink-0 whitespace-nowrap">
                  {pinChecking ? "Checking..." : "Check PIN"}
                </GlassButton>
              </form>
              {pinResult && <div className="text-xs font-body flex flex-col gap-2 pt-2 border-t border-[#E8E0D4]">
                  <p className={pinResult.serviceable ? "text-[#5A8759] font-semibold" : "text-error font-semibold"}>
                    {pinResult.serviceable ? `Est. Delivery by ${pinResult.estimatedDateLabel} · ${pinResult.city}, ${pinResult.state}` : pinResult.message}
                  </p>
                  {pinResult.serviceable && <div className="flex flex-col gap-1.5">
                      <ConfiguredCouriersRow activeCourierName={pinResult.courierName} compact label="Dispatched via" />
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#4A443E] font-mono tabular-nums">
                        <span>Shipping: {pinResult.shippingFee === 0 ? "Free Insured" : formatINR(pinResult.shippingFee)}</span>
                        <span aria-hidden="true">·</span>
                        <span>COD: {pinResult.codAvailable ? `Available (+${formatINR(pinResult.codFee)})` : "Prepaid only"}</span>
                      </div>
                      <span className="text-[11px] text-[#625B54]">{pinResult.dispatchSla}</span>
                    </div>}
                </div>}
            </div>
          </div>
        </section>

        {
    /* Dynamic Product Story, Origin & Care (Natural Shankh Editorial Storytelling) */
  }
        <section className="bg-[#FDFBF5] border border-[#E8E0D4] rounded-[14px] p-6 sm:p-9 flex flex-col gap-7">
          <div className="max-w-3xl">
            <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#8B4726] font-semibold">
              Origin &amp; Significance
            </span>
            <h2 className="font-headline text-[26px] sm:text-[34px] leading-tight font-medium text-[#221C18] mt-1">
              The Story Behind {product.name}
            </h2>
            <p className="font-body text-[14px] sm:text-[15px] text-[#4A423C] leading-relaxed mt-3">
              {product.description || `Sourced and curated within our ${getCategoryDisplayName(product.category)} collection, this ${product.name} is selected with honest classification, transparent origin notes, and traditional reverence.`}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E8E0D4] rounded-[12px] p-5 flex flex-col gap-1.5">
              <span className="font-label text-[10.5px] uppercase tracking-[0.1em] text-[#8B4726] font-semibold">
                01 · Source &amp; Origin
              </span>
              <h3 className="font-headline text-[17px] font-medium text-[#221C18]">
                {product.authenticity.source || "Curated Traditional Channel"}
              </h3>
              <p className="font-body text-[12.5px] text-[#5E554D] leading-relaxed">
                Recorded under {getCategoryDisplayName(product.category)}
                {product.graha ? ` · Associated tradition: ${product.graha}` : ""}.
              </p>
            </div>

            <div className="bg-white border border-[#E8E0D4] rounded-[12px] p-5 flex flex-col gap-1.5">
              <span className="font-label text-[10.5px] uppercase tracking-[0.1em] text-[#5A8759] font-semibold">
                02 · Authenticity Check
              </span>
              <h3 className="font-headline text-[17px] font-medium text-[#221C18]">
                {product.authenticity.naturalStatus}
              </h3>
              <p className="font-body text-[12.5px] text-[#5E554D] leading-relaxed">
                {product.authenticity.testingInfo || (product.certificateAvailable ? `Independent lab documentation listed via ${product.certificateLab}.` : "Individually inspected before studio dispatch.")}
              </p>
            </div>

            <div className="bg-white border border-[#E8E0D4] rounded-[12px] p-5 flex flex-col gap-1.5">
              <span className="font-label text-[10.5px] uppercase tracking-[0.1em] text-[#8B4726] font-semibold">
                03 · Care &amp; Handling
              </span>
              <h3 className="font-headline text-[17px] font-medium text-[#221C18]">
                Gentle Preservation
              </h3>
              <p className="font-body text-[12.5px] text-[#5E554D] leading-relaxed">
                Keep away from harsh perfumes and household chemicals. Clean gently with a soft dry cloth and store safely when not in use.
              </p>
            </div>

            <div className="bg-white border border-[#E8E0D4] rounded-[12px] p-5 flex flex-col gap-1.5">
              <span className="font-label text-[10.5px] uppercase tracking-[0.1em] text-[#8B4726] font-semibold">
                04 · Traditional Readiness
              </span>
              <h3 className="font-headline text-[17px] font-medium text-[#221C18]">
                Ready for Your Altar
              </h3>
              <p className="font-body text-[12.5px] text-[#5E554D] leading-relaxed">
                Optional traditional blessing &amp; consecration is available at checkout at no extra charge, packed protectively with GST invoice.
              </p>
            </div>
          </div>
        </section>

        {
    /* Feature 1 & 17: Dynamic Product Specifications & Origin Details */
  }
        <section className="bg-white border border-[#E8E0D4] rounded-[14px] p-5 sm:p-8 flex flex-col gap-5">
          <div>
            <span className="font-label text-[11px] text-[#8B4726] font-semibold uppercase tracking-[0.12em]">Technical &amp; Origin Details</span>
            <h2 className="font-headline text-[26px] sm:text-[30px] font-medium text-[#221C18] mt-1">Product Specifications</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {specRows.map((row) => <div key={row.label} className="bg-[#FDFBF5] border border-[#E8E0D4] rounded-[10px] p-3.5 flex flex-col gap-1">
                <span className="font-label text-xs text-[#5E554D]">{row.label}</span>
                <span className="font-body text-[14px] text-[#221C18] font-medium tabular-nums">{row.value}</span>
              </div>)}
          </div>
        </section>

        {
    /* Feature 9: Customer Reviews — Verified Purchase strictly tied to Orders */
  }
        <section className="glass-card rounded-2xl p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  Customer Reviews ({productReviews.length})
                </h2>
                <p className="font-mono text-xs text-light-on-surface-variant mt-0.5 tabular-nums">
                  {avgRating ? `Rated ${avgRating} ★ based on approved reviews` : "No reviews yet for this product."}
                </p>
              </div>
              <GlassSelect
    aria-label="Sort reviews"
    value={reviewSort}
    onChange={(e) => setReviewSort(e.target.value)}
    containerClassName="w-44"
    className="!min-h-[38px] text-xs"
  >
                <option value="newest">Newest</option>
                <option value="highest">Highest Rated</option>
                <option value="helpful">Most Helpful</option>
              </GlassSelect>
            </div>

            {productReviews.length === 0 ? <div className="glass-subtle rounded-xl p-6 font-body text-body-md text-light-on-surface-variant">
                Be the first buyer to leave an honest review after receiving your item.
              </div> : <div className="flex flex-col gap-3">
                {productReviews.map((r) => <article key={r.id} className="glass-subtle rounded-xl p-4 flex flex-col gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-title text-title-md text-light-on-surface">{r.customerName}</span>
                        {r.verifiedPurchase && <span className="rounded-full bg-success/10 border border-success/25 text-success px-2.5 py-0.5 font-label text-[11px]">
                            Verified Purchase
                          </span>}
                      </div>
                      <span className="font-mono text-xs text-antique-gold tabular-nums">{r.rating} · {r.date}</span>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant">{r.comment}</p>
                    {r.photoNote && <span className="font-mono text-[11px] text-light-primary">Photo attached: {r.photoNote}</span>}
                    {r.adminReply && <div className="rounded-lg bg-white/80 p-2.5 border border-light-outline-variant/60 text-xs">
                        <strong>Studio Reply:</strong> {r.adminReply}
                      </div>}
                    <div className="flex items-center gap-4">
                      <button
    type="button"
    onClick={() => voteReviewHelpful(r.id)}
    className="font-label text-xs text-light-primary hover:underline tabular-nums cursor-pointer"
  >
                        Helpful ({r.helpfulCount})
                      </button>
                      <button
    type="button"
    disabled={Boolean(reportedIds[r.id])}
    onClick={async () => {
      const res = await reportReview(r.id, "Flagged by shopper for review");
      if (res.ok) setReportedIds((prev) => ({ ...prev, [r.id]: "Reported" }));
    }}
    className="font-label text-xs text-light-on-surface-variant hover:text-error disabled:opacity-60 cursor-pointer"
  >
                        {reportedIds[r.id] ? "Reported for review" : "Report"}
                      </button>
                    </div>
                  </article>)}
              </div>}

            {product.faqs && product.faqs.length > 0 && <div className="mt-4 glass-subtle rounded-xl p-5 flex flex-col gap-3">
                <h3 className="font-title text-title-md text-light-on-surface">Product Questions &amp; Care</h3>
                {product.faqs.map((faq) => <details key={faq.id} className="rounded-xl bg-white/75 border border-light-outline-variant/60 p-3.5">
                    <summary className="font-label text-label-md text-light-on-surface cursor-pointer">{faq.question}</summary>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-2">{faq.answer}</p>
                  </details>)}
              </div>}
          </div>

          <form onSubmit={handleSubmitReview} className="lg:col-span-5 glass-subtle rounded-xl p-5 flex flex-col gap-3.5 self-start">
            <h3 className="font-title text-title-lg text-light-on-surface">Write a Review</h3>
            <GlassInput
    label="Your Name"
    type="text"
    value={revName}
    onChange={(e) => setRevName(e.target.value)}
    required
  />
            <GlassSelect
    label="Star Rating"
    value={revStars}
    onChange={(e) => setRevStars(Number(e.target.value))}
    className="font-mono"
  >
              {[5, 4, 3, 2, 1].map((s) => <option key={s} value={s}>
                  {s} ★
                </option>)}
            </GlassSelect>
            <GlassTextarea
    label="Review Experience"
    rows={3}
    value={revText}
    onChange={(e) => setRevText(e.target.value)}
    required
    placeholder="Share bead finish, sizing accuracy, or packaging feedback..."
  />
            <GlassInput
    label="Optional Photo Filename / Note"
    type="text"
    value={revPhotoNote}
    onChange={(e) => setRevPhotoNote(e.target.value)}
    placeholder="e.g. bead-8mm-unboxing.jpg"
    className="font-mono text-xs"
  />
            <GlassButton type="submit" variant="primary" size="md" fullWidth>
              Submit Review
            </GlassButton>
            {settings.googleBusinessReviewUrl && <a
    href={settings.googleBusinessReviewUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-light-outline-variant bg-white px-4 py-2.5 text-xs font-label font-semibold text-light-primary hover:border-light-primary transition-colors"
  >
                <span>Share feedback on Google</span>
                <span className="material-symbols-outlined text-[15px]">open_in_new</span>
              </a>}
            {revNotice && <p className="font-mono text-xs text-success">{revNotice}</p>}
          </form>
        </section>

        {
    /* Feature 10: Related & Complementary + Recently Viewed */
  }
        <section className="flex flex-col gap-6">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Related &amp; Complementary Artifacts
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {relatedProducts.map((rp) => {
    const rpReviews = reviews.filter((r) => r.productId === rp.id && r.status === "Approved");
    const rpAvg = rpReviews.length > 0 ? Number((rpReviews.reduce((sum, r) => sum + r.ratingValue, 0) / rpReviews.length).toFixed(1)) : 0;
    const eligibleCoupon = activeCoupons.find((c) => rp.price >= (c.minOrderValue || 0));
    return <ProductCard
      key={rp.id}
      product={rp}
      isWished={wishlist.includes(rp.id)}
      ratingAvg={rpAvg}
      ratingCount={rpReviews.length}
      couponHint={eligibleCoupon ? `${formatCouponBenefit(eligibleCoupon)} · ${eligibleCoupon.code}` : void 0}
      freeShippingThreshold={shippingRules?.freeShippingThreshold}
      onOpen={() => navigate("product", { productId: rp.id })}
      onToggleWishlist={() => toggleWishlist(rp.id)}
      onAddToCart={() => addToCart(rp.id, { variantId: rp.variants[0]?.id, quantity: 1 })}
      onQuickView={() => setQuickViewProduct(rp)}
    />;
  })}
          </div>

          {recentProducts.length > 0 && <div className="pt-4 border-t border-light-outline-variant/60 flex flex-col gap-3">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">Recently Viewed</span>
              <div className="flex flex-wrap gap-2.5">
                {recentProducts.map((rv) => <GlassButton
    key={rv.id}
    variant="secondary"
    size="sm"
    onClick={() => navigate("product", { productId: rv.id })}
    className="tabular-nums"
  >
                    {rv.name} · {formatINR(rv.price)}
                  </GlassButton>)}
              </div>
            </div>}
        </section>

        {
    /* Feature 16: Certificate Preview & Print Modal */
  }
        {certModalOpen && product.certificateAvailable && <div className="fixed inset-0 z-50 bg-space-black/60 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div className="w-full max-w-lg glass-modal rounded-2xl p-6 md:p-8 flex flex-col gap-4">
              <div className="flex items-start justify-between border-b border-light-outline-variant/60 pb-3">
                <div>
                  <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
                    Verified Laboratory Record
                  </span>
                  <h2 className="font-headline text-headline-md text-light-on-surface mt-1">
                    Certificate #{product.certNumber}
                  </h2>
                </div>
                <GlassButton
    variant="secondary"
    size="icon"
    onClick={() => setCertModalOpen(false)}
    aria-label="Close certificate"
  >
                  <span className="material-symbols-outlined">close</span>
                </GlassButton>
              </div>
              <div className="glass-subtle rounded-xl p-4 flex flex-col gap-2 font-body text-body-md">
                <p><strong>Item:</strong> {product.name} ({displaySku})</p>
                <p><strong>Laboratory:</strong> {product.certificateLab}</p>
                <p><strong>Issue Date:</strong> {product.certificateDate}</p>
                <p><strong>Classification:</strong> {product.authenticity.naturalStatus}</p>
                <p><strong>Examination Findings:</strong> {product.certificateSummary}</p>
                {product.certificateUrl && <a
    href={product.certificateUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="font-mono text-xs text-light-primary underline mt-1"
  >
                    Open Uploaded Lab Certificate File →
                  </a>}
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <GlassButton variant="primary" size="md" onClick={() => window.print()} className="flex-1">
                  Print / Save PDF
                </GlassButton>
                <GlassButton variant="secondary" size="md" onClick={() => setCertModalOpen(false)}>
                  Close
                </GlassButton>
              </div>
            </div>
          </div>}
      </main>

      {
    /* Mobile Sticky Quick Purchase Bar */
  }
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white/95 backdrop-blur-sm border-t border-[#E8E0D4] px-3 py-2.5 flex items-center justify-between gap-2.5 shadow-[0_-4px_16px_rgba(26,23,21,0.08)]">
        <div className="min-w-0 leading-tight">
          <div className="font-mono text-[14.5px] font-semibold text-[#221C18] tabular-nums">
            {formatINR(effectiveUnitPrice * safeQty)}
          </div>
          {displayMrp > effectiveUnitPrice && <div className="font-mono text-[10.5px] text-[#5A8759] font-medium tabular-nums">
              {discountPercent}% off MRP
            </div>}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <GlassButton
    variant="gold"
    size="sm"
    disabled={variantUnavailable}
    onClick={handleBuyNow}
    className="whitespace-nowrap px-3"
  >
            Buy Now
          </GlassButton>
          <GlassButton
    variant="primary"
    size="sm"
    disabled={variantUnavailable}
    onClick={handleAddToCart}
    className="whitespace-nowrap px-3.5"
  >
            {variantUnavailable ? "Sold Out" : "Add to Cart"}
          </GlassButton>
        </div>
      </div>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </StorefrontLayout>;
};
export {
  ProductDetailPage
};
