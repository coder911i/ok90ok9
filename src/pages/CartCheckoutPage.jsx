import { useEffect, useMemo, useState } from "react";
import { ConfiguredCouriersRow, CourierLogo, detectCourierKey } from "../components/CourierLogos";
import { PaymentMethodBadges, PaymentTrustStrip } from "../components/PaymentLogos";
import { SmartImage } from "../components/SmartImage";
import { StorefrontLayout } from "../components/StorefrontLayout";
import { formatCouponBenefit, getActiveCoupons } from "../components/ui/CouponBadgeStrip";
import { GlassButton } from "../components/ui/GlassButton";
import { GlassInput, GlassSelect } from "../components/ui/GlassInput";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../data/seedData";
import { apiClient, calculateGstBreakdown, setInMemoryAuthToken } from "../services/apiClient";
function submitPayuHostedForm(action, params) {
  if (!action || !action.startsWith("https://")) return false;
  const form = document.createElement("form");
  form.method = "POST";
  form.action = action;
  form.style.display = "none";
  for (const [k, v] of Object.entries(params)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = k;
    input.value = String(v ?? "");
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
  return true;
}
const DELIVERY_COUNTRIES = [
  "India",
  "United States",
  "United Kingdom",
  "United Arab Emirates",
  "Canada",
  "Australia",
  "Singapore",
  "Germany",
  "France",
  "Nepal",
  "Mauritius",
  "Malaysia",
  "New Zealand",
  "Other Worldwide"
];
const INDIAN_STATES = [
  { name: "Andhra Pradesh", code: "AP" },
  { name: "Arunachal Pradesh", code: "AR" },
  { name: "Assam", code: "AS" },
  { name: "Bihar", code: "BR" },
  { name: "Chandigarh", code: "CH" },
  { name: "Chhattisgarh", code: "CG" },
  { name: "Dadra & Nagar Haveli and Daman & Diu", code: "DN" },
  { name: "Delhi", code: "DL" },
  { name: "Goa", code: "GA" },
  { name: "Gujarat", code: "GJ" },
  { name: "Haryana", code: "HR" },
  { name: "Himachal Pradesh", code: "HP" },
  { name: "Jammu & Kashmir", code: "JK" },
  { name: "Jharkhand", code: "JH" },
  { name: "Karnataka", code: "KA" },
  { name: "Kerala", code: "KL" },
  { name: "Ladakh", code: "LA" },
  { name: "Lakshadweep", code: "LD" },
  { name: "Madhya Pradesh", code: "MP" },
  { name: "Maharashtra", code: "MH" },
  { name: "Manipur", code: "MN" },
  { name: "Meghalaya", code: "ML" },
  { name: "Mizoram", code: "MZ" },
  { name: "Nagaland", code: "NL" },
  { name: "Odisha", code: "OD" },
  { name: "Puducherry", code: "PY" },
  { name: "Punjab", code: "PB" },
  { name: "Rajasthan", code: "RJ" },
  { name: "Sikkim", code: "SK" },
  { name: "Tamil Nadu", code: "TN" },
  { name: "Telangana", code: "TS" },
  { name: "Tripura", code: "TR" },
  { name: "Uttar Pradesh", code: "UP" },
  { name: "Uttarakhand", code: "UK" },
  { name: "West Bengal", code: "WB" },
  { name: "Andaman & Nicobar Islands", code: "AN" }
];
const cleanStreet = (value, city, state, pincode) => {
  const raw = String(value || "").trim();
  if (!raw || !city || !pincode) return raw;
  const escape = (part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const marker = new RegExp(
    `,\\s*${escape(city)}\\s*,\\s*${escape(state)}\\s*(?:\\([^)]*\\))?\\s*-\\s*${pincode}\\b.*$`,
    "i"
  );
  return raw.replace(marker, "").trim() || raw;
};
const CartCheckoutPage = () => {
  const {
    cart,
    buyNowItem,
    clearBuyNow,
    products,
    coupons,
    addresses,
    profile,
    settings,
    shippingRules,
    updateCartQuantity,
    setCartQuantityDirect,
    removeFromCart,
    verifyPinCode,
    verifyPinCodeRemote,
    validateCouponRemote,
    downloadOrderInvoice,
    placeOrder,
    retryOrderPayment,
    getOrderKey,
    signInWithGoogle,
    signInWithOtp,
    navigate
  } = useStore();
  const [useBuyNowMode, setUseBuyNowMode] = useState(Boolean(buyNowItem));
  useEffect(() => {
    setUseBuyNowMode(Boolean(buyNowItem));
  }, [buyNowItem]);
  const activeCartLines = useBuyNowMode && buyNowItem ? [buyNowItem] : cart;
  const items = useMemo(
    () => activeCartLines.map((item) => {
      const prod = products.find((p) => p.id === item.productId);
      return prod ? { item, prod } : null;
    }).filter(Boolean),
    [activeCartLines, products]
  );
  const subtotal = items.reduce((sum, x) => sum + x.item.unitPrice * x.item.quantity, 0);
  const mrpTotal = items.reduce((sum, x) => sum + Math.max(x.item.unitMrp, x.item.unitPrice) * x.item.quantity, 0);
  const mrpSavings = Math.max(0, mrpTotal - subtotal);
  const freeShipThreshold = shippingRules.freeShippingThreshold || 0;
  const freeShipRemaining = Math.max(0, freeShipThreshold - subtotal);
  const freeShipProgress = freeShipThreshold > 0 ? Math.min(100, Math.round(subtotal / freeShipThreshold * 100)) : 100;
  const availableCoupons = useMemo(() => getActiveCoupons(coupons), [coupons]);
  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0];
  const guestCheckout = !profile.isSignedIn;
  const [customerName, setCustomerName] = useState(guestCheckout ? "" : profile.fullName || "");
  const [customerPhone, setCustomerPhone] = useState(guestCheckout ? "" : profile.phone || "");
  const [customerEmail, setCustomerEmail] = useState(guestCheckout ? "" : profile.email || "");
  const [otpSent, setOtpSent] = useState(false);
  const [otpChallengeId, setOtpChallengeId] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpVerified, setOtpVerified] = useState(() => Boolean(profile.isSignedIn && profile.authProvider === "Mobile OTP"));
  const [otpMessage, setOtpMessage] = useState(null);
  const [resendTimer, setResendTimer] = useState(0);
  const [idempotencyKey, setIdempotencyKey] = useState(() => `ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  useEffect(() => {
    setIdempotencyKey(`ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  }, [activeCartLines.length, subtotal]);
  useEffect(() => {
    if (profile.isSignedIn) {
      if (profile.authProvider === "Mobile OTP") setOtpVerified(true);
      if (profile.fullName) setCustomerName((prev) => prev || profile.fullName);
      if (profile.phone) setCustomerPhone((prev) => prev || profile.phone);
      if (profile.email) setCustomerEmail((prev) => prev || profile.email);
    }
  }, [profile]);
  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((r) => Math.max(0, r - 1)), 1e3);
    return () => clearTimeout(t);
  }, [resendTimer]);
  const [deliveryCountry, setDeliveryCountry] = useState(() => defaultAddress?.country || "India");
  const isIndiaDelivery = deliveryCountry === "India";
  const [street, setStreet] = useState(() => guestCheckout || !defaultAddress ? "" : cleanStreet(defaultAddress.street || "", defaultAddress.city || "", defaultAddress.state || "", defaultAddress.pincode || ""));
  const [city, setCity] = useState(() => guestCheckout || !defaultAddress ? "" : defaultAddress.city || "");
  const [stateName, setStateName] = useState(() => guestCheckout || !defaultAddress ? "" : defaultAddress.state || "");
  const [stateCode, setStateCode] = useState(() => guestCheckout || !defaultAddress ? "" : defaultAddress.stateCode || "");
  const [pincode, setPincode] = useState(() => guestCheckout || !defaultAddress ? "" : defaultAddress.pincode || "");
  const [pinLoading, setPinLoading] = useState(false);
  const [pinResult, setPinResult] = useState(() => verifyPinCode("", subtotal, "India"));
  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);
  const [billingAddress, setBillingAddress] = useState("");
  useEffect(() => {
    let active = true;
    const trimmed = pincode.trim();
    if (!trimmed) {
      setPinLoading(false);
      setPinResult(verifyPinCode("", subtotal, deliveryCountry));
      return () => {
        active = false;
      };
    }
    const readyToQuery = isIndiaDelivery ? trimmed.replace(/\D/g, "").length === 6 : trimmed.length >= 3;
    if (readyToQuery) {
      setPinLoading(true);
      void verifyPinCodeRemote(trimmed, subtotal, false, deliveryCountry).then((remoteRes) => {
        if (!active) return;
        setPinResult(remoteRes);
        setPinLoading(false);
      });
    } else {
      setPinLoading(false);
      setPinResult(verifyPinCode(trimmed, subtotal, deliveryCountry));
    }
    return () => {
      active = false;
    };
  }, [subtotal, deliveryCountry]);
  const handleCheckPin = async (value, countryOverride) => {
    const activeCountry = countryOverride ?? deliveryCountry;
    const indiaMode = activeCountry === "India";
    const rawVal = value ?? pincode;
    const clean = indiaMode ? rawVal.replace(/\D/g, "").slice(0, 6) : rawVal.slice(0, 12);
    setPincode(clean);
    const readyToQuery = indiaMode ? clean.length === 6 : clean.trim().length >= 3;
    if (!readyToQuery) {
      setPinLoading(false);
      setPinResult(verifyPinCode(clean, subtotal, activeCountry));
      return;
    }
    setPinLoading(true);
    const remoteRes = await verifyPinCodeRemote(clean, subtotal, paymentMethod === "COD", activeCountry);
    setPinResult(remoteRes);
    setPinLoading(false);
    if (remoteRes.serviceable) {
      if (remoteRes.city && !city.trim()) setCity(remoteRes.city);
      if (indiaMode) {
        const matched = INDIAN_STATES.find(
          (s) => s.code === remoteRes.stateCode || s.name.toLowerCase() === String(remoteRes.state || "").toLowerCase()
        );
        if (matched) {
          setStateName(matched.name);
          setStateCode(matched.code);
        }
      } else {
        setStateName(activeCountry);
        setStateCode("EX");
      }
    }
  };
  const [couponInput, setCouponInput] = useState("");
  const [appliedCode, setAppliedCode] = useState(null);
  const [couponError, setCouponError] = useState(null);
  const activeCoupon = appliedCode ? coupons.find(
    (c) => c.active && c.code.toUpperCase() === appliedCode.toUpperCase() && subtotal >= c.minOrderValue && c.redemptions < c.usageLimit
  ) : void 0;
  const couponDiscount = activeCoupon ? activeCoupon.type === "free_shipping" ? 0 : activeCoupon.type === "fixed" ? activeCoupon.fixedAmount ?? 0 : Math.round(subtotal * activeCoupon.discountPercent / 100) : 0;
  const googleFirstDiscount = profile.authProvider === "Google OAuth" && profile.googleFirstDiscountEligible ? Math.round((subtotal - couponDiscount) * 0.05) : 0;
  const shippingFee = activeCoupon?.type === "free_shipping" ? 0 : pinResult.serviceable ? pinResult.shippingFee : 0;
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const codFee = paymentMethod === "COD" && pinResult.codAvailable ? pinResult.codFee : 0;
  const totalPayable = Math.max(0, subtotal - couponDiscount - googleFirstDiscount + shippingFee + codFee);
  const gst = calculateGstBreakdown(totalPayable, stateCode || "UP", settings.defaultGstPercent);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);
  const [isPlacing, setIsPlacing] = useState(false);
  const [failedOrder, setFailedOrder] = useState(null);
  const [retryMethod, setRetryMethod] = useState("UPI");
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const handleApplyCoupon = async (explicitCode) => {
    const code = (explicitCode ?? couponInput).trim().toUpperCase();
    if (!code) return;
    if (explicitCode) setCouponInput(code);
    const remote = await validateCouponRemote(code, subtotal, customerPhone, customerEmail);
    if (!remote.valid) {
      setCouponError(remote.message || "Invalid or ineligible coupon code.");
      setAppliedCode(null);
      return;
    }
    setCouponError(null);
    setAppliedCode(remote.coupon?.code || code);
  };
  const handleSendOtp = async () => {
    const digits = customerPhone.replace(/\D/g, "");
    if (digits.length < 10) {
      setOtpMessage("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    setOtpMessage("Sending verification OTP...");
    const res = await apiClient.sendOtp({ phone: customerPhone.trim() });
    if (!res.ok || !res.data) {
      setOtpMessage(res.message || "Unable to send OTP right now.");
      return;
    }
    setOtpChallengeId(res.data.challengeId);
    setOtpSent(true);
    setResendTimer(30);
    setOtpMessage(
      res.data.delivery === "preview" && res.data.devOtp ? `SMS gateway in preview mode. Use verification code: ${res.data.devOtp}` : "6-digit OTP sent to your mobile number."
    );
  };
  const handleVerifyOtp = async () => {
    const cleanOtp = otpCode.replace(/\D/g, "");
    if (cleanOtp.length !== 6) {
      setOtpMessage("Enter the 6-digit OTP sent to your mobile.");
      return;
    }
    const res = await apiClient.verifyOtp({
      challengeId: otpChallengeId || void 0,
      target: customerPhone.trim(),
      otp: cleanOtp,
      fullName: customerName.trim(),
      email: customerEmail.trim()
    });
    if (!res.ok || !res.data) {
      setOtpMessage(res.message || "Incorrect or expired OTP code.");
      return;
    }
    setInMemoryAuthToken(res.data.token);
    setOtpVerified(true);
    setOtpMessage("Mobile verified via OTP. You may proceed seamlessly.");
    signInWithOtp(res.data.phone || customerPhone, res.data.fullName || customerName);
  };
  const handleSelectSavedAddress = async (addrId) => {
    const addr = addresses.find((a) => a.id === addrId);
    if (!addr) return;
    const addrCountry = addr.country || "India";
    setDeliveryCountry(addrCountry);
    setStreet(cleanStreet(addr.street, addr.city, addr.state, addr.pincode));
    setCity(addr.city);
    setStateName(addr.state);
    setStateCode(addr.stateCode);
    setPincode(addr.pincode);
    setPinLoading(true);
    const remote = await verifyPinCodeRemote(addr.pincode, subtotal, paymentMethod === "COD", addrCountry);
    setPinResult(remote);
    setPinLoading(false);
  };
  const handleCheckout = async () => {
    if (isPlacing) return;
    setCheckoutError(null);
    if (pinLoading) {
      setCheckoutError("Please wait while we verify shipping cost and PIN code availability.");
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !customerEmail.trim()) {
      setCheckoutError("Please complete your name, mobile number, and email address.");
      return;
    }
    if (!otpVerified && profile.authProvider !== "Google OAuth") {
      setCheckoutError("Please verify your mobile OTP (or sign in via Google) before placing the order.");
      return;
    }
    if (isIndiaDelivery && !stateCode) {
      setCheckoutError("Please select your delivery State / UT.");
      return;
    }
    const cleanedStreet = cleanStreet(street, city, stateName || deliveryCountry, pincode);
    if (!cleanedStreet.trim() || !city.trim() || !pinResult.serviceable) {
      setCheckoutError(pinResult.serviceable ? "Please enter your complete delivery street address." : pinResult.message);
      return;
    }
    if (paymentMethod === "COD" && !pinResult.codAvailable) {
      setCheckoutError(`COD unavailable for Postal/PIN ${pincode} or order values above ${formatINR(shippingRules.codMaxOrderValue)}.`);
      return;
    }
    setIsPlacing(true);
    const regionLabel = isIndiaDelivery ? `${stateName} (${stateCode})` : deliveryCountry;
    const shippingFull = `${cleanedStreet.trim()}, ${city.trim()}, ${regionLabel} - ${pincode}`;
    const billingFull = billingSameAsShipping ? shippingFull : billingAddress.trim() || shippingFull;
    const result = await placeOrder({
      idempotencyKey,
      customerName,
      customerPhone,
      customerEmail,
      shippingAddressText: shippingFull,
      billingAddressText: billingFull,
      city,
      state: isIndiaDelivery ? stateName : deliveryCountry,
      stateCode: isIndiaDelivery ? stateCode : "EX",
      country: deliveryCountry,
      pincode,
      paymentMethod,
      couponCode: activeCoupon?.code,
      applyGoogleDiscount: googleFirstDiscount > 0,
      simulatePaymentFailure: simulateFailure,
      useBuyNowOnly: useBuyNowMode && Boolean(buyNowItem)
    });
    setIsPlacing(false);
    if (!result.ok) {
      if (result.paymentFailedOrder) {
        setFailedOrder(result.paymentFailedOrder);
      }
      setCheckoutError(result.error || "Unable to process order.");
      return;
    }
    if (result.order) {
      if (result.order.paymentMethod !== "COD" && result.order.paymentStatus === "Pending Payment") {
        const payuRes = await apiClient.initiatePayU(
          {
            orderId: result.order.id,
            amount: result.order.amount,
            productinfo: result.order.productName,
            firstname: result.order.customerName,
            email: result.order.customerEmail,
            phone: result.order.customerPhone
          },
          getOrderKey(result.order.id) || idempotencyKey
        );
        if (payuRes.ok && payuRes.data?.configured && payuRes.data.action && payuRes.data.params) {
          if (submitPayuHostedForm(payuRes.data.action, payuRes.data.params)) {
            return;
          }
        }
      }
      setFailedOrder(null);
      setConfirmedOrder(result.order);
      setIdempotencyKey(`ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
    }
  };
  const handleRetryPayment = async () => {
    if (!failedOrder) return;
    setIsPlacing(true);
    if (retryMethod !== "COD") {
      const payuRes = await apiClient.initiatePayU(
        {
          orderId: failedOrder.id,
          amount: failedOrder.amount,
          productinfo: failedOrder.productName,
          firstname: failedOrder.customerName,
          email: failedOrder.customerEmail,
          phone: failedOrder.customerPhone
        },
        getOrderKey(failedOrder.id)
      );
      if (payuRes.ok && payuRes.data?.configured && payuRes.data.action && payuRes.data.params) {
        if (submitPayuHostedForm(payuRes.data.action, payuRes.data.params)) {
          return;
        }
      }
    }
    const retried = await retryOrderPayment(failedOrder.id, retryMethod);
    setIsPlacing(false);
    if (retried) {
      setFailedOrder(null);
      setCheckoutError(null);
      setConfirmedOrder(retried);
    }
  };
  if (confirmedOrder) {
    return <StorefrontLayout>
        <main className="flex-1 max-w-[920px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-8 md:py-10 flex flex-col gap-6">
          <section className="glass-card-elevated rounded-2xl p-6 sm:p-8 flex flex-col gap-6">
            <div className="text-center flex flex-col items-center gap-2">
              <span className="w-14 h-14 rounded-full bg-success/15 text-success flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  verified
                </span>
              </span>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                Order {confirmedOrder.id} · {confirmedOrder.status}
              </span>
              <h1 className="font-display text-display-md-mobile text-light-on-surface">
                Thank You, {confirmedOrder.customerName}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-xl">
                Confirmation &amp; automated GST Tax Invoice queued for dispatch via {confirmedOrder.courierName}. Payment:{" "}
                <strong>{confirmedOrder.paymentMethod}</strong> ({confirmedOrder.paymentStatus}).
              </p>
            </div>

            {
      /* Line Item Consistency Check Summary */
    }
            <div className="glass-subtle rounded-xl p-5 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant/60 pb-2">
                <span className="font-label text-label-sm text-light-primary uppercase">Confirmed Items</span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  TXN: {confirmedOrder.transactionId}
                </span>
              </div>
              {confirmedOrder.items.map((line) => <div key={line.sku} className="flex items-center justify-between gap-4 py-1.5 border-b border-light-outline-variant/40 last:border-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <SmartImage imageKey={line.imageKey} alt={line.name} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-light-on-surface truncate">
                        {line.name} — {line.variantLabel}
                      </p>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        SKU: {line.sku} · Qty: {line.quantity} · Unit: {formatINR(line.unitPrice)}
                        {line.customNotes ? ` · ${line.customNotes}` : ""}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-mono-md tabular-nums shrink-0 font-semibold">
                    {formatINR(line.unitPrice * line.quantity)}
                  </span>
                </div>)}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-light-outline-variant/60 font-body text-body-md">
                <div>
                  <span className="font-label text-label-sm text-light-on-surface-variant">Deliver To</span>
                  <p className="text-light-on-surface mt-0.5">{confirmedOrder.shippingAddressText}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between">
                    <span className="text-light-on-surface-variant">Subtotal</span>
                    <span className="font-mono tabular-nums">{formatINR(confirmedOrder.subtotal)}</span>
                  </div>
                  {confirmedOrder.couponDiscount > 0 && <div className="flex justify-between text-success">
                      <span>Coupon ({confirmedOrder.couponCode})</span>
                      <span className="font-mono tabular-nums">-{formatINR(confirmedOrder.couponDiscount)}</span>
                    </div>}
                  {confirmedOrder.firstSignInDiscount > 0 && <div className="flex justify-between text-success">
                      <span>Google 5% First Sign-in Discount</span>
                      <span className="font-mono tabular-nums">-{formatINR(confirmedOrder.firstSignInDiscount)}</span>
                    </div>}
                  <div className="flex justify-between text-light-on-surface-variant">
                    <span>
                      {confirmedOrder.igstAmount > 0 ? `IGST (Included @ ${settings.defaultGstPercent}%)` : `CGST + SGST (Included)`}
                    </span>
                    <span className="font-mono tabular-nums">{formatINR(confirmedOrder.gstAmount)}</span>
                  </div>
                  <div className="flex justify-between font-title text-title-md pt-1 border-t border-light-outline-variant/60">
                    <span>Total Payable</span>
                    <span className="font-mono tabular-nums">{formatINR(confirmedOrder.amount)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2.5">
              <GlassButton variant="primary" size="md" onClick={() => void downloadOrderInvoice(confirmedOrder.id)}>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  download
                </span>
                Download GST Invoice PDF
              </GlassButton>
              <GlassButton variant="outline" size="md" onClick={() => setShowInvoiceModal(true)}>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  receipt_long
                </span>
                Preview Invoice
              </GlassButton>
              <GlassButton variant="secondary" size="md" onClick={() => navigate("payment-status", { orderId: confirmedOrder.id })}>
                Payment Receipt View
              </GlassButton>
              <GlassButton variant="secondary" size="md" onClick={() => navigate("orders")}>
                Track in My Orders
              </GlassButton>
              <GlassButton variant="secondary" size="md" onClick={() => navigate("shop")}>
                Continue Shopping
              </GlassButton>
            </div>
          </section>

          {
      /* Printable GST Tax Invoice Modal */
    }
          {showInvoiceModal && <div className="fixed inset-0 z-50 bg-space-black/60 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
              <div className="w-full max-w-2xl glass-modal rounded-2xl p-6 md:p-8 flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-start justify-between border-b border-light-outline-variant/60 pb-4">
                  <div>
                    <span className="font-label text-label-sm text-light-primary uppercase">GST Tax Invoice</span>
                    <h2 className="font-headline text-headline-md text-light-on-surface mt-0.5">{settings.businessLegalName}</h2>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant">
                      {settings.gstin.trim() ? `GSTIN: ${settings.gstin.trim()} · ` : ""}{settings.dispatchAddress}
                    </p>
                  </div>
                  <GlassButton
      variant="secondary"
      size="icon"
      onClick={() => setShowInvoiceModal(false)}
      aria-label="Close invoice"
    >
                    <span className="material-symbols-outlined text-title-md">close</span>
                  </GlassButton>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-body-md">
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface-variant">Invoice &amp; Order</span>
                    <p className="font-mono text-mono-md tabular-nums">INV-{confirmedOrder.id.replace("#", "")}</p>
                    <p className="font-body text-light-on-surface-variant">Date: {confirmedOrder.placedDate}</p>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface-variant">Billed / Shipped To</span>
                    <p className="font-title text-title-md">{confirmedOrder.customerName}</p>
                    <p className="text-light-on-surface-variant">{confirmedOrder.shippingAddressText}</p>
                  </div>
                </div>
                <div className="overflow-x-auto -mx-2 px-2">
                  <table className="min-w-[480px] w-full text-left border-collapse border-y border-light-outline-variant/60 text-body-md">
                    <thead>
                      <tr className="border-b border-light-outline-variant/60 font-label text-label-sm text-light-on-surface-variant">
                        <th className="py-2">Item &amp; SKU</th>
                        <th className="py-2 text-right">Qty</th>
                        <th className="py-2 text-right">Rate</th>
                        <th className="py-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {confirmedOrder.items.map((line) => <tr key={line.sku} className="border-b border-light-outline-variant/40">
                          <td className="py-2.5">
                            <div className="font-title text-title-md">{line.name} ({line.variantLabel})</div>
                            <div className="font-mono text-mono-sm text-light-on-surface-variant">SKU: {line.sku} · HSN 7103</div>
                          </td>
                          <td className="py-2.5 text-right font-mono tabular-nums">{line.quantity}</td>
                          <td className="py-2.5 text-right font-mono tabular-nums">{formatINR(line.unitPrice)}</td>
                          <td className="py-2.5 text-right font-mono tabular-nums">{formatINR(line.unitPrice * line.quantity)}</td>
                        </tr>)}
                    </tbody>
                  </table>
                </div>
                <div className="flex flex-col gap-1 text-body-md ml-auto w-full sm:w-72">
                  {confirmedOrder.cgstAmount > 0 ? <>
                      <div className="flex justify-between">
                        <span>CGST (1.5%)</span>
                        <span className="font-mono tabular-nums">{formatINR(confirmedOrder.cgstAmount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>SGST (1.5%)</span>
                        <span className="font-mono tabular-nums">{formatINR(confirmedOrder.sgstAmount)}</span>
                      </div>
                    </> : <div className="flex justify-between">
                      <span>IGST (3% Place-of-Supply)</span>
                      <span className="font-mono tabular-nums">{formatINR(confirmedOrder.igstAmount)}</span>
                    </div>}
                  <div className="flex justify-between font-title text-title-md border-t border-light-outline-variant/60 pt-2">
                    <span>Grand Total</span>
                    <span className="font-mono tabular-nums">{formatINR(confirmedOrder.amount)}</span>
                  </div>
                </div>
                <div className="flex flex-wrap justify-end gap-3 pt-2">
                  <GlassButton variant="outline" size="md" onClick={() => window.print()}>
                    Print Slip
                  </GlassButton>
                  <GlassButton variant="primary" size="md" onClick={() => void downloadOrderInvoice(confirmedOrder.id)}>
                    Download Official PDF Invoice
                  </GlassButton>
                </div>
              </div>
            </div>}
        </main>
      </StorefrontLayout>;
  }
  return <StorefrontLayout>
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-8 md:py-10 flex flex-col gap-6 md:gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">Guest &amp; Authenticated Checkout</span>
            <h1 className="font-display text-[20px] xs:text-[23px] sm:text-headline-lg md:text-display-md text-light-on-surface mt-1 whitespace-nowrap tracking-tight">
              {useBuyNowMode && buyNowItem ? "Express Buy Now Checkout" : "Your Sacred Bag & Checkout"}
            </h1>
          </div>
          {buyNowItem && <div className="flex flex-wrap items-center gap-2 rounded-full border border-light-primary/50 bg-light-primary-container/80 backdrop-blur-md px-4 py-1.5">
              <span className="font-label text-label-sm text-light-on-primary-container tabular-nums">
                Buy Now mode active (existing cart preserved: {cart.length} items)
              </span>
              <button
    type="button"
    onClick={() => {
      clearBuyNow();
      setUseBuyNowMode(false);
    }}
    className="font-label text-label-sm text-light-primary underline cursor-pointer"
  >
                Switch to Full Bag
              </button>
            </div>}
        </div>

        {
    /* Held Payment Failure Retry Card */
  }
        {failedOrder && <section className="glass-card rounded-2xl border-2 border-error/70 bg-error/5 p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-label text-label-sm text-error uppercase">Payment Interrupted — Order Held Securely</span>
                <h2 className="font-headline text-headline-md text-light-on-surface mt-0.5 tabular-nums">
                  Retry Payment for {failedOrder.id} ({formatINR(failedOrder.amount)})
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Your bag and details are preserved. Pick a payment method below to complete payment without creating a duplicate order.
                </p>
              </div>
              <span className="font-mono text-mono-md text-error tabular-nums">Held · 15:00 window</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {["UPI", "Card", "NetBanking", "COD"].map((m) => <GlassButton
    key={m}
    size="sm"
    variant={retryMethod === m ? "primary" : "secondary"}
    onClick={() => setRetryMethod(m)}
  >
                  {m === "COD" ? "Cash on Delivery" : m}
                </GlassButton>)}
              <GlassButton variant="primary" size="md" onClick={handleRetryPayment} className="sm:ml-auto">
                Retry Payment Now
              </GlassButton>
            </div>
          </section>}

        {items.length === 0 ? <div className="glass-card rounded-2xl p-10 sm:p-12 flex flex-col items-center text-center gap-4">
            <h2 className="font-headline text-headline-md">Your Bag is Empty</h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              Explore Nepal Rudraksh beads, untreated Jyotish Sapphires, Crystal bracelets, and consecrated Yantras.
            </p>
            <GlassButton variant="primary" size="lg" onClick={() => navigate("shop")}>
              Explore Shop
            </GlassButton>
          </div> : <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {
    /* Left Column: Cart Lines + Guest/OTP + Address + Payment Method */
  }
            <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
              {
    /* Free Shipping Progress Bar (driven strictly by real DB shippingRules) */
  }
              {freeShipThreshold > 0 && <div className="bg-[#FDFBF5] border border-[#E8E0D4] rounded-xl px-4 py-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 text-[12.5px] font-body">
                    <span className="text-[#221C18]">
                      {freeShipRemaining > 0 ? <>
                          Add <strong className="font-semibold text-[#8B4726] tabular-nums">{formatINR(freeShipRemaining)}</strong> more for <strong>Free Insured Shipping</strong>
                        </> : <span className="text-[#5A8759] font-semibold">You have unlocked Free Insured Shipping</span>}
                    </span>
                    <span className="font-label text-[11.5px] font-semibold text-[#625B54] tabular-nums shrink-0">{freeShipProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#E8E0D4] rounded-full overflow-hidden">
                    <div
    className={`h-full transition-all duration-300 ${freeShipRemaining === 0 ? "bg-[#5A8759]" : "bg-[#8B4726]"}`}
    style={{ width: `${freeShipProgress}%` }}
  />
                  </div>
                </div>}

              {
    /* Line Items */
  }
              <section className="flex flex-col gap-3.5">
                {items.map(({ item, prod }) => {
                  const variant = prod.variants.find((v) => v.id === item.variantId);
                  const maxStock = Math.min(prod.maxQty || 10, variant?.stock ?? prod.stock);
                  // Dynamic imageKey: ensure authentic image is used even if old cart state had stale key
                  const itemImageKey =
                    variant?.imageKey && !(prod.name?.toLowerCase().includes("rudraksh") && variant.imageKey === "tulsiMala")
                      ? variant.imageKey
                      : (prod.imageKey || item.imageKey || "rudraksha");

                  return (
                    <article
                      key={item.lineId}
                      className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 transition-all hover:border-light-primary/40 shadow-xs"
                    >
                      {/* Product Thumbnail */}
                      <div
                        onClick={() => navigate("product", { productId: prod.id })}
                        className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-white/80 border border-light-outline-variant/60 shadow-2xs shrink-0 cursor-pointer group flex items-center justify-center self-start sm:self-center"
                      >
                        <SmartImage
                          imageKey={itemImageKey}
                          alt={`${prod.name} ${item.variantLabel}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => navigate("product", { productId: prod.id })}
                            className="font-title text-[15px] sm:text-title-md font-semibold text-light-on-surface hover:text-light-primary text-left cursor-pointer transition-colors leading-snug"
                          >
                            {prod.name}
                          </button>
                          {!useBuyNowMode && (
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.lineId)}
                              aria-label="Remove item"
                              className="text-light-on-surface-variant hover:text-error p-1 rounded-lg hover:bg-error/10 transition-colors shrink-0 cursor-pointer"
                              title="Remove item"
                            >
                              <span className="material-symbols-outlined text-[19px]">delete_outline</span>
                            </button>
                          )}
                        </div>

                        {/* Badges Row */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-label text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#F7F2E7] border border-[#E2D6C3] text-[#6E240E]">
                            {item.variantLabel}
                          </span>
                          <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded-md bg-light-surface-container text-light-primary">
                            SKU: {item.sku}
                          </span>
                          {item.energizeRequested && (
                            <span className="font-label text-[10.5px] font-medium px-2 py-0.5 rounded-md bg-success/15 border border-success/25 text-success inline-flex items-center gap-1">
                              <span className="material-symbols-outlined text-[12px]">verified</span>
                              Free Blessing Included
                            </span>
                          )}
                        </div>

                        {/* Price Breakdown & Quantity Controls */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-light-outline-variant/30 mt-1">
                          <div className="flex items-baseline gap-2 font-body text-[13.5px]">
                            <span className="font-body font-semibold text-light-on-surface tabular-nums">
                              {formatINR(item.unitPrice)}
                            </span>
                            {item.unitMrp > item.unitPrice && (
                              <span className="font-body line-through text-xs text-light-on-surface-variant/70 tabular-nums">
                                {formatINR(item.unitMrp)}
                              </span>
                            )}
                            <span className="text-[11px] text-light-on-surface-variant">/ unit</span>
                          </div>

                          <div className="flex items-center gap-3 ml-auto">
                            {!useBuyNowMode ? (
                              <div className="inline-flex items-center bg-white/90 border border-light-outline-variant/80 rounded-full p-0.5 shadow-2xs">
                                <button
                                  type="button"
                                  onClick={() => updateCartQuantity(item.lineId, -1)}
                                  aria-label="Decrease quantity"
                                  className="w-7 h-7 rounded-full font-body text-[14px] font-semibold hover:bg-light-primary-container/60 text-light-on-surface flex items-center justify-center cursor-pointer transition-colors"
                                >
                                  -
                                </button>
                                <input
                                  type="number"
                                  min={prod.minQty || 1}
                                  max={maxStock}
                                  value={item.quantity}
                                  onChange={(e) => setCartQuantityDirect(item.lineId, Number(e.target.value) || 1)}
                                  aria-label="Direct quantity"
                                  className="w-9 text-center font-body text-[13.5px] font-semibold tabular-nums bg-transparent focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => updateCartQuantity(item.lineId, 1)}
                                  aria-label="Increase quantity"
                                  className="w-7 h-7 rounded-full font-body text-[14px] font-semibold hover:bg-light-primary-container/60 text-light-on-surface flex items-center justify-center cursor-pointer transition-colors"
                                >
                                  +
                                </button>
                              </div>
                            ) : (
                              <span className="font-body text-[13px] font-semibold tabular-nums px-3 py-1 bg-white/80 border border-light-outline-variant/70 rounded-full">
                                Qty: {item.quantity}
                              </span>
                            )}

                            <span className="font-body text-[15.5px] tabular-nums font-semibold text-light-on-surface text-right min-w-[70px]">
                              {formatINR(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>

              {/* Step 1: Customer Identity & Google 5% / Mobile OTP */}
              <section className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant/60 pb-3">
                  <div>
                    <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">Step 1 · Guest or Signed-In</span>
                    <h2 className="font-headline text-[18px] sm:text-headline-md text-light-on-surface whitespace-nowrap">Customer Details &amp; OTP</h2>
                  </div>
                  {profile.authProvider !== "Google OAuth" ? (
                    <GlassButton
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        const res = await signInWithGoogle();
                        if (!res.ok && res.message) {
                          setCheckoutError(res.message);
                        }
                      }}
                      className="inline-flex items-center gap-1.5"
                    >
                      <svg className="w-4 h-4 shrink-0 inline-block mr-1" viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                      </svg>
                      <span>Sign in with Google · 5% First Offer</span>
                    </GlassButton>
                  ) : (
                    <span className="rounded-full bg-success/15 border border-success/25 text-success px-3 py-1 font-label text-label-sm">
                      Google OAuth Signed In {profile.googleFirstDiscountEligible ? "· 5% Discount Active" : ""}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <GlassInput
    label="Full Name *"
    type="text"
    autoComplete="off"
    value={customerName}
    onChange={(e) => setCustomerName(e.target.value)}
    placeholder="Enter your full name"
  />
                  <GlassInput
    label="Email Address (for GST Invoice) *"
    type="email"
    autoComplete="off"
    value={customerEmail}
    onChange={(e) => setCustomerEmail(e.target.value)}
    placeholder="Enter your email address"
  />
                </div>

                <div className="glass-subtle rounded-xl p-4 flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                    <GlassInput
    label={isIndiaDelivery ? "Mobile Number (10-digit India) *" : "Mobile / WhatsApp Number *"}
    type="tel"
    autoComplete="off"
    value={customerPhone}
    onChange={(e) => {
      setCustomerPhone(e.target.value);
      setOtpVerified(false);
    }}
    placeholder="Enter 10-digit mobile number"
    containerClassName="flex-1"
    className="font-body tabular-nums"
  />
                    {!otpVerified && <GlassButton
    variant="outline"
    size="md"
    disabled={resendTimer > 0}
    onClick={handleSendOtp}
  >
                        {resendTimer > 0 ? `Resend in ${resendTimer}s` : otpSent ? "Resend OTP" : "Send OTP"}
                      </GlassButton>}
                    {otpVerified && <span className="rounded-full bg-success/15 border border-success/25 text-success px-4 py-2 font-label text-label-sm whitespace-nowrap">
                        OTP Verified
                      </span>}
                  </div>

                  {profile.authProvider === "Google OAuth" && !otpVerified && !otpMessage && (
                    <p className="font-body text-[12px] text-light-on-surface-variant">
                      Signed in with Google — enter your mobile number for courier delivery updates (OTP optional).
                    </p>
                  )}

                  {otpSent && !otpVerified && <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                      <GlassInput
    type="text"
    maxLength={6}
    value={otpCode}
    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
    placeholder="Enter 6-digit OTP"
    containerClassName="flex-1 sm:w-52 sm:flex-none"
    className="font-body font-semibold tabular-nums tracking-widest"
  />
                      <GlassButton variant="primary" size="md" onClick={() => void handleVerifyOtp()}>
                        Verify OTP
                      </GlassButton>
                    </div>}
                  {otpMessage && <p className={`font-body text-body-md ${otpVerified ? "text-success" : "text-light-on-surface-variant"}`}>
                      {otpMessage}
                    </p>}
                </div>
              </section>

              {
    /* Step 2: Shipping & Billing + Pan-India / Worldwide PIN Check */
  }
              <section className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant/60 pb-3">
                  <div className="min-w-0">
                    <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">Step 2 · Insured Delivery</span>
                    <h2 className="font-headline text-[19px] sm:text-headline-md text-light-on-surface whitespace-nowrap">Shipping &amp; Billing Address</h2>
                  </div>
                  {profile.isSignedIn && addresses.length > 0 && <div className="flex flex-wrap gap-2">
                      {addresses.map((addr) => <GlassButton
    key={addr.id}
    size="xs"
    variant={pincode === addr.pincode && street === addr.street ? "primary" : "secondary"}
    onClick={() => handleSelectSavedAddress(addr.id)}
  >
                          Use {addr.label} ({addr.pincode})
                        </GlassButton>)}
                    </div>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                  <GlassSelect
    label="Delivery Country / Region *"
    value={deliveryCountry}
    onChange={(e) => {
      const nextCountry = e.target.value;
      setDeliveryCountry(nextCountry);
      if (nextCountry !== "India") {
        setStateCode("EX");
        setStateName(nextCountry);
      } else {
        setStateCode("");
        setStateName("");
      }
      setPincode("");
      setPinLoading(false);
      setPinResult(verifyPinCode("", subtotal, nextCountry));
    }}
    containerClassName="sm:col-span-5"
  >
                    {DELIVERY_COUNTRIES.map((country) => <option key={country} value={country}>
                        {country === "India" ? "India (All States & UTs)" : country}
                      </option>)}
                  </GlassSelect>

                  <div className="sm:col-span-7 flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-on-surface">
                      {isIndiaDelivery ? "6-Digit Delivery PIN Code *" : "International Postal / ZIP Code *"}
                    </span>
                    <div className="flex gap-2">
                      <GlassInput
    type="text"
    inputMode={isIndiaDelivery ? "numeric" : "text"}
    maxLength={isIndiaDelivery ? 6 : 12}
    value={pincode}
    onChange={(e) => handleCheckPin(e.target.value)}
    placeholder={isIndiaDelivery ? "Enter your 6-digit PIN" : "e.g. 10001 / SW1A 1AA"}
    containerClassName="flex-1 min-w-0"
    className="font-body tabular-nums"
  />
                      <GlassButton variant="outline" size="md" rounded="xl" onClick={() => handleCheckPin(pincode)} className="shrink-0">
                        Check
                      </GlassButton>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                  <GlassInput
    label="City / Town *"
    type="text"
    value={city}
    onChange={(e) => setCity(e.target.value)}
    placeholder="Enter your city"
    containerClassName="sm:col-span-6"
  />
                  {isIndiaDelivery ? <GlassSelect
    label="State / UT (GST Place) *"
    value={stateCode}
    onChange={(e) => {
      const sel = INDIAN_STATES.find((s) => s.code === e.target.value);
      setStateCode(e.target.value);
      setStateName(sel ? sel.name : "");
    }}
    containerClassName="sm:col-span-6"
  >
                      <option value="">Select State / UT</option>
                      {INDIAN_STATES.map((s) => <option key={s.code} value={s.code}>
                          {s.name} ({s.code})
                        </option>)}
                    </GlassSelect> : <GlassInput
    label="State / Province / Emirate"
    type="text"
    value={stateName}
    onChange={(e) => setStateName(e.target.value)}
    placeholder="State or Province"
    containerClassName="sm:col-span-6"
  />}
                </div>

                <div
    className={`rounded-xl px-4 py-3 font-body text-sm border flex flex-col gap-2 ${pinLoading || pinResult.pending ? "bg-[#FDFBF5] border-[#E8E0D4] text-[#4A423C]" : pinResult.serviceable ? "bg-success/10 border-success/25 text-success" : "bg-error/10 border-error/25 text-error"}`}
  >
                  {pinLoading ? <span className="inline-flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full border-2 border-[#8B4726] border-t-transparent animate-spin" aria-hidden="true" />
                      <span>Checking delivery coverage &amp; live rate for {pincode || "..."}</span>
                    </span> : <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span>
                          {pinResult.message}
                          {pinResult.serviceable ? ` · COD ${pinResult.codAvailable ? "Available" : "Prepaid Only"}` : ""}
                        </span>
                        {pinResult.apiError && <button
      type="button"
      onClick={() => void handleCheckPin(pincode)}
      className="px-2.5 py-1 rounded border border-error/40 bg-white text-[12px] font-label font-medium text-error hover:bg-error/5 cursor-pointer shrink-0"
    >
                            Retry Rate Check
                          </button>}
                      </div>
                      {pinResult.serviceable && pinResult.courierName && <ConfiguredCouriersRow activeCourierName={pinResult.courierName} compact />}
                    </>}
                </div>

                <GlassInput
    label="House / Street / Landmark *"
    type="text"
    value={street}
    onChange={(e) => setStreet(e.target.value)}
    placeholder="Flat, building, street name & landmark"
  />

                <label className="flex items-center gap-2 font-body text-body-md text-light-on-surface-variant cursor-pointer">
                  <input
    type="checkbox"
    checked={billingSameAsShipping}
    onChange={(e) => setBillingSameAsShipping(e.target.checked)}
    className="w-4 h-4 rounded border-light-outline text-light-primary"
  />
                  <span>Billing address same as shipping address</span>
                </label>

                {!billingSameAsShipping && <GlassInput
    label="Billing Street, City &amp; PIN / Postal Code"
    type="text"
    value={billingAddress}
    onChange={(e) => setBillingAddress(e.target.value)}
    placeholder="Full billing address for GST Invoice"
  />}
              </section>

              {
    /* Step 3: Payment Methods (India + Worldwide) */
  }
              <section className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
                <div className="border-b border-light-outline-variant/60 pb-3">
                  <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">Step 3 · Encrypted Gateway</span>
                  <h2 className="font-headline text-headline-md text-light-on-surface">Payment Method</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { id: "UPI", label: "UPI (GPay / PhonePe / Paytm / BHIM)", desc: "Instant zero-fee payment via any UPI app" },
                    { id: "Card", label: "Credit & Debit Cards", desc: "Visa, Mastercard & RuPay · Zero card storage" },
                    { id: "NetBanking", label: "Net Banking & Wallets", desc: "50+ Indian banks & RBI-authorized wallets" },
                    {
                      id: "COD",
                      label: isIndiaDelivery ? `Cash on Delivery (+${formatINR(pinResult.codFee)})` : "Cash on Delivery (India Only)",
                      desc: !isIndiaDelivery ? "Prepaid checkout required" : !pincode ? "Enter PIN to check COD" : pinResult.codAvailable ? `Available for PIN ${pincode}` : `Unavailable above ${formatINR(shippingRules.codMaxOrderValue)} or remote PIN`,
                      disabled: !isIndiaDelivery || !pinResult.codAvailable
                    }
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      disabled={m.disabled}
                      onClick={() => setPaymentMethod(m.id)}
                      className={`rounded-xl border p-2.5 sm:p-3 text-left flex flex-col gap-0.5 transition-all cursor-pointer ${
                        paymentMethod === m.id
                          ? "border-light-primary bg-light-primary-container/90 shadow-2xs ring-1 ring-light-primary/30"
                          : "glass-subtle hover:border-light-primary/50"
                      } disabled:opacity-45 disabled:cursor-not-allowed`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-title text-[13.5px] sm:text-[14.5px] font-semibold text-light-on-surface leading-snug">
                          {m.label}
                        </span>
                        {paymentMethod === m.id && (
                          <span className="material-symbols-outlined text-[16px] text-light-primary shrink-0" aria-hidden="true">
                            check_circle
                          </span>
                        )}
                      </div>
                      <span className="font-body text-[11px] text-light-on-surface-variant truncate leading-tight">
                        {m.desc}
                      </span>
                      <PaymentMethodBadges methodId={m.id} />
                    </button>
                  ))}
                </div>

                <PaymentTrustStrip />

                {import.meta.env.DEV && paymentMethod !== "COD" && <label className="flex items-center gap-2 font-body text-xs text-light-on-surface-variant pt-1 cursor-pointer">
                    <input
    type="checkbox"
    checked={simulateFailure}
    onChange={(e) => setSimulateFailure(e.target.checked)}
    className="w-4 h-4 rounded border-light-outline"
  />
                    <span>QA Demo: Simulate Gateway Timeout / Failure (tests order hold &amp; payment retry)</span>
                  </label>}
              </section>
            </div>

            {
    /* Right Column: Order Summary, Coupon & GST Breakdown */
  }
            <aside className="lg:col-span-4 glass-card-elevated rounded-2xl p-5 sm:p-6 flex flex-col gap-5 lg:sticky lg:top-24">
              <h2 className="font-headline text-headline-md text-light-on-surface">Order &amp; Tax Summary</h2>

              <div className="flex gap-2">
                <GlassInput
    type="text"
    value={couponInput}
    onChange={(e) => setCouponInput(e.target.value)}
    placeholder="Enter coupon code"
    containerClassName="flex-1"
    className="font-label text-sm uppercase tracking-wide"
  />
                <GlassButton variant="outline" size="md" rounded="lg" onClick={() => void handleApplyCoupon()}>
                  Apply
                </GlassButton>
              </div>
              {availableCoupons.length > 0 && !activeCoupon && <div className="flex flex-col gap-1.5">
                  <span className="font-label text-[11px] text-[#625B54] uppercase tracking-[0.05em]">
                    Available Offers
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {availableCoupons.slice(0, 4).map((c) => {
    const eligible = subtotal >= (c.minOrderValue || 0);
    return <button
      key={c.code}
      type="button"
      onClick={() => void handleApplyCoupon(c.code)}
      className={`px-2.5 py-1 text-[11.5px] font-label border border-dashed rounded-[4px] transition-colors cursor-pointer ${eligible ? "bg-[#FDFBF5] border-[#8B4726] text-[#221C18] hover:bg-[#221C18] hover:text-white hover:border-[#221C18]" : "bg-white border-[#D5CEC2] text-[#7A7168] hover:border-[#221C18]"}`}
      title={eligible ? `${formatCouponBenefit(c)} — click to apply` : `Min order ${formatINR(c.minOrderValue)}`}
    >
                          <strong className="font-semibold">{c.code}</strong> · {formatCouponBenefit(c)}
                        </button>;
  })}
                  </div>
                </div>}
              {couponError && <p className="font-body text-[12px] text-error">{couponError}</p>}
              {activeCoupon && <div className="flex items-center justify-between bg-[#FDFBF5] border border-dashed border-[#5A8759]/40 rounded-lg px-3 py-2 font-label text-[12px] text-[#5A8759]">
                  <span>{activeCoupon.code} applied ({formatCouponBenefit(activeCoupon)})</span>
                  <button
    type="button"
    onClick={() => setAppliedCode(null)}
    className="underline text-[#625B54] hover:text-[#221C18] cursor-pointer"
  >
                    Remove
                  </button>
                </div>}

              <div className="border-t border-[#E8E0D4] pt-4 flex flex-col gap-2 font-body text-[13.5px]">
                {mrpSavings > 0 && <div className="flex justify-between text-[#625B54]">
                    <span>Total MRP</span>
                    <span className="font-body font-medium line-through tabular-nums text-light-on-surface-variant/80">{formatINR(mrpTotal)}</span>
                  </div>}
                <div className="flex justify-between text-light-on-surface">
                  <span className="text-[#625B54]">Subtotal ({items.reduce((s, x) => s + x.item.quantity, 0)} items)</span>
                  <span className="font-body font-semibold tabular-nums text-light-on-surface">{formatINR(subtotal)}</span>
                </div>
                {mrpSavings > 0 && <div className="flex justify-between text-[#5A8759] text-[12.5px]">
                    <span>Savings on MRP</span>
                    <span className="font-body font-semibold tabular-nums text-[#5A8759]">-{formatINR(mrpSavings)}</span>
                  </div>}
                {couponDiscount > 0 && <div className="flex justify-between text-[#5A8759]">
                    <span>Promo ({activeCoupon?.code})</span>
                    <span className="font-body font-semibold tabular-nums text-[#5A8759]">-{formatINR(couponDiscount)}</span>
                  </div>}
                {googleFirstDiscount > 0 && <div className="flex justify-between text-success">
                    <span>Google First Sign-in (5%)</span>
                    <span className="font-body font-semibold tabular-nums text-success">-{formatINR(googleFirstDiscount)}</span>
                  </div>}
                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-col gap-1">
                    <span className="text-light-on-surface-variant flex items-center gap-2 flex-wrap">
                      <span>Delivery ({pincode || (isIndiaDelivery ? "Enter PIN" : deliveryCountry)})</span>
                      {!pinLoading && pinResult.serviceable && pinResult.courierName && <CourierLogo carrier={detectCourierKey(pinResult.courierName) || "shiprocket"} compact />}
                    </span>
                    {!pinLoading && shippingFee > 0 && pinResult.originalFare && pinResult.roundedFare && pinResult.originalFare !== pinResult.roundedFare && <span className="font-body text-[11px] text-light-on-surface-variant">
                          Carrier fare {formatINR(pinResult.originalFare)} rounded up to nearest ₹10
                        </span>}
                  </div>
                  <span className={`font-body font-semibold tabular-nums ${pinLoading || pinResult.pending ? "text-[#625B54]" : !pinResult.serviceable ? "text-error" : shippingFee === 0 ? "text-success" : "text-light-on-surface"}`}>
                    {pinLoading ? "Checking..." : pinResult.pending ? "Enter PIN" : !pinResult.serviceable ? "Unavailable" : shippingFee === 0 ? "Free (निःशुल्क)" : formatINR(shippingFee)}
                  </span>
                </div>
                {codFee > 0 && <div className="flex justify-between">
                    <span className="text-light-on-surface-variant">COD Handling Charge</span>
                    <span className="font-body font-semibold tabular-nums text-light-on-surface">{formatINR(codFee)}</span>
                  </div>}

                <div className="glass-subtle rounded-xl p-3 mt-1 text-body-md flex flex-col gap-1">
                  <div className="flex justify-between text-light-on-surface-variant">
                    <span>Taxable Value</span>
                    <span className="font-body font-medium tabular-nums text-light-on-surface">{formatINR(gst.baseValue)}</span>
                  </div>
                  {gst.isIntraState ? <div className="flex justify-between text-light-on-surface-variant">
                      <span>CGST (1.5%) + SGST (1.5%)</span>
                      <span className="font-body font-medium tabular-nums text-light-on-surface">{formatINR(gst.cgst)} + {formatINR(gst.sgst)}</span>
                    </div> : <div className="flex justify-between text-light-on-surface-variant">
                      <span>IGST ({settings.defaultGstPercent}% · {isIndiaDelivery ? stateCode || "IN" : deliveryCountry})</span>
                      <span className="font-body font-medium tabular-nums text-light-on-surface">{formatINR(gst.igst)}</span>
                    </div>}
                </div>

                <div className="flex justify-between items-center border-t border-light-outline-variant/60 pt-3 mt-1">
                  <span className="font-title text-[16px] sm:text-title-lg font-semibold text-light-on-surface">Final Payable</span>
                  <span className="font-body font-bold text-[18px] sm:text-[20px] tabular-nums text-light-primary">{formatINR(totalPayable)}</span>
                </div>
              </div>

              {checkoutError && <div className="rounded-xl bg-error/10 border border-error/30 p-3 font-body text-body-md text-error">
                  {checkoutError}
                </div>}

              <GlassButton
    variant="primary"
    size="lg"
    fullWidth
    loading={isPlacing}
    onClick={handleCheckout}
    className="tabular-nums"
  >
                Place Certified Order ({formatINR(totalPayable)})
              </GlassButton>

              <GlassButton variant="secondary" size="md" fullWidth onClick={() => navigate("shop")}>
                Continue Shopping
              </GlassButton>
            </aside>
          </div>}
      </main>
    </StorefrontLayout>;
};
export {
  CartCheckoutPage
};
