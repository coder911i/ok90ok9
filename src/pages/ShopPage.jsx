import { useEffect, useMemo, useState } from "react";
import { QuickViewModal } from "../components/QuickViewModal";
import { StorefrontLayout } from "../components/StorefrontLayout";
import { SubcategoryIcon, getCategoryDisplayName } from "../components/SubcategoryIcon";
import { CouponBadgeStrip, formatCouponBenefit, getActiveCoupons } from "../components/ui/CouponBadgeStrip";
import { GlassButton } from "../components/ui/GlassButton";
import { GlassInput, GlassSelect } from "../components/ui/GlassInput";
import { ProductCard } from "../components/ui/ProductCard";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../data/seedData";
import { applySeoHead } from "../services/analytics";
const ShopPage = () => {
  const {
    products,
    categories,
    reviews,
    coupons,
    shippingRules,
    wishlist,
    toggleWishlist,
    addToCart,
    navigate,
    searchQuery,
    setSearchQuery,
    selectedCategoryFilter,
    setSelectedCategoryFilter,
    selectedSubcategoryFilter,
    setSelectedSubcategoryFilter,
    selectedFeaturedGroup,
    setSelectedFeaturedGroup
  } = useStore();
  const [priceCap, setPriceCap] = useState(6e4);
  const [selectedMukhi, setSelectedMukhi] = useState("All");
  const [selectedBeadMm, setSelectedBeadMm] = useState("All");
  const [selectedMaterial, setSelectedMaterial] = useState("All");
  const [availabilityOnly, setAvailabilityOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [sortOrder, setSortOrder] = useState("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const visibleCategories = categories.filter((c) => c.visible).sort((a, b) => a.order - b.order);
  const categoryOptions = ["All", ...visibleCategories.map((c) => c.id)];
  const activeCategoryConfig = visibleCategories.find(
    (c) =>
      c.id === selectedCategoryFilter ||
      c.slug === selectedCategoryFilter ||
      (selectedCategoryFilter?.toLowerCase() === "namastubhyam" && c.id === "Pooja Essentials")
  );
  const isNamastubhyam = activeCategoryConfig?.id === "Pooja Essentials";

  useEffect(() => {
    if (typeof window === "undefined") return;
    const rawHash = window.location.hash || "";
    if (/pooja-essentials/i.test(rawHash) && selectedCategoryFilter !== "Pooja Essentials") {
      setSelectedCategoryFilter("Pooja Essentials");
    }
  }, [selectedCategoryFilter, setSelectedCategoryFilter]);

  useEffect(() => {
    const label = activeCategoryConfig
      ? getCategoryDisplayName(activeCategoryConfig.id, visibleCategories)
      : "All Spiritual Collections";
    applySeoHead({
      title:
        isNamastubhyam
          ? "Namastubhyam™ — Registered Pooja Essentials | AstroLogical Solutions"
          : `${label} | AstroLogical Solutions`,
      description:
        isNamastubhyam
          ? "Shop Namastubhyam™ registered pooja essentials including Jyotirlinga dhoop sticks, natural hawan kunds, yantras, and Gomti Chakras with pan-India delivery."
          : activeCategoryConfig?.description ||
            "Shop authentic Rudraksh, malas, bracelets, shankh, Shivling, Shaligram, Namastubhyam pooja essentials, and gemstones.",
      canonicalPath: activeCategoryConfig ? `shop?category=${activeCategoryConfig.slug}` : "shop"
    });
  }, [activeCategoryConfig, isNamastubhyam, visibleCategories]);
  const activeCoupons = useMemo(() => getActiveCoupons(coupons), [coupons]);
  const getCouponHint = (price) => {
    const eligible = activeCoupons.find((c) => price >= (c.minOrderValue || 0));
    if (!eligible) return void 0;
    return `${formatCouponBenefit(eligible)} · Code ${eligible.code}`;
  };
  const getProductAvgRating = (productId) => {
    const revs = reviews.filter((r) => r.productId === productId && r.status === "Approved");
    if (revs.length === 0) return { avg: 0, count: 0 };
    return {
      avg: revs.reduce((s, r) => s + r.ratingValue, 0) / revs.length,
      count: revs.length
    };
  };
  const filtered = products.filter((p) => p.publishStatus === "published").filter((p) => {
    if (selectedCategoryFilter !== "All" && p.category !== selectedCategoryFilter) return false;
    if (selectedSubcategoryFilter && p.subcategory !== selectedSubcategoryFilter) return false;
    if (selectedFeaturedGroup && p.featuredGroup !== selectedFeaturedGroup) return false;
    if (p.price > priceCap) return false;
    if (availabilityOnly && (p.stock <= 0 || p.stockStatus === "out_of_stock")) return false;
    if (selectedMukhi !== "All") {
      const hasMukhi = p.variants.some((v) => v.mukhi === selectedMukhi) || p.name.includes(`${selectedMukhi} Mukhi`);
      if (!hasMukhi) return false;
    }
    if (selectedBeadMm !== "All") {
      const hasSize = p.variants.some((v) => v.beadSizeMm === selectedBeadMm);
      if (!hasSize) return false;
    }
    if (selectedMaterial !== "All") {
      if ((p.authenticity?.naturalStatus || "") !== selectedMaterial) return false;
    }
    if (minRating > 0) {
      const { avg, count } = getProductAvgRating(p.id);
      if (count === 0 || avg < minRating) return false;
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const hits = p.name.toLowerCase().includes(q) || p.graha.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.tags.some((t) => t.toLowerCase().includes(q)) || p.variants.some((v) => v.label.toLowerCase().includes(q) || v.sku.toLowerCase().includes(q));
      if (!hits) return false;
    }
    return true;
  }).sort((a, b) => {
    if (sortOrder === "price-asc") return a.price - b.price;
    if (sortOrder === "price-desc") return b.price - a.price;
    if (sortOrder === "newest") return Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival));
    return Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller));
  });
  const activeFilterCount = [
    priceCap < 6e4,
    selectedMukhi !== "All",
    selectedBeadMm !== "All",
    selectedMaterial !== "All",
    availabilityOnly,
    minRating > 0,
    Boolean(selectedFeaturedGroup)
  ].filter(Boolean).length;
  const resetAllFilters = () => {
    setSelectedCategoryFilter("All");
    setSelectedSubcategoryFilter("");
    setSelectedFeaturedGroup("");
    setSearchQuery("");
    setPriceCap(6e4);
    setSelectedMukhi("All");
    setSelectedBeadMm("All");
    setSelectedMaterial("All");
    setAvailabilityOnly(false);
    setMinRating(0);
  };
  const collectionHeading = selectedFeaturedGroup ? selectedFeaturedGroup : selectedSubcategoryFilter ? selectedSubcategoryFilter : selectedCategoryFilter !== "All" ? activeCategoryConfig?.label || selectedCategoryFilter : "All Spiritual Collections";
  return <StorefrontLayout>
      {
    /* Clean Editorial Collection Banner */
  }
      <section className="w-full bg-[#FDFBF5] border-b border-[#E8E0D4]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-4">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-label text-[#625B54]">
            <button type="button" onClick={() => navigate("home")} className="hover:text-[#221C18] cursor-pointer">
              Home
            </button>
            <span aria-hidden="true">/</span>
            <button
    type="button"
    onClick={() => {
      setSelectedCategoryFilter("All");
      setSelectedSubcategoryFilter("");
      setSelectedFeaturedGroup("");
    }}
    className="hover:text-[#221C18] cursor-pointer"
  >
              Shop
            </button>
            {selectedCategoryFilter !== "All" && <>
                <span aria-hidden="true">/</span>
                <span className="text-[#221C18] font-semibold">
                  {activeCategoryConfig?.label || getCategoryDisplayName(selectedCategoryFilter, visibleCategories)}
                </span>
              </>}
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              {isNamastubhyam && (
                <div className="relative w-16 h-12 sm:w-28 sm:h-[72px] rounded-[10px] overflow-hidden border-[1.5px] border-[#C3A362] bg-black shrink-0 shadow-[0_6px_18px_-8px_rgba(34,28,24,0.4)]">
                  <img
                    src="/assets/aistudio/namas_e096ba48.jpeg"
                    alt="Namastubhyam™"
                    className="w-full h-full object-cover object-[50%_40%] scale-[1.15]"
                  />
                </div>
              )}
              <div className="min-w-0">
                {isNamastubhyam && (
                  <span className="inline-block font-label text-[10px] uppercase tracking-[0.14em] text-[#8B4726] font-semibold mb-0.5">
                    Registered Brand · Sacred Pooja Essentials
                  </span>
                )}
                <h1 className="font-display text-[28px] sm:text-[34px] leading-tight text-[#221C18] font-semibold tracking-[-0.015em]">
                  {isNamastubhyam && !selectedSubcategoryFilter && !selectedFeaturedGroup ? "Namastubhyam™" : collectionHeading}
                </h1>
                <p className="font-body text-[13px] text-[#625B54] mt-1 tabular-nums">
                  Showing {filtered.length} {filtered.length === 1 ? "item" : "items"}
                  {searchQuery.trim() ? ` matching “${searchQuery.trim()}”` : ""} · Inclusive of GST &amp; transparent provenance
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
              <div className="flex-1 md:w-64 min-w-0">
                <GlassInput
    type="search"
    leadingIcon="search"
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    placeholder="Search 5 Mukhi, Pukhraj, SKU..."
  />
              </div>
              <GlassSelect
    aria-label="Sort products"
    value={sortOrder}
    onChange={(e) => setSortOrder(e.target.value)}
    containerClassName="sm:w-48"
  >
                <option value="featured">Sort: Featured</option>
                <option value="newest">Sort: New Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </GlassSelect>
            </div>
          </div>
        </div>
      </section>

      {
    /* Active Real Coupon Strip */
  }
      <CouponBadgeStrip coupons={coupons} shippingRules={shippingRules} variant="banner" title="Available Offers" />

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6">
        {
    /* Clean Horizontal Underline Category Bar */
  }
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-5 overflow-x-auto border-b border-[#E8E0D4] pb-0 scrollbar-none">
            {categoryOptions.map((cat) => {
    const active = selectedCategoryFilter === cat;
    const label = cat === "All" ? "All Products" : visibleCategories.find((c) => c.id === cat)?.label || cat;
    return <button
      key={cat}
      type="button"
      onClick={() => {
        setSelectedCategoryFilter(cat);
        setSelectedSubcategoryFilter("");
        setSelectedFeaturedGroup("");
      }}
      className={`pb-3 text-[12.5px] font-label whitespace-nowrap border-b-2 transition-colors cursor-pointer shrink-0 ${active ? "border-[#221C18] text-[#221C18] font-semibold" : "border-transparent text-[#625B54] hover:text-[#221C18]"}`}
    >
                  {label}
                </button>;
  })}
          </div>

          {
    /* Subcategory & Active Group Filter Row */
  }
          {(activeCategoryConfig && activeCategoryConfig.subcategories.length > 0 || selectedFeaturedGroup) && <div className="flex flex-wrap items-center gap-2">
              {selectedFeaturedGroup && <button
    type="button"
    onClick={() => setSelectedFeaturedGroup("")}
    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#221C18] text-white text-[11px] font-label rounded-[3px] cursor-pointer"
  >
                  <span>Collection: {selectedFeaturedGroup}</span>
                  <span aria-hidden="true">×</span>
                </button>}
              {activeCategoryConfig && activeCategoryConfig.subcategories.length > 0 && <>
                  <button
    type="button"
    onClick={() => setSelectedSubcategoryFilter("")}
    className={`px-3 py-1 text-[11.5px] font-label border rounded-[3px] transition-colors cursor-pointer ${!selectedSubcategoryFilter ? "bg-[#221C18] text-white border-[#221C18]" : "bg-white text-[#4A443E] border-[#D5CEC2] hover:border-[#221C18]"}`}
  >
                    All {activeCategoryConfig.label}
                  </button>
                  {activeCategoryConfig.subcategories.map((sub) => <button
    key={sub}
    type="button"
    onClick={() => setSelectedSubcategoryFilter(sub)}
    className={`inline-flex items-center gap-1.5 pl-1.5 pr-3 py-1 text-[11.5px] font-label border rounded-[5px] transition-colors cursor-pointer ${selectedSubcategoryFilter === sub ? "bg-[#221C18] text-white border-[#221C18]" : "bg-white text-[#4A443E] border-[#D5CEC2] hover:border-[#221C18]"}`}
  >
                      <span className="w-[20px] h-[20px] rounded-[4px] bg-[#FDFBF5] border border-[#E6DAC7] flex items-center justify-center shrink-0">
                        <SubcategoryIcon name={sub} className="w-[16px] h-[16px]" />
                      </span>
                      <span>{sub}</span>
                    </button>)}
                </>}
            </div>}
        </div>

        {
    /* Mobile Filter Toggle */
  }
        <div className="lg:hidden flex items-center justify-between gap-3 py-2 border-y border-[#E8E0D4]">
          <button
    type="button"
    onClick={() => setMobileFiltersOpen((v) => !v)}
    className="inline-flex items-center gap-1.5 text-[12.5px] font-label font-semibold text-[#221C18] cursor-pointer"
  >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              tune
            </span>
            <span>
              {mobileFiltersOpen ? "Hide Filters" : `Filters${activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}`}
            </span>
          </button>
          <span className="font-mono text-[11.5px] text-[#625B54] tabular-nums">
            {filtered.length} {filtered.length === 1 ? "item" : "items"}
          </span>
        </div>

        {
    /* Sidebar Filters + Product Grid */
  }
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <aside
    className={`${mobileFiltersOpen ? "flex" : "hidden"} lg:flex lg:col-span-3 lg:sticky lg:top-24 bg-white border border-[#E8E0D4] p-5 flex-col gap-5`}
  >
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE4DA]">
              <h2 className="font-label text-[12.5px] font-semibold uppercase tracking-[0.06em] text-[#221C18]">
                Refine Results
              </h2>
              <button
    type="button"
    onClick={resetAllFilters}
    className="font-label text-[11.5px] text-[#8B4726] hover:text-[#221C18] underline underline-offset-2 cursor-pointer"
  >
                Clear All
              </button>
            </div>

            <label className="flex flex-col gap-2">
              <div className="flex justify-between font-label text-[12px] text-[#221C18]">
                <span className="font-semibold">Max Price</span>
                <span className="font-mono tabular-nums text-[#8B4726] font-semibold">{formatINR(priceCap)}</span>
              </div>
              <input
    type="range"
    min={1e3}
    max={6e4}
    step={500}
    value={priceCap}
    onChange={(e) => setPriceCap(Number(e.target.value))}
    className="accent-[#221C18] cursor-pointer"
  />
              <div className="flex justify-between font-mono text-[10.5px] text-[#7A7168] tabular-nums">
                <span>₹1,000</span>
                <span>₹60,000</span>
              </div>
            </label>

            <div className="flex flex-col gap-2 pt-3 border-t border-[#F0EBE2]">
              <span className="font-label text-[12px] font-semibold text-[#221C18]">Rudraksh Mukhi (1–24)</span>
              <div className="flex flex-wrap gap-1.5">
                {["All", 1, 5, 7].map((m) => <button
    key={String(m)}
    type="button"
    onClick={() => setSelectedMukhi(m)}
    className={`px-2.5 py-1 text-[11px] font-label border rounded-[3px] transition-colors cursor-pointer ${selectedMukhi === m ? "bg-[#221C18] text-white border-[#221C18]" : "bg-white text-[#4A443E] border-[#D5CEC2] hover:border-[#221C18]"}`}
  >
                    {m === "All" ? "Any" : `${m} Mukhi`}
                  </button>)}
              </div>
              <GlassSelect
    aria-label="Filter by 1 to 24 Mukhi"
    value={selectedMukhi === "All" ? "All" : String(selectedMukhi)}
    onChange={(e) => setSelectedMukhi(e.target.value === "All" ? "All" : Number(e.target.value))}
  >
                <option value="All">All Mukhi (1–24)</option>
                {Array.from({ length: 24 }, (_, idx) => idx + 1).map((m) => <option key={m} value={String(m)}>
                    {m} Mukhi
                  </option>)}
              </GlassSelect>
            </div>

            <div className="flex flex-col gap-2 pt-3 border-t border-[#F0EBE2]">
              <span className="font-label text-[12px] font-semibold text-[#221C18]">Bead Size (mm)</span>
              <div className="flex flex-wrap gap-1.5">
                {["All", 3, 4, 6, 8, 10, 12, 14].map((mm) => <button
    key={String(mm)}
    type="button"
    onClick={() => setSelectedBeadMm(mm)}
    className={`px-2.5 py-1 text-[11px] font-label font-mono border rounded-[3px] transition-colors cursor-pointer ${selectedBeadMm === mm ? "bg-[#221C18] text-white border-[#221C18]" : "bg-white text-[#4A443E] border-[#D5CEC2] hover:border-[#221C18]"}`}
  >
                    {mm === "All" ? "Any" : `${mm}mm`}
                  </button>)}
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-3 border-t border-[#F0EBE2]">
              <GlassSelect
    label="Material & Authenticity"
    value={selectedMaterial}
    onChange={(e) => setSelectedMaterial(e.target.value)}
  >
                <option value="All">All Materials</option>
                <option value="Natural">Natural</option>
                <option value="Untreated">Untreated</option>
                <option value="Lab-Grown">Lab-Grown</option>
                <option value="Treated">Treated</option>
                <option value="Handcrafted">Handcrafted</option>
              </GlassSelect>
            </div>

            <div className="flex flex-col gap-2 pt-3 border-t border-[#F0EBE2]">
              <label className="flex items-center gap-2 font-body text-[12.5px] text-[#221C18] cursor-pointer">
                <input
    type="checkbox"
    checked={availabilityOnly}
    onChange={(e) => setAvailabilityOnly(e.target.checked)}
    className="rounded border-[#C8BEB0] accent-[#221C18]"
  />
                <span>In Stock Only</span>
              </label>
            </div>

            <div className="flex flex-col gap-2 pt-3 border-t border-[#F0EBE2]">
              <GlassSelect
    label="Minimum Verified Rating"
    value={minRating}
    onChange={(e) => setMinRating(Number(e.target.value))}
  >
                <option value={0}>Any Rating</option>
                <option value={4}>4.0 ★ &amp; above</option>
                <option value={5}>5.0 ★ Only</option>
              </GlassSelect>
            </div>

            <div className="border-t border-[#EAE4DA] pt-4 flex flex-col gap-2 bg-[#FDFBF5] -mx-5 -mb-5 p-5">
              <span className="font-label text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#8B4726]">
                Custom Sourcing
              </span>
              <p className="font-body text-[12px] text-[#625B54] leading-relaxed">
                Looking for rare 1–24 Mukhi beads or bespoke sizing not listed here?
              </p>
              <GlassButton variant="outline" size="sm" fullWidth onClick={() => navigate("product-on-demand")}>
                Request Product on Demand
              </GlassButton>
            </div>
          </aside>

          <div className="lg:col-span-9">
            {filtered.length === 0 ? <div className="bg-white border border-[#E8E0D4] p-10 sm:p-14 text-center flex flex-col items-center gap-3">
                <span className="material-symbols-outlined text-[36px] text-[#9A9086]" aria-hidden="true">
                  inventory_2
                </span>
                <h2 className="font-headline text-[24px] text-[#221C18]">No Matching Products</h2>
                <p className="font-body text-[13.5px] text-[#625B54] max-w-md">
                  Try widening your price ceiling or clearing Mukhi, bead-size, or search filters.
                </p>
                <GlassButton variant="primary" size="md" onClick={resetAllFilters}>
                  Reset All Filters
                </GlassButton>
              </div> : <div className="grid grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-5">
                {filtered.map((prod) => {
    const { avg, count } = getProductAvgRating(prod.id);
    return <ProductCard
      key={prod.id}
      product={prod}
      isWished={wishlist.includes(prod.id)}
      ratingAvg={avg}
      ratingCount={count}
      couponHint={getCouponHint(prod.price)}
      freeShippingThreshold={shippingRules?.freeShippingThreshold}
      onOpen={() => navigate("product", { productId: prod.id })}
      onToggleWishlist={() => toggleWishlist(prod.id)}
      onAddToCart={() => addToCart(prod.id)}
      onQuickView={() => setQuickViewProduct(prod)}
    />;
  })}
              </div>}
          </div>
        </div>
      </main>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </StorefrontLayout>;
};
export {
  ShopPage
};
