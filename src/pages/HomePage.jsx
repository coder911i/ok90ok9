import { useMemo, useState } from "react";
import { ConfiguredCouriersRow } from "../components/CourierLogos";
import { HeroBrandShowcase } from "../components/HeroBrandShowcase";
import {
  AuthenticVsTreatedSection,
  BestsellersShowcaseCarousel,
  CircularCollectionsRow,
  EditorialBlogsSection,
  ExploreCollectionsBento,
  FeaturedProductsCarousel,
  HorizontalOriginJourneyCard,
  ReviewsCarouselSection,
  TrustMarqueeStrip
} from "../components/NaturalShankhSections";
import { HomepageCalculatorsSection } from "../components/HomepageCalculatorsSection";
import { QuickViewModal } from "../components/QuickViewModal";
import { CategoryStickArtIcon, ShopByPurposeStickArt } from "../components/ShopByPurposeStickArt";
import { ShopByRashiBanner } from "../components/ShopByRashiBanner";
import { SmartImage } from "../components/SmartImage";
import { StorefrontLayout } from "../components/StorefrontLayout";
import { CouponBadgeStrip, formatCouponBenefit, getActiveCoupons } from "../components/ui/CouponBadgeStrip";
import { GlassButton } from "../components/ui/GlassButton";
import { GlassInput } from "../components/ui/GlassInput";
import { ProductCard } from "../components/ui/ProductCard";
import { useLanguage } from "../context/LanguageContext";
import { useStore } from "../context/StoreContext";
function resolveCategoryImageKey(label, fallbackKey) {
  if (/gemstone|ratna|sapphire|ruby|emerald/i.test(label)) return "gemstonesCollection";
  if (/pooja|puja|vastu|yantra|shankh|temple|shivling|shaligram/i.test(label)) return "pujaVastu";
  if (/rudraksh/i.test(label)) return "rudraksha";
  if (/mala|tulsi|wood|bracelet|jewel/i.test(label)) return "tulsiMala";
  if (/crystal/i.test(label)) return "crystalTree";
  return fallbackKey;
}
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
  const categoryCards = useMemo(() => {
    const withCounts = visibleCategories.map((cat) => {
      const catItems = publishedProducts.filter((p) => p.category === cat.id);
      const repImage = cat.imageUrl || catItems.find((i) => i.imageUrl)?.imageUrl;
      return {
        cat,
        count: catItems.length,
        repImage,
        imageKey: resolveCategoryImageKey(cat.label, cat.imageKey)
      };
    });
    const populated = withCounts.filter((c) => c.count > 0).sort((a, b) => b.count - a.count);
    return populated.length > 0 ? populated : withCounts;
  }, [visibleCategories, publishedProducts]);
  const populatedTabs = useMemo(
    () => categoryCards.slice(0, 5).map((c) => c.cat.id),
    [categoryCards]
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
      const ranked = publishedProducts.filter((p) => (unitsSold.get(p.id) || 0) > 0).sort((a, b) => (unitsSold.get(b.id) || 0) - (unitsSold.get(a.id) || 0));
      for (const p of ranked.slice(0, 10)) add(p);
    }
    const catOrder = Array.from(new Set(categoryCards.map((c) => c.cat.id)));
    const flaggedPool = publishedProducts.filter((p) => p.isBestSeller && Boolean(p.imageUrl));
    const fallbackPool = publishedProducts.filter((p) => Boolean(p.imageUrl));
    const pools = flaggedPool.length > 0 ? [flaggedPool, fallbackPool] : [fallbackPool];
    for (const pool of pools) {
      for (let round = 0; round < 3 && picked.length < 10; round++) {
        for (const catId of catOrder) {
          const match = pool.find((p) => p.category === catId && !seenIds.has(p.id));
          if (match) {
            add(match);
            if (picked.length >= 10) break;
          }
        }
      }
    }
    for (const p of publishedProducts) {
      if (picked.length >= 10) break;
      add(p);
    }
    return picked.slice(0, 10);
  }, [publishedProducts, orders, bestSellerMode, categoryCards]);
  const catalogProducts = useMemo(() => {
    if (activeCollectionTab !== "All") {
      return publishedProducts.filter((p) => p.category === activeCollectionTab).slice(0, 8);
    }
    const picked = [];
    const seenIds = /* @__PURE__ */ new Set();
    const catOrder = categoryCards.map((c) => c.cat.id);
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
  }, [publishedProducts, activeCollectionTab, categoryCards]);
  const newArrivals = useMemo(() => {
    const seen = new Set(bestSellers.map((p) => p.id));
    return publishedProducts.filter((p) => p.isNewArrival && !seen.has(p.id)).slice(0, 4);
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
      {heroConfig.visible && <div className="p-0 bg-white">
          <section className="relative w-full min-h-[450px] sm:min-h-[500px] lg:min-h-[540px] rounded-none bg-[#F8F5EE] overflow-hidden flex items-center justify-center border-b border-[#EAE2D6]">
            <HeroBrandShowcase />

            {
    /* Soft centered radial cream wash so centered serif + italic terracotta headline reads effortlessly */
  }
            <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(253,251,245,0.92)_0%,rgba(253,251,245,0.62)_48%,rgba(253,251,245,0.16)_100%)]"
  />

            <div className="pointer-events-none relative z-10 max-w-[1360px] w-full mx-auto px-5 sm:px-10 lg:px-12 py-12 sm:py-16 flex flex-col items-center justify-center text-center">
              <div className="max-w-2xl mx-auto flex flex-col items-center text-center gap-3.5">
                <div className="flex flex-col items-center justify-center gap-1.5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C8A756] text-[#1E160E] shadow-xs">
                    <img
                      src="/favicon.png"
                      alt="AstroLogical Solutions™"
                      className="w-5 h-5 rounded-full object-contain bg-white p-0.5 shrink-0"
                    />
                    <span className="font-label text-[10px] font-bold uppercase tracking-[0.09em]">
                      AstroLogical Solutions™
                    </span>
                  </div>
                  <span className="font-label text-[10.5px] sm:text-[11px] uppercase tracking-[0.14em] text-[#5E5247] font-semibold">
                    An Integrated Astrology &amp; Spiritual Solution
                  </span>
                </div>
                <h1 className="font-headline text-[36px] sm:text-[48px] lg:text-[56px] leading-[1.03] font-medium text-[#221C18] tracking-[-0.015em] text-center">
                  {heroConfig.headline || <>
                      Sacred essentials, crafted
                      <br />
                      <em className="italic font-normal text-[#8B4726]">for daily harmony.</em>
                    </>}
                </h1>
                <p className="font-body text-[14px] sm:text-[15px] text-[#4A423C] leading-relaxed max-w-lg text-center mx-auto">
                  {heroConfig.description || t("heroDesc")}
                </p>
                <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
    type="button"
    onClick={() => navigate("shop")}
    className="rounded-full bg-[#221C18]/92 hover:bg-[#8B4726] text-white px-6 py-3 font-label text-[11.5px] font-semibold uppercase tracking-[0.07em] shadow-[0_4px_16px_-6px_rgba(34,28,24,0.25)] transition-colors cursor-pointer"
  >
                    {heroConfig.primaryCtaLabel || "SHOP COLLECTIONS"} →
                  </button>
                  <button
    type="button"
    onClick={() => navigate("astrology", { consultationService: "Astrology" })}
    className="rounded-full bg-white hover:bg-[#8B4726] text-[#221C18] hover:text-white border border-[#DED4C3] hover:border-[#8B4726] px-5 py-3 font-label text-[11.5px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer"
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
      <ShopByPurposeStickArt
    products={publishedProducts}
    onSelectCategory={(cat) => navigate("shop", { categoryFilter: cat, subcategoryFilter: "" })}
    onViewAll={() => navigate("shop", { categoryFilter: "All", subcategoryFilter: "" })}
  />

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
      <ShopByRashiBanner
    products={publishedProducts}
    onNavigate={(r, opts) => navigate(r, opts)}
    onOpenProduct={(productId) => navigate("product", { productId })}
  />

      {
    /* 3. Exact Screenshot 230220 Italic Gold "Our Collections" Circular Gold-Ring Row */
  }
      <CircularCollectionsRow
    products={publishedProducts}
    categories={visibleCategories}
    onSelectCategory={(cat) => navigate("shop", { categoryFilter: cat, subcategoryFilter: "" })}
  />

      {
    /* 4. Exact Screenshot 230220 "Our Bestsellers" Tall Portrait Showcase Carousel */
  }
      <BestsellersShowcaseCarousel
    products={bestSellers.length > 0 ? bestSellers : publishedProducts.slice(0, 6)}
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
    /* 6. Exact Screenshot 230228 Featured Products Carousel (Pill QUICK VIEW Cards) */
  }
      <FeaturedProductsCarousel
    title="Our Most Selling"
    ctaLabel="VIEW ALL PRODUCTS"
    products={catalogProducts.length > 0 ? catalogProducts : publishedProducts.slice(0, 8)}
    wishlist={wishlist}
    freeShippingThreshold={shippingRules?.freeShippingThreshold}
    getRating={getProductRating}
    getCouponHint={getCouponHintForProduct}
    onViewAll={() => navigate("shop")}
    onOpenProduct={(productId) => navigate("product", { productId })}
    onQuickView={(prod) => setQuickViewProduct(prod)}
    onToggleWishlist={(id) => toggleWishlist(id)}
    onAddToCart={(id) => addToCart(id)}
  />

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
      <HomepageCalculatorsSection
        products={publishedProducts}
        wishlist={wishlist}
        onOpenProduct={(productId) => navigate("product", { productId })}
        onQuickView={(prod) => setQuickViewProduct(prod)}
        onToggleWishlist={(id) => toggleWishlist(id)}
        onAddToCart={(id) => addToCart(id)}
        navigate={navigate}
      />

      {
    /* 4. Shop by Categories — Polished Stick-Art Icon + Real Product Photography Grid */
  }
      <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col gap-7">
        <div className="flex flex-col items-center justify-center text-center gap-2">
          <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#8B4726] font-semibold">
            Curated Catalog
          </span>
          <h2 className="font-headline text-[30px] sm:text-[38px] leading-tight font-normal text-[#221C18]">
            {t("catHeading")}
          </h2>
          <p className="font-body text-[13.5px] text-[#625B54] max-w-xl">
            Browse every authentic category across our live inventory, paired with hand-crafted line-art emblems.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {categoryCards.map(({ cat, count, repImage, imageKey }) => <button
    key={cat.id}
    type="button"
    onClick={() => navigate("shop", { categoryFilter: cat.id, subcategoryFilter: "" })}
    className="group flex flex-col h-full rounded-[16px] bg-white border border-[#E6DAC7] hover:border-[#8B4726] overflow-hidden text-center transition-all duration-200 hover:-translate-y-1 shadow-[0_2px_10px_-6px_rgba(34,28,24,0.06)] hover:shadow-[0_16px_30px_-16px_rgba(139,71,38,0.18)] cursor-pointer"
  >
              <div className="relative w-full aspect-[16/11] sm:aspect-[4/3.6] bg-[#FDFBF5] p-5 sm:p-4 flex items-center justify-center overflow-hidden border-b border-[#EFE6D6]">
                <SmartImage
    imageKey={imageKey}
    src={repImage}
    strictSrc={Boolean(repImage)}
    alt={cat.label}
    className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.06]"
  />
              </div>
              <div className="px-4 py-5 sm:py-4 flex flex-col items-center justify-center gap-2.5 bg-white flex-1 w-full min-w-0">
                <span className="w-10 h-10 rounded-[10px] bg-[#FDFBF5] border border-[#EAE0D0] text-[#8B4726] group-hover:bg-[#8B4726] group-hover:text-white group-hover:border-[#8B4726] flex items-center justify-center shrink-0 mx-auto transition-colors">
                  <CategoryStickArtIcon category={cat.label} className="w-5 h-5" />
                </span>
                <div className="flex flex-col items-center justify-center gap-0.5 w-full min-w-0">
                  <h3 className="font-headline text-[17px] sm:text-[16px] font-medium text-[#221C18] group-hover:text-[#8B4726] transition-colors leading-snug whitespace-nowrap truncate max-w-full">
                    {cat.label}
                  </h3>
                  <span className="font-body text-[12px] text-[#625B54] tabular-nums block">
                    {count > 0 ? `${count} ${count === 1 ? "item" : "items"}` : "Explore"}
                  </span>
                </div>
              </div>
            </button>)}
        </div>

        <div className="flex justify-center pt-1">
          <button
    type="button"
    onClick={() => navigate("shop", { categoryFilter: "All", subcategoryFilter: "" })}
    className="font-label text-[12px] font-semibold uppercase tracking-[0.08em] text-[#221C18] hover:text-[#8B4726] border-b border-[#C3A362] hover:border-[#8B4726] pb-1 transition-colors cursor-pointer"
  >
            View Complete Catalog →
          </button>
        </div>
      </section>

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

            <div className="flex flex-wrap items-center justify-center gap-4 border-b border-[#E8E0D4] w-full max-w-2xl">
              <button
    type="button"
    onClick={() => setActiveCollectionTab("All")}
    className={`pb-2.5 px-1 font-label text-[12.5px] whitespace-nowrap transition-colors border-b-2 -mb-px cursor-pointer ${activeCollectionTab === "All" ? "border-[#221C18] text-[#221C18] font-semibold" : "border-transparent text-[#625B54] hover:text-[#221C18]"}`}
  >
                All
              </button>
              {populatedTabs.map((catId) => <button
    key={catId}
    type="button"
    onClick={() => setActiveCollectionTab(catId)}
    className={`pb-2.5 px-1 font-label text-[12.5px] whitespace-nowrap transition-colors border-b-2 -mb-px cursor-pointer ${activeCollectionTab === catId ? "border-[#221C18] text-[#221C18] font-semibold" : "border-transparent text-[#625B54] hover:text-[#221C18]"}`}
  >
                  {catId}
                </button>)}
            </div>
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
    /* 8. Distinct New Arrivals */
  }
      {newArrivals.length > 0 && <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-12 pt-4 flex flex-col gap-6">
          <div className="flex items-end justify-between gap-4 border-b border-[#E8E0D4] pb-3.5">
            <div>
              <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold block">
                Recently Added
              </span>
              <h2 className="font-headline text-[26px] sm:text-[32px] leading-tight font-semibold text-[#221C18] mt-0.5">
                {t("newArrivals")}
              </h2>
            </div>
            <button
    type="button"
    onClick={() => navigate("shop")}
    className="font-label text-[12px] font-semibold text-[#221C18] hover:text-[#8B4726] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
  >
              View Store →
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {newArrivals.map((prod) => {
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
          </div>
        </section>}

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
      <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-9">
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
          <ConfiguredCouriersRow label="Delivery Partners" />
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

      <QuickViewModal
    product={quickViewProduct}
    onClose={() => setQuickViewProduct(null)}
  />
    </StorefrontLayout>;
};
export {
  HomePage
};
