import { useMemo, useState } from "react";
import { QuickViewModal } from "../components/QuickViewModal";
import { StorefrontLayout } from "../components/StorefrontLayout";
import { formatCouponBenefit, getActiveCoupons } from "../components/ui/CouponBadgeStrip";
import { GlassButton } from "../components/ui/GlassButton";
import { ProductCard } from "../components/ui/ProductCard";
import { useStore } from "../context/StoreContext";
const WishlistPage = () => {
  const { products, reviews, coupons, shippingRules, wishlist, toggleWishlist, addToCart, navigate } = useStore();
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const savedProducts = products.filter((p) => wishlist.includes(p.id));
  const activeCoupons = useMemo(() => getActiveCoupons(coupons), [coupons]);
  return <StorefrontLayout>
      <section className="w-full bg-[#FDFBF5] border-b border-[#E8E0D4]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-label text-[11.5px] text-[#625B54] mb-2">
              <button type="button" onClick={() => navigate("home")} className="hover:text-[#221C18] cursor-pointer">
                Home
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-[#221C18] font-semibold">Wishlist</span>
            </nav>
            <h1 className="font-display text-[28px] sm:text-[34px] leading-tight text-[#221C18] font-semibold tabular-nums">
              Saved Wishlist ({savedProducts.length})
            </h1>
          </div>
          {savedProducts.length > 0 && <GlassButton variant="outline" size="sm" onClick={() => navigate("shop")}>
              Continue Shopping
            </GlassButton>}
        </div>
      </section>

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {savedProducts.length === 0 ? <div className="bg-white border border-[#E8E0D4] p-10 sm:p-14 text-center flex flex-col items-center gap-4">
            <span className="material-symbols-outlined text-[40px] text-[#9A9086]" aria-hidden="true">
              favorite_border
            </span>
            <h2 className="font-headline text-[24px] text-[#221C18]">No Saved Items Yet</h2>
            <p className="font-body text-[13.5px] text-[#625B54] max-w-md leading-relaxed">
              Tap the heart icon on any Rudraksha, gemstone, mala, or yantra to keep it saved here for easy comparison.
            </p>
            <GlassButton variant="primary" size="md" onClick={() => navigate("shop")}>
              Explore Collections
            </GlassButton>
          </div> : <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {savedProducts.map((prod) => {
    const revs = reviews.filter((r) => r.productId === prod.id && r.status === "Approved");
    const avg = revs.length > 0 ? revs.reduce((s, r) => s + r.ratingValue, 0) / revs.length : 0;
    const eligibleCoupon = activeCoupons.find((c) => prod.price >= (c.minOrderValue || 0));
    return <ProductCard
      key={prod.id}
      product={prod}
      isWished
      ratingAvg={avg}
      ratingCount={revs.length}
      couponHint={eligibleCoupon ? `${formatCouponBenefit(eligibleCoupon)} · Code ${eligibleCoupon.code}` : void 0}
      freeShippingThreshold={shippingRules?.freeShippingThreshold}
      onOpen={() => navigate("product", { productId: prod.id })}
      onToggleWishlist={() => toggleWishlist(prod.id)}
      onAddToCart={() => addToCart(prod.id, { variantId: prod.variants[0]?.id })}
      onQuickView={() => setQuickViewProduct(prod)}
    />;
  })}
          </div>}
      </main>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </StorefrontLayout>;
};
export {
  WishlistPage
};
