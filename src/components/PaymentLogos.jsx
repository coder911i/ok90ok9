const GooglePayBadge = () => (
  <span className="inline-flex items-center gap-1 rounded-md border border-[#E0E4EA] bg-white px-2 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
    <span className="font-title text-[11px] font-semibold tracking-tight text-[#3C4043] leading-none">
      Pay
    </span>
  </span>
);

const PhonePeBadge = () => (
  <span className="inline-flex items-center gap-1 rounded-md border border-[#E6DCF5] bg-white px-2 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#5F259F" />
      <text
        x="12"
        y="16"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="12"
        fontWeight="700"
        fontFamily="Noto Sans Devanagari, sans-serif"
      >
        पे
      </text>
    </svg>
    <span className="font-title text-[11px] font-semibold tracking-tight text-[#5F259F] leading-none">
      PhonePe
    </span>
  </span>
);

const PaytmBadge = () => (
  <span className="inline-flex items-center rounded-md border border-[#D4ECFA] bg-white px-2 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
    <span className="font-title text-[11px] font-extrabold tracking-tight leading-none">
      <span className="text-[#002E6E]">Pay</span>
      <span className="text-[#00B9F1]">tm</span>
    </span>
  </span>
);

const BhimUpiBadge = () => (
  <span className="inline-flex items-center gap-1 rounded-md border border-[#E5DDD0] bg-white px-2 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
      <path fill="#FF6F00" d="M6 4l8 8-8 8 3-8z" />
      <path fill="#0F7B3F" d="M12 4l8 8-8 8 3-8z" />
    </svg>
    <span className="font-title text-[10.5px] font-bold tracking-wide text-[#2B2B2B] leading-none">
      BHIM UPI
    </span>
  </span>
);

const VisaBadge = () => (
  <span className="inline-flex items-center rounded-md border border-[#DCE3F2] bg-white px-2 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
    <svg viewBox="0 0 42 14" className="h-3 w-auto" aria-label="VISA">
      <text
        x="1"
        y="12"
        fill="#1A1F71"
        fontSize="13"
        fontWeight="900"
        fontStyle="italic"
        fontFamily="Arial, Helvetica, sans-serif"
        letterSpacing="-0.5"
      >
        VISA
      </text>
    </svg>
  </span>
);

const MastercardBadge = () => (
  <span className="inline-flex items-center gap-1 rounded-md border border-[#EFE2D8] bg-white px-2 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
    <svg viewBox="0 0 32 20" className="h-3.5 w-auto shrink-0" aria-hidden="true">
      <circle cx="11" cy="10" r="8" fill="#EB001B" />
      <circle cx="21" cy="10" r="8" fill="#F79E1B" />
      <path
        fill="#FF5F00"
        d="M16 3.7a8 8 0 0 0 0 12.6 8 8 0 0 0 0-12.6z"
      />
    </svg>
    <span className="font-title text-[10px] font-semibold text-[#332E2A] leading-none">
      Mastercard
    </span>
  </span>
);

const RupayBadge = () => (
  <span className="inline-flex items-center gap-1 rounded-md border border-[#E2E6ED] bg-white px-2 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
    <svg viewBox="0 0 18 18" className="w-3 h-3 shrink-0" aria-hidden="true">
      <path fill="#EA6B1F" d="M3 2l6 7-6 7V2z" />
      <path fill="#1E7B48" d="M8 2l6 7-6 7V2z" />
    </svg>
    <span className="font-title text-[10.5px] font-bold tracking-tight text-[#1E3A6E] leading-none">
      RuPay
    </span>
  </span>
);

const NetBankingBadgeRow = () => (
  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
    <span className="inline-flex items-center gap-1 rounded-md border border-[#DDE4EE] bg-white px-2 py-1 text-[10.5px] font-title font-semibold text-[#1E3A5F]">
      <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 text-[#1E3A5F] shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M10 2L2 6v2h16V6l-8-4zm-6 7v6H2v2h16v-2h-2V9h-2v6h-3V9H9v6H6V9H4z" />
      </svg>
      <span>HDFC · ICICI · SBI · Axis</span>
    </span>
    <span className="inline-flex items-center rounded-md border border-[#DDE4EE] bg-white px-2 py-1 text-[10.5px] font-title font-semibold text-[#3C4A57]">
      50+ Banks &amp; Wallets
    </span>
  </div>
);

const CodBadgeRow = () => (
  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
    <span className="inline-flex items-center gap-1 rounded-md border border-[#E5DDD0] bg-white px-2 py-1 text-[10.5px] font-title font-semibold text-[#5A4835]">
      <span className="font-bold text-[#8B4726]">₹</span>
      <span>Pay Cash / UPI at Doorstep</span>
    </span>
  </div>
);

const PaymentMethodBadges = ({ methodId }) => {
  if (methodId === "UPI") {
    return (
      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
        <GooglePayBadge />
        <PhonePeBadge />
        <PaytmBadge />
        <BhimUpiBadge />
      </div>
    );
  }
  if (methodId === "Card") {
    return (
      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
        <VisaBadge />
        <MastercardBadge />
        <RupayBadge />
      </div>
    );
  }
  if (methodId === "NetBanking") {
    return <NetBankingBadgeRow />;
  }
  if (methodId === "COD") {
    return <CodBadgeRow />;
  }
  return null;
};

const PaymentTrustStrip = () => (
  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5DDD0] bg-[#FDFBF5] px-3.5 py-2.5 text-[11.5px] font-body text-[#5E554D]">
    <span className="inline-flex items-center gap-1.5 font-medium text-[#221C18]">
      <svg viewBox="0 0 20 20" className="w-4 h-4 text-[#0D7A5F] shrink-0" fill="currentColor" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M10 1.5l6.5 2.6v4.7c0 4.3-2.8 8.2-6.5 9.7-3.7-1.5-6.5-5.4-6.5-9.7V4.1L10 1.5zm2.9 6.6a.75.75 0 00-1.06-1.06L9.1 9.78 7.86 8.54a.75.75 0 10-1.06 1.06l1.77 1.77a.75.75 0 001.06 0l3.27-3.27z"
          clipRule="evenodd"
        />
      </svg>
      <span>256-Bit SSL Encrypted · Verified PayU Checkout</span>
    </span>
    <span className="text-[11px] text-[#6E645B]">Zero card details stored on our servers</span>
  </div>
);

export {
  BhimUpiBadge,
  GooglePayBadge,
  MastercardBadge,
  PaymentMethodBadges,
  PaymentTrustStrip,
  PaytmBadge,
  PhonePeBadge,
  RupayBadge,
  VisaBadge
};
