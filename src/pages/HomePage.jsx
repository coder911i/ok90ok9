import { Suspense, lazy, useMemo, useState } from "react";
const ConfiguredCouriersRow = lazy(() => import("../components/CourierLogos").then((m) => ({ default: m.ConfiguredCouriersRow })));
import { HeroBrandShowcase } from "../components/HeroBrandShowcase";
import {
  AuthenticVsTreatedSection,
  BestsellersShowcaseCarousel,
  CircularCollectionsRow,
  EditorialBlogsSection,
  ExploreCollectionsBento,
  HorizontalOriginJourneyCard,
  ReviewsCarouselSection,
  TrustMarqueeStrip
} from "../components/NaturalShankhSections";
const HomepageCalculatorsSection = lazy(() => import("../components/HomepageCalculatorsSection").then((m) => ({ default: m.HomepageCalculatorsSection })));
const HeritageSectionBackdrop = lazy(() => import("../components/HeritageSectionBackdrop").then((m) => ({ default: m.HeritageSectionBackdrop })));
const QuickViewModal = lazy(() => import("../components/QuickViewModal").then((m) => ({ default: m.QuickViewModal })));
const ShopByPurposeStickArt = lazy(() => import("../components/ShopByPurposeStickArt").then((m) => ({ default: m.ShopByPurposeStickArt })));
const ShopByRashiBanner = lazy(() => import("../components/ShopByRashiBanner").then((m) => ({ default: m.ShopByRashiBanner })));
import { SmartImage } from "../components/SmartImage";
import { StorefrontLayout } from "../components/StorefrontLayout";
import { SubcategoryIcon } from "../components/SubcategoryIcon";
import { CouponBadgeStrip, formatCouponBenefit, getActiveCoupons } from "../components/ui/CouponBadgeStrip";
import { GlassButton } from "../components/ui/GlassButton";
import { GlassInput } from "../components/ui/GlassInput";
import { ProductCard } from "../components/ui/ProductCard";
import { useLanguage } from "../context/LanguageContext";
import { useStore } from "../context/StoreContext";
const HomePage = () => {
  const { t } = useLanguage();
  const {
    products,
    categories,
    orders,
    bestSellerMode,
    reviews,
    articles,
    coupons,
    shippingRules,
    wishlist,
    heroConfig,
    banners,
    whyChooseUs,
    settings,
    subscribeNewsletter,
    navigate,
    addToCart,
    toggleWishlist,
    backendStatus
  } = useStore();
  const [activeCollectionTab, setActiveCollectionTab] = useState("All");
  const [activeSubcategoryTab, setActiveSubcategoryTab] = useState("");
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(true);
  const [newsFeedback, setNewsFeedback] = useState(null);
  const publishedProducts = useMemo(
    () => products.filter((p) => p.publishStatus === "published"),
    [products]
  );
  const visibleCategories = useMemo(
    () => categories.filter((c) => c.visible).sort((a, b) => a.order - b.order),
    [categories]
  );
  const activeCoupons = useMemo(() => getActiveCoupons(coupons), [coupons]);
  const activeBanners = useMemo(() => {
    const todayIso = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    return (banners ?? []).filter(
      (b) => b.active && (!b.startDate || todayIso >= b.startDate) && (!b.endDate || todayIso <= b.endDate)
    );
  }, [banners]);
  const getCouponHintForProduct = (prod) => {
    const eligible = activeCoupons.find((c) => prod.price >= c.minOrderValue);
    if (!eligible) return void 0;
    return `${formatCouponBenefit(eligible)} · Code ${eligible.code}`;
  };
  const activeCategoryObj = useMemo(
    () => visibleCategories.find((c) => c.id === activeCollectionTab) || null,
    [visibleCategories, activeCollectionTab]
  );
  const bestSellers = useMemo(() => {
    const picked = [];
    const seenIds = /* @__PURE__ */ new Set();
    const add = (p) => {
      if (!seenIds.has(p.id)) {
        seenIds.add(p.id);
        picked.push(p);
      }
    };
    if (bestSellerMode === "auto") {
      const unitsSold = /* @__PURE__ */ new Map();
      for (const ord of orders) {
        if (ord.status === "Cancelled") continue;
        for (const item of ord.items) {
          unitsSold.set(item.productId, (unitsSold.get(item.productId) || 0) + item.quantity);
        }
      }
      const ranked = publishedProducts
        .filter((p) => (unitsSold.get(p.id) || 0) > 0)
        .sort((a, b) => (unitsSold.get(b.id) || 0) - (unitsSold.get(a.id) || 0));
      for (const p of ranked.slice(0, 12)) add(p);
    }
    const catOrder = visibleCategories.map((c) => c.id);
    const flaggedPool = publishedProducts.filter((p) => p.isBestSeller && Boolean(p.imageUrl));
    for (let round = 0; round < 4 && picked.length < 12; round++) {
      for (const catId of catOrder) {
        const match = flaggedPool.find((p) => p.category === catId && !seenIds.has(p.id));
        if (match) {
          add(match);
          if (picked.length >= 12) break;
        }
      }
    }
    for (const p of flaggedPool) {
      if (picked.length >= 12) break;
      add(p);
    }
    return picked.slice(0, 12);
  }, [publishedProducts, orders, bestSellerMode, visibleCategories]);
  const catalogProducts = useMemo(() => {
    if (activeCollectionTab !== "All") {
      return publishedProducts
        .filter(
          (p) =>
            p.category === activeCollectionTab &&
            (!activeSubcategoryTab || p.subcategory === activeSubcategoryTab)
        )
        .slice(0, 8);
    }
    const picked = [];
    const seenIds = /* @__PURE__ */ new Set();
    const catOrder = visibleCategories.map((c) => c.id);
    for (let round = 0; round < 3 && picked.length < 8; round++) {
      for (const catId of catOrder) {
        const match = publishedProducts.find((p) => p.category === catId && !seenIds.has(p.id));
        if (match) {
          picked.push(match);
          seenIds.add(match.id);
          if (picked.length >= 8) break;
        }
      }
    }
    for (const p of publishedProducts) {
      if (picked.length >= 8) break;
      if (!seenIds.has(p.id)) {
        picked.push(p);
        seenIds.add(p.id);
      }
    }
    return picked;
  }, [publishedProducts, activeCollectionTab, activeSubcategoryTab, visibleCategories]);
  const newArrivals = useMemo(() => {
    const seenBest = new Set(bestSellers.map((p) => p.id));
    const uniqueNew = publishedProducts.filter((p) => p.isNewArrival && !seenBest.has(p.id));
    return (uniqueNew.length > 0 ? uniqueNew : publishedProducts.filter((p) => p.isNewArrival)).slice(0, 8);
  }, [publishedProducts, bestSellers]);
  const approvedReviews = useMemo(
    () => reviews.filter((r) => r.status === "Approved"),
    [reviews]
  );
  const avgRating = approvedReviews.length > 0 ? (approvedReviews.reduce((s, r) => s + r.ratingValue, 0) / approvedReviews.length).toFixed(1) : null;
  const liveArticles = useMemo(
    () => articles.filter((a) => a.status === "Live").slice(0, 3),
    [articles]
  );
  const getProductRating = (productId) => {
    const revs = approvedReviews.filter((r) => r.productId === productId);
    if (revs.length === 0) return { avg: 0, count: 0 };
    return {
      avg: revs.reduce((s, r) => s + r.ratingValue, 0) / revs.length,
      count: revs.length
    };
  };
  const handleNewsSubmit = (e) => {
    e.preventDefault();
    if (!consent) {
      setNewsFeedback({ ok: false, msg: "Please tick the consent box to subscribe." });
      return;
    }
    const res = subscribeNewsletter(email, ["New products", "Offers"]);
    setNewsFeedback({ ok: res.ok, msg: res.message });
    if (res.ok) setEmail("");
  };
  const curatedGroups = [
    {
      group: "Premium Rudraksh",
      label: "Sacred Origin",
      desc: "Documented 1–24 Mukhi Nepal & Indonesian beads.",
      imageKey: "rudraksha"
    },
    {
      group: "Special Gemstone Bracelets",
      label: "Wrist Sized",
      desc: "S / M / L / XL & custom-fitted healing gemstone bracelets.",
      imageKey: "tulsiMala"
    },
    {
      group: "Exclusive Pooja Products",
      label: "Altar Essentials",
      desc: "Shankh, Panchdhatu yantras & brass ritual vessels.",
      imageKey: "brassShankhStand",
      fixedSrc: "/src/assets/images/products/brass-shankh-stand.webp"
    },
    {
      group: "AMMOGH™ Premium Collection",
      label: "Signature Line",
      desc: "Collector-grade hallmarked gold & rare certified editions.",
      imageKey: "gemstonesCollection"
    }
  ];
  return <StorefrontLayout>
      {
    /* 1. Rounded Full-Width 3D Editorial Hero Card (matching Screenshot 230203 frame + interactive 3D altar) */
  }
      {heroConfig.visible && <div className="p-0 bg-[#4A0B0F]">
          <section className="relative w-full min-h-[480px] sm:min-h-[540px] lg:min-h-[620px] rounded-none bg-[#4A0B0F] overflow-hidden flex items-center justify-center border-b border-[#C8A14D]/60">
            <HeroBrandShowcase />

            {/* Balanced translucent deep-maroon scrim so Shri Yantra stays visible while text reads cleanly without harsh background contrast */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_78%_84%_at_center,rgba(44,6,9,0.72)_0%,rgba(44,6,9,0.58)_48%,rgba(44,6,9,0.34)_82%,rgba(44,6,9,0.22)_100%)]"
            />

            <div className="pointer-events-none relative z-10 max-w-[1360px] w-full mx-auto px-5 sm:px-10 lg:px-12 py-12 sm:py-16 flex flex-col items-center justify-center text-center">
              <div className="max-w-2xl mx-auto flex flex-col items-center text-center gap-3.5">
                <div className="flex flex-col items-center justify-center gap-1.5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5BE5C] text-[#3B0A0C] border border-[#FFF2C4]/75 shadow-[0_6px_18px_-6px_rgba(0,0,0,0.6)]">
                    <img
                      src="/favicon.png"
                      alt="AstroLogical Solutions™"
                      width="20"
                      height="20"
                      decoding="async"
                      className="w-5 h-5 rounded-full object-contain bg-white p-0.5 shrink-0"
                    />
                    <span className="font-label text-[10px] font-bold uppercase tracking-[0.09em]">
                      AstroLogical Solutions™
                    </span>
                  </div>
                  <span className="font-label text-[10.5px] sm:text-[11px] uppercase tracking-[0.14em] text-[#FFE8A6] font-semibold drop-shadow-[0_1px_6px_rgba(32,4,6,0.95)]">
                    An Integrated Astrology &amp; Spiritual Solution
                  </span>
                </div>
                <h1 className="font-headline text-[36px] sm:text-[48px] lg:text-[56px] leading-[1.03] font-medium text-[#FFF9EC] tracking-[-0.015em] text-center drop-shadow-[0_2px_14px_rgba(28,3,5,0.95)]">
                  {heroConfig.headline || <>
                      Sacred essentials, crafted
                      <br />
                      <em className="italic font-normal text-[#F5CF6B]">for daily harmony.</em>
                    </>}
                </h1>
                <p className="font-body text-[14px] sm:text-[15px] text-[#FFF3DA] leading-relaxed max-w-lg text-center mx-auto drop-shadow-[0_1px_10px_rgba(28,3,5,0.95)]">
                  {heroConfig.description || t("heroDesc")}
                </p>
                <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
    type="button"
    onClick={() => navigate("shop")}
    className="rounded-full bg-[#E5BE5C] hover:bg-[#F3D174] text-[#3B0A0C] border border-[#FFF2C4]/80 px-6 py-3 font-label text-[11.5px] font-bold uppercase tracking-[0.07em] shadow-[0_8px_22px_-6px_rgba(0,0,0,0.58)] transition-colors cursor-pointer"
  >
                    {heroConfig.primaryCtaLabel || "SHOP COLLECTIONS"} →
                  </button>
                  <button
    type="button"
    onClick={() => navigate("astrology", { consultationService: "Astrology" })}
    className="rounded-full bg-[#4B0B10]/88 hover:bg-[#6E1219] text-[#FFF6E0] border border-[#E5BE5C]/85 px-5 py-3 font-label text-[11.5px] font-semibold uppercase tracking-[0.06em] shadow-[0_8px_20px_-8px_rgba(0,0,0,0.52)] backdrop-blur-[2px] transition-colors cursor-pointer"
  >
                    {heroConfig.secondaryCtaLabel || "CONSULTATION"}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>}

      {
    /* 2. Exact Screenshot 230213 Cream Trust Marquee Strip with ✦ Diamond Stars */
  }
      <TrustMarqueeStrip />

      {
    /* 2b. Animated Stick-Art "Shop by Purpose" Showcase (Context-matched to live catalog products) */
  }
      <Suspense fallback={null}>
        <ShopByPurposeStickArt
          products={publishedProducts}
          onSelectCategory={(cat) => navigate("shop", { categoryFilter: cat, subcategoryFilter: "" })}
          onViewAll={() => navigate("shop", { categoryFilter: "All", subcategoryFilter: "" })}
        />
      </Suspense>

      {
    /* 2c. Scheduled Promotional Banners Managed Live in Admin CMS */
  }
      {activeBanners.length > 0 && <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-6 flex flex-col gap-4">
          <div className={`grid grid-cols-1 ${activeBanners.length > 1 ? "md:grid-cols-2" : ""} gap-4`}>
            {activeBanners.map((ban) => {
              const resolvedImageKey =
                ban.id === "ban-1" && ban.imageKey === "heroNavagraha"
                  ? "nepalRudrakshBanner"
                  : ban.id === "ban-2" && ban.imageKey === "shriYantra"
                  ? "consultationBanner"
                  : ban.imageKey;
              return (
                <div
                  key={ban.id}
                  className="relative overflow-hidden rounded-[16px] border border-[#E8E0D4] bg-[#221C18] min-h-[184px] flex items-center"
                >
                  <SmartImage
                    imageKey={resolvedImageKey}
                    alt={ban.title}
                    className="absolute inset-0 w-full h-full object-cover object-right opacity-85"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-r from-[#1A130D]/95 via-[#1A130D]/72 to-[#1A130D]/15"
                  />
                  <div className="relative z-10 p-6 sm:p-7 flex flex-col items-start gap-2 text-white max-w-[330px] sm:max-w-[360px]">
                    <span className="font-label text-[10px] uppercase tracking-[0.12em] text-[#C3A362] font-semibold">
                      Featured Highlight
                    </span>
                    <h3 className="font-headline text-[21px] sm:text-[24px] leading-snug font-medium">
                      {ban.title}
                    </h3>
                    {ban.subtitle && <p className="font-body text-[12.5px] text-[#EDE6DA] leading-relaxed">{ban.subtitle}</p>}
                    <button
                      type="button"
                      onClick={() => navigate(ban.ctaRoute)}
                      className="mt-1 rounded-full bg-white hover:bg-[#8B4726] text-[#221C18] hover:text-white px-4 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.07em] transition-colors cursor-pointer"
                    >
                      {ban.ctaLabel} →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>}

      {
    /* 2d. Botanical Stick-Art "Shop by Rashi" Banner (Desktop 12-Col / Mobile 3-Col Responsive) */
  }
      <Suspense fallback={null}>
        <ShopByRashiBanner
          products={publishedProducts}
          onNavigate={(r, opts) => navigate(r, opts)}
          onOpenProduct={(productId) => navigate("product", { productId })}
        />
      </Suspense>

      {
    /* 3. Exact Screenshot 230220 Italic Gold "Our Collections" Circular Gold-Ring Row */
  }
      <CircularCollectionsRow
    products={publishedProducts}
    categories={visibleCategories}
    onSelectCategory={(cat) => navigate("shop", { categoryFilter: cat, subcategoryFilter: "" })}
  />

      {
    /* 4. Best Selling Products — Distinct Warm-Cream Auto-Scrolling Portrait Marquee */
  }
      <BestsellersShowcaseCarousel
    products={bestSellers}
    onViewAll={() => navigate("shop")}
    onOpenProduct={(productId) => navigate("product", { productId })}
  />

      {
    /* 5. Real Store Coupons Banner (Centered Offer Carousel Strip) */
  }
      <CouponBadgeStrip
    coupons={coupons}
    shippingRules={shippingRules}
    variant="banner"
    title="Available Offers"
  />

      {
    /* 6. New Arrivals — Distinct Crisp White 4-Column Product Card Grid (Zero Overlap with Best Sellers) */
  }
      {newArrivals.length > 0 && <section aria-labelledby="new-arrivals-heading" className="relative w-full bg-[radial-gradient(ellipse_at_top,#FFFFFF_0%,#FCF8F0_70%,#F8F0E2_100%)] py-12 sm:py-14 border-b border-[#EFE8DC] overflow-hidden">
          <Suspense fallback={null}><HeritageSectionBackdrop subtle /></Suspense>
          <div className="relative z-10 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-7">
            <div className="flex flex-col items-center justify-center text-center gap-2.5">
              <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#8B4726] font-semibold">
                Recently Added
              </span>
              <h2 id="new-arrivals-heading" className="font-headline text-[30px] sm:text-[40px] leading-tight font-normal text-[#221C18]">
                {t("newArrivals")}
              </h2>
              <button
                type="button"
                onClick={() => navigate("shop")}
                className="mt-1 px-6 py-2.5 rounded-full bg-[#221C18] hover:bg-[#8B4726] text-white font-label text-[11.5px] font-semibold uppercase tracking-[0.07em] transition-colors cursor-pointer"
              >
                View All Products →
              </button>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 items-stretch">
              {newArrivals.map((prod) => {
                const rating = getProductRating(prod.id);
                return (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    isWished={wishlist.includes(prod.id)}
                    ratingAvg={rating.avg}
                    ratingCount={rating.count}
                    couponHint={getCouponHintForProduct(prod)}
                    freeShippingThreshold={shippingRules?.freeShippingThreshold}
                    onOpen={() => navigate("product", { productId: prod.id })}
                    onQuickView={() => setQuickViewProduct(prod)}
                    onToggleWishlist={() => toggleWishlist(prod.id)}
                    onAddToCart={() => addToCart(prod.id)}
                  />
                );
              })}
            </div>
          </div>
        </section>}

      {
    /* 7. Exact Screenshot 230247 Framed 5-Step Horizontal Journey Card + 4-Pillar Trust Bar */
  }
      <HorizontalOriginJourneyCard />

      {
    /* 8. Exact Screenshot 230257 Asymmetric 3+2 Bento Grid ("Explore AstroLogical Solutions™") */
  }
      <ExploreCollectionsBento
    products={publishedProducts}
    onNavigateShop={(opts) => navigate("shop", {
      categoryFilter: opts?.categoryFilter ?? "All",
      subcategoryFilter: "",
      featuredGroup: opts?.featuredGroup || ""
    })}
  />

      {/* Interactive Rudraksha & Numerology Calculators with 2D Stick-Art Comic Dialogues */}
      <Suspense fallback={null}>
        <HomepageCalculatorsSection
          products={publishedProducts}
          wishlist={wishlist}
          onOpenProduct={(productId) => navigate("product", { productId })}
          onQuickView={(prod) => setQuickViewProduct(prod)}
          onToggleWishlist={(id) => toggleWishlist(id)}
          onAddToCart={(id) => addToCart(id)}
          navigate={navigate}
        />
      </Suspense>

      {
    /* 6. Featured Curated Groups (PRD R06 4 Image-Led Tiles) */
  }
      <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-6">
        <div className="text-center max-w-xl mx-auto">
          <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold">
            Signature Ranges
          </span>
          <h2 className="font-headline text-[26px] sm:text-[32px] leading-tight font-semibold text-[#221C18] mt-0.5">
            Explore Curated Spiritual Lines
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {curatedGroups.map((grp) => {
    const grpItems = publishedProducts.filter((p) => p.featuredGroup === grp.group);
    const grpCount = grpItems.length;
    const grpImg = grp.fixedSrc || grpItems.find((p) => p.imageUrl)?.imageUrl || (grp.group === "Premium Rudraksh" ? publishedProducts.find((p) => p.category === "Rudraksh" && p.imageUrl)?.imageUrl : grp.group === "Special Gemstone Bracelets" ? publishedProducts.find((p) => p.category === "Bracelets" && p.imageUrl)?.imageUrl : grp.group === "Exclusive Pooja Products" ? "/src/assets/images/products/brass-shankh-stand.webp" : publishedProducts.find((p) => p.category === "Shankh & Sea Shells" && p.imageUrl)?.imageUrl);
    return <button
      key={grp.group}
      type="button"
      onClick={() => navigate("shop", { categoryFilter: "All", featuredGroup: grp.group })}
      className="group relative aspect-[4/5] overflow-hidden rounded-[14px] border border-[#E6DAC7] bg-[#221C18] text-left cursor-pointer"
    >
                <SmartImage
      imageKey={grp.imageKey}
      src={grpImg}
      strictSrc={Boolean(grp.fixedSrc)}
      alt={grp.group}
      className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.05]"
    />
                <div
      aria-hidden="true"
      className="absolute inset-0 bg-gradient-to-t from-[#1A130D]/95 via-[#1A130D]/42 to-transparent"
    />
                <div className="relative z-10 h-full p-5 flex flex-col justify-end gap-1 text-white">
                  <span className="font-label text-[10.5px] uppercase tracking-[0.1em] text-[#C3A362] font-semibold">
                    {grp.label}
                  </span>
                  <h3 className="font-headline text-[22px] leading-snug font-semibold">{grp.group}</h3>
                  <p className="font-body text-[12px] text-[#E8E0D4] leading-snug">{grp.desc}</p>
                  <span className="font-label text-[11.5px] text-white underline underline-offset-4 pt-1.5">
                    {grpCount > 0 ? `Shop ${grpCount} items` : "Explore Collection"} →
                  </span>
                </div>
              </button>;
  })}
        </div>
      </section>

      {
    /* 7. Complete Product Catalogue (Tabbed Filter Grid) */
  }
      <section className="w-full bg-white border-t border-[#E8E0D4] py-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-3.5">
            <div>
              <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold">
                Store Catalogue
              </span>
              <h2 className="font-headline text-[26px] sm:text-[32px] leading-tight font-semibold text-[#221C18] mt-0.5">
                Featured Products
              </h2>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-b border-[#E8E0D4] w-full max-w-4xl">
              <button
    type="button"
    onClick={() => {
      setActiveCollectionTab("All");
      setActiveSubcategoryTab("");
    }}
    className={`pb-2.5 px-1 font-label text-[12px] whitespace-nowrap transition-colors border-b-2 -mb-px cursor-pointer ${activeCollectionTab === "All" ? "border-[#221C18] text-[#221C18] font-semibold" : "border-transparent text-[#625B54] hover:text-[#221C18]"}`}
  >
                All
              </button>
              {visibleCategories.map((cat) => <button
    key={cat.id}
    type="button"
    onClick={() => {
      setActiveCollectionTab(cat.id);
      setActiveSubcategoryTab("");
    }}
    className={`pb-2.5 px-1 font-label text-[12px] whitespace-nowrap transition-colors border-b-2 -mb-px cursor-pointer ${activeCollectionTab === cat.id ? "border-[#221C18] text-[#221C18] font-semibold" : "border-transparent text-[#625B54] hover:text-[#221C18]"}`}
  >
                  {cat.label}
                </button>)}
            </div>

            {activeCategoryObj && activeCategoryObj.subcategories?.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveSubcategoryTab("")}
                  className={`px-3 py-1 text-[11.5px] font-label border rounded-[4px] transition-colors cursor-pointer ${
                    !activeSubcategoryTab
                      ? "bg-[#221C18] text-white border-[#221C18]"
                      : "bg-[#FDFBF5] text-[#4A443E] border-[#DFD5C5] hover:border-[#8B4726]"
                  }`}
                >
                  All {activeCategoryObj.label}
                </button>
                {activeCategoryObj.subcategories.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setActiveSubcategoryTab(sub)}
                    className={`inline-flex items-center gap-1.5 pl-1.5 pr-3 py-1 text-[11.5px] font-label border rounded-[5px] transition-colors cursor-pointer ${
                      activeSubcategoryTab === sub
                        ? "bg-[#8B4726] text-white border-[#8B4726]"
                        : "bg-white text-[#4A443E] border-[#DFD5C5] hover:border-[#8B4726]"
                    }`}
                  >
                    <span className="w-[20px] h-[20px] rounded-[4px] bg-[#FDFBF5] border border-[#E6DAC7] flex items-center justify-center shrink-0">
                      <SubcategoryIcon name={sub} className="w-[16px] h-[16px]" />
                    </span>
                    <span>{sub}</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    navigate("shop", {
                      categoryFilter: activeCategoryObj.id,
                      subcategoryFilter: activeSubcategoryTab
                    })
                  }
                  className="px-2.5 py-1 text-[11.5px] font-label font-semibold text-[#8B4726] hover:text-[#221C18] underline underline-offset-2 cursor-pointer"
                >
                  View in Shop →
                </button>
              </div>
            )}
          </div>

          {backendStatus === "loading" && publishedProducts.length === 0 ? <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {[0, 1, 2, 3].map((idx) => <div key={idx} className="aspect-[4/5] bg-[#F2EDE4] animate-pulse" />)}
            </div> : catalogProducts.length > 0 ? <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {catalogProducts.map((prod) => {
    const rating = getProductRating(prod.id);
    return <ProductCard
      key={prod.id}
      product={prod}
      isWished={wishlist.includes(prod.id)}
      ratingAvg={rating.avg}
      ratingCount={rating.count}
      couponHint={getCouponHintForProduct(prod)}
      freeShippingThreshold={shippingRules?.freeShippingThreshold}
      onOpen={() => navigate("product", { productId: prod.id })}
      onQuickView={() => setQuickViewProduct(prod)}
      onToggleWishlist={() => toggleWishlist(prod.id)}
      onAddToCart={() => addToCart(prod.id)}
    />;
  })}
            </div> : <p className="font-body text-[13.5px] text-[#625B54] py-8 text-center">
              No published products in this collection yet.
            </p>}

          <div className="flex justify-center pt-2">
            <GlassButton variant="outline" size="lg" onClick={() => navigate("shop")}>
              {t("browseAll")} Products
            </GlassButton>
          </div>
        </div>
      </section>

      {
    /* 8B. 1:1 Reference Comparison — Natural vs Treated (Screenshot 225417) */
  }
      <AuthenticVsTreatedSection />

      {
    /* 9. Single Consolidated Consultancy & Astrology Services Banner (all flows live on their dedicated pages) */
  }
      <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="rounded-[18px] bg-[#221C18] border border-[#3A2F27] text-[#FDFBF5] p-6 sm:p-9 flex flex-col items-center text-center gap-5">
          <div className="max-w-2xl flex flex-col items-center gap-1.5">
            <span className="font-label text-[10.5px] uppercase tracking-[0.14em] text-[#C3A362] font-semibold">
              Our Consultation Services
            </span>
            <h2 className="font-headline text-[24px] sm:text-[32px] leading-snug font-normal text-white">
              Need Personal Astrology, Numerology or Vastu Guidance?
            </h2>
            <p className="font-body text-[13.5px] text-[#CFC6BA] leading-relaxed">
              Explore all consultation types together in one place — with simple guides, transparent fees, and easy booking.
            </p>
          </div>
          <div className="w-full flex flex-wrap items-center justify-center gap-2.5">
            <button
    type="button"
    onClick={() => navigate("astrology", { consultationService: "Astrology" })}
    className="rounded-full bg-[#C3A362] hover:bg-[#D4B473] text-[#1E160E] px-6 py-2.5 font-label text-[11.5px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap"
  >
              Our Consultation Services →
            </button>
            <button
    type="button"
    onClick={() => navigate("kundali")}
    className="rounded-full border border-white/25 hover:border-[#C3A362] text-white hover:text-[#F6E2B8] px-5 py-2.5 font-label text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap"
  >
              Free Kundali
            </button>
          </div>
        </div>
      </section>

      {
    /* 10. Why Choose AstroLogical Solutions™ + Founder Story */
  }
      <section className="relative w-full bg-[radial-gradient(ellipse_at_top,#FFFDF8_0%,#FAF4E9_68%,#F5ECDD_100%)] border-t border-[#E6DAC7] overflow-hidden">
        <Suspense fallback={null}><HeritageSectionBackdrop subtle /></Suspense>
        <div className="relative z-10 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-9">
        <div className="flex flex-col items-center text-center gap-3 border-b border-[#E8E0D4] pb-5">
          <div>
            <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold">
              Our Standards
            </span>
            <h2 className="font-headline text-[28px] sm:text-[34px] leading-tight font-semibold text-[#221C18] mt-1">
              Why Choose<br />
              AstroLogical Solutions™
            </h2>
          </div>
          <Suspense fallback={null}><ConfiguredCouriersRow label="Delivery Partners" /></Suspense>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
          {whyChooseUs.filter((w) => w.visible).slice(0, 6).map((w) => <div key={w.id} className="flex items-start gap-3">
                <span className="w-9 h-9 bg-[#F7F4EE] border border-[#E8E0D4] text-[#8B4726] flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {w.icon}
                  </span>
                </span>
                <div className="flex flex-col gap-0.5">
                  <h3 className="font-title text-[14px] font-semibold text-[#221C18]">{w.title}</h3>
                  <p className="font-body text-[12px] text-[#625B54] leading-relaxed">{w.description}</p>
                </div>
              </div>)}
        </div>

        {
    /* Calm Founder & Brand Story Strip */
  }
        <div className="bg-[#FDFBF5] border border-[#E8E0D4] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl flex flex-col gap-1.5">
            <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold">
              About AstroLogical Solutions™
            </span>
            <h3 className="font-headline text-[24px] sm:text-[28px] font-semibold text-[#221C18] leading-snug">
              Rooted in Tradition, Presented with Clarity
            </h3>
            <p className="font-body text-[13.5px] text-[#625B54] leading-relaxed">
              Founded by Maniesh RK Sharma in Muzaffarnagar, Uttar Pradesh, AstroLogical Solutions™ brings together
              traditional Vedic guidance and honestly described spiritual products — with transparent MRP, GST billing,
              and pan-India delivery.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
            <GlassButton variant="outline" size="md" onClick={() => navigate("about")}>
              Learn About Us
            </GlassButton>
            <GlassButton variant="primary" size="md" onClick={() => navigate("contact")}>
              Contact Support
            </GlassButton>
          </div>
        </div>
        </div>
      </section>

      {
    /* 11. 1:1 Reference Reviews Carousel (Real DB Approved Reviews — Screenshot 225442) */
  }
      <ReviewsCarouselSection
    reviews={approvedReviews}
    avgRating={avgRating}
    settings={settings}
    onWriteReviewFallback={() => navigate("shop")}
  />

      {
    /* 12. 1:1 Reference Editorial Blogs Section with Terracotta VIEW MORE CTA */
  }
      <EditorialBlogsSection
    articles={liveArticles}
    onNavigate={(r, opts) => navigate(r, opts)}
  />

      {
    /* 13. Newsletter & Custom Request Strip */
  }
      <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form
    onSubmit={handleNewsSubmit}
    className="lg:col-span-7 bg-[#FDFBF5] border border-[#E8E0D4] p-6 md:p-7 flex flex-col justify-between gap-3.5"
  >
          <div>
            <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold">
              Stay Informed
            </span>
            <h2 className="font-headline text-[24px] font-semibold text-[#221C18] mt-0.5">
              New Arrivals &amp; Seasonal Offers
            </h2>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 min-w-0">
              <GlassInput
    type="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    placeholder="Enter your email address"
    required
  />
            </div>
            <GlassButton type="submit" variant="primary" size="md">
              Subscribe
            </GlassButton>
          </div>
          <label className="inline-flex items-center gap-2 text-[11.5px] font-body text-[#625B54] cursor-pointer">
            <input
    type="checkbox"
    checked={consent}
    onChange={(e) => setConsent(e.target.checked)}
    className="rounded border-[#C8BEB0] accent-[#8B4726]"
  />
            <span>Send occasional product updates and offers (unsubscribe anytime).</span>
          </label>
          {newsFeedback && <p className={`font-mono text-[11.5px] ${newsFeedback.ok ? "text-[#5A8759]" : "text-[#B23F2D]"}`}>
              {newsFeedback.msg}
            </p>}
        </form>

        <div className="lg:col-span-5 bg-[#221C18] text-[#FDFBF5] p-6 md:p-7 flex flex-col justify-between items-center text-center gap-4">
          <div>
            <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#C3A362] font-semibold">
              Bespoke Sourcing
            </span>
            <h2 className="font-headline text-[24px] font-semibold text-white mt-0.5">
              Custom Orders &amp; Consultations
            </h2>
            <p className="font-body text-[12.5px] text-[#CBC3B8] mt-1.5 leading-relaxed">
              Request a specific gemstone, custom mala, or curated puja kit — or schedule a personal session.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
            <GlassButton variant="gold" size="md" onClick={() => navigate("product-on-demand")}>
              {t("productOnDemand")}
            </GlassButton>
            <GlassButton
    variant="dark-glass"
    size="md"
    onClick={() => navigate("astrology", { consultationService: "Astrology" })}
  >
              {t("bookConsultation")}
            </GlassButton>
          </div>
        </div>
      </section>

      {quickViewProduct && (
        <Suspense fallback={null}>
          <QuickViewModal
            product={quickViewProduct}
            onClose={() => setQuickViewProduct(null)}
          />
        </Suspense>
      )}
    </StorefrontLayout>;
};
export {
  HomePage
};
