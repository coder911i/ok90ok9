function detectCourierKey(courierName) {
  if (!courierName) return null;
  const lower = courierName.toLowerCase();
  if (lower.includes("bluedart") || lower.includes("blue dart")) return "bluedart";
  if (lower.includes("delhivery")) return "delhivery";
  if (lower.includes("shiprocket")) return "shiprocket";
  return null;
}
const CourierLogo = ({ carrier, compact = false, className = "" }) => {
  const heightClass = compact ? "h-5" : "h-6";
  if (carrier === "shiprocket") {
    return <span
      className={`inline-flex items-center gap-1.5 rounded-md border border-light-outline-variant/80 bg-white px-2.5 py-1 ${className}`}
      title="Shiprocket Aggregator"
    >
        <svg viewBox="0 0 24 24" className={`${compact ? "w-3.5 h-3.5" : "w-4 h-4"} shrink-0`} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#735AE5" />
          <path d="M12 5.5c2.2 1.6 3.5 4.2 3.5 6.8l1.7 1.7-2.2.8-.8 2.2-1.7-1.7c-1 0-1.9 0-2.9 0l-1.7 1.7-.8-2.2-2.2-.8 1.7-1.7C6.6 9.7 8 7.1 10.2 5.5a1.5 1.5 0 0 1 1.8 0Z" fill="#FFFFFF" />
          <circle cx="12" cy="10.8" r="1.4" fill="#735AE5" />
        </svg>
        <span className={`font-title font-bold tracking-tight text-[#2B1F66] text-xs leading-none ${compact ? "" : "sm:text-[13px]"}`}>
          Shiprocket
        </span>
      </span>;
  }
  if (carrier === "delhivery") {
    return <span
      className={`inline-flex items-center rounded-md border border-light-outline-variant/80 bg-white px-2.5 py-1 ${heightClass === "h-5" ? "" : ""} ${className}`}
      title="Delhivery Express"
    >
        <svg viewBox="0 0 92 18" className={`${compact ? "h-3" : "h-3.5"} w-auto`} role="img" aria-label="Delhivery">
          <text
      x="0"
      y="14"
      fontFamily="Inter, system-ui, sans-serif"
      fontSize="14"
      fontWeight="800"
      letterSpacing="0.06em"
      fill="#141414"
    >
            DELHIVERY
          </text>
          <rect x="0" y="16" width="88" height="2" rx="1" fill="#E31E24" />
        </svg>
      </span>;
  }
  return <span
    className={`inline-flex items-center gap-1 rounded-md border border-light-outline-variant/80 bg-white px-2.5 py-1 ${className}`}
    title="BlueDart Air"
  >
      <svg viewBox="0 0 96 18" className={`${compact ? "h-3" : "h-3.5"} w-auto`} role="img" aria-label="BlueDart">
        <text
    x="0"
    y="13.5"
    fontFamily="Inter, system-ui, sans-serif"
    fontSize="13.5"
    fontWeight="800"
    letterSpacing="0.03em"
    fill="#0033A0"
  >
          BLUE
        </text>
        <text
    x="40"
    y="13.5"
    fontFamily="Inter, system-ui, sans-serif"
    fontSize="13.5"
    fontWeight="800"
    letterSpacing="0.03em"
    fill="#007A33"
  >
          DART
        </text>
        <path d="M84 4l9 5-9 5 2.5-5L84 4Z" fill="#0033A0" />
      </svg>
    </span>;
};
const ConfiguredCouriersRow = ({ activeCourierName, compact = false, label, className = "" }) => {
  const active = detectCourierKey(activeCourierName);
  const carriers = active ? [active, ...["shiprocket", "delhivery", "bluedart"].filter((c) => c !== active)] : ["shiprocket", "delhivery", "bluedart"];
  return <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {label && <span className="font-label text-[11px] uppercase tracking-[0.08em] text-light-on-surface-variant mr-1">
          {label}
        </span>}
      {carriers.map((carrier) => <CourierLogo
    key={carrier}
    carrier={carrier}
    compact={compact}
    className={active && carrier !== active ? "opacity-65" : active === carrier ? "ring-1 ring-light-primary/40" : ""}
  />)}
    </div>;
};
export {
  ConfiguredCouriersRow,
  CourierLogo,
  detectCourierKey
};
