import React, { useMemo, useRef, useState } from "react";
import { Award, HeartHandshake, ReceiptText, ShieldCheck } from "lucide-react";
import journeySourcing2d from "../assets/images/journey_sourcing_2d_1798134879746.jpg";
import journeySelection2d from "../assets/images/journey_selection_2d_1798134880490.jpg";
import journeyProcess2d from "../assets/images/journey_process_2d_1798134880847.jpg";
import journeyHandpicked2d from "../assets/images/journey_handpicked_2d_1798134879971.jpg";
import journeyStudio2d from "../assets/images/journey_studio_2d_1798134880955.jpg";
import bentoPoojaWatercolor from "../assets/images/bento_pooja_watercolor_1798459470519.jpg";
import bentoShankhWatercolor from "../assets/images/bento_shankh_watercolor_1798459472541.jpg";
import bentoRudrakshaWatercolor from "../assets/images/bento_rudraksha_watercolor_1798459472970.jpg";
import bentoTulsiWatercolor from "../assets/images/bento_tulsi_watercolor_1798459473711.jpg";
import { formatINR } from "../data/seedData";
import { DhoopSticksCorner } from "./DhoopSticksCorner";
import { HeritageSectionBackdrop } from "./HeritageSectionBackdrop";
import { SmartImage } from "./SmartImage";
import { getCategoryDisplayName, isNamastubhyamProduct, NamastubhyamLogoBadge } from "./SubcategoryIcon";
import { ProductCard } from "./ui/ProductCard";
const TRUST_MARQUEE_ITEMS = [
  "100% Authentic Origin",
  "Hand-Selected Specimens",
  "Transparent GST Billing",
  "Pan-India Insured Dispatch",
  "Honest Natural Status"
];
const TrustMarqueeStrip = () => <div className="w-full bg-[#FDFBF5] border-y border-[#EAE2D6] py-3 overflow-hidden select-none">
    <div className="flex items-center whitespace-nowrap animate-marquee">
      {[0, 1, 2, 3].map((dup) => <React.Fragment key={dup}>
          {TRUST_MARQUEE_ITEMS.map((item, idx) => <span
  key={`${dup}-${idx}`}
  className="inline-flex items-center gap-6 mx-6 font-headline text-[16px] sm:text-[18px] text-[#6B240E] tracking-[0.01em]"
>
              <span className="text-[12px] text-[#7A2A10]" aria-hidden="true">
                ✦
              </span>
              <span>{item}</span>
            </span>)}
        </React.Fragment>)}
    </div>
  </div>;
const CIRCULAR_COLLECTIONS = [
  { label: "Nepal Rudraksh", imageKey: "rudraksha", category: "Rudraksh" },
  { label: "Devotional Mists", imageKey: "pujaVastu", category: "Sacred Devotional Mist" },
  { label: "Namastubhyam", imageKey: "pujaVastu", category: "Pooja Essentials" },
  { label: "Bracelets", imageKey: "tulsiMala", category: "Bracelets" },
  { label: "Tulsi & Malas", imageKey: "tulsiMala", category: "Tulsi & Wood Malas" },
  { label: "Shivling", imageKey: "pujaVastu", category: "Shivling" },
  { label: "Shaligram", imageKey: "pujaVastu", category: "Shaligram" },
  { label: "Shankh & Shells", imageKey: "shankh", category: "Shankh & Sea Shells" }
];
const CircularCollectionsRow = ({ products = [], categories = [], onSelectCategory }) => {
  const collectionItems = useMemo(() => {
    const visibleCats = (categories || []).filter((c) => c.visible !== false);
    const seen = new Set();
    if (visibleCats.length > 0) {
      return visibleCats
        .filter((cat) => {
          const key = String(cat.id || cat.label || "").trim().toLowerCase();
          if (!key || seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .map((cat) => {
          const matches = products.filter((p) => p.category === cat.id);
          const realSrc = cat.imageUrl || matches.find((p) => p.imageUrl)?.imageUrl;
          return {
            label: cat.label,
            imageKey: cat.imageKey || "pujaVastu",
            category: cat.id,
            realSrc,
            count: matches.length
          };
        });
    }
    return CIRCULAR_COLLECTIONS.filter((col) => {
      const key = String(col.category || col.label || "").trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    }).map((col) => {
      const matches = products.filter((p) => p.category === col.category);
      const realSrc = matches.find((p) => p.imageUrl)?.imageUrl;
      return { ...col, realSrc, count: matches.length };
    });
  }, [products, categories]);

  return (
    <section
      aria-label="Our Collections"
      className="relative w-full pt-12 pb-10 bg-[radial-gradient(ellipse_at_top,#FFFDF8_0%,#FCF6EC_65%,#F8F0E2_100%)] overflow-hidden"
    >
      <HeritageSectionBackdrop subtle />
      <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 text-center mb-8">
        <span className="font-label text-[13px] sm:text-[14.5px] uppercase tracking-[0.14em] text-[#8B4726] font-semibold">
          Browse by Category
        </span>
        <h2 className="font-headline italic text-[32px] sm:text-[42px] leading-tight font-normal text-[#B89A58] text-center mt-1.5">
          Our Collections
        </h2>
      </div>

      <div className="relative z-10 collections-marquee-viewport w-full overflow-hidden py-2">
        <div className="collections-marquee-track flex flex-nowrap w-max items-start">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1 ? "true" : undefined}
              className="flex flex-nowrap items-start gap-6 sm:gap-9 pr-6 sm:pr-9 shrink-0"
            >
              {collectionItems.map((col) => (
                <button
                  key={`${dup}-${col.category}`}
                  type="button"
                  tabIndex={dup === 1 ? -1 : undefined}
                  onClick={() => onSelectCategory(col.category)}
                  className="group flex flex-col items-center gap-2.5 w-[112px] sm:w-[136px] lg:w-[146px] shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#8B4726] rounded-[12px] py-1"
                >
                  <span className="w-[92px] h-[92px] sm:w-[116px] sm:h-[116px] lg:w-[126px] lg:h-[126px] rounded-full p-1.5 border-[1.5px] border-[#C3A362] bg-white shadow-[0_8px_20px_-14px_rgba(34,28,24,0.28)] transition-all duration-300 group-hover:scale-[1.04] group-hover:border-[#8B4726] group-hover:shadow-[0_12px_26px_-14px_rgba(139,71,38,0.38)] overflow-hidden shrink-0">
                    <SmartImage
                      imageKey={col.imageKey}
                      src={col.realSrc}
                      strictSrc={Boolean(col.realSrc)}
                      priority={dup === 0}
                      alt={col.label}
                      className="w-full h-full rounded-full object-contain bg-[#FDFBF5] p-1.5 transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                    />
                  </span>
                  <span className="flex flex-col items-center gap-0.5 text-center leading-snug w-full min-w-0">
                    <span className="font-headline text-[13px] sm:text-[14.5px] text-[#221C18] group-hover:text-[#8B4726] transition-colors line-clamp-2">
                      {col.label}
                    </span>
                    {col.count > 0 && (
                      <span className="font-label text-[10.5px] text-[#8A7A68] tracking-[0.03em] tabular-nums">
                        {col.count} {col.count === 1 ? "item" : "items"}
                      </span>
                    )}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
const BestsellersShowcaseCarousel = ({
  products,
  onViewAll,
  onOpenProduct
}) => {
  const uniqueProducts = useMemo(() => {
    const seen = new Set();
    return (products || []).filter((p) => {
      if (!p?.id || seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });
  }, [products]);

  if (uniqueProducts.length === 0) return null;

  return (
    <section
      aria-label="Best Selling Products"
      className="w-full bg-[#FDFBF5] border-y border-[#EAE2D6] py-12 overflow-hidden"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center gap-3 mb-8">
        <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#8B4726] font-semibold">
          Customer Favorites
        </span>
        <h2 className="font-headline text-[32px] sm:text-[42px] leading-tight font-normal text-[#221C18] text-center">
          Best Selling Products
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="mt-1 px-6 py-2.5 rounded-full bg-[#8B4726] hover:bg-[#70381C] text-white font-label text-[11.5px] font-semibold uppercase tracking-[0.07em] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          View All Best Sellers →
        </button>
      </div>

      <div className="bestseller-marquee-viewport w-full overflow-hidden py-1">
        <div className="bestseller-marquee-track flex flex-nowrap w-max items-stretch">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1 ? "true" : undefined}
              className="flex flex-nowrap items-stretch gap-4 sm:gap-5 pr-4 sm:pr-5 shrink-0"
            >
              {uniqueProducts.map((prod) => {
                const discountPct = prod.mrp && prod.mrp > prod.price ? Math.round((prod.mrp - prod.price) / prod.mrp * 100) : 0;
                const variantCount = prod.variants?.length ?? 0;
                return (
                  <button
                    key={`${dup}-${prod.id}`}
                    type="button"
                    tabIndex={dup === 1 ? -1 : undefined}
                    onClick={() => onOpenProduct(prod.id)}
                    className="group relative shrink-0 w-[228px] sm:w-[258px] lg:w-[272px] aspect-[3/3.8] rounded-[14px] overflow-hidden bg-[#F5EFE4] text-left cursor-pointer border border-[#EAE2D6] transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-[#8B4726]"
                  >
                    <SmartImage
                      imageKey={prod.imageKey}
                      src={prod.imageUrl}
                      strictSrc={Boolean(prod.imageUrl)}
                      alt={prod.name}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#1A130D]/90 via-[#1A130D]/28 to-[#1A130D]/8 transition-opacity duration-300"
                    />
                    {isNamastubhyamProduct(prod.category) && (
                      <NamastubhyamLogoBadge className="absolute top-2.5 right-2.5 z-10 w-12 h-8" />
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-4 flex flex-col gap-1 text-white">
                      <div className="flex items-center gap-1.5 text-[11px] font-label text-[#E8DFD1] tracking-[0.02em]">
                        <span className="truncate max-w-[65%]">{getCategoryDisplayName(prod.category)}</span>
                        {discountPct >= 5 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#F6E2B8] font-semibold whitespace-nowrap">{discountPct}% off</span>
                          </>
                        )}
                      </div>
                      <p className="font-headline text-[16px] font-medium leading-snug line-clamp-1 text-white group-hover:text-[#F6E2B8] transition-colors">
                        {prod.name}
                      </p>
                      <div className="flex items-baseline justify-between gap-2 pt-0.5 tabular-nums">
                        <div className="flex items-baseline gap-2">
                          <span className="font-body text-[14px] font-semibold text-[#F6E2B8]">
                            {formatINR(prod.price)}
                          </span>
                          {prod.mrp && prod.mrp > prod.price && (
                            <span className="font-body text-[11.5px] text-white/65 line-through">
                              {formatINR(prod.mrp)}
                            </span>
                          )}
                        </div>
                        {variantCount > 1 && (
                          <span className="font-label text-[10px] text-[#E8DFD1] whitespace-nowrap">
                            {variantCount} options
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const FeaturedProductsCarousel = ({
  title,
  ctaLabel,
  products,
  wishlist,
  freeShippingThreshold,
  getRating,
  getCouponHint,
  onViewAll,
  onOpenProduct,
  onQuickView,
  onToggleWishlist,
  onAddToCart
}) => {
  if (products.length === 0) return null;
  const displayProducts = products.slice(0, 8);
  return (
    <section className="w-full py-12 bg-white">
      <div className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center gap-3.5 mb-8">
        <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#8B4726] font-semibold">
          Handpicked Favourites
        </span>
        <h2 className="font-headline text-[30px] sm:text-[40px] leading-tight font-normal text-[#221C18] text-center">
          {title}
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="px-6 py-2.5 rounded-full bg-[#8B4726] hover:bg-[#70381C] text-white font-label text-[11.5px] sm:text-[12px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer shrink-0"
        >
          {ctaLabel} →
        </button>
      </div>

      <div className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 items-stretch">
        {displayProducts.map((prod) => {
          const r = getRating(prod.id);
          return (
            <ProductCard
              key={prod.id}
              product={prod}
              isWished={wishlist.includes(prod.id)}
              ratingAvg={r.avg}
              ratingCount={r.count}
              couponHint={getCouponHint(prod)}
              freeShippingThreshold={freeShippingThreshold}
              onOpen={() => onOpenProduct(prod.id)}
              onQuickView={() => onQuickView(prod)}
              onToggleWishlist={() => onToggleWishlist(prod.id)}
              onAddToCart={() => onAddToCart(prod.id)}
            />
          );
        })}
      </div>
    </section>
  );
};
const ExploreCollectionsBento = ({ onNavigateShop }) => {
  return (
    <section className="relative max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="relative flex flex-col items-center justify-center mb-8 sm:mb-10 px-16 sm:px-28 lg:px-36">
        <DhoopSticksCorner className="absolute -bottom-3 -left-1 sm:-bottom-5 sm:left-2 lg:left-4 w-[76px] h-[78px] sm:w-[116px] sm:h-[120px] lg:w-[132px] lg:h-[136px] -scale-x-100 z-10" />
        <h2 className="font-headline text-[30px] sm:text-[42px] leading-[1.14] font-normal text-[#221C18] text-center">
          Explore AstroLogical Solutions™
        </h2>
        <DhoopSticksCorner className="absolute -bottom-3 -right-1 sm:-bottom-5 sm:right-2 lg:right-4 w-[76px] h-[78px] sm:w-[116px] sm:h-[120px] lg:w-[132px] lg:h-[136px] z-10" />
      </div>

      {/* Row 1: 3 Equal Rounded Landscape Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mb-4 sm:mb-5">
        {[
          {
            lines: ["POOJA", "ESSENTIALS"],
            src: bentoPoojaWatercolor,
            imgClass: "object-cover object-right transition-transform duration-500 ease-out group-hover:scale-[1.04]",
            action: () => onNavigateShop({ categoryFilter: "Pooja Essentials" })
          },
          {
            lines: ["SHANKH &", "SEA SHELLS"],
            src: bentoShankhWatercolor,
            imgClass: "object-cover object-right transition-transform duration-500 ease-out group-hover:scale-[1.04]",
            action: () => onNavigateShop({ categoryFilter: "Shankh & Sea Shells" })
          },
          {
            lines: ["RUDRAKSH", "& MALAS"],
            src: bentoRudrakshaWatercolor,
            imgClass: "object-cover object-right scale-[1.06] transition-transform duration-500 ease-out group-hover:scale-[1.10]",
            action: () => onNavigateShop({ categoryFilter: "Rudraksh" })
          }
        ].map((card) => (
          <button
            key={card.lines.join("-")}
            type="button"
            onClick={card.action}
            className="group relative overflow-hidden rounded-[14px] border border-[#E6DAC7] aspect-[16/9.6] text-left bg-[#F6EEDF] cursor-pointer"
          >
            <img
              src={card.src}
              alt={card.lines.join(" ")}
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full ${card.imgClass}`}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#F6EEDF]/92 via-[#F6EEDF]/48 to-transparent"
            />
            <div className="relative z-10 h-full px-6 sm:px-7 flex flex-col justify-center max-w-[58%]">
              <span className="font-headline text-[21px] sm:text-[25px] font-semibold leading-[1.08] text-[#5C1F0E]">
                {card.lines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Row 2: 2-Column Wide Spanning Banner + 1-Column Right Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        <button
          type="button"
          onClick={() => onNavigateShop({ categoryFilter: "All" })}
          className="lg:col-span-2 group relative overflow-hidden rounded-[14px] border border-[#E6DAC7] aspect-[16/8.2] lg:aspect-[21/7.6] text-left bg-[#EFE7D8] cursor-pointer"
        >
          <SmartImage
            imageKey="ghatsEditorial"
            src="/src/assets/images/brand/orig/about-back.webp"
            strictSrc
            variant="full"
            alt="All Sacred Collections"
            className="absolute inset-0 w-full h-full object-cover object-right transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#F2E7D3]/95 via-[#F2E7D3]/68 to-transparent"
          />
          <div className="relative z-10 h-full px-7 sm:px-14 flex flex-col justify-center max-w-lg">
            <span className="font-headline text-[16px] sm:text-[21px] font-medium tracking-[0.04em] text-[#5C1F0E] leading-tight">
              ALL SACRED
            </span>
            <span className="font-headline text-[30px] sm:text-[44px] font-semibold tracking-[0.02em] text-[#5C1F0E] leading-none mt-1">
              COLLECTIONS
            </span>
            <span
              aria-hidden="true"
              className="mt-3 block w-36 h-[1px] bg-[#8B4726]/45"
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateShop({ categoryFilter: "Tulsi & Wood Malas" })}
          className="group relative overflow-hidden rounded-[14px] border border-[#E6DAC7] aspect-[16/9.6] lg:aspect-auto text-left bg-[#F6EEDF] cursor-pointer min-h-[210px]"
        >
          <img
            src={bentoTulsiWatercolor}
            alt="Tulsi & Wood Malas"
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-right transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#F6EEDF]/92 via-[#F6EEDF]/48 to-transparent"
          />
          <div className="relative z-10 h-full px-6 sm:px-7 flex flex-col justify-center max-w-[58%]">
            <span className="font-headline text-[23px] sm:text-[27px] font-semibold leading-[1.08] text-[#5C1F0E]">
              <span className="block">TULSI &amp;</span>
              <span className="block">MALAS</span>
            </span>
          </div>
        </button>
      </div>
    </section>
  );
};
const HorizontalOriginJourneyCard = () => {
  const pillars = [
    { Icon: ShieldCheck, line1: "Authentic Origin", line2: "Honest Disclosure" },
    { Icon: Award, line1: "Hand-Selected", line2: "Curated Quality" },
    { Icon: ReceiptText, line1: "Transparent MRP", line2: "GST Invoicing" },
    { Icon: HeartHandshake, line1: "Curated With Care", line2: "Pan-India Dispatch" }
  ];
  return <section className="w-full bg-[#FDFBF5] py-12 sm:py-16">
      <div className="max-w-[1340px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[18px] border-[1.5px] border-[#2C241E]/80 bg-[#FDF9F1] p-5 sm:p-8 lg:p-10 shadow-[0_12px_36px_-22px_rgba(34,28,24,0.25)]">
          {
    /* Framed Top Header — Left Aligned with Brand Emblem */
  }
          <div className="mx-auto text-center max-w-3xl mb-8 sm:mb-10 flex flex-col items-center">
            <div className="flex items-center justify-center gap-3.5 sm:gap-4 pl-2 sm:pl-0">
              <img
                src="/favicon.png"
                alt="AstroLogical Solutions™"
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-[10px] object-contain border border-[#DFCEB0] bg-white p-1 shrink-0"
              />
              <div className="min-w-0 text-left">
                <span className="font-headline text-[17px] sm:text-[20px] font-semibold text-[#221C18] block leading-none">
                  The Journey of
                </span>
                <h2 className="font-headline text-[26px] sm:text-[38px] font-semibold text-[#8B4726] tracking-[-0.01em] leading-tight mt-0.5">
                  AstroLogical Solutions™
                </h2>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3 mt-2.5 w-full">
              <span className="h-[1px] flex-1 max-w-[80px] bg-[#C3A362]/70" aria-hidden="true" />
              <span className="font-label text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#7D401E] font-semibold">
                An Integrated Astrology &amp; Spiritual Solution
              </span>
              <span className="h-[1px] flex-1 max-w-[80px] bg-[#C3A362]/70" aria-hidden="true" />
            </div>
            <p className="font-headline text-[14px] sm:text-[16px] text-[#3A312A] mt-2.5 leading-snug text-center">
              From trusted traditional sources to your sacred space, curated with clarity and care.
            </p>
          </div>

          {
    /* 2D Stick-Art 5-Step Illustrated Process with Terracotta Dashed Connector Path */
  }
          <div className="relative">
            {/* Desktop Horizontal Dashed Path centered across the 5 photos */}
            <div
    aria-hidden="true"
    className="hidden lg:block absolute top-[68%] left-8 right-8 -translate-y-1/2 border-t-[3px] border-dashed border-[#B55B2A]/65 pointer-events-none z-0"
  />
            {/* Mobile & Tablet Vertical Dashed Path centered through the cards instead of left edge */}
            <div
    aria-hidden="true"
    className="lg:hidden absolute left-1/2 -translate-x-1/2 top-10 bottom-10 border-l-[3px] border-dashed border-[#B55B2A]/60 pointer-events-none z-0"
  />

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 lg:gap-3.5 items-stretch">
              {
    /* Step 1 — Deep Slate 2D Stick-Art Gathering */
  }
              <article className="lg:col-span-2 rounded-[14px] bg-[#1C2A39] text-white border border-[#14202C] p-3 flex flex-col justify-between gap-2.5 shadow-xs">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-6 h-6 rounded-full bg-[#B55B2A] text-white font-label text-[11px] font-bold flex items-center justify-center shrink-0 ring-2 ring-[#FDF9F1]/40">
                      1
                    </span>
                    <h3 className="font-headline text-[13.5px] font-semibold leading-tight">Direct Sourcing</h3>
                  </div>
                  <p className="font-body text-[11px] text-[#E4ECF2] leading-snug">
                    Natural Rudraksh, Shankh, and stones gathered from trusted origin channels.
                  </p>
                </div>
                <div className="rounded-[10px] overflow-hidden aspect-[4/3] bg-[#162230] border border-white/10">
                  <img
    src={journeySourcing2d}
    alt="2D stick-art illustration of artisans gathering natural Rudraksha and sacred specimens"
    className="w-full h-full object-cover"
    loading="eager"
    decoding="async"
  />
                </div>
              </article>

              {
    /* Step 2 — Cream 2D Stick-Art Sorting & Selection */
  }
              <article className="lg:col-span-2 rounded-[14px] bg-[#F5EFE4] border-[1.5px] border-[#DFD2BE] p-3 flex flex-col justify-between gap-2.5 shadow-xs">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-6 h-6 rounded-full bg-[#B55B2A] text-white font-label text-[11px] font-bold flex items-center justify-center shrink-0 ring-2 ring-white">
                      2
                    </span>
                    <h3 className="font-headline text-[13.5px] font-semibold text-[#221C18] leading-tight">
                      Careful Selection
                    </h3>
                  </div>
                  <p className="font-body text-[11px] text-[#4A423C] leading-snug">
                    Visual inspection, weight grading, and honest natural-status disclosure.
                  </p>
                </div>
                <div className="rounded-[10px] overflow-hidden aspect-[4/3] bg-[#F5EFE4] border border-[#E5DAC7]">
                  <img
    src={journeySelection2d}
    alt="2D stick-art illustration of specialists inspecting Rudraksha, conch shells, and gemstones"
    className="w-full h-full object-cover"
    loading="eager"
    decoding="async"
  />
                </div>
              </article>

              {
    /* Step 3 — Wider Center 2D Stick-Art Preparation Flowchart */
  }
              <article className="md:col-span-2 lg:col-span-4 rounded-[14px] bg-[#FBF6EB] border-[1.5px] border-[#C9B391] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-xs">
                <div className="flex items-center justify-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#B55B2A] text-white font-label text-[11px] font-bold flex items-center justify-center shrink-0 ring-2 ring-white">
                    3
                  </span>
                  <h3 className="font-headline text-[15px] sm:text-[16px] font-semibold text-[#221C18]">
                    The Preparation Process
                  </h3>
                </div>
                <div className="rounded-[10px] overflow-hidden aspect-[16/9] bg-[#FBF6EB] border border-[#E4D7C2]">
                  <img
    src={journeyProcess2d}
    alt="2D stick-art step-by-step diagram showing cleansing, weighing, sun-drying, and safe packing"
    className="w-full h-full object-cover"
    loading="eager"
    decoding="async"
  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center font-label text-[10px] font-semibold text-[#4A3728]">
                  <span className="rounded-[6px] bg-white border border-[#E5DAC7] px-1.5 py-1">1. Gentle Wash</span>
                  <span className="rounded-[6px] bg-white border border-[#E5DAC7] px-1.5 py-1">2. Weight Check</span>
                  <span className="rounded-[6px] bg-white border border-[#E5DAC7] px-1.5 py-1">3. Sun Drying</span>
                  <span className="rounded-[6px] bg-white border border-[#E5DAC7] px-1.5 py-1">4. Safe Packing</span>
                </div>
              </article>

              {
    /* Step 4 — 2D Stick-Art Founder Handpicking */
  }
              <article className="lg:col-span-2 rounded-[14px] bg-[#F5EFE4] border-[1.5px] border-[#DFD2BE] p-3 flex flex-col justify-between gap-2.5 shadow-xs">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-6 h-6 rounded-full bg-[#B55B2A] text-white font-label text-[11px] font-bold flex items-center justify-center shrink-0 ring-2 ring-white">
                      4
                    </span>
                    <h3 className="font-headline text-[13.5px] font-semibold text-[#221C18] leading-tight">
                      Handpicked Quality
                    </h3>
                  </div>
                  <p className="font-body text-[11px] text-[#4A423C] leading-snug">
                    Individually reviewed at our Muzaffarnagar studio before listing.
                  </p>
                </div>
                <div className="rounded-[10px] overflow-hidden aspect-[4/3] bg-[#F5EFE4] border border-[#E5DAC7]">
                  <img
    src={journeyHandpicked2d}
    alt="2D stick-art illustration of founder hand-picking a natural shankh and mala"
    className="w-full h-full object-cover"
    loading="eager"
    decoding="async"
  />
                </div>
              </article>

              {
    /* Step 5 — 2D Stick-Art Studio Boutique Handoff */
  }
              <article className="lg:col-span-2 rounded-[14px] bg-[#F5EFE4] border-[1.5px] border-[#DFD2BE] p-3 flex flex-col justify-between gap-2.5 shadow-xs">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-6 h-6 rounded-full bg-[#B55B2A] text-white font-label text-[11px] font-bold flex items-center justify-center shrink-0 ring-2 ring-white">
                      5
                    </span>
                    <h3 className="font-headline text-[13.5px] font-semibold text-[#221C18] leading-tight">
                      From Our Studio
                    </h3>
                  </div>
                  <p className="font-body text-[11px] text-[#4A423C] leading-snug">
                    Dispatched pan-India with transparent GST billing and live tracking.
                  </p>
                </div>
                <div className="rounded-[10px] overflow-hidden aspect-[4/3] bg-[#F5EFE4] border border-[#E5DAC7]">
                  <img
    src={journeyStudio2d}
    alt="2D stick-art illustration of a warm studio counter handing a parcel to visitors"
    className="w-full h-full object-cover"
    loading="eager"
    decoding="async"
  />
                </div>
              </article>
            </div>
          </div>

          {
    /* Bottom Unified 4-Pillar Trust Bar with crisp SVG icons */
  }
          <div className="mt-7 rounded-[12px] border border-[#DFD5C5] bg-[#FAF4E8]/90 p-4 sm:px-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
            <div className="flex items-center gap-3 shrink-0 lg:pr-6 lg:border-r lg:border-[#DFD5C5] w-full lg:w-auto justify-start">
              <img
                src="/favicon.png"
                alt="AstroLogical Solutions™ emblem"
                className="w-12 h-12 rounded-[8px] object-contain border border-[#E0D5C3] bg-white p-1 shrink-0"
              />
              <div className="text-left">
                <span className="font-headline text-[19px] sm:text-[22px] font-semibold text-[#8B4726] leading-none block">
                  AstroLogical Solutions™
                </span>
                <span className="font-label text-[8.5px] uppercase tracking-[0.12em] text-[#7D401E] block mt-1">
                  An Integrated Astrology &amp; Spiritual Solution
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 w-full lg:w-auto flex-1">
              {pillars.map(({ Icon, line1, line2 }, idx) => <div
    key={line1}
    className={`flex flex-col items-center text-center gap-1.5 ${idx > 0 ? "sm:border-l sm:border-[#DFD5C5] sm:pl-4" : ""}`}
  >
                  <span className="w-10 h-10 rounded-full border border-[#8B4726]/45 bg-white/70 text-[#6E341A] flex items-center justify-center">
                    <Icon className="w-[19px] h-[19px]" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div className="leading-tight font-body text-[11px] font-semibold text-[#2F2823]">
                    <span className="block">{line1}</span>
                    <span className="block font-normal text-[#5E554D]">{line2}</span>
                  </div>
                </div>)}
            </div>
          </div>
        </div>
      </div>
    </section>;
};
const COMPARISON_SPECS = [
  {
    id: "shankh",
    tabLabel: "Shankh",
    leftTitle: "Natural Shankh",
    rightTitle: "Repaired / Altered Shankh",
    leftBadge: "Verified Natural Origin",
    rightBadge: "POP / Resin Repair Signs",
    leftSrc: "/src/assets/images/products/dakshinavarti-shankh.webp",
    rightSrc: "/src/assets/images/products/natural-padam-shankh.webp",
    leftPoints: [
      "Natural Texture",
      "Unpolished Finish",
      "Organic Uneven Surface",
      "Resonant Sound",
      "Weight Verified",
      "100% Natural Shell",
      "Hand Selected",
      "Clear Origin Disclosure"
    ],
    rightPoints: [
      "Repaired with POP or Resin",
      "Artificial White Coating",
      "Over-Polished Shiny Surface",
      "Artificially Light in Weight",
      "Altered Outer Shape",
      "Filled Cracks or Tips",
      "Dull Sound Quality",
      "Non-Natural Surface Finish"
    ]
  },
  {
    id: "rudraksha",
    tabLabel: "Rudraksh",
    leftTitle: "Authentic Rudraksh",
    rightTitle: "Carved / Treated Bead",
    leftBadge: "Natural Nepal Seed",
    rightBadge: "Dyed / Carved Indicators",
    leftSrc: "/src/assets/images/products/5-mukhi-rudraksh.webp",
    rightSrc: "/src/assets/images/products/karungali-bracelets.webp",
    leftPoints: [
      "Natural Deep Mukhi Lines",
      "Closed End-to-End Clefts",
      "Organic Seed Texture",
      "Consistent Seed Density",
      "Unpainted Natural Tone",
      "Nepal & Java Origin Stated",
      "Individually Inspected",
      "Honest Certificate Status"
    ],
    rightPoints: [
      "Artificially Carved Lines",
      "Glued or Joined Segments",
      "Uniform Plastic Smoothness",
      "Unnaturally Heavy Fill",
      "Heavy Chemical Dyeing",
      "Unclear Source Claims",
      "No Batch Traceability",
      "Synthetic Resin Finish"
    ]
  },
  {
    id: "gemstones",
    tabLabel: "Gemstones",
    leftTitle: "Disclosed Natural Ratna",
    rightTitle: "Synthetic / Glass",
    leftBadge: "Authentic Inclusion Profile",
    rightBadge: "Glass / Dyed Warning",
    leftSrc: "/src/assets/images/products/tiger-eye-bracelet.webp",
    rightSrc: "/src/assets/images/products/lapis-lazauli-bracelet.webp",
    leftPoints: [
      "Honest Natural Classification",
      "Visible Natural Inclusions",
      "Exact Carat & Ratti Weight",
      "Treatment Status Disclosed",
      "Origin Clearly Mentioned",
      "Lab Report Available Where Listed",
      "Transparent GST Invoice",
      "Curated by Specialists"
    ],
    rightPoints: [
      "Undisclosed Glass Filling",
      "Synthetic Air Bubbles",
      "Artificial Colour Coating",
      "Missing Treatment Disclosure",
      "Inflated Origin Claims",
      "No Verifiable Lab Serial",
      "Unbilled Cash Pricing",
      "Uniform Plastic Appearance"
    ]
  }
];
const AuthenticVsTreatedSection = () => {
  const [activeId, setActiveId] = useState("shankh");
  const spec = COMPARISON_SPECS.find((s) => s.id === activeId) ?? COMPARISON_SPECS[0];
  return (
    <section className="relative w-full bg-[radial-gradient(ellipse_at_top,#FFFDF8_0%,#FAF4E9_68%,#F5ECDD_100%)] py-14 sm:py-16 border-t border-[#E6DAC7] overflow-hidden">
      <HeritageSectionBackdrop subtle />
      <div className="relative z-10 max-w-[1080px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="font-headline text-[30px] sm:text-[40px] leading-[1.14] font-medium text-[#221C18]">
            {spec.leftTitle.split(" ")[0]} vs {spec.rightTitle.split(" ")[0]}
          </h2>
          <p className="font-body text-[14px] sm:text-[15px] text-[#4A423C] mt-2">
            Is your sacred item authentic? Here&apos;s how to tell.
          </p>

          <div className="inline-flex items-center gap-5 border-b border-[#E8E0D4] mt-5">
            {COMPARISON_SPECS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`pb-2 text-[12.5px] font-label tracking-[0.03em] border-b-2 -mb-px transition-colors cursor-pointer ${
                  activeId === item.id
                    ? "border-[#8B4726] text-[#8B4726] font-semibold"
                    : "border-transparent text-[#6E6359] hover:text-[#221C18]"
                }`}
              >
                {item.tabLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-stretch">
          {/* Left Column: Natural */}
          <article className="bg-[#FDFBF5] rounded-[16px] border border-[#DCE5D9] overflow-hidden flex flex-col">
            <div className="relative aspect-[16/10] w-full bg-white border-b border-[#EAE2D6] p-4 flex items-center justify-center overflow-hidden">
              <img
                src={spec.leftSrc}
                alt={spec.leftTitle}
                loading="eager"
                decoding="async"
                className="w-full h-full object-contain"
              />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#EFF4EE] border border-[#5A8759]/40 text-[#3E663D] font-label text-[10.5px] font-semibold tracking-[0.04em]">
                ✓ {spec.leftBadge}
              </span>
            </div>
            <div className="p-5 sm:p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-2.5 mb-4">
                <span className="text-[#5A8759] font-bold text-[19px] leading-none" aria-hidden="true">
                  ✓
                </span>
                <h3 className="font-title text-[17px] sm:text-[19px] font-semibold text-[#3E663D]">
                  {spec.leftTitle}
                </h3>
              </div>
              <ul className="flex flex-col gap-2.5">
                {spec.leftPoints.map((pt) => (
                  <li key={pt} className="flex items-center gap-3 font-body text-[13.5px] sm:text-[14.5px] text-[#2F2823]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#5A8759] shrink-0" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          {/* Right Column: Repaired / Altered */}
          <article className="bg-[#FDFBF5] rounded-[16px] border border-[#EBDAD6] overflow-hidden flex flex-col">
            <div className="relative aspect-[16/10] w-full bg-white border-b border-[#EAE2D6] p-4 flex items-center justify-center overflow-hidden">
              <img
                src={spec.rightSrc}
                alt={`${spec.rightTitle} inspection indicator`}
                loading="eager"
                decoding="async"
                className="w-full h-full object-contain opacity-90 contrast-105"
              />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#FBF0ED] border border-[#B23F2D]/40 text-[#B23F2D] font-label text-[10.5px] font-semibold tracking-[0.04em]">
                ✕ {spec.rightBadge}
              </span>
            </div>
            <div className="p-5 sm:p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-2.5 mb-4">
                <span className="text-[#B23F2D] font-semibold text-[18px] leading-none" aria-hidden="true">
                  ✕
                </span>
                <h3 className="font-title text-[17px] sm:text-[19px] font-semibold text-[#8B2B1E]">
                  {spec.rightTitle}
                </h3>
              </div>
              <ul className="flex flex-col gap-2.5">
                {spec.rightPoints.map((pt) => (
                  <li key={pt} className="flex items-center gap-3 font-body text-[13.5px] sm:text-[14.5px] text-[#2F2823]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#B23F2D] shrink-0" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
const ReviewsCarouselSection = ({
  reviews,
  avgRating,
  settings,
  onWriteReviewFallback
}) => {
  const [idx, setIdx] = useState(0);
  if (reviews.length === 0 && !settings.googleBusinessReviewUrl) return null;
  const activeReview = reviews.length > 0 ? reviews[idx % reviews.length] : null;
  const starCount = activeReview ? Math.max(1, Math.min(5, Math.round(activeReview.ratingValue))) : 5;
  return <section className="w-full bg-white py-14 sm:py-16 border-t border-[#F0EAE0]">
      <div className="max-w-[780px] mx-auto px-4 sm:px-6 flex flex-col gap-6">
        <div className="flex justify-end">
          {settings.googleBusinessReviewUrl ? <a
    href={settings.googleBusinessReviewUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center justify-center px-6 py-2.5 rounded-[6px] bg-[#1F1F1F] hover:bg-[#8B4726] text-white font-label text-[13px] font-medium transition-colors"
  >
              Write a Review
            </a> : <button
    type="button"
    onClick={onWriteReviewFallback}
    className="inline-flex items-center justify-center px-6 py-2.5 rounded-[6px] bg-[#1F1F1F] hover:bg-[#8B4726] text-white font-label text-[13px] font-medium transition-colors cursor-pointer"
  >
              Write a Review
            </button>}
        </div>

        <div className="flex items-center justify-center gap-4">
          <img
    src="/favicon.png"
    alt="AstroLogical Solutions™"
    className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-[8px] object-contain border border-[#EAE2D6] bg-white p-1.5 shrink-0"
  />
          <div className="flex flex-col gap-0.5 text-left">
            <h2 className="font-headline text-[19px] sm:text-[21px] font-semibold text-[#221C18] leading-tight">
              AstroLogical Solutions™
            </h2>
            <div className="flex items-center gap-0.5 text-[#EBB94B] text-[18px] leading-none" aria-label="Star rating">
              {[0, 1, 2, 3, 4].map((s) => <span key={s} aria-hidden="true">
                  ★
                </span>)}
            </div>
            <p className="font-body text-[13px] font-semibold text-[#221C18] tabular-nums">
              {reviews.length > 0 ? `${avgRating ? `${avgRating} · ` : ""}${reviews.length} Verified ${reviews.length === 1 ? "Review" : "Reviews"}` : "Share your experience with us"}
            </p>
          </div>
        </div>

        {activeReview && <div className="relative flex items-center gap-2 sm:gap-4">
            {reviews.length > 1 && <button
    type="button"
    onClick={() => setIdx((i) => (i - 1 + reviews.length) % reviews.length)}
    aria-label="Previous review"
    className="p-2 text-[#6E6359] hover:text-[#221C18] transition-colors cursor-pointer shrink-0"
  >
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  chevron_left
                </span>
              </button>}

            <article className="flex-1 rounded-[14px] bg-[#F7F6F3] px-6 sm:px-8 py-6 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-[#3A5A8C] text-white font-title text-[17px] font-semibold flex items-center justify-center shrink-0">
                  {(activeReview.customerName || "A").charAt(0).toUpperCase()}
                </span>
                <div className="flex flex-col leading-tight min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-title text-[15px] font-semibold text-[#221C18] truncate">
                      {activeReview.customerName}
                    </span>
                    {activeReview.verifiedPurchase && <span className="text-[10.5px] font-label font-semibold text-[#5A8759]">Verified</span>}
                  </div>
                  <span className="font-body text-[12.5px] text-[#6E6359]">{activeReview.date}</span>
                </div>
              </div>

              <div className="flex items-center gap-0.5 text-[#EBB94B] text-[18px] leading-none">
                {[0, 1, 2, 3, 4].map((s) => <span key={s} className={s < starCount ? "text-[#EBB94B]" : "text-[#DBD5CA]"} aria-hidden="true">
                    ★
                  </span>)}
              </div>

              <p className="font-body text-[14px] sm:text-[14.5px] text-[#352E28] leading-relaxed">
                {activeReview.comment}
              </p>
            </article>

            {reviews.length > 1 && <button
    type="button"
    onClick={() => setIdx((i) => (i + 1) % reviews.length)}
    aria-label="Next review"
    className="p-2 text-[#6E6359] hover:text-[#221C18] transition-colors cursor-pointer shrink-0"
  >
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  chevron_right
                </span>
              </button>}
          </div>}
      </div>
    </section>;
};
const EditorialBlogsSection = ({ articles, onNavigate }) => {
  if (articles.length === 0) return null;
  return <section className="w-full bg-white py-14 sm:py-16 border-t border-[#F0EAE0]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-9">
        <h2 className="font-headline text-[34px] sm:text-[42px] leading-[1.14] font-normal text-[#221C18] text-center">
          Blogs
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {articles.map((art) => <article key={art.id} className="flex flex-col gap-3.5 group">
              <button
    type="button"
    onClick={() => onNavigate("article", { articleSlug: art.slug })}
    className="overflow-hidden aspect-[16/10] bg-[#F6F1E8] w-full text-left cursor-pointer"
  >
                <SmartImage
    imageKey={art.imageKey}
    src={art.imageUrl}
    alt={art.title}
    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
  />
              </button>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-[10.5px] uppercase tracking-[0.08em] text-[#4A423C]">
                  {art.categoryLabel}
                </span>
                <span className="font-label text-[10.5px] uppercase tracking-[0.08em] text-[#5E554D]">
                  {art.scheduledAt || art.readTime}
                </span>
                <button
    type="button"
    onClick={() => onNavigate("article", { articleSlug: art.slug })}
    className="text-left font-headline text-[19px] sm:text-[21px] leading-[1.3] font-medium text-[#221C18] group-hover:text-[#8B4726] transition-colors line-clamp-3 cursor-pointer mt-0.5"
  >
                  {art.title}
                </button>
                {art.excerpt && <p className="font-body text-[13px] text-[#5E554D] leading-relaxed line-clamp-2 mt-0.5">
                    {art.excerpt}
                  </p>}
                <button
    type="button"
    onClick={() => onNavigate("article", { articleSlug: art.slug })}
    className="self-start mt-2 font-label text-[11.5px] uppercase tracking-[0.06em] font-semibold text-[#221C18] hover:text-[#8B4726] underline underline-offset-4 transition-colors cursor-pointer"
  >
                  READ MORE
                </button>
              </div>
            </article>)}
        </div>

        <div className="flex justify-center pt-2">
          <button
    type="button"
    onClick={() => onNavigate("journal")}
    className="px-9 py-3.5 rounded-[10px] bg-[#8B4726] hover:bg-[#70381C] text-white font-label text-[13px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer"
  >
            VIEW MORE
          </button>
        </div>
      </div>
    </section>;
};
const SOCIAL_HIGHLIGHTS = [
  { label: "Sacred Shankh", caption: "Dakshinavarti Shankh Guide", imageKey: "shankh" },
  { label: "Nepal Rudraksh", caption: "Authentic Mukhi Selection", imageKey: "rudraksha" },
  { label: "Shri Yantra", caption: "Vastu Altar Placement", imageKey: "shriYantra" },
  { label: "Natural Ratna", caption: "Gemstone Clarity Basics", imageKey: "gemstonesCollection" },
  { label: "Puja Setup", caption: "Brass Diya & Ritual Care", imageKey: "pujaVastu" },
  { label: "Crystal Decor", caption: "Workspace Harmony Tips", imageKey: "crystalTree" }
];
const SocialInstagramCarousel = ({
  instagramUrl,
  onExploreShop
}) => {
  const scrollRef = useRef(null);
  const [activeDot, setActiveDot] = useState(0);
  const derivedHandle = useMemo(() => {
    if (!instagramUrl) return "@ASTROLOGICALSOLUTIONS";
    const match = instagramUrl.match(/instagram\.com\/([^/?#]+)/i);
    return match ? `@${match[1].toUpperCase()}` : "@ASTROLOGICALSOLUTIONS";
  }, [instagramUrl]);
  if (!instagramUrl) return null;
  const scrollToSlide = (idx) => {
    setActiveDot(idx);
    const el = scrollRef.current;
    if (!el) return;
    const child = el.children[idx];
    if (child) {
      el.scrollTo({ left: child.offsetLeft - 16, behavior: "smooth" });
    }
  };
  return <section className="w-full bg-[#FDFBF5] py-14 sm:py-16 border-t border-[#EFE8DB] overflow-hidden">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="font-headline text-[32px] sm:text-[42px] leading-[1.12] font-normal text-[#2B2118]">
            Follow <em className="italic font-normal text-[#C3A362]">On Instagram</em>
          </h2>
          {instagramUrl ? <a
    href={instagramUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="mt-2 inline-flex items-center gap-2 font-label text-[11.5px] uppercase tracking-[0.12em] text-[#7D6540] hover:text-[#8B4726] transition-colors"
  >
              <span>FOLLOW {derivedHandle}</span>
              <span aria-hidden="true">↗</span>
            </a> : <button
    type="button"
    onClick={onExploreShop}
    className="mt-2 inline-flex items-center gap-2 font-label text-[11.5px] uppercase tracking-[0.12em] text-[#7D6540] hover:text-[#8B4726] transition-colors cursor-pointer"
  >
              <span>EXPLORE {derivedHandle}</span>
              <span aria-hidden="true">↗</span>
            </button>}
        </div>

        <div
    ref={scrollRef}
    onScroll={(e) => {
      const target = e.currentTarget;
      const approx = Math.round(target.scrollLeft / 280);
      setActiveDot(Math.max(0, Math.min(SOCIAL_HIGHLIGHTS.length - 1, approx)));
    }}
    className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
  >
          {SOCIAL_HIGHLIGHTS.map((item) => {
    const CardTag = instagramUrl ? "a" : "button";
    const cardProps = instagramUrl ? { href: instagramUrl, target: "_blank", rel: "noopener noreferrer" } : { type: "button", onClick: onExploreShop };
    return <CardTag
      key={item.label}
      {...cardProps}
      className="group relative snap-start shrink-0 w-[265px] sm:w-[290px] aspect-[3/4] rounded-[14px] overflow-hidden bg-[#221C18] text-left cursor-pointer"
    >
                <SmartImage
      imageKey={item.imageKey}
      alt={item.caption}
      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
    />
                <div
      aria-hidden="true"
      className="absolute inset-0 bg-gradient-to-t from-[#18120D]/80 via-transparent to-transparent"
    />
                <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                  <span className="w-16 h-16 flex items-center justify-center text-white/85 drop-shadow-md group-hover:scale-110 transition-transform">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5.14v13.72c0 .79.87 1.27 1.54.84l10.67-6.86a1 1 0 0 0 0-1.68L9.54 4.3A1 1 0 0 0 8 5.14Z" />
                    </svg>
                  </span>
                </span>
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <span className="font-label text-[10.5px] uppercase tracking-[0.08em] text-[#E6CFA0] block">
                    {item.label}
                  </span>
                  <span className="font-headline text-[17px] leading-snug font-medium">{item.caption}</span>
                </div>
              </CardTag>;
  })}
        </div>

        <div className="flex items-center justify-center gap-2 mt-4">
          {SOCIAL_HIGHLIGHTS.map((item, idx) => <button
    key={item.label}
    type="button"
    onClick={() => scrollToSlide(idx)}
    aria-label={`View highlight ${idx + 1}: ${item.label}`}
    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${activeDot === idx ? "w-7 bg-[#C3A362]" : "w-2 bg-[#E4DBCB] hover:bg-[#D5C7AE]"}`}
  />)}
        </div>
      </div>
    </section>;
};
export {
  AuthenticVsTreatedSection,
  BestsellersShowcaseCarousel,
  CircularCollectionsRow,
  EditorialBlogsSection,
  ExploreCollectionsBento,
  FeaturedProductsCarousel,
  HorizontalOriginJourneyCard,
  ReviewsCarouselSection,
  SocialInstagramCarousel,
  TrustMarqueeStrip
};
