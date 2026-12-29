import { formatINR, INITIAL_SHIPPING_RULE } from "../../data/seedData";
import { CornerMandala } from "../ShopByRashiBanner";
import { SmartImage } from "../SmartImage";
import { getCategoryDisplayName, isNamastubhyamProduct, NamastubhyamLogoBadge } from "../SubcategoryIcon";

const ProductCard = ({
  product,
  isWished,
  ratingAvg,
  ratingCount,
  onOpen,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
  couponHint,
  freeShippingThreshold = INITIAL_SHIPPING_RULE.freeShippingThreshold
}) => {
  const outOfStock = product.stock <= 0 || product.stockStatus === "out_of_stock";
  const hasVariants = product.variants.length > 1;
  const hasRequiredOptions = Boolean(product.customOptions?.some((o) => o.required));
  const discPct = product.mrp > product.price ? Math.round((product.mrp - product.price) / product.mrp * 100) : 0;
  const hasBraceletSizes = product.category === "Bracelets" && product.variants?.some((v) => v.braceletSize);
  const qualifiesFreeShip = !outOfStock && freeShippingThreshold > 0 && product.price >= freeShippingThreshold;
  const offerLine = outOfStock
    ? ""
    : couponHint
      ? couponHint
      : qualifiesFreeShip
        ? "Free Insured Shipping Eligible"
        : freeShippingThreshold > 0
          ? `Free delivery above ${formatINR(freeShippingThreshold)}`
          : "";

  return (
    <article className="relative h-full w-full bg-white border-[1.5px] border-[#DFCEB0] hover:border-[#C3A362] rounded-[16px] overflow-hidden flex flex-col transition-all duration-200 hover:shadow-[0_14px_32px_-16px_rgba(139,71,38,0.22)] group">
      {/* Delicate gold inner border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[3px] rounded-[12px] border border-[#C3A362]/28 z-10"
      />
      {/* Ornate gold corner mandala flourishes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-20 rounded-[16px]">
        <CornerMandala className="absolute -top-14 -left-14 w-[104px] h-[104px] opacity-40" />
        <CornerMandala className="absolute -top-14 -right-14 w-[104px] h-[104px] -scale-x-100 opacity-40" />
        <CornerMandala className="absolute -bottom-14 -left-14 w-[104px] h-[104px] -scale-y-100 opacity-40" />
        <CornerMandala className="absolute -bottom-14 -right-14 w-[104px] h-[104px] -scale-x-100 -scale-y-100 opacity-40" />
      </div>

      {/* Uniform 1:1 Studio Image Frame */}
      <div className="relative bg-[#FDFBF5] overflow-hidden aspect-square shrink-0 flex items-center justify-center border-b border-[#EFE6D6]">
        <button
          type="button"
          onClick={onOpen}
          className="flex items-center justify-center w-full h-full p-3 sm:p-3.5 focus-visible:outline-none cursor-pointer"
          aria-label={`View details for ${product.name}`}
        >
          <SmartImage
            imageKey={product.imageKey}
            src={product.imageUrl}
            strictSrc={Boolean(product.imageUrl)}
            alt={product.name}
            className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </button>

        {/* Top-left Category Badge */}
        <span className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full bg-white/95 text-[#8B4726] border border-[#E6D7BE] text-[9.5px] sm:text-[10px] font-label font-semibold uppercase tracking-[0.09em] shadow-[0_1px_4px_rgba(34,28,24,0.08)] max-w-[72%] truncate">
          {outOfStock ? "Out of Stock" : getCategoryDisplayName(product.category)}
        </span>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={onToggleWishlist}
          aria-label={isWished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer z-20 ${
            isWished
              ? "bg-[#B23F2D] text-white shadow-xs"
              : "bg-white/92 text-[#221C18] hover:text-[#B23F2D] hover:bg-white shadow-xs border border-[#E6D7BE]"
          }`}
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            {isWished ? "favorite" : "favorite_border"}
          </span>
        </button>

        {/* Discount badge */}
        {!outOfStock && discPct > 0 && (
          <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#5A8759] text-white text-[10px] font-label font-semibold tabular-nums">
            -{discPct}%
          </span>
        )}

        {/* Namastubhyam™ logo on Pooja Essentials products */}
        {isNamastubhyamProduct(product.category) && (
          <NamastubhyamLogoBadge className="absolute bottom-2.5 right-2.5 z-20 w-14 h-10 sm:w-16 sm:h-11" />
        )}
      </div>

      {/* Card Body: Product details -> Offer line -> Price -> Action buttons */}
      <div className="relative z-10 p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5 bg-[linear-gradient(180deg,#FFFFFF_0%,#FDF9F1_100%)]">
        {/* 1. Product details */}
        <div className="flex flex-col gap-1 min-w-0">
          <button
            type="button"
            onClick={onOpen}
            className="text-left font-headline text-[15px] sm:text-[16px] font-semibold leading-[1.28] text-[#221C18] hover:text-[#8B4726] transition-colors line-clamp-2 min-h-[40px] sm:min-h-[42px] cursor-pointer"
          >
            {product.name}
          </button>

          <div className="min-h-[34px] flex flex-col gap-0.5 items-start">
            {product.subtitle ? (
              <p className="font-body text-[11.5px] sm:text-[12px] text-[#6B6057] leading-snug line-clamp-2">
                {product.subtitle}
              </p>
            ) : ratingCount > 0 ? (
              <span className="font-mono text-[11px] text-[#8B4726] tabular-nums font-medium">
                {ratingAvg.toFixed(1)} ★ ({ratingCount} reviews)
              </span>
            ) : null}
            {hasBraceletSizes && (
              <span className="font-mono text-[10px] text-[#8B4726] font-semibold tracking-wide">
                Sizes: S · M · L · XL
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {/* 2. Offer / Free shipping line */}
          <span className="font-body text-[10.5px] text-[#3E663D] font-medium truncate min-h-[16px] block">
            {offerLine}
          </span>

          {/* 3. Price */}
          <div className="flex flex-wrap items-baseline gap-2 tabular-nums">
            <span className="font-body text-[15.5px] text-[#6E240E] font-bold">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price && (
              <span className="font-mono text-[11.5px] text-[#8A7F74] line-through">
                {formatINR(product.mrp)}
              </span>
            )}
          </div>

          {/* 4. Action buttons */}
          <div className="flex items-center gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={onQuickView || onOpen}
              className="flex-1 min-w-0 h-[36px] px-2.5 sm:px-3 text-[10px] sm:text-[11px] font-label font-semibold tracking-[0.05em] sm:tracking-[0.06em] uppercase border border-[#C3A362] text-[#6E240E] bg-white hover:bg-[#8B4726] hover:border-[#8B4726] hover:text-white transition-colors rounded-full whitespace-nowrap cursor-pointer"
            >
              {onQuickView ? (hasBraceletSizes ? "SELECT SIZE" : "QUICK VIEW") : outOfStock ? "VIEW DETAILS" : "SELECT OPTIONS"}
            </button>
            {!outOfStock && !hasVariants && !hasRequiredOptions && (
              <button
                type="button"
                onClick={onAddToCart}
                aria-label={`Add ${product.name} to cart`}
                title="Add to Cart"
                className="w-[36px] h-[36px] rounded-full border border-[#DFCEB0] bg-[#FDFBF5] hover:bg-[#8B4726] hover:border-[#8B4726] hover:text-white text-[#6E240E] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  add_shopping_cart
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export { ProductCard };
