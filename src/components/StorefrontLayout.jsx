import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import {
  BadgeCheck,
  Heart,
  HelpCircle,
  Menu,
  PackageSearch,
  ReceiptText,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
  Wrench,
  X
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../data/seedData";
const AmbientDhoopSmoke = lazy(() => import("./AmbientDhoopSmoke").then((m) => ({ default: m.AmbientDhoopSmoke })));
import { CartDrawer } from "./CartDrawer";
import { FooterCollectionFacts } from "./FooterCollectionFacts";
const GeminiChatWidget = lazy(() => import("./GeminiChatWidget").then((m) => ({ default: m.GeminiChatWidget })));
import { LanguageSwitcher } from "./LanguageSwitcher";
import { SmartImage } from "./SmartImage";
import { getCategoryDisplayName, isNamastubhyamProduct, NamastubhyamLogoBadge, SubcategoryIcon } from "./SubcategoryIcon";
const WelcomeSignInPopup = lazy(() => import("./WelcomeSignInPopup").then((m) => ({ default: m.WelcomeSignInPopup })));
import { formatCouponBenefit, getActiveCoupons } from "./ui/CouponBadgeStrip";
import { GlassButton } from "./ui/GlassButton";
import { GlassInput } from "./ui/GlassInput";
const StorefrontLayout = ({ children, hideFooter = false }) => {
  const { t } = useLanguage();
  const {
    route,
    navigate,
    cart,
    wishlist,
    products,
    categories,
    coupons,
    shippingRules,
    announcements,
    promoPopup,
    backendStatus,
    backendError,
    retryBootstrap,
    searchQuery,
    setSearchQuery,
    profile,
    settings,
    whatsappConfig,
    subscribeNewsletter,
    lastMiniCartToast,
    dismissMiniCartToast
  } = useStore();
  const [shopMenuOpen, setShopMenuOpen] = useState(false);
  const [servicesMenuOpen, setServicesMenuOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCollectionsExpanded, setMobileCollectionsExpanded] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [announcementCopied, setAnnouncementCopied] = useState(false);
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [promoEligible, setPromoEligible] = useState(false);
  const [promoCopied, setPromoCopied] = useState(false);
  const [footerEmail, setFooterEmail] = useState("");
  const [footerConsent, setFooterConsent] = useState(true);
  const [footerFeedback, setFooterFeedback] = useState(null);
  const accountRef = useRef(null);
  const shopMenuRef = useRef(null);
  const servicesMenuRef = useRef(null);
  const toolsMenuRef = useRef(null);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const visibleCategories = useMemo(
    () => categories.filter((c) => c.visible).sort((a, b) => a.order - b.order),
    [categories]
  );
  const publishedProducts = useMemo(
    () => products.filter((p) => p.publishStatus === "published"),
    [products]
  );
  const activeCoupons = useMemo(() => getActiveCoupons(coupons), [coupons]);
  const announcementItems = useMemo(() => {
    const items = [];
    const activeDb = announcements.filter((a) => a.active);
    for (const a of activeDb) {
      items.push({ text: a.text, linkLabel: a.linkLabel, linkRoute: a.linkRoute });
    }
    if (shippingRules.freeShippingThreshold > 0) {
      items.push({
        text: `Free Insured Pan-India Shipping on Orders Above ${formatINR(shippingRules.freeShippingThreshold)}`,
        linkLabel: "Shop Now",
        linkRoute: "shop"
      });
    }
    if (activeCoupons.length > 0) {
      const c = activeCoupons[0];
      items.push({
        text: `${formatCouponBenefit(c)} with code ${c.code}${c.minOrderValue > 0 ? ` (Min order ${formatINR(c.minOrderValue)})` : ""}`,
        couponCode: c.code
      });
    }
    return items;
  }, [announcements, shippingRules.freeShippingThreshold, activeCoupons]);
  useEffect(() => {
    if (announcementItems.length <= 1) return;
    const id = window.setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % announcementItems.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [announcementItems.length]);
  useEffect(() => {
    if (!lastMiniCartToast) return;
    if (route !== "cart") {
      setCartDrawerOpen(true);
    }
    const timer = window.setTimeout(() => {
      dismissMiniCartToast();
    }, 4e3);
    return () => window.clearTimeout(timer);
  }, [lastMiniCartToast, route, dismissMiniCartToast]);
  useEffect(() => {
    const handleClick = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
      if (shopMenuRef.current && !shopMenuRef.current.contains(e.target)) {
        setShopMenuOpen(false);
      }
      if (servicesMenuRef.current && !servicesMenuRef.current.contains(e.target)) {
        setServicesMenuOpen(false);
      }
      if (toolsMenuRef.current && !toolsMenuRef.current.contains(e.target)) {
        setToolsMenuOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") {
        setShopMenuOpen(false);
        setServicesMenuOpen(false);
        setToolsMenuOpen(false);
        setAccountOpen(false);
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);
  useEffect(() => {
    if (!promoPopup.enabled || promoDismissed || route.startsWith("admin-")) return;
    let timerDone = false;
    let scrolled = false;
    const tryReveal = () => {
      if (timerDone && scrolled) setPromoEligible(true);
    };
    const timer = window.setTimeout(() => {
      timerDone = true;
      tryReveal();
    }, 12e3);
    const onScroll = () => {
      if (window.scrollY > 280) {
        scrolled = true;
        tryReveal();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [promoPopup.enabled, promoDismissed, route]);
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return publishedProducts.slice(0, 4);
    return publishedProducts.filter(
      (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.graha.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.tags.some((tag) => tag.toLowerCase().includes(q))
    ).slice(0, 8);
  }, [searchQuery, publishedProducts]);
  const goShopCategory = (cat, sub = "", featured = "") => {
    setShopMenuOpen(false);
    setServicesMenuOpen(false);
    setToolsMenuOpen(false);
    setMobileMenuOpen(false);
    navigate("shop", { categoryFilter: cat, subcategoryFilter: sub, featuredGroup: featured });
  };
  const handleFooterNewsletter = (e) => {
    e.preventDefault();
    if (!footerConsent) {
      setFooterFeedback({ ok: false, msg: "Please tick the consent box to subscribe." });
      return;
    }
    const res = subscribeNewsletter(footerEmail, ["New products", "Offers"]);
    setFooterFeedback({ ok: res.ok, msg: res.message });
    if (res.ok) setFooterEmail("");
  };
  const currentAnnouncement = announcementItems[announcementIdx % Math.max(1, announcementItems.length)];
  const navLinkClass = (active) => `relative font-label text-[12.5px] font-medium whitespace-nowrap shrink-0 px-2 xl:px-2.5 py-2 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B4726] ${active ? "text-[#221C18] font-semibold after:absolute after:inset-x-2 after:bottom-1 after:h-[1.5px] after:bg-[#8B4726]" : "text-[#4A443E] hover:text-[#221C18] after:absolute after:inset-x-2 after:bottom-1 after:h-[1.5px] after:bg-[#221C18] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:origin-left"}`;
  const todayIso = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const isPromoScheduled = promoPopup.enabled && (!promoPopup.startsAt || todayIso >= promoPopup.startsAt) && (!promoPopup.endsAt || todayIso <= promoPopup.endsAt);
  const checkPromoFrequencyAllowed = () => {
    if (promoDismissed) return false;
    if (typeof window === "undefined") return false;
    const stamp = promoPopup.updatedAt || "v1";
    if (promoPopup.frequency === "once_per_session") {
      return window.sessionStorage.getItem(`als_promo_seen_${stamp}`) !== "1";
    }
    if (promoPopup.frequency === "once_per_day") {
      const last = Number(window.localStorage.getItem(`als_promo_day_${stamp}`) || "0");
      return Date.now() - last > 864e5;
    }
    return true;
  };
  const showPromoModal = promoEligible && isPromoScheduled && !route.startsWith("admin-") && checkPromoFrequencyAllowed();
  const dismissPromoModal = () => {
    setPromoDismissed(true);
    const stamp = promoPopup.updatedAt || "v1";
    try {
      if (promoPopup.frequency === "once_per_session") {
        window.sessionStorage.setItem(`als_promo_seen_${stamp}`, "1");
      } else if (promoPopup.frequency === "once_per_day") {
        window.localStorage.setItem(`als_promo_day_${stamp}`, String(Date.now()));
      }
    } catch {
    }
  };
  const handleOpenCart = () => {
    if (route === "cart") {
      navigate("cart");
    } else {
      setCartDrawerOpen(true);
    }
  };
  const featuredMenuGroups = [
    { label: "Premium Rudraksh", hint: "Nepal & Indonesian beads" },
    { label: "Special Gemstone Bracelets", hint: "Wrist-sized healing bracelets" },
    { label: "Exclusive Pooja Products", hint: "Yantras, shankh & brass" },
    { label: "AMMOGH™ Premium Collection", hint: "Collector-grade editions" }
  ];
  const [deferExtrasReady, setDeferExtrasReady] = useState(false);
  useEffect(() => {
    let timerId;
    let idleId;
    const enable = () => setDeferExtrasReady(true);
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(enable, { timeout: 1800 });
    } else {
      timerId = setTimeout(enable, 1400);
    }
    return () => {
      if (idleId && typeof window !== "undefined" && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timerId) clearTimeout(timerId);
    };
  }, []);
  const megaHighlight = publishedProducts.find((p) => p.isBestSeller) ?? publishedProducts[0];
  return <div className="min-h-screen flex flex-col bg-white text-[#221C18]">
      {deferExtrasReady && <Suspense fallback={null}><AmbientDhoopSmoke /></Suspense>}
      {backendStatus === "error" && <div
    role="alert"
    className="bg-[#FEF3F2] border-b border-[#FECDCA] px-3 sm:px-6 py-2 flex flex-wrap items-center justify-center gap-3 text-[12px] font-body text-[#B23F2D]"
  >
          <span>{backendError || "Live server synchronization paused."}</span>
          <GlassButton size="xs" variant="danger" onClick={() => void retryBootstrap()}>
            Retry Sync
          </GlassButton>
        </div>}

      {
    /* 1:1 Reference 3-Tier Sticky Header (Screenshot 230203) */
  }
      <header className="sticky top-0 z-30 w-full bg-white border-b border-[#E8E0D4]">
        {
    /* Tier 1: Deep Rust Scrolling Marquee Announcement Strip (#7A240B) */
  }
        {announcementItems.length > 0 && <div className="relative bg-[#7A240B] text-white overflow-hidden h-[34px] flex items-center select-none">
            <div className="flex items-center whitespace-nowrap animate-marquee">
              {Array.from({ length: 8 }).map((_, repIdx) => {
    const msg = announcementItems[repIdx % announcementItems.length];
    return <span
      key={repIdx}
      className="inline-flex items-center gap-2 mx-6 text-[11px] font-label font-medium uppercase tracking-[0.07em] text-[#FDF7EE]"
    >
                    <span className="material-symbols-outlined text-[13px] text-[#F1D8B6]" aria-hidden="true">
                      public
                    </span>
                    {msg.couponCode ? <button
      type="button"
      onClick={() => {
        try {
          void navigator.clipboard?.writeText(msg.couponCode);
        } catch {
        }
        setAnnouncementCopied(true);
        window.setTimeout(() => setAnnouncementCopied(false), 2e3);
      }}
      className="hover:text-[#F6DCA8] underline-offset-2 hover:underline cursor-pointer uppercase"
    >
                        {announcementCopied ? `COPIED ${msg.couponCode}` : msg.text}
                      </button> : <span>{msg.text}</span>}
                    <span className="ml-4 text-[#C9866A]" aria-hidden="true">
                      ·
                    </span>
                  </span>;
  })}
            </div>
          </div>}

        {
    /* Tier 2: Utility Bar — Stacked 2-row on mobile/small-tablet (<md), sleek flex bar on tablet portrait (md–lg), balanced 3-col grid on lg+ */
  }
        <div className="relative max-w-[1380px] mx-auto grid grid-cols-[48px_1fr_48px] md:flex md:items-center md:justify-start md:px-4 md:gap-2.5 md:min-h-[72px] lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-6 lg:min-h-[76px] lg:gap-3 xl:px-8 items-center">
          {
    /* Left: Mobile/Tablet Menu (<lg) | Outlined Pill CTA & Track Order (lg+/xl+) */
  }
          <div className="flex items-center gap-3 lg:gap-4 pl-2 md:pl-0 justify-self-start min-w-0 shrink-0">
            <button
    type="button"
    onClick={() => {
      const willOpen = !mobileMenuOpen;
      setMobileMenuOpen(willOpen);
      if (willOpen) {
        setSearchOpen(false);
        setAccountOpen(false);
      }
    }}
    aria-expanded={mobileMenuOpen}
    aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
    className="lg:hidden w-9 h-9 rounded-full border border-[#E8E0D4] bg-white hover:border-[#8B4726] text-[#221C18] flex items-center justify-center transition-colors cursor-pointer shrink-0"
  >
              {mobileMenuOpen ? <X className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" /> : <Menu className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />}
            </button>

            <button
    type="button"
    onClick={() => navigate("kundali")}
    className="hidden lg:inline-flex items-center justify-center gap-1.5 rounded-full border border-[#9B5330] text-[#5B270F] hover:bg-[#8B4726] hover:text-white hover:border-[#8B4726] px-4 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors whitespace-nowrap cursor-pointer shrink-0"
  >
              <Sparkles className="w-3.5 h-3.5 shrink-0" strokeWidth={1.9} aria-hidden="true" />
              <span>Free Kundali</span>
            </button>

            <button
    type="button"
    onClick={() => navigate("orders")}
    className="hidden xl:inline-flex items-center gap-1.5 font-label text-[11px] font-medium uppercase tracking-[0.07em] text-[#221C18] hover:text-[#8B4726] transition-colors whitespace-nowrap cursor-pointer shrink-0"
  >
              <PackageSearch className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <span>Track Order</span>
            </button>
          </div>

          {
    /* Center (mobile & lg+) / Left-anchored next to menu (md tablet portrait): Stacked Terracotta Brand Wordmark */
  }
          <button
    type="button"
    onClick={() => navigate("home")}
    className="flex items-center justify-center gap-2 lg:gap-2.5 py-2 md:py-0 justify-self-center md:mr-auto lg:mr-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B4726] rounded-[4px] cursor-pointer min-w-0 shrink-0"
  >
            <img
    src="/favicon.png"
    alt="AstroLogical Solutions™"
    className="w-7 h-7 lg:w-8 lg:h-8 rounded-[6px] object-contain border border-[#E8E0D4] bg-[#FDFBF5] p-0.5 shrink-0"
  />
            <span className="flex flex-col items-start text-left min-w-0">
              <span className="font-headline text-[13.5px] min-[375px]:text-[15px] sm:text-[18px] md:text-[17.5px] lg:text-[21px] xl:text-[24px] font-semibold tracking-[-0.01em] text-[#8B4726] leading-none whitespace-nowrap">
                AstroLogical Solutions™
              </span>
              <span className="font-label text-[6.5px] min-[375px]:text-[7px] sm:text-[8px] md:text-[7px] lg:text-[8px] xl:text-[9px] uppercase tracking-[0.02em] sm:tracking-[0.04em] md:tracking-[0.02em] lg:tracking-[0.05em] xl:tracking-[0.08em] text-[#7D401E] mt-1 leading-none whitespace-nowrap">
                An Integrated Astrology &amp; Spiritual Solution
              </span>
            </span>
          </button>

          {
    /* Mobile & small-tablet (<md) top-right Kundali shortcut for visual symmetry */
  }
          <div className="flex md:hidden items-center justify-end pr-2 justify-self-end">
            <button
    type="button"
    onClick={() => navigate("kundali")}
    aria-label="Free Kundali"
    className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${route === "kundali" ? "border-[#8B4726] bg-[#8B4726] text-white" : "border-[#E8E0D4] bg-[#FDFBF5] text-[#8B4726] hover:border-[#8B4726]"}`}
  >
              <Sparkles className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>

          {
    /* Right Icon Rail — Dedicated row on <md (0–767px), single-row right column on md+ (>=768px) */
  }
          <div className="col-span-3 md:col-span-1 flex items-center justify-around sm:justify-center md:justify-end gap-1 sm:gap-5 md:gap-0.5 lg:gap-1.5 border-t border-[#F0EAE0] md:border-t-0 bg-[#FDFBF5]/80 md:bg-transparent px-2 md:px-0 h-[44px] md:h-auto lg:justify-self-end shrink-0">
            <button
    type="button"
    onClick={() => navigate("kundali")}
    className={`hidden md:inline-flex lg:hidden items-center justify-center gap-1 h-8 px-2.5 mr-1.5 rounded-full border font-label text-[10px] font-semibold uppercase tracking-[0.04em] transition-colors whitespace-nowrap cursor-pointer shrink-0 ${route === "kundali" ? "border-[#8B4726] bg-[#8B4726] text-white" : "border-[#9B5330] text-[#5B270F] hover:bg-[#8B4726] hover:text-white hover:border-[#8B4726]"}`}
  >
              <Sparkles className="w-3 h-3 shrink-0" strokeWidth={1.9} aria-hidden="true" />
              <span>Free Kundali</span>
            </button>

            <LanguageSwitcher compact />

            <button
    type="button"
    onClick={() => navigate("orders")}
    aria-label="Track Order"
    title="Track Order"
    className={`xl:hidden w-9 h-9 rounded-full flex items-center justify-center border border-transparent hover:border-[#E8E0D4] hover:bg-[#FDFBF5] transition-colors cursor-pointer shrink-0 ${route === "orders" ? "bg-[#F5EFE4] border-[#E8E0D4] text-[#8B4726]" : "text-[#221C18]"}`}
  >
              <PackageSearch className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </button>

            <button
    type="button"
    onClick={() => {
      const willOpen = !searchOpen;
      setSearchOpen(willOpen);
      if (willOpen) {
        setMobileMenuOpen(false);
        setAccountOpen(false);
      }
    }}
    aria-expanded={searchOpen}
    aria-label="Search products"
    title="Search"
    className={`w-9 h-9 rounded-full flex items-center justify-center border border-transparent hover:border-[#E8E0D4] hover:bg-[#FDFBF5] transition-colors cursor-pointer shrink-0 ${searchOpen ? "bg-[#F5EFE4] border-[#E8E0D4] text-[#8B4726]" : "text-[#221C18]"}`}
  >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </button>

            <button
    type="button"
    onClick={() => navigate("wishlist")}
    aria-label={`Wishlist${wishlist.length > 0 ? ` (${wishlist.length} saved)` : ""}`}
    title="Wishlist"
    className={`relative w-9 h-9 rounded-full flex items-center justify-center border border-transparent hover:border-[#E8E0D4] hover:bg-[#FDFBF5] transition-colors cursor-pointer shrink-0 ${route === "wishlist" ? "bg-[#F5EFE4] border-[#E8E0D4] text-[#8B4726]" : "text-[#221C18]"}`}
  >
              <Heart
    className="w-[18px] h-[18px]"
    strokeWidth={1.75}
    fill={wishlist.length > 0 ? "#8B4726" : "none"}
    color={wishlist.length > 0 ? "#8B4726" : "currentColor"}
    aria-hidden="true"
  />
              {wishlist.length > 0 && <span
    className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-0.5 rounded-full bg-[#8B4726] text-white font-mono text-[9px] font-semibold leading-none flex items-center justify-center tabular-nums ring-1 ring-white"
    aria-hidden="true"
  >
                  {wishlist.length > 9 ? "9+" : wishlist.length}
                </span>}
            </button>

            <div className="md:relative" ref={accountRef}>
              <button
    type="button"
    onClick={() => {
      const willOpen = !accountOpen;
      setAccountOpen(willOpen);
      if (willOpen) {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    }}
    aria-expanded={accountOpen}
    aria-label="Account"
    title="Account"
    className={`relative w-9 h-9 rounded-full flex items-center justify-center border border-transparent hover:border-[#E8E0D4] hover:bg-[#FDFBF5] transition-colors cursor-pointer shrink-0 ${["profile", "auth", "orders", "product-on-demand"].includes(route) || accountOpen ? "bg-[#F5EFE4] border-[#E8E0D4] text-[#8B4726]" : "text-[#221C18]"}`}
  >
                <User className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                {profile.isSignedIn && <span
    className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#5A8759] ring-1 ring-white"
    aria-hidden="true"
  />}
              </button>

              {accountOpen && <div className="absolute inset-x-3 top-full mt-1.5 md:inset-x-auto md:top-auto md:right-0 md:mt-2 md:w-64 bg-white border border-[#E8E0D4] rounded-[12px] shadow-[0_18px_40px_-14px_rgba(26,23,21,0.2)] py-2 z-50">
                  <div className="px-4 py-2 border-b border-[#ECE7DD] flex items-center justify-between gap-2">
                    <p className="font-label text-[11.5px] font-semibold text-[#221C18] truncate">
                      {profile.isSignedIn ? profile.fullName : "Guest Account"}
                    </p>
                    <button
    type="button"
    onClick={() => {
      setAccountOpen(false);
      navigate("auth");
    }}
    className="font-label text-[11px] font-semibold text-[#8B4726] hover:underline shrink-0 cursor-pointer"
  >
                      {profile.isSignedIn ? "Switch" : "Sign In"}
                    </button>
                  </div>
                  {[
    { label: "My Profile & Consultations", Icon: BadgeCheck, target: "profile" },
    { label: "Orders, Invoices & Returns", Icon: ReceiptText, target: "orders" },
    { label: `Wishlist (${wishlist.length})`, Icon: Heart, target: "wishlist" },
    { label: "Product on Demand", Icon: Wrench, target: "product-on-demand" },
    { label: "FAQ & Policies", Icon: HelpCircle, target: "faq" }
  ].map(({ label, Icon, target }) => <button
    key={target}
    type="button"
    onClick={() => {
      setAccountOpen(false);
      navigate(target);
    }}
    className="w-full px-4 py-2 text-left font-body text-[12.5px] text-[#221C18] hover:bg-[#FDFBF5] flex items-center gap-2.5 cursor-pointer"
  >
                      <Icon className="w-4 h-4 text-[#8B4726] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>{label}</span>
                    </button>)}
                  <div className="border-t border-[#ECE7DD] mt-1 pt-1">
                    <button
    type="button"
    onClick={() => {
      setAccountOpen(false);
      navigate("admin-login");
    }}
    className="w-full px-4 py-2 text-left font-label text-[11.5px] font-semibold text-[#8B4726] hover:bg-[#FDFBF5] flex items-center gap-2.5 cursor-pointer"
  >
                      <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                      <span>Admin Portal</span>
                    </button>
                  </div>
                </div>}
            </div>

            <button
    type="button"
    onClick={handleOpenCart}
    aria-label={`Shopping bag${cartCount > 0 ? ` (${cartCount} items)` : ""}`}
    title="Shopping Bag"
    className={`relative w-9 h-9 rounded-full flex items-center justify-center border border-transparent hover:border-[#E8E0D4] hover:bg-[#FDFBF5] transition-colors cursor-pointer shrink-0 ${route === "cart" || cartDrawerOpen ? "bg-[#F5EFE4] border-[#E8E0D4] text-[#8B4726]" : "text-[#221C18]"}`}
  >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
              {cartCount > 0 && <span
    className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-0.5 rounded-full bg-[#221C18] text-white font-mono text-[9px] font-semibold leading-none flex items-center justify-center tabular-nums ring-1 ring-white"
    aria-hidden="true"
  >
                  {cartCount > 9 ? "9+" : cartCount}
                </span>}
            </button>
          </div>
        </div>

        {
    /* Tier 3: Centered Business-First Uppercase Navigation Bar */
  }
        <nav
    aria-label="Primary Navigation"
    className="hidden lg:flex items-center justify-center gap-5 xl:gap-8 h-[44px] border-t border-[#F0EAE0] bg-white px-4 xl:px-6"
  >
          <button
    type="button"
    onClick={() => navigate("home")}
    className={`font-label text-[11px] xl:text-[11.5px] font-medium uppercase tracking-[0.07em] xl:tracking-[0.08em] py-2 whitespace-nowrap transition-colors cursor-pointer ${route === "home" ? "text-[#8B4726] font-semibold" : "text-[#221C18] hover:text-[#8B4726]"}`}
  >
            HOME
          </button>

          <div className="relative" ref={servicesMenuRef}>
            <button
    type="button"
    aria-expanded={servicesMenuOpen}
    onClick={() => {
      setServicesMenuOpen((v) => !v);
      setToolsMenuOpen(false);
      setShopMenuOpen(false);
    }}
    className={`inline-flex items-center gap-1 font-label text-[11px] xl:text-[11.5px] font-medium uppercase tracking-[0.07em] xl:tracking-[0.08em] py-2 whitespace-nowrap transition-colors cursor-pointer ${["astrology", "numerology", "vastu", "product-on-demand"].includes(route) ? "text-[#8B4726] font-semibold" : "text-[#221C18] hover:text-[#8B4726]"}`}
  >
              <span>ASTROLOGY SERVICES</span>
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                expand_more
              </span>
            </button>
            {servicesMenuOpen && <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1 w-72 bg-white border border-[#E8E0D4] rounded-[12px] shadow-[0_18px_40px_-14px_rgba(34,28,24,0.2)] py-2 z-50">
                <button
    type="button"
    onClick={() => {
      setServicesMenuOpen(false);
      navigate("astrology", { consultationService: "Astrology" });
    }}
    className="w-full px-4 py-2.5 text-left hover:bg-[#FDFBF5] transition-colors cursor-pointer group"
  >
                  <span className="block font-title text-[13px] font-semibold text-[#221C18] group-hover:text-[#8B4726]">
                    Our Consultation Services
                  </span>
                  <span className="block font-body text-[11px] text-[#7A7168] mt-0.5">
                    Astrology · Numerology · Mobile · Vastu
                  </span>
                </button>
                <div className="my-1 border-t border-[#F0EBE2]" />
                <button
    type="button"
    onClick={() => {
      setServicesMenuOpen(false);
      navigate("product-on-demand");
    }}
    className="w-full px-4 py-2 text-left font-body text-[12.5px] text-[#221C18] hover:bg-[#FDFBF5] hover:text-[#8B4726] transition-colors cursor-pointer"
  >
                  Product on Demand
                </button>
              </div>}
          </div>

          <div className="relative" ref={toolsMenuRef}>
            <button
    type="button"
    aria-expanded={toolsMenuOpen}
    onClick={() => {
      setToolsMenuOpen((v) => !v);
      setServicesMenuOpen(false);
      setShopMenuOpen(false);
    }}
    className={`inline-flex items-center gap-1 font-label text-[11px] xl:text-[11.5px] font-medium uppercase tracking-[0.07em] xl:tracking-[0.08em] py-2 whitespace-nowrap transition-colors cursor-pointer ${["kundali", "numerology"].includes(route) ? "text-[#8B4726] font-semibold" : "text-[#221C18] hover:text-[#8B4726]"}`}
  >
              <span>ASTROLOGY TOOLS</span>
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                expand_more
              </span>
            </button>
            {toolsMenuOpen && <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1 w-64 bg-white border border-[#E8E0D4] rounded-[12px] shadow-[0_18px_40px_-14px_rgba(34,28,24,0.2)] py-2 z-50">
                {[
    { label: "Free Kundali Maker", route: "kundali" },
    { label: "Mobile Numerology", route: "numerology" }
  ].map((item) => <button
    key={item.label}
    type="button"
    onClick={() => {
      setToolsMenuOpen(false);
      navigate(item.route);
    }}
    className="w-full px-4 py-2 text-left font-body text-[12.5px] text-[#221C18] hover:bg-[#FDFBF5] hover:text-[#8B4726] transition-colors cursor-pointer"
  >
                    {item.label}
                  </button>)}
              </div>}
          </div>

          <button
    type="button"
    onClick={() => navigate("journal")}
    className={`font-label text-[11px] xl:text-[11.5px] font-medium uppercase tracking-[0.07em] xl:tracking-[0.08em] py-2 whitespace-nowrap transition-colors cursor-pointer ${["journal", "article"].includes(route) ? "text-[#8B4726] font-semibold" : "text-[#221C18] hover:text-[#8B4726]"}`}
  >
            LEARN
          </button>

          <div className="relative" ref={shopMenuRef}>
            <button
    type="button"
    onClick={() => {
      setShopMenuOpen((v) => !v);
      setServicesMenuOpen(false);
      setToolsMenuOpen(false);
    }}
    aria-expanded={shopMenuOpen}
    className={`inline-flex items-center gap-1 font-label text-[11px] xl:text-[11.5px] font-medium uppercase tracking-[0.07em] xl:tracking-[0.08em] py-2 whitespace-nowrap transition-colors cursor-pointer ${["shop", "product"].includes(route) ? "text-[#8B4726] font-semibold" : "text-[#221C18] hover:text-[#8B4726]"}`}
  >
              <span>SHOP</span>
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                expand_more
              </span>
            </button>

            {shopMenuOpen && <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1 w-[880px] max-w-[94vw] bg-white border border-[#E8E0D4] rounded-[14px] shadow-[0_24px_56px_-18px_rgba(34,28,24,0.22)] p-6 z-50 max-h-[76vh] overflow-y-auto">
                <div className="grid grid-cols-12 gap-6">
                  <div className="col-span-3 border-r border-[#EFE8DC] pr-5 flex flex-col gap-3">
                    <span className="font-label text-[10.5px] uppercase tracking-[0.1em] text-[#8B4726] font-semibold">
                      Curated Collections
                    </span>
                    <div className="flex flex-col gap-1.5">
                      {featuredMenuGroups.map((g) => <button
    key={g.label}
    type="button"
    onClick={() => goShopCategory("All", "", g.label)}
    className="text-left py-1.5 group cursor-pointer"
  >
                          <span className="block font-title text-[12.5px] font-semibold text-[#221C18] group-hover:text-[#8B4726]">
                            {g.label}
                          </span>
                          <span className="block font-body text-[11px] text-[#7A7168]">{g.hint}</span>
                        </button>)}
                    </div>
                    <div className="pt-2 border-t border-[#EFE8DC] flex flex-col gap-1.5">
                      <button
    type="button"
    onClick={() => goShopCategory("All")}
    className="text-left font-label text-[12px] font-semibold text-[#221C18] hover:text-[#8B4726] cursor-pointer"
  >
                        Shop All Products →
                      </button>
                      <button
    type="button"
    onClick={() => {
      setShopMenuOpen(false);
      navigate("product-on-demand");
    }}
    className="text-left font-label text-[11.5px] text-[#8B4726] hover:text-[#221C18] cursor-pointer"
  >
                        Custom / Product on Demand
                      </button>
                    </div>
                  </div>

                  <div className="col-span-6 grid grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-4 content-start">
                    {visibleCategories.map((cat) => {
    const catCount = publishedProducts.filter((p) => p.category === cat.id).length;
    return <div key={cat.id} className="flex flex-col gap-1">
                          <button
      type="button"
      onClick={() => goShopCategory(cat.id)}
      className="text-left font-title text-[12.5px] font-semibold text-[#221C18] hover:text-[#8B4726] cursor-pointer flex items-baseline justify-between gap-1.5"
    >
                            <span className="truncate">{cat.label}</span>
                            <span className="font-mono text-[10px] text-[#7A7168] tabular-nums shrink-0">
                              {catCount}
                            </span>
                          </button>
                          <ul className="flex flex-col gap-1">
                            {cat.subcategories.map((sub) => <li key={sub}>
                                <button
      type="button"
      onClick={() => goShopCategory(cat.id, sub)}
      className="w-full text-left font-body text-[11.5px] text-[#625B54] hover:text-[#221C18] cursor-pointer flex items-center gap-1.5 py-0.5 transition-colors"
    >
                                  <span className="w-5 h-5 rounded-[4px] bg-[#FDFBF5] border border-[#E8DEC9] flex items-center justify-center shrink-0">
                                    <SubcategoryIcon name={sub} className="w-[15px] h-[15px]" />
                                  </span>
                                  <span className="truncate">{sub}</span>
                                </button>
                              </li>)}
                          </ul>
                        </div>;
  })}
                  </div>

                  {megaHighlight && <div className="col-span-3 pl-5 border-l border-[#EFE8DC] flex flex-col gap-2.5">
                      <span className="font-label text-[10.5px] uppercase tracking-[0.1em] text-[#8B4726] font-semibold">
                        Featured Item
                      </span>
                      <button
    type="button"
    onClick={() => {
      setShopMenuOpen(false);
      navigate("product", { productId: megaHighlight.id });
    }}
    className="text-left group cursor-pointer flex flex-col gap-2"
  >
                        <div className="aspect-[4/5] w-full bg-[#FDFBF5] overflow-hidden rounded-[10px] border border-[#EFE8DC]">
                          <SmartImage
    imageKey={megaHighlight.imageKey}
    src={megaHighlight.imageUrl}
    alt={megaHighlight.name}
    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
  />
                        </div>
                        <div>
                          <p className="font-headline text-[14px] font-semibold text-[#221C18] group-hover:text-[#8B4726] line-clamp-2 leading-snug">
                            {megaHighlight.name}
                          </p>
                          <div className="flex items-baseline gap-1.5 mt-1 font-body tabular-nums">
                            <span className="text-[13px] font-bold text-[#6E240E]">
                              {formatINR(megaHighlight.price)}
                            </span>
                            {megaHighlight.mrp > megaHighlight.price && <span className="text-[11px] text-[#7A7168] line-through">
                                {formatINR(megaHighlight.mrp)}
                              </span>}
                          </div>
                        </div>
                      </button>
                    </div>}
                </div>
              </div>}
          </div>

          <button
    type="button"
    onClick={() => navigate("about")}
    className={`font-label text-[11px] xl:text-[11.5px] font-medium uppercase tracking-[0.07em] xl:tracking-[0.08em] py-2 whitespace-nowrap transition-colors cursor-pointer ${route === "about" ? "text-[#8B4726] font-semibold" : "text-[#221C18] hover:text-[#8B4726]"}`}
  >
            ABOUT US
          </button>

          <button
    type="button"
    onClick={() => navigate("contact")}
    className={`font-label text-[11px] xl:text-[11.5px] font-medium uppercase tracking-[0.07em] xl:tracking-[0.08em] py-2 whitespace-nowrap transition-colors cursor-pointer ${route === "contact" ? "text-[#8B4726] font-semibold" : "text-[#221C18] hover:text-[#8B4726]"}`}
  >
            CONTACT
          </button>
        </nav>

        {
    /* Predictive Search Bar Dropdown */
  }
        {searchOpen && <div className="px-4 sm:px-6 lg:px-8 py-4 bg-white border-t border-[#E8E0D4] shadow-[0_14px_30px_-16px_rgba(26,23,21,0.16)]">
            <div className="max-w-[1360px] mx-auto flex flex-col gap-3">
              <form
    onSubmit={(e) => {
      e.preventDefault();
      setSearchOpen(false);
      navigate("shop");
    }}
    className="flex items-center gap-2"
  >
                <div className="relative flex-1 min-w-0">
                  <span
    className="material-symbols-outlined text-[18px] text-[#7A7168] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
    aria-hidden="true"
  >
                    search
                  </span>
                  <input
    type="search"
    autoFocus
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    placeholder="Search Rudraksha, gemstones, yantras, malas, shankh..."
    className="w-full h-10 pl-9 pr-3 text-[13px] bg-[#F8F6F2] border border-[#D5CEC2] rounded-[4px] text-[#221C18] placeholder:text-[#7A7168] focus:outline-none focus:border-[#221C18] focus:bg-white"
  />
                </div>
                <GlassButton type="submit" variant="primary" size="md">
                  Search
                </GlassButton>
              </form>

              {searchResults.length > 0 && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {searchResults.map((p) => {
    const disc = p.mrp > p.price ? Math.round((p.mrp - p.price) / p.mrp * 100) : 0;
    return <button
      key={p.id}
      type="button"
      onClick={() => {
        setSearchOpen(false);
        navigate("product", { productId: p.id });
      }}
      className="border border-[#ECE7DD] bg-white p-2 text-left hover:border-[#8B4726] transition-colors flex items-center gap-3 cursor-pointer"
    >
                        <div className="w-12 h-14 bg-[#F8F6F2] shrink-0 overflow-hidden">
                          <SmartImage
      imageKey={p.imageKey}
      src={p.imageUrl}
      alt={p.name}
      className="w-full h-full object-cover"
    />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-title text-[12px] font-semibold text-[#221C18] line-clamp-1">
                            {p.name}
                          </p>
                          <div className="flex items-center gap-1.5 min-w-0">
                            <p className="font-label text-[10.5px] text-[#7A7168] truncate">{getCategoryDisplayName(p.category)}</p>
                            {isNamastubhyamProduct(p.category) && (
                              <NamastubhyamLogoBadge className="relative w-8 h-[22px] rounded-[4px]" />
                            )}
                          </div>
                          <div className="flex items-baseline gap-1.5 mt-0.5 tabular-nums font-mono">
                            <span className="text-[12px] font-semibold text-[#221C18]">
                              {formatINR(p.price)}
                            </span>
                            {disc > 0 && <span className="text-[10px] text-[#5A8759] font-label font-semibold">
                                -{disc}%
                              </span>}
                          </div>
                        </div>
                      </button>;
  })}
                </div>}
            </div>
          </div>}

        {
    /* Mobile Navigation Drawer */
  }
        {mobileMenuOpen && (
          <div className="lg:hidden px-4 md:px-6 py-3.5 md:py-5 bg-white border-t border-[#E8E0D4] shadow-xl space-y-3 max-h-[82vh] overflow-y-auto">
            <div className="max-w-3xl mx-auto space-y-3">
            {/* Primary Navigation Links */}
            <div className="divide-y divide-[#F0EBE2] text-[13.5px] font-title font-medium text-[#221C18]">
              {/* Collapsible Browse Collections — Top of drawer, opens ONLY when tapped */}
              {visibleCategories.length > 0 && (
                <div>
                  <button
                    type="button"
                    onClick={() => setMobileCollectionsExpanded((prev) => !prev)}
                    aria-expanded={mobileCollectionsExpanded}
                    className={`w-full py-2.5 flex items-center justify-between cursor-pointer ${
                      mobileCollectionsExpanded ? "text-[#8B4726] font-semibold" : "text-[#221C18] hover:text-[#8B4726]"
                    }`}
                  >
                    <span>Browse Collections</span>
                    <span
                      className={`material-symbols-outlined text-[16px] text-[#9A9086] transition-transform duration-200 ${
                        mobileCollectionsExpanded ? "rotate-90 text-[#8B4726]" : ""
                      }`}
                      aria-hidden="true"
                    >
                      chevron_right
                    </span>
                  </button>

                  {mobileCollectionsExpanded && (
                    <div className="mt-1 pl-2.5 pr-1 pb-2.5 flex flex-col gap-2.5 max-h-[300px] overflow-y-auto border-l-2 border-[#DFCEB0] ml-2 animate-in fade-in duration-150">
                      {visibleCategories.map((c) => (
                        <div key={c.id} className="flex flex-col gap-1 border-b border-[#F2EAE0] pb-2 last:border-b-0">
                          <button
                            type="button"
                            onClick={() => {
                              setMobileMenuOpen(false);
                              goShopCategory(c.id);
                            }}
                            className="text-left text-[12.5px] font-title font-semibold text-[#221C18] hover:text-[#8B4726] cursor-pointer"
                          >
                            {c.label}
                          </button>
                          {Array.isArray(c.subcategories) && c.subcategories.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {c.subcategories.map((sub) => (
                                <button
                                  key={sub}
                                  type="button"
                                  onClick={() => {
                                    setMobileMenuOpen(false);
                                    goShopCategory(c.id, sub);
                                  }}
                                  className="inline-flex items-center gap-1.5 pl-1.5 pr-2 py-0.5 border border-[#E8E0D4] bg-[#FDFBF5] text-[10.5px] font-body text-[#625B54] hover:border-[#8B4726] hover:text-[#221C18] rounded-[4px] cursor-pointer"
                                >
                                  <SubcategoryIcon name={sub} className="w-[15px] h-[15px]" />
                                  <span>{sub}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {[
                { label: "Shop All Products", route: "shop" },
                { label: "Our Consultation Services", route: "astrology", matchRoutes: ["astrology", "numerology", "vastu"] },
                { label: "Free Kundali Maker", route: "kundali" },
                { label: "Learn / Knowledge Journal", route: "journal" },
                { label: "Product on Demand", route: "product-on-demand" }
              ].map((item) => {
                const isActive = item.matchRoutes ? item.matchRoutes.includes(route) : route === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate(item.route, item.route === "astrology" ? { consultationService: "Astrology" } : void 0);
                    }}
                    className={`w-full py-2.5 flex items-center justify-between cursor-pointer ${isActive ? "text-[#8B4726] font-semibold" : "text-[#221C18] hover:text-[#8B4726]"}`}
                  >
                    <span>{item.label}</span>
                    <span className="material-symbols-outlined text-[16px] text-[#9A9086]" aria-hidden="true">
                      chevron_right
                    </span>
                  </button>
                );
              })}

              {[
                { label: "About Us", route: "about" },
                { label: "Contact Us", route: "contact" }
              ].map((item) => {
                const isActive = route === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate(item.route);
                    }}
                    className={`w-full py-2.5 flex items-center justify-between cursor-pointer ${isActive ? "text-[#8B4726] font-semibold" : "text-[#221C18] hover:text-[#8B4726]"}`}
                  >
                    <span>{item.label}</span>
                    <span className="material-symbols-outlined text-[16px] text-[#9A9086]" aria-hidden="true">
                      chevron_right
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#E8E0D4] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("orders");
                }}
                className="font-label text-[12px] font-medium text-[#221C18] underline underline-offset-2 cursor-pointer"
              >
                Track Orders
              </button>
              <GlassButton
                variant="primary"
                size="sm"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate(profile.isSignedIn ? "profile" : "auth");
                }}
              >
                {profile.isSignedIn ? "My Account" : "Sign In / OTP"}
              </GlassButton>
            </div>
            </div>
          </div>
        )}
      </header>

      {
    /* Main Content */
  }
      <div className="flex-1 flex flex-col">{children}</div>

      {
    /* Slide-out Interactive Cart Drawer */
  }
      <CartDrawer open={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} />

      {/* Gemini AI Chatbot Widget — ONLY on Home Page */}
      {deferExtrasReady && route === "home" && <Suspense fallback={null}><GeminiChatWidget /></Suspense>}

      {
    /* Multi-Column Natural Shankh-Inspired Storefront Footer */
  }
      {!hideFooter && <footer className="bg-[#221C18] text-[#EDE7DC] mt-auto">
          <FooterCollectionFacts />
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 border-b border-white/12">
            {
    /* Brand Column */
  }
            <div className="lg:col-span-4 flex flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <img
    src="/favicon.png"
    alt="AstroLogical Solutions™"
    width="36"
    height="36"
    className="w-9 h-9 object-contain shrink-0 bg-white/95 rounded-[4px] p-0.5"
  />
                <span className="font-headline text-[23px] font-semibold text-white">
                  AstroLogical Solutions™
                </span>
              </div>
              <p className="font-body text-[12.5px] text-[#BFB6A9] leading-relaxed max-w-sm">
                Curated gemstones, Rudraksha, malas, yantras, puja and Vastu essentials paired with traditional Vedic
                astrology guidance and insured pan-India delivery.
              </p>
              <div className="flex flex-col gap-1 font-body text-[12px] text-[#BFB6A9] pt-1">
                <span>{settings.dispatchAddress}</span>
                <span>
                  {settings.supportEmail} · {settings.supportPhone}
                </span>
                <span className="text-[#C3A362] font-medium">{whatsappConfig.supportHours}</span>
              </div>
            </div>

            {
    /* Collections Column */
  }
            <div className="lg:col-span-2 flex flex-col gap-2.5">
              <h3 className="font-label text-[11px] uppercase tracking-[0.1em] text-[#C3A362] font-semibold">
                Collections
              </h3>
              <ul className="flex flex-col gap-1.5 font-body text-[12.5px] text-[#D5CEC2]">
                <li>
                  <button type="button" onClick={() => goShopCategory("All")} className="hover:text-white cursor-pointer">
                    All Products
                  </button>
                </li>
                {visibleCategories.map((c) => <li key={c.id}>
                    <button
    type="button"
    onClick={() => goShopCategory(c.id)}
    className="text-left hover:text-white cursor-pointer"
  >
                      {c.label}
                    </button>
                  </li>)}
              </ul>
            </div>

            {
    /* Services & Care Column */
  }
            <div className="lg:col-span-2 flex flex-col gap-2.5">
              <h3 className="font-label text-[11px] uppercase tracking-[0.1em] text-[#C3A362] font-semibold">
                Guidance &amp; Care
              </h3>
              <ul className="flex flex-col gap-1.5 font-body text-[12.5px] text-[#D5CEC2]">
                <li>
                  <button type="button" onClick={() => navigate("astrology", { consultationService: "Astrology" })} className="hover:text-white cursor-pointer">
                    Our Consultation Services
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate("kundali")} className="hover:text-white cursor-pointer">
                    Free Kundali Maker
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate("journal")} className="hover:text-white cursor-pointer">
                    Guides &amp; Journal
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate("orders")} className="hover:text-white cursor-pointer">
                    Track Order
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate("faq")} className="hover:text-white cursor-pointer">
                    FAQ &amp; Help
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate("admin-login")} className="text-[#C3A362] hover:underline cursor-pointer">
                    Admin Portal
                  </button>
                </li>
              </ul>
            </div>

            {
    /* Newsletter Column */
  }
            <form onSubmit={handleFooterNewsletter} className="lg:col-span-4 flex flex-col gap-3">
              <h3 className="font-label text-[11px] uppercase tracking-[0.1em] text-[#C3A362] font-semibold">
                Stay Connected
              </h3>
              <p className="font-body text-[12.5px] text-[#BFB6A9] leading-relaxed">
                Receive updates on new arrivals, seasonal spiritual collections, and store offers.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 min-w-0">
                  <GlassInput
    dark
    type="email"
    value={footerEmail}
    onChange={(e) => setFooterEmail(e.target.value)}
    placeholder="Your email address"
    required
  />
                </div>
                <GlassButton type="submit" variant="gold" size="md">
                  Subscribe
                </GlassButton>
              </div>
              <label className="inline-flex items-center gap-2 text-[11.5px] font-body text-[#BFB6A9] cursor-pointer">
                <input
    type="checkbox"
    checked={footerConsent}
    onChange={(e) => setFooterConsent(e.target.checked)}
    className="rounded border-white/30 accent-[#C3A362]"
  />
                <span>I agree to receive occasional updates (unsubscribe anytime).</span>
              </label>
              {footerFeedback && <p className={`font-mono text-[11px] ${footerFeedback.ok ? "text-[#73E2B6]" : "text-[#FCA5A5]"}`}>
                  {footerFeedback.msg}
                </p>}
              {settings.googleBusinessReviewUrl && <a
    href={settings.googleBusinessReviewUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="self-start font-label text-[12px] text-[#C3A362] hover:underline pt-1"
  >
                  Review us on Google →
                </a>}
            </form>
          </div>

          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-4 text-[11.5px] text-[#BFB6A9]">
            <p>© 2026 AstroLogical Solutions™. All rights reserved.</p>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              <button type="button" onClick={() => navigate("legal", { legalDoc: "privacy" })} className="hover:text-white cursor-pointer">
                Privacy Policy
              </button>
              <button type="button" onClick={() => navigate("legal", { legalDoc: "terms" })} className="hover:text-white cursor-pointer">
                Terms &amp; Conditions
              </button>
              <button type="button" onClick={() => navigate("legal", { legalDoc: "shipping" })} className="hover:text-white cursor-pointer">
                Shipping Policy
              </button>
              <button type="button" onClick={() => navigate("legal", { legalDoc: "refund" })} className="hover:text-white cursor-pointer">
                Refund &amp; Cancellation
              </button>
              <button type="button" onClick={() => navigate("legal", { legalDoc: "business-gst" })} className="hover:text-white cursor-pointer">
                Business &amp; GST
              </button>
            </div>
            <span className="font-mono text-[10.5px] text-[#9B9286]">
              UPI · Cards · NetBanking · COD
            </span>
          </div>
        </footer>}

      {
    /* Admin-Controlled Promotional Coupon Pop-up */
  }
      {showPromoModal && <div
    className="fixed inset-0 z-50 bg-[#221C18]/60 flex justify-center overflow-y-auto overscroll-contain p-3 sm:p-4"
    role="dialog"
    aria-modal="true"
    aria-label={promoPopup.title}
  >
          <div className="my-auto shrink-0 w-full max-w-md max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] bg-white border border-[#E8E0D4] shadow-2xl overflow-y-auto overscroll-contain flex flex-col">
            <div className="relative h-44 shrink-0 bg-[#F8F6F2] overflow-hidden">
              <SmartImage
    src={promoPopup.bannerImageUrl}
    imageKey={promoPopup.bannerImageKey}
    alt={promoPopup.title}
    className="w-full h-full object-cover"
  />
              <button
    type="button"
    onClick={dismissPromoModal}
    aria-label="Close promotional offer"
    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#221C18]/80 text-white flex items-center justify-center hover:bg-[#221C18] cursor-pointer"
  >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="p-6 flex flex-col gap-3">
              <span className="font-label text-[11px] text-[#8B4726] uppercase tracking-[0.08em] font-semibold">
                {promoPopup.discountText}
              </span>
              <h2 className="font-headline text-[26px] font-semibold text-[#221C18] leading-tight">
                {promoPopup.title}
              </h2>
              <p className="font-body text-[13px] text-[#625B54]">{promoPopup.description}</p>
              {promoPopup.couponCode && <div className="bg-[#FDFBF5] border border-dashed border-[#C8BEB0] rounded-[4px] p-3 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-label text-[10.5px] text-[#625B54] block">Coupon Code</span>
                    <span className="font-mono text-[15px] text-[#221C18] font-semibold">
                      {promoPopup.couponCode}
                    </span>
                  </div>
                  <GlassButton
    type="button"
    size="xs"
    variant="secondary"
    onClick={() => {
      navigator.clipboard?.writeText(promoPopup.couponCode);
      setPromoCopied(true);
      setTimeout(() => setPromoCopied(false), 2500);
    }}
  >
                    {promoCopied ? "Copied!" : "Copy Code"}
                  </GlassButton>
                </div>}
              <div className="flex gap-2 pt-1">
                <GlassButton
    type="button"
    variant="primary"
    size="md"
    className="flex-1"
    onClick={() => {
      dismissPromoModal();
      navigate(promoPopup.ctaRoute || "shop");
    }}
  >
                  {promoPopup.ctaLabel || "Claim Offer"}
                </GlassButton>
                <GlassButton type="button" variant="secondary" size="md" onClick={dismissPromoModal}>
                  Not Now
                </GlassButton>
              </div>
            </div>
          </div>
        </div>}
      <Suspense fallback={null}><WelcomeSignInPopup
        blocked={Boolean(showPromoModal) || route === "auth" || route.startsWith("admin-")}
      /></Suspense>
    </div>;
};
export {
  StorefrontLayout
};
