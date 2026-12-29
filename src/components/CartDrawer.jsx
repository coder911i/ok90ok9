import { useEffect, useState } from "react";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../data/seedData";
import { SmartImage } from "./SmartImage";
import { formatCouponBenefit, getActiveCoupons } from "./ui/CouponBadgeStrip";
import { GlassButton } from "./ui/GlassButton";
const CartDrawer = ({ open, onClose }) => {
  const {
    cart,
    products,
    coupons,
    shippingRules,
    profile,
    updateCartQuantity,
    removeFromCart,
    navigate
  } = useStore();
  const [copiedCode, setCopiedCode] = useState(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  if (!open) return null;
  const lines = cart.map((item) => {
    const prod = products.find((p) => p.id === item.productId);
    return prod ? { item, prod } : null;
  }).filter(Boolean);
  const totalQty = lines.reduce((sum, l) => sum + l.item.quantity, 0);
  const subtotal = lines.reduce((sum, l) => sum + l.item.unitPrice * l.item.quantity, 0);
  const mrpTotal = lines.reduce(
    (sum, l) => sum + Math.max(l.item.unitMrp, l.item.unitPrice) * l.item.quantity,
    0
  );
  const mrpSavings = Math.max(0, mrpTotal - subtotal);
  const freeThreshold = Number(shippingRules.freeShippingThreshold || 0);
  const remainingForFree = freeThreshold > 0 ? Math.max(0, freeThreshold - subtotal) : 0;
  const freeProgress = freeThreshold > 0 ? Math.min(100, Math.round(subtotal / freeThreshold * 100)) : 100;
  const activeCoupons = getActiveCoupons(coupons);
  const handleCopy = (code) => {
    try {
      void navigator.clipboard?.writeText(code);
    } catch {
    }
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode((cur) => cur === code ? null : cur), 2e3);
  };
  return <div
    className="fixed inset-0 z-50 flex justify-end"
    role="dialog"
    aria-modal="true"
    aria-label="Shopping Bag"
  >
      <div
    className="fixed inset-0 bg-[#221C18]/45 transition-opacity"
    onClick={onClose}
    aria-hidden="true"
  />

      <aside className="relative z-10 w-full max-w-[420px] h-full bg-white border-l border-[#E8E0D4] shadow-2xl flex flex-col animate-drawer-in">
        {
    /* Drawer Header */
  }
        <div className="px-5 py-4 border-b border-[#E8E0D4] flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <h2 className="font-headline text-[22px] font-semibold text-[#221C18]">Your Bag</h2>
            <span className="font-mono text-[12px] text-[#625B54] tabular-nums">({totalQty})</span>
          </div>
          <button
    type="button"
    onClick={onClose}
    aria-label="Close bag drawer"
    className="w-8 h-8 rounded-[4px] hover:bg-[#F8F6F2] text-[#221C18] flex items-center justify-center transition-colors cursor-pointer"
  >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {
    /* Dynamic Free Shipping Progress Bar (uses real shippingRules.freeShippingThreshold) */
  }
        {freeThreshold > 0 && lines.length > 0 && <div className="px-5 py-3 bg-[#FDFBF5] border-b border-[#E8E0D4]">
            <p className="font-body text-[12px] text-[#221C18] text-center mb-2">
              {remainingForFree === 0 ? <span className="font-semibold text-[#5A8759]">
                  You have unlocked Free Insured Shipping across India.
                </span> : <>
                  Add <strong className="font-mono tabular-nums">{formatINR(remainingForFree)}</strong> more for{" "}
                  <strong>Free Shipping</strong>
                </>}
            </p>
            <div className="w-full h-1.5 bg-[#E8E0D4] overflow-hidden rounded-full">
              <div
    className="h-full bg-[#5A8759] transition-all duration-300"
    style={{ width: `${freeProgress}%` }}
  />
            </div>
          </div>}

        {
    /* Drawer Items */
  }
        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-4">
          {lines.length === 0 ? <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-12">
              <span className="material-symbols-outlined text-[40px] text-[#C8BEB0]" aria-hidden="true">
                shopping_bag
              </span>
              <h3 className="font-headline text-[22px] text-[#221C18]">Your bag is empty</h3>
              <p className="font-body text-[13px] text-[#625B54] max-w-[260px]">
                Explore authentic Rudraksha, natural gemstones, malas, yantras, and puja essentials.
              </p>
              <GlassButton
    variant="primary"
    size="md"
    onClick={() => {
      onClose();
      navigate("shop");
    }}
  >
                Shop Collection
              </GlassButton>
            </div> : <>
              <div className="flex flex-col divide-y divide-[#ECE7DD]">
                {lines.map(({ item, prod }) => <div key={item.lineId} className="py-3.5 first:pt-0 flex gap-3.5">
                    <button
    type="button"
    onClick={() => {
      onClose();
      navigate("product", { productId: prod.id });
    }}
    className="w-[74px] h-[88px] bg-[#F8F6F2] border border-[#ECE7DD] overflow-hidden shrink-0 cursor-pointer"
    aria-label={`Open ${prod.name}`}
  >
                      <SmartImage
    imageKey={item.imageKey}
    src={prod.imageUrl}
    alt={prod.name}
    className="w-full h-full object-cover"
  />
                    </button>

                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                      <div>
                        <button
    type="button"
    onClick={() => {
      onClose();
      navigate("product", { productId: prod.id });
    }}
    className="text-left font-title text-[13px] font-semibold text-[#221C18] hover:text-[#8B4726] line-clamp-2 leading-snug cursor-pointer"
  >
                          {prod.name}
                        </button>
                        <p className="font-body text-[11px] text-[#625B54] mt-0.5 truncate">
                          {item.variantLabel}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-[#D5CEC2] rounded-[3px] bg-white">
                          <button
    type="button"
    onClick={() => updateCartQuantity(item.lineId, -1)}
    aria-label="Decrease quantity"
    className="w-7 h-7 flex items-center justify-center text-[#221C18] hover:bg-[#F8F6F2] font-mono text-[13px] cursor-pointer"
  >
                            −
                          </button>
                          <span className="w-7 text-center font-mono text-[12px] text-[#221C18] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
    type="button"
    onClick={() => updateCartQuantity(item.lineId, 1)}
    aria-label="Increase quantity"
    className="w-7 h-7 flex items-center justify-center text-[#221C18] hover:bg-[#F8F6F2] font-mono text-[13px] cursor-pointer"
  >
                            +
                          </button>
                        </div>

                        <div className="text-right tabular-nums">
                          <div className="font-mono text-[12.5px] font-semibold text-[#221C18]">
                            {formatINR(item.unitPrice * item.quantity)}
                          </div>
                          {item.unitMrp > item.unitPrice && <div className="font-mono text-[10.5px] text-[#7A7168] line-through">
                              {formatINR(item.unitMrp * item.quantity)}
                            </div>}
                        </div>
                      </div>

                      <button
    type="button"
    onClick={() => removeFromCart(item.lineId)}
    className="self-start font-body text-[11px] text-[#7A7168] hover:text-[#B23F2D] underline underline-offset-2 cursor-pointer"
  >
                        Remove
                      </button>
                    </div>
                  </div>)}
              </div>

              {
    /* Active Store Coupons inside drawer */
  }
              {activeCoupons.length > 0 && <div className="border-t border-[#E8E0D4] pt-3.5 flex flex-col gap-2">
                  <span className="font-label text-[11px] font-semibold text-[#221C18] flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px] text-[#8B4726]" aria-hidden="true">
                      local_offer
                    </span>
                    Available Coupons (apply at checkout)
                  </span>
                  {activeCoupons.slice(0, 2).map((c) => {
    const eligible = subtotal >= c.minOrderValue;
    const gap = Math.max(0, c.minOrderValue - subtotal);
    return <div
      key={c.code}
      className="flex items-center justify-between gap-2 px-3 py-2 bg-[#FDFBF5] border border-dashed border-[#C8BEB0] rounded-[4px]"
    >
                        <div className="min-w-0">
                          <div className="font-mono text-[11px] font-semibold text-[#221C18]">
                            {c.code} · <span className="text-[#5A8759]">{formatCouponBenefit(c)}</span>
                          </div>
                          <div className="font-body text-[10.5px] text-[#625B54] tabular-nums">
                            {eligible ? "Eligible on your current bag" : `Add ${formatINR(gap)} more to unlock`}
                          </div>
                        </div>
                        <button
      type="button"
      onClick={() => handleCopy(c.code)}
      className="text-[11px] font-label font-semibold text-[#8B4726] hover:text-[#221C18] underline shrink-0 cursor-pointer"
    >
                          {copiedCode === c.code ? "Copied" : "Copy"}
                        </button>
                      </div>;
  })}
                </div>}
            </>}
        </div>

        {
    /* Drawer Footer Summary */
  }
        {lines.length > 0 && <div className="px-5 py-4 border-t border-[#E8E0D4] bg-[#FDFBF5] flex flex-col gap-3">
            <div className="flex flex-col gap-1.5 text-[12.5px]">
              {mrpSavings > 0 && <div className="flex items-center justify-between text-[#5A8759] font-medium">
                  <span>MRP Savings</span>
                  <span className="font-mono tabular-nums">−{formatINR(mrpSavings)}</span>
                </div>}
              {profile.authProvider === "Google OAuth" && profile.googleFirstDiscountEligible && <div className="flex items-center justify-between text-[#5A8759] font-medium">
                  <span>First Google Sign-In Offer</span>
                  <span className="font-mono text-[11px]">5% at checkout</span>
                </div>}
              <div className="flex items-center justify-between text-[#625B54]">
                <span>Shipping</span>
                <span className="font-mono text-[11.5px]">
                  {freeThreshold > 0 && remainingForFree === 0 ? "Free" : "Calculated at checkout"}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#E8E0D4] text-[14px] font-semibold text-[#221C18]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatINR(subtotal)}</span>
              </div>
              <p className="font-body text-[10.5px] text-[#625B54]">
                Taxes included (GST invoice provided). Coupons apply at checkout.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <GlassButton
    variant="primary"
    size="lg"
    fullWidth
    onClick={() => {
      onClose();
      navigate("cart");
    }}
  >
                Proceed to Checkout
              </GlassButton>
              <button
    type="button"
    onClick={() => {
      onClose();
      navigate("shop");
    }}
    className="text-center font-label text-[12px] text-[#625B54] hover:text-[#221C18] underline underline-offset-2 py-1 cursor-pointer"
  >
                Continue Shopping
              </button>
            </div>
          </div>}
      </aside>
    </div>;
};
export {
  CartDrawer
};
