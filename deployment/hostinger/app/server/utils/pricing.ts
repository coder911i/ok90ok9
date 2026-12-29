import type { CartItem, PaymentMethod, Product, PromoCoupon, ShippingRule, StudioSettings } from '../../src/types/store.ts';
import { roundShiprocketFareUpTo10 } from './shipping.ts';

export interface CouponValidationOutcome {
  valid: boolean;
  code: string;
  discount: number;
  freeShipping: boolean;
  reason?: string;
}

export function evaluateCoupon(
  coupons: PromoCoupon[],
  code: string | undefined,
  items: CartItem[],
  products: Product[],
  subtotal: number,
  isFirstOrderCustomer: boolean
): CouponValidationOutcome {
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode) {
    return { valid: false, code: '', discount: 0, freeShipping: false, reason: 'Coupon code is required.' };
  }
  const found = coupons.find((c) => c.code.toUpperCase() === cleanCode);
  if (!found || !found.active) {
    return { valid: false, code: cleanCode, discount: 0, freeShipping: false, reason: 'Coupon is invalid or paused.' };
  }
  if (found.expiresAt && new Date(found.expiresAt).getTime() < Date.now()) {
    return { valid: false, code: cleanCode, discount: 0, freeShipping: false, reason: 'This coupon has expired.' };
  }
  if (found.redemptions >= found.usageLimit) {
    return { valid: false, code: cleanCode, discount: 0, freeShipping: false, reason: 'Coupon usage limit reached.' };
  }
  if (subtotal < found.minOrderValue) {
    return {
      valid: false,
      code: cleanCode,
      discount: 0,
      freeShipping: false,
      reason: `Minimum order of ₹${found.minOrderValue.toLocaleString('en-IN')} required for ${found.code}.`,
    };
  }
  if (found.type === 'first_order' && !isFirstOrderCustomer) {
    return {
      valid: false,
      code: cleanCode,
      discount: 0,
      freeShipping: false,
      reason: 'Coupon is valid on your first order only.',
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
        reason: `Coupon applies exclusively to ${found.categoryFilter} items.`,
      };
    }
  }

  if (found.type === 'free_shipping') {
    return { valid: true, code: found.code, discount: 0, freeShipping: true };
  }

  const discount =
    found.type === 'fixed'
      ? Math.min(eligibleSubtotal, Math.round(found.fixedAmount ?? 0))
      : Math.round((eligibleSubtotal * found.discountPercent) / 100);

  return { valid: true, code: found.code, discount, freeShipping: false };
}

export interface ServerOrderPricingSummary {
  subtotal: number;
  couponDiscount: number;
  firstSignInDiscount: number;
  originalShippingFare: number;
  shippingFee: number;
  codFee: number;
  gstAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  grandTotal: number;
}

export function computeOrderPricing(params: {
  items: CartItem[];
  products: Product[];
  coupons: PromoCoupon[];
  couponCode?: string;
  applyFirstSignInDiscount: boolean;
  isFirstOrderCustomer: boolean;
  originalShippingFare: number;
  paymentMethod: PaymentMethod;
  rules: ShippingRule;
  settings: StudioSettings;
  stateCode: string;
}): ServerOrderPricingSummary {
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
  } = params;

  const subtotal = items.reduce(
    (sum, item) => sum + (item.unitPrice + (item.customSizeCharge ?? 0)) * item.quantity,
    0
  );

  const couponEval = couponCode
    ? evaluateCoupon(coupons, couponCode, items, products, subtotal, isFirstOrderCustomer)
    : { valid: false, code: '', discount: 0, freeShipping: false };

  const couponDiscount = couponEval.valid ? couponEval.discount : 0;
  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const firstSignInDiscount = applyFirstSignInDiscount ? Math.round(afterCoupon * 0.05) : 0;
  const taxableProductValue = Math.max(0, afterCoupon - firstSignInDiscount);

  const roundedFare = roundShiprocketFareUpTo10(originalShippingFare);
  const qualifiesFreeShipping = taxableProductValue >= rules.freeShippingThreshold || couponEval.freeShipping;
  const shippingFee = qualifiesFreeShipping ? 0 : roundedFare;
  const codFee = paymentMethod === 'COD' ? rules.codCharge : 0;

  // Tax-inclusive GST split by state (09 = Uttar Pradesh home state -> CGST+SGST, else IGST)
  let totalGst = 0;
  for (const item of items) {
    const prod = products.find((p) => p.id === item.productId);
    const gstRate = prod?.gstPercent ?? settings.defaultGstPercent ?? 3;
    const itemLine = (item.unitPrice + (item.customSizeCharge ?? 0)) * item.quantity;
    const netShare = subtotal > 0 ? (itemLine / subtotal) * taxableProductValue : 0;
    totalGst += Math.round((netShare * gstRate) / (100 + gstRate));
  }
  const isIntraState = stateCode === '09';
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
    grandTotal,
  };
}
