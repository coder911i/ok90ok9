import { useEffect, useState } from "react";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../data/seedData";
import { CornerMandala, StarSparkle } from "./ShopByRashiBanner";
import { SmartImage } from "./SmartImage";
import { getCategoryDisplayName, isNamastubhyamProduct, NamastubhyamLogoBadge } from "./SubcategoryIcon";
import { GlassButton } from "./ui/GlassButton";

const QuickViewModal = ({
  product,
  onClose,
  onAddedToCart
}) => {
  const { wishlist, toggleWishlist, addToCart, navigate } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState(void 0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!product) return;
    const def = product.variants.find((v) => v.available && v.stock > 0) ?? product.variants[0];
    setSelectedVariantId(def?.id);
    setQuantity(product.minQty || 1);
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant = product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const price = activeVariant ? activeVariant.price : product.price;
  const mrp = activeVariant ? activeVariant.mrp : product.mrp;
  const stock = activeVariant ? activeVariant.stock : product.stock;
  const discPct = mrp > price ? Math.round((mrp - price) / mrp * 100) : 0;
  const isPreOrder = product.stockStatus === "pre_order";
  const outOfStock =
    product.stockStatus === "out_of_stock" ||
    (!isPreOrder && stock <= 0) ||
    (activeVariant ? !activeVariant.available && !isPreOrder : false);
  const isWished = wishlist.includes(product.id);
  const imgSrc = activeVariant?.imageUrl || product.imageUrl;

  const handleAdd = () => {
    if (outOfStock) return;
    addToCart(product.id, {
      variantId: activeVariant?.id,
      quantity,
      energizeRequested: true
    });
    onClose();
    onAddedToCart?.();
  };

  const openFullDetails = () => {
    onClose();
    navigate("product", { productId: product.id });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1A130E]/58 backdrop-blur-[3px] flex justify-center overflow-y-auto overscroll-contain p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view for ${product.name}`}
      onClick={onClose}
    >
      <div
        className="relative my-auto shrink-0 w-full max-w-[680px] rounded-[18px] border-[1.5px] border-[#C3A362] bg-[radial-gradient(ellipse_at_top,#FFFDF8_0%,#FBF5EA_68%,#F4E8D4_100%)] shadow-[0_28px_70px_-20px_rgba(12,8,5,0.55)] grid grid-cols-1 md:grid-cols-12 overflow-y-auto md:overflow-hidden max-h-[calc(100dvh-1.5rem)] sm:max-h-[90vh] overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ornate Rashi-style corner mandalas & hairline frame */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[17px] z-10">
          <div className="absolute inset-[5px] rounded-[13px] border border-[#C3A362]/40" />
          <CornerMandala className="absolute -top-16 -right-16 w-[135px] h-[135px] -scale-x-100 opacity-70" />
          <CornerMandala className="absolute -bottom-16 -right-16 w-[125px] h-[125px] -scale-x-100 -scale-y-100 opacity-50" />
          <StarSparkle size={12} className="absolute top-3 right-12 opacity-75" />
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-white/95 hover:bg-[#F5EFE4] border border-[#DFCEB0] text-[#221C18] flex items-center justify-center transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>

        {/* Compact Studio Image (zoomed out so full packaging & edges stay visible) */}
        <div className="md:col-span-5 bg-[#FDFBF5] relative h-56 sm:h-64 md:h-auto md:min-h-[300px] overflow-hidden flex items-center justify-center">
          <button
            type="button"
            onClick={openFullDetails}
            className="flex items-center justify-center w-full h-full p-3 sm:p-4 cursor-pointer"
            aria-label={`Open full details for ${product.name}`}
          >
            <SmartImage
              imageKey={activeVariant?.imageKey || product.imageKey}
              src={imgSrc}
              variant="full"
              priority
              alt={product.name}
              className="w-full h-full object-contain"
            />
          </button>
          {discPct > 0 && !outOfStock && (
            <span className="absolute top-3 left-3 rounded-full bg-[#221C18] text-white font-label text-[10px] font-semibold px-2.5 py-0.5 tracking-wide">
              Save {discPct}%
            </span>
          )}
          {isNamastubhyamProduct(product.category) && (
            <NamastubhyamLogoBadge className="absolute bottom-2.5 right-2.5 z-10 w-16 h-11" />
          )}
        </div>

        {/* Compact Details — cleanly ends right after option & Add to Cart */}
        <div className="relative z-10 md:col-span-7 p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-col gap-2 pr-7">
            <span className="font-label text-[10.5px] uppercase tracking-[0.14em] text-[#8B4726] font-semibold leading-snug">
              {getCategoryDisplayName(product.category)}
              {product.graha ? ` · ${product.graha}` : ""}
            </span>

            <button
              type="button"
              onClick={openFullDetails}
              className="text-left font-headline text-[21px] sm:text-[23px] leading-[1.2] text-[#221C18] hover:text-[#8B4726] font-medium transition-colors cursor-pointer"
            >
              {product.name}
            </button>

            <div className="flex flex-wrap items-baseline gap-2 tabular-nums">
              <span className="font-mono text-[18px] font-semibold text-[#6E240E]">
                {formatINR(price)}
              </span>
              {mrp > price && (
                <>
                  <span className="font-mono text-[12px] text-[#7A7168] line-through">
                    {formatINR(mrp)}
                  </span>
                  <span className="font-label text-[11px] font-semibold text-[#5A8759]">
                    {discPct}% off
                  </span>
                </>
              )}
            </div>

            <p className="font-body text-[11.5px] text-[#625B54] -mt-1">
              Inclusive of {product.gstPercent}% GST ·{" "}
              <span className={outOfStock ? "text-[#B23F2D] font-semibold" : "text-[#3E663D] font-semibold"}>
                {isPreOrder ? "Pre-Order" : outOfStock ? "Out of Stock" : "In Stock"}
              </span>
            </p>

            {product.subtitle && (
              <p className="font-body text-[12.5px] text-[#4A443E] leading-snug line-clamp-2">
                {product.subtitle}
              </p>
            )}

            {product.variants.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-0.5">
                <span className="font-label text-[11px] font-semibold text-[#221C18]">
                  {product.category === "Bracelets" ? "Select Wrist Size (S / M / L / XL)" : "Select Option"}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {product.variants.map((v) => {
                    const active = v.id === activeVariant?.id;
                    const oos = !v.available || v.stock <= 0;
                    const chipLabel = v.braceletSize ? (v.braceletSize === "Custom" ? "Custom Fit" : v.braceletSize) : v.label;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariantId(v.id)}
                        title={v.label}
                        className={`px-3 py-1.5 text-[11px] font-label font-semibold border rounded-[6px] transition-colors cursor-pointer ${
                          active
                            ? "bg-[#221C18] text-white border-[#221C18]"
                            : oos
                              ? "bg-[#F8F6F2] text-[#9A9086] border-[#E8E0D4] line-through"
                              : "bg-white text-[#221C18] border-[#DFCEB0] hover:border-[#8B4726]"
                        }`}
                      >
                        {chipLabel}
                      </button>
                    );
                  })}
                </div>
                {activeVariant?.braceletSize && (
                  <span className="font-mono text-[10.5px] text-[#625B54]">
                    {activeVariant.label}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 pt-2.5 border-t border-[#E4D5BC]">
            <div className="inline-flex items-center border border-[#DFCEB0] rounded-[6px] bg-white h-[38px]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(product.minQty || 1, q - 1))}
                aria-label="Decrease quantity"
                className="w-8 h-full flex items-center justify-center text-[#221C18] hover:bg-[#F8F6F2] font-mono cursor-pointer"
              >
                −
              </button>
              <span className="w-7 text-center font-mono text-[12px] tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, stock || 10), q + 1))}
                aria-label="Increase quantity"
                className="w-8 h-full flex items-center justify-center text-[#221C18] hover:bg-[#F8F6F2] font-mono cursor-pointer"
              >
                +
              </button>
            </div>

            <GlassButton
              variant="primary"
              size="sm"
              rounded="full"
              disabled={outOfStock}
              onClick={handleAdd}
              className="flex-1 h-[38px]"
            >
              {outOfStock ? "Out of Stock" : "Add to Cart"}
            </GlassButton>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={isWished ? "Remove from wishlist" : "Save to wishlist"}
              className={`w-[38px] h-[38px] border rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                isWished
                  ? "bg-[#B23F2D] border-[#B23F2D] text-white"
                  : "bg-white border-[#DFCEB0] text-[#221C18] hover:border-[#8B4726]"
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">
                {isWished ? "favorite" : "favorite_border"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export { QuickViewModal };
