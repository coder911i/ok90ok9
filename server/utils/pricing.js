import { roundShiprocketFareUpTo10 } from "./shipping.js";
function rehydrateAuthoritativeCartItems(rawItems, products) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error("At least one cart item is required.");
  }
  return rawItems.map((raw) => {
    const product = products.find((p) => p.id === raw.productId);
    if (!product || product.publishStatus !== "published") {
      throw new Error(`Product ${raw.productId} is not available for purchase.`);
    }
    const qty = Number(raw.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      throw new Error(`Invalid quantity for ${product.name}. Quantity must be a positive whole number.`);
    }
    const minQty = Math.max(1, product.minQty || 1);
    const maxQty = Math.max(minQty, product.maxQty || 99);
    if (qty < minQty || qty > maxQty) {
      throw new Error(`Quantity for ${product.name} must be between ${minQty} and ${maxQty}.`);
    }
    const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
    const variant = hasVariants ? product.variants.find(
      (v) => raw.variantId && v.id === raw.variantId || raw.sku && v.sku === raw.sku
    ) : void 0;
    if (hasVariants && !variant) {
      throw new Error(`Selected variant for ${product.name} was not found.`);
    }
    if (variant && !variant.available && product.stockStatus !== "pre_order") {
      throw new Error(`Selected variant for ${product.name} (${variant.label}) is currently unavailable.`);
    }
    if (!variant && product.stockStatus === "out_of_stock") {
      throw new Error(`${product.name} is currently out of stock.`);
    }
    const unitPrice = Number(variant ? variant.price : product.price);
    const unitMrp = Number(variant ? variant.mrp : product.mrp);
    const braceletSize = raw.braceletSize || variant?.braceletSize;
    const customSizeCharge = braceletSize === "Custom" ? Math.max(0, Number(variant?.customSizeCharge ?? 200)) : 0;
    return {
      ...raw,
      variantId: variant?.id,
      sku: variant?.sku || product.sku,
      variantLabel: variant?.label || raw.variantLabel || product.subtitle,
      mukhi: variant?.mukhi ?? raw.mukhi,
      beadSizeMm: variant?.beadSizeMm ?? raw.beadSizeMm,
      braceletSize,
      customSizeCharge,
      quantity: qty,
      unitPrice,
      unitMrp: Math.max(unitPrice, unitMrp),
      imageKey: variant?.imageKey || product.imageKey
    };
  });
}
function evaluateCoupon(coupons, code, items, products, subtotal, isFirstOrderCustomer) {
  const cleanCode = String(code || "").trim().toUpperCase();
  if (!cleanCode) {
    return { valid: false, code: "", discount: 0, freeShipping: false, reason: "Coupon code is required." };
  }
  const found = coupons.find((c) => c.code.toUpperCase() === cleanCode);
  if (!found || !found.active) {
    return { valid: false, code: cleanCode, discount: 0, freeShipping: false, reason: "Coupon is invalid or paused." };
  }
  if (found.expiresAt && new Date(found.expiresAt).getTime() < Date.now()) {
    return { valid: false, code: cleanCode, discount: 0, freeShipping: false, reason: "This coupon has expired." };
  }
  if (found.redemptions >= found.usageLimit) {
    return { valid: false, code: cleanCode, discount: 0, freeShipping: false, reason: "Coupon usage limit reached." };
  }
  if (subtotal < found.minOrderValue) {
    return {
      valid: false,
      code: cleanCode,
      discount: 0,
      freeShipping: false,
      reason: `Minimum order of ₹${found.minOrderValue.toLocaleString("en-IN")} required for ${found.code}.`
    };
  }
  if (found.type === "first_order" && !isFirstOrderCustomer) {
    return {
      valid: false,
      code: cleanCode,
      discount: 0,
      freeShipping: false,
      reason: "Coupon is valid on your first order only."
    };
  }
  let eligibleSubtotal = subtotal;
  if (found.categoryFilter) {
    eligibleSubtotal = items.reduce((sum, item) => {
      const prod = products.find((p) => p.id === item.productId);
      if (prod && prod.category === found.categoryFilter) {
        return sum + (item.unitPrice + (item.customSizeCharge ?? 0)) * item.quantity;
      }
      return sum;
    }, 0);
    if (eligibleSubtotal <= 0) {
      return {
        valid: false,
        code: cleanCode,
        discount: 0,
        freeShipping: false,
        reason: `Coupon applies exclusively to ${found.categoryFilter} items.`
      };
    }
  }
  if (found.type === "free_shipping") {
    return { valid: true, code: found.code, discount: 0, freeShipping: true };
  }
  const discount = found.type === "fixed" ? Math.min(eligibleSubtotal, Math.round(found.fixedAmount ?? 0)) : Math.round(eligibleSubtotal * found.discountPercent / 100);
  return { valid: true, code: found.code, discount, freeShipping: false };
}
function computeOrderPricing(params) {
  const {
    items,
    products,
    coupons,
    couponCode,
    applyFirstSignInDiscount,
    isFirstOrderCustomer,
    originalShippingFare,
    paymentMethod,
    rules,
    settings,
    stateCode,
    country = "India"
  } = params;
  const subtotal = items.reduce(
    (sum, item) => sum + (item.unitPrice + (item.customSizeCharge ?? 0)) * item.quantity,
    0
  );
  const couponEval = couponCode ? evaluateCoupon(coupons, couponCode, items, products, subtotal, isFirstOrderCustomer) : { valid: false, code: "", discount: 0, freeShipping: false };
  const couponDiscount = couponEval.valid ? couponEval.discount : 0;
  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const firstSignInDiscount = applyFirstSignInDiscount ? Math.round(afterCoupon * 0.05) : 0;
  const taxableProductValue = Math.max(0, afterCoupon - firstSignInDiscount);
  const roundedFare = roundShiprocketFareUpTo10(originalShippingFare);
  const isIndiaOrder = !country || String(country).trim().toLowerCase() === "india";
  const qualifiesFreeShipping = isIndiaOrder && taxableProductValue >= rules.freeShippingThreshold || couponEval.freeShipping;
  const shippingFee = qualifiesFreeShipping ? 0 : roundedFare;
  const codFee = paymentMethod === "COD" ? rules.codCharge : 0;
  let totalGst = 0;
  for (const item of items) {
    const prod = products.find((p) => p.id === item.productId);
    const gstRate = prod?.gstPercent ?? settings.defaultGstPercent ?? 3;
    const itemLine = (item.unitPrice + (item.customSizeCharge ?? 0)) * item.quantity;
    const netShare = subtotal > 0 ? itemLine / subtotal * taxableProductValue : 0;
    totalGst += Math.round(netShare * gstRate / (100 + gstRate));
  }
  const cleanState = String(stateCode || "").trim().toUpperCase();
  const isIntraState = cleanState === "09" || cleanState === "UP" || cleanState.includes("UTTAR PRADESH");
  const cgstAmount = isIntraState ? Math.floor(totalGst / 2) : 0;
  const sgstAmount = isIntraState ? totalGst - cgstAmount : 0;
  const igstAmount = isIntraState ? 0 : totalGst;
  const grandTotal = taxableProductValue + shippingFee + codFee;
  return {
    subtotal,
    couponDiscount,
    firstSignInDiscount,
    originalShippingFare,
    shippingFee,
    codFee,
    gstAmount: totalGst,
    cgstAmount,
    sgstAmount,
    igstAmount,
    grandTotal
  };
}
export {
  computeOrderPricing,
  evaluateCoupon,
  rehydrateAuthoritativeCartItems
};
