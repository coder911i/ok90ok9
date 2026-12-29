import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatINR } from "../../data/seedData";
import { HeritageSectionBackdrop } from "../HeritageSectionBackdrop";

function getActiveCoupons(coupons) {
  const today = new Date().toISOString().slice(0, 10);
  return coupons.filter((c) => {
    if (!c.active) return false;
    if (c.usageLimit > 0 && c.redemptions >= c.usageLimit) return false;
    if (c.expiresAt && today > c.expiresAt) return false;
    return true;
  });
}

function formatCouponBenefit(c) {
  if (c.type === "free_shipping") return "Free Shipping";
  if (c.type === "fixed" && c.fixedAmount) return `Flat ${formatINR(c.fixedAmount)} Off`;
  if (c.discountPercent > 0) return `${c.discountPercent}% Off`;
  return "Special Offer";
}

const CouponBadgeStrip = ({
  coupons = [],
  shippingRules = null,
  variant = "banner",
  title = "Available Offers"
}) => {
  const [copiedCode, setCopiedCode] = useState(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  const active = useMemo(() => getActiveCoupons(coupons), [coupons]);

  const offerSlides = useMemo(() => {
    const slides = [];
    if (shippingRules?.freeShippingThreshold > 0) {
      slides.push({
        id: "free-shipping-threshold",
        headline: "Free Insured Shipping",
        subtext: `Complimentary pan-India insured delivery on all orders above ${formatINR(shippingRules.freeShippingThreshold)}`,
        code: null,
        badge: "Auto-Applied at Checkout"
      });
    }
    const sorted = [...active].sort((a, b) => {
      if (a.type === "free_shipping" && b.type !== "free_shipping") return -1;
      if (b.type === "free_shipping" && a.type !== "free_shipping") return 1;
      return (b.discountPercent || 0) - (a.discountPercent || 0);
    });
    for (const c of sorted) {
      slides.push({
        id: c.code,
        headline: formatCouponBenefit(c),
        subtext: c.description || (c.minOrderValue > 0 ? `Valid on orders above ${formatINR(c.minOrderValue)}` : "Eligible order offer"),
        code: c.code,
        badge: c.minOrderValue > 0 ? `Min Order ${formatINR(c.minOrderValue)}` : "Sitewide Eligible"
      });
    }
    return slides;
  }, [active, shippingRules]);

  useEffect(() => {
    if (variant !== "banner" || offerSlides.length <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % offerSlides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [variant, offerSlides.length, paused]);

  useEffect(() => {
    if (activeSlide >= offerSlides.length && offerSlides.length > 0) {
      setActiveSlide(0);
    }
  }, [activeSlide, offerSlides.length]);

  if (offerSlides.length === 0) return null;

  const handleCopy = (code) => {
    try {
      void navigator.clipboard?.writeText(code);
    } catch {
    }
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode((cur) => (cur === code ? null : cur)), 2000);
  };

  if (variant === "compact") {
    const first = active[0];
    if (!first) return null;
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#F8F6F2] border border-dashed border-[#C8BEB0] rounded-[4px]">
        <div className="flex items-center gap-2 min-w-0 text-[11.5px] text-[#221C18]">
          <span className="font-semibold text-[#5A8759] shrink-0">{formatCouponBenefit(first)}</span>
          <span className="text-[#625B54] truncate">
            with code <strong className="font-mono text-[#221C18]">{first.code}</strong>
            {first.minOrderValue > 0 ? ` on orders above ${formatINR(first.minOrderValue)}` : ""}
          </span>
        </div>
        <button
          type="button"
          onClick={() => handleCopy(first.code)}
          className="text-[11px] font-label font-semibold text-[#8B4726] hover:text-[#221C18] underline underline-offset-2 shrink-0 cursor-pointer"
        >
          {copiedCode === first.code ? "Copied" : "Copy"}
        </button>
      </div>
    );
  }

  if (variant === "pdp") {
    if (active.length === 0) return null;
    return (
      <div className="border border-[#E8E0D4] bg-[#FDFBF5] rounded-[6px] p-3.5 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[11.5px] font-semibold text-[#221C18] flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[15px] text-[#8B4726]" aria-hidden="true">
              local_offer
            </span>
            {title}
          </span>
          <span className="font-body text-[11px] text-[#625B54]">Applied at checkout</span>
        </div>
        <div className="flex flex-col gap-2">
          {active.slice(0, 3).map((c) => (
            <div
              key={c.code}
              className="flex items-center justify-between gap-3 bg-white border border-dashed border-[#D5CEC2] rounded-[4px] px-3 py-2"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-1.5">
                  <span className="font-label text-[11.5px] font-semibold text-[#5A8759]">
                    {formatCouponBenefit(c)}
                  </span>
                  <span className="font-body text-[11.5px] text-[#625B54] truncate">
                    {c.description || (c.minOrderValue > 0 ? `Min order ${formatINR(c.minOrderValue)}` : "Eligible order")}
                  </span>
                </div>
                <span className="font-mono text-[11px] font-semibold text-[#221C18] tracking-wide">
                  {c.code}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(c.code)}
                className={`px-2.5 py-1 text-[11px] font-label font-semibold rounded-[3px] border transition-colors shrink-0 cursor-pointer ${
                  copiedCode === c.code
                    ? "bg-[#5A8759] text-white border-[#5A8759]"
                    : "bg-white text-[#221C18] border-[#D5CEC2] hover:border-[#221C18]"
                }`}
              >
                {copiedCode === c.code ? "Copied" : "Copy Code"}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label={title}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative w-full bg-[radial-gradient(ellipse_at_center,#FDF9F0_0%,#F6EDE0_100%)] border-y border-[#E6DAC7] py-10 sm:py-12 overflow-hidden"
    >
      <HeritageSectionBackdrop subtle />
      <div className="relative z-10 max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-[#DFCEB0] text-[#8B4726] font-label text-[10.5px] uppercase tracking-[0.14em] font-semibold mb-3 shadow-xs">
          <img
            src="/favicon.png"
            alt="AstroLogical Solutions™"
            className="w-4 h-4 rounded-full object-contain bg-[#FDFBF5] p-0.5 shrink-0"
          />
          <span>{title}</span>
        </div>

        <div className="relative w-full overflow-hidden rounded-[18px] bg-white/95 border border-[#DFCEB0] shadow-[0_14px_34px_-18px_rgba(139,71,38,0.22)]">
          <HeritageSectionBackdrop subtle />
          <div
            className="relative z-10 flex transition-transform duration-500 ease-out"
            style={{ transform: `translate3d(-${activeSlide * 100}%, 0, 0)` }}
          >
            {offerSlides.map((slide) => (
              <div
                key={slide.id}
                className="w-full shrink-0 px-10 sm:px-16 py-7 sm:py-8 flex flex-col items-center justify-center text-center gap-2.5"
              >
                <span className="font-label text-[10.5px] uppercase tracking-[0.14em] text-[#5A8759] font-semibold">
                  {slide.badge}
                </span>
                <h3 className="font-headline text-[26px] sm:text-[34px] leading-tight font-medium text-[#221C18]">
                  {slide.headline}
                </h3>
                <p className="font-body text-[13.5px] sm:text-[14.5px] text-[#5E554D] max-w-lg leading-relaxed">
                  {slide.subtext}
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                  {slide.code ? (
                    <button
                      type="button"
                      onClick={() => handleCopy(slide.code)}
                      className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 font-label text-[11.5px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                        copiedCode === slide.code
                          ? "bg-[#5A8759] text-white"
                          : "bg-[#8B4726] hover:bg-[#70381C] text-white"
                      }`}
                    >
                      <span>{copiedCode === slide.code ? `Copied ${slide.code}` : `Copy Code · ${slide.code}`}</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center justify-center rounded-full bg-[#221C18] text-white px-6 py-2.5 font-label text-[11.5px] font-semibold uppercase tracking-[0.08em]">
                      Unlocked Automatically Above {formatINR(shippingRules?.freeShippingThreshold || 1999)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {offerSlides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setActiveSlide((prev) => (prev - 1 + offerSlides.length) % offerSlides.length)}
                aria-label="Previous offer"
                className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FDFBF5] border border-[#DFCEB0] hover:border-[#8B4726] text-[#221C18] hover:text-[#8B4726] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveSlide((prev) => (prev + 1) % offerSlides.length)}
                aria-label="Next offer"
                className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FDFBF5] border border-[#DFCEB0] hover:border-[#8B4726] text-[#221C18] hover:text-[#8B4726] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {offerSlides.length > 1 && (
          <div className="flex items-center justify-center gap-2 mt-4">
            {offerSlides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`View offer ${idx + 1}: ${slide.headline}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  activeSlide === idx ? "w-7 bg-[#8B4726]" : "w-2 bg-[#D6C7B2] hover:bg-[#C3A362]"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export {
  CouponBadgeStrip,
  formatCouponBenefit,
  getActiveCoupons
};
