import React from "react";
import { ArrowRight, Check } from "lucide-react";
import { CornerMandala, StarSparkle } from "./ShopByRashiBanner";
import { formatINR } from "../data/seedData";

/* 1. Astrology Consultation — Stick scholar pointing at a diamond Kundali chart */
const AstrologyStickArt = () => (
  <svg viewBox="0 0 180 128" className="w-full h-full overflow-visible" fill="none" aria-hidden="true">
    {/* Soft ambient celestial arc */}
    <ellipse cx="90" cy="112" rx="68" ry="8" fill="#E8DCC4" opacity="0.55" />
    <path d="M22 44 A68 50 0 0 1 158 44" stroke="#C3A362" strokeWidth="1" strokeDasharray="3 4" opacity="0.7" />

    {/* Floating stars */}
    <path d="M30 28 L32 32 L36 34 L32 36 L30 40 L28 36 L24 34 L28 32 Z" fill="#C3A362" className="stick-twinkle" />
    <path d="M150 22 L151.6 25.2 L154.8 26.8 L151.6 28.4 L150 31.6 L148.4 28.4 L145.2 26.8 L148.4 25.2 Z" fill="#8B4726" opacity="0.75" className="stick-twinkle stick-twinkle-delay" />

    {/* Diamond Vedic Kundali chart on easel/stand */}
    <g className="stick-float">
      <rect x="88" y="18" width="62" height="62" rx="8" fill="#FFFDF8" stroke="#8B4726" strokeWidth="1.8" />
      <rect x="93" y="23" width="52" height="52" rx="5" stroke="#C3A362" strokeWidth="1" />
      {/* Kundali diagonal houses */}
      <path d="M93 23 L145 75 M145 23 L93 75" stroke="#221C18" strokeWidth="1.1" opacity="0.55" />
      <path d="M119 23 L145 49 L119 75 L93 49 Z" stroke="#8B4726" strokeWidth="1.35" fill="#F6E9CB" fillOpacity="0.45" />
      {/* Planets inside chart */}
      <circle cx="119" cy="36" r="3" fill="#8B4726" />
      <circle cx="105" cy="49" r="2.3" fill="#C3A362" />
      <circle cx="133" cy="49" r="2.3" fill="#221C18" />
      <circle cx="119" cy="62" r="2.6" fill="#C3A362" stroke="#221C18" strokeWidth="0.9" />
      {/* Crescent moon badge top-right */}
      <path d="M148 16 C144 17 143 22 146 25 C142 25 139 21 140 17 C141 13 145 11 148 13 Z" fill="#EED9A8" stroke="#8B4726" strokeWidth="1.2" />
    </g>

    {/* Chart stand legs */}
    <path d="M104 80 L96 109 M134 80 L142 109" stroke="#221C18" strokeWidth="1.7" strokeLinecap="round" />

    {/* Friendly stick-art astrologer explaining chart */}
    <g>
      {/* Head + tilak */}
      <circle cx="51" cy="44" r="10.5" fill="#FFFDF8" stroke="#221C18" strokeWidth="1.9" />
      <path d="M51 39 V42.5" stroke="#8B4726" strokeWidth="1.8" strokeLinecap="round" />
      {/* Calm smile */}
      <circle cx="47.5" cy="44.5" r="1.1" fill="#221C18" />
      <circle cx="54.5" cy="44.5" r="1.1" fill="#221C18" />
      <path d="M48 48.2 Q51 50.6 54 48.2" stroke="#221C18" strokeWidth="1.3" strokeLinecap="round" />
      {/* Robe torso */}
      <path d="M38 92 L43 58 Q51 54 59 58 L64 92 Z" fill="#F5EBDA" stroke="#221C18" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Angavastram shawl stripe */}
      <path d="M43 59 L60 83" stroke="#8B4726" strokeWidth="3.2" strokeLinecap="round" opacity="0.85" />
      {/* Left arm holding rolled scroll */}
      <path d="M42 63 L31 74 L38 80" stroke="#221C18" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="31" y="74" width="14" height="6" rx="2.5" transform="rotate(-14 31 74)" fill="#EED9A8" stroke="#8B4726" strokeWidth="1.4" />
      {/* Right arm pointing gently to Kundali chart */}
      <path d="M59 63 L76 56 L86 50" stroke="#221C18" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="87.5" cy="49.5" r="2.2" fill="#8B4726" />
      {/* Feet / grounding */}
      <path d="M45 92 V108 H41 M57 92 V108 H61" stroke="#221C18" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

/* 2. Numerology Guidance — Stick person with glowing numbers & 3×3 Lo Shu Grid */
const NumerologyStickArt = () => (
  <svg viewBox="0 0 180 128" className="w-full h-full overflow-visible" fill="none" aria-hidden="true">
    <ellipse cx="90" cy="112" rx="68" ry="8" fill="#E8DCC4" opacity="0.55" />

    {/* Floating golden number orbs */}
    <g className="stick-float">
      <circle cx="44" cy="28" r="11" fill="#FFFDF8" stroke="#C3A362" strokeWidth="1.6" />
      <text x="44" y="32" textAnchor="middle" fill="#8B4726" fontSize="11" fontWeight="700" fontFamily="serif">1</text>
    </g>
    <g className="stick-float-slow">
      <circle cx="144" cy="30" r="11" fill="#FFFDF8" stroke="#8B4726" strokeWidth="1.6" />
      <text x="144" y="34" textAnchor="middle" fill="#221C18" fontSize="11" fontWeight="700" fontFamily="serif">9</text>
    </g>
    <g className="stick-twinkle">
      <circle cx="152" cy="70" r="8.5" fill="#F6E9CB" stroke="#C3A362" strokeWidth="1.3" />
      <text x="152" y="73.5" textAnchor="middle" fill="#8B4726" fontSize="9.5" fontWeight="700" fontFamily="serif">6</text>
    </g>

    {/* 3x3 Lo Shu Magic Grid */}
    <g className="stick-sway">
      <rect x="86" y="24" width="54" height="54" rx="7" fill="#FFFDF8" stroke="#221C18" strokeWidth="1.8" />
      <path d="M104 24 V78 M122 24 V78 M86 42 H140 M86 60 H140" stroke="#C3A362" strokeWidth="1.2" />
      {/* Balanced highlights */}
      <rect x="104.6" y="42.6" width="16.8" height="16.8" fill="#F6E9CB" opacity="0.7" />
      {[
        ["4", 95, 36], ["9", 113, 36], ["2", 131, 36],
        ["3", 95, 54], ["5", 113, 54], ["7", 131, 54],
        ["8", 95, 72], ["1", 113, 72], ["6", 131, 72]
      ].map(([n, x, y]) => (
        <text
          key={n}
          x={x}
          y={y}
          textAnchor="middle"
          fill={n === "5" ? "#8B4726" : "#221C18"}
          fontSize="10"
          fontWeight={n === "5" ? "700" : "600"}
          fontFamily="monospace"
        >
          {n}
        </text>
      ))}
    </g>

    {/* Stick-art person comparing birth date notebook & numbers */}
    <g>
      <circle cx="54" cy="52" r="10" fill="#FFFDF8" stroke="#221C18" strokeWidth="1.9" />
      <circle cx="50.8" cy="52" r="1.1" fill="#221C18" />
      <circle cx="57.2" cy="52" r="1.1" fill="#221C18" />
      <path d="M51 55.6 Q54 58 57 55.6" stroke="#221C18" strokeWidth="1.3" strokeLinecap="round" />
      {/* Body */}
      <path d="M43 92 L47 65 Q54 62 61 65 L65 92 Z" fill="#FDFBF5" stroke="#221C18" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M47 71 H61" stroke="#C3A362" strokeWidth="2.2" />
      {/* Left hand waving to number 1 */}
      <path d="M46 68 L36 56 L38 42" stroke="#221C18" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      {/* Right hand pointing at Lo Shu grid */}
      <path d="M62 68 L76 62 L85 55" stroke="#221C18" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      {/* Sparkle connector */}
      <path d="M66 44 Q74 36 83 38" stroke="#8B4726" strokeWidth="1.3" strokeDasharray="2.5 3" strokeLinecap="round" />
      {/* Legs */}
      <path d="M48 92 V108 H44 M60 92 V108 H64" stroke="#221C18" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </g>

    {/* Name card tag bottom right */}
    <g>
      <rect x="92" y="88" width="54" height="19" rx="5" fill="#F5EBDA" stroke="#8B4726" strokeWidth="1.4" />
      <path d="M99 95 H128 M99 101 H120" stroke="#221C18" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
      <circle cx="136" cy="97.5" r="4" fill="#8B4726" />
      <path d="M134.2 97.5 L135.5 98.8 L138.2 96.1" stroke="#FFFDF8" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

/* 3. Mobile Numerology Audit — Friendly stick person with phone & harmony digits */
const MobileNumerologyStickArt = () => (
  <svg viewBox="0 0 180 128" className="w-full h-full overflow-visible" fill="none" aria-hidden="true">
    <ellipse cx="90" cy="112" rx="68" ry="8" fill="#E8DCC4" opacity="0.55" />

    {/* Signal / harmony waves */}
    <path d="M126 30 Q140 42 140 58 Q140 74 126 86" stroke="#C3A362" strokeWidth="1.6" strokeLinecap="round" className="stick-ripple" />
    <path d="M134 22 Q153 38 153 58 Q153 78 134 94" stroke="#8B4726" strokeWidth="1.2" strokeDasharray="3 4" strokeLinecap="round" opacity="0.65" className="stick-ripple stick-ripple-delay" />

    {/* Floating smartphone card */}
    <g className="stick-float">
      <rect x="86" y="18" width="44" height="78" rx="9" fill="#221C18" stroke="#221C18" strokeWidth="1.6" />
      <rect x="90" y="25" width="36" height="62" rx="5" fill="#FFFDF8" />
      <rect x="102" y="20.5" width="12" height="2.4" rx="1.2" fill="#C3A362" />
      {/* Mini digit pills inside phone */}
      <text x="108" y="42" textAnchor="middle" fill="#8B4726" fontSize="9.5" fontWeight="700" fontFamily="monospace">98 · 63</text>
      <path d="M96 49 H120" stroke="#E5D7BE" strokeWidth="1.2" />
      {/* Harmonic bars */}
      <rect x="97" y="56" width="5" height="16" rx="1.5" fill="#EED9A8" stroke="#8B4726" strokeWidth="0.8" />
      <rect x="105.5" y="52" width="5" height="20" rx="1.5" fill="#C3A362" />
      <rect x="114" y="48" width="5" height="24" rx="1.5" fill="#8B4726" />
      {/* Check badge */}
      <circle cx="108" cy="79" r="5" fill="#5A8759" />
      <path d="M105.5 79 L107.2 80.7 L110.8 77.2" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>

    {/* Stick-art customer checking mobile harmony */}
    <g>
      <circle cx="54" cy="48" r="10.2" fill="#FFFDF8" stroke="#221C18" strokeWidth="1.9" />
      <circle cx="51" cy="48" r="1.1" fill="#221C18" />
      <circle cx="57" cy="48" r="1.1" fill="#221C18" />
      <path d="M51 51.8 Q54 54.4 57 51.8" stroke="#221C18" strokeWidth="1.3" strokeLinecap="round" />
      {/* Torso */}
      <path d="M43 92 L47 62 Q54 59 61 62 L65 92 Z" fill="#F5EBDA" stroke="#221C18" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Arms reaching toward phone */}
      <path d="M46 66 L36 74 L42 82" stroke="#221C18" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M61 65 L75 61 L85 62" stroke="#221C18" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      {/* Legs */}
      <path d="M48 92 V108 H44 M60 92 V108 H64" stroke="#221C18" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </g>

    {/* Tiny spark accents */}
    <path d="M30 34 L31.6 37.2 L34.8 38.8 L31.6 40.4 L30 43.6 L28.4 40.4 L25.2 38.8 L28.4 37.2 Z" fill="#C3A362" className="stick-twinkle" />
    <text x="148" y="34" fill="#8B4726" fontSize="11" fontWeight="700" fontFamily="monospace">5</text>
    <text x="155" y="88" fill="#C3A362" fontSize="11" fontWeight="700" fontFamily="monospace">6</text>
  </svg>
);

/* 4. Vastu Solutions — Home floorplan + compass + person balancing space */
const VastuStickArt = () => (
  <svg viewBox="0 0 180 128" className="w-full h-full overflow-visible" fill="none" aria-hidden="true">
    <ellipse cx="90" cy="112" rx="70" ry="8" fill="#E8DCC4" opacity="0.55" />

    {/* Compass rose top-left */}
    <g className="stick-sway">
      <circle cx="38" cy="30" r="15" fill="#FFFDF8" stroke="#C3A362" strokeWidth="1.5" />
      <path d="M38 18 L41 30 L38 42 L35 30 Z" fill="#8B4726" opacity="0.9" />
      <path d="M26 30 L38 27 L50 30 L38 33 Z" fill="#EED9A8" stroke="#221C18" strokeWidth="0.8" />
      <text x="38" y="13" textAnchor="middle" fill="#8B4726" fontSize="7.5" fontWeight="700" fontFamily="sans-serif">N</text>
    </g>

    {/* Clean architectural house + inner Vastu zone grid */}
    <g className="stick-float-slow">
      {/* Roof */}
      <path d="M72 47 L116 19 L160 47" fill="#F5EBDA" stroke="#8B4726" strokeWidth="2" strokeLinejoin="round" />
      {/* Walls */}
      <rect x="80" y="47" width="72" height="58" rx="4" fill="#FFFDF8" stroke="#221C18" strokeWidth="1.8" />
      {/* 3x3 Vastu mandala lines */}
      <path d="M104 47 V105 M128 47 V105 M80 66 H152 M80 86 H152" stroke="#C3A362" strokeWidth="1" strokeDasharray="2.5 2.5" />
      {/* Highlighted NE (Ishan) & Center (Brahmasthan) dots */}
      <rect x="104.5" y="66.5" width="23" height="19" fill="#F6E9CB" opacity="0.65" />
      <circle cx="116" cy="76" r="3.4" fill="#8B4726" />
      <circle cx="140" cy="56.5" r="2.8" fill="#5A8759" />
      <circle cx="92" cy="56.5" r="2.8" fill="#C3A362" />
      {/* Warm entrance door */}
      <path d="M110 105 V92 Q116 88 122 92 V105" fill="#EED9A8" stroke="#8B4726" strokeWidth="1.5" />
      <circle cx="118.5" cy="98.5" r="1.1" fill="#221C18" />
    </g>

    {/* Stick-art homeowner/advisor with glowing diya for harmony */}
    <g>
      <circle cx="48" cy="58" r="9.8" fill="#FFFDF8" stroke="#221C18" strokeWidth="1.9" />
      <circle cx="45" cy="58" r="1" fill="#221C18" />
      <circle cx="51" cy="58" r="1" fill="#221C18" />
      <path d="M45 61.5 Q48 63.8 51 61.5" stroke="#221C18" strokeWidth="1.25" strokeLinecap="round" />
      <path d="M38 92 L41.5 70 Q48 67 54.5 70 L58 92 Z" fill="#FDFBF5" stroke="#221C18" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Hand carrying small diya/compass toward house */}
      <path d="M54 74 L67 74 L74 69" stroke="#221C18" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M69 68 Q73 72 77 68" stroke="#8B4726" strokeWidth="1.7" fill="#EED9A8" />
      <path d="M73 61 C75.5 64 75 67 73 68 C71 67 70.5 64 73 61 Z" fill="#C3A362" className="stick-flame" />
      {/* Left arm */}
      <path d="M41 74 L32 82" stroke="#221C18" strokeWidth="1.8" strokeLinecap="round" />
      {/* Feet */}
      <path d="M43 92 V108 H39 M53 92 V108 H57" stroke="#221C18" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </g>

    <path d="M161 24 L162.5 27 L165.5 28.5 L162.5 30 L161 33 L159.5 30 L156.5 28.5 L159.5 27 Z" fill="#C3A362" className="stick-twinkle" />
  </svg>
);

const CONSULTATION_ART_MAP = {
  Astrology: {
    index: "01",
    shortLabel: "Birth Chart & Timing",
    summary: "Understand your Kundali, current planetary periods, and right timing for life decisions.",
    focusPoints: ["Career", "Marriage", "Dasha"],
    Art: AstrologyStickArt
  },
  Numerology: {
    index: "02",
    shortLabel: "Numbers & Name Balance",
    summary: "Check your birth number, destiny number, name vibration, and Lo Shu Grid balance.",
    focusPoints: ["Mulank", "Name", "Colors"],
    Art: NumerologyStickArt
  },
  "Mobile Numerology": {
    index: "03",
    shortLabel: "Phone Number Harmony",
    summary: "See if your mobile number digits match your birth chart and profession goals.",
    focusPoints: ["Digit Audit", "3 Options", "Quick Call"],
    Art: MobileNumerologyStickArt
  },
  Vastu: {
    index: "04",
    shortLabel: "Home & Office Energy",
    summary: "Simple direction-based layout guidance for peace, focus, and balanced spaces.",
    focusPoints: ["Home", "Office", "No Demolition"],
    Art: VastuStickArt
  }
};

/* Full 4-type interactive visual showcase for the unified Consultation Services page */
const ConsultationTypesShowcase = ({ services, activeService, onSelectService, onOpenTools }) => {
  return (
    <section
      aria-label="Types of Consultation Services"
      className="relative overflow-hidden rounded-[22px] bg-gradient-to-b from-[#FDFBF5] via-[#FAF4E8] to-[#FDFBF5] border border-[#E6DAC4] px-4 sm:px-7 lg:px-9 py-8 sm:py-11"
    >
      {/* Matching subtle royal corner mandalas */}
      <CornerMandala className="absolute -top-6 -left-6 w-20 h-20 sm:w-28 sm:h-28 text-[#C59A45]/45 pointer-events-none" />
      <CornerMandala className="absolute -top-6 -right-6 w-20 h-20 sm:w-28 sm:h-28 text-[#C59A45]/45 -scale-x-100 pointer-events-none" />
      <CornerMandala className="absolute -bottom-6 -left-6 w-20 h-20 sm:w-28 sm:h-28 text-[#C59A45]/35 -scale-y-100 pointer-events-none" />
      <CornerMandala className="absolute -bottom-6 -right-6 w-20 h-20 sm:w-28 sm:h-28 text-[#C59A45]/35 -scale-x-100 -scale-y-100 pointer-events-none" />
      <StarSparkle className="hidden sm:block absolute top-8 left-1/4 w-3.5 h-3.5 text-[#C59A45]/55 pointer-events-none" />
      <StarSparkle className="hidden sm:block absolute top-10 right-1/4 w-3 h-3 text-[#8B4726]/40 pointer-events-none" />

      <div className="relative z-10 flex flex-col gap-7 sm:gap-9">
        {/* Centered Header */}
        <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-2">
          <span className="font-label text-[10.5px] sm:text-[11px] uppercase tracking-[0.18em] text-[#8B4726] font-semibold">
            Our Consultation Services
          </span>
          <h2 className="font-headline text-[28px] sm:text-[38px] leading-[1.14] font-normal text-[#221C18]">
            Choose Your Guidance <em className="italic text-[#8B4726]">Type</em>
          </h2>
          <div className="flex items-center justify-center gap-3 my-1 w-48" aria-hidden="true">
            <span className="flex-1 h-px bg-gradient-to-r from-transparent to-[#C3A362]" />
            <StarSparkle className="w-3 h-3 text-[#C3A362]" />
            <span className="flex-1 h-px bg-gradient-to-l from-transparent to-[#C3A362]" />
          </div>
          <p className="font-body text-[13.5px] sm:text-[14.5px] text-[#5B524A] leading-relaxed">
            Simple, personal guidance across Astrology, Numerology, Mobile Numbers, and Vastu — pick what fits your question.
          </p>
        </div>

        {/* 4 Illustrated Type Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {services.map((svc) => {
            const meta = CONSULTATION_ART_MAP[svc.id] || CONSULTATION_ART_MAP.Astrology;
            const ArtComponent = meta.Art;
            const isSelected = svc.id === activeService;
            return (
              <article
                key={svc.id}
                onClick={() => onSelectService(svc.id)}
                className={`group relative rounded-[18px] p-4 sm:p-5 flex flex-col items-center text-center gap-3 transition-all duration-200 cursor-pointer border ${
                  isSelected
                    ? "bg-white border-[#8B4726] shadow-[0_18px_38px_-18px_rgba(139,71,38,0.4)] ring-1 ring-[#C3A362]/60 -translate-y-0.5"
                    : "bg-white/90 border-[#E7DCC9] hover:border-[#C3A362] hover:bg-white hover:-translate-y-0.5 shadow-[0_8px_24px_-16px_rgba(34,28,24,0.16)]"
                }`}
              >
                {/* Minimal Type Label */}
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8B4726] font-semibold">
                  Type {meta.index} · {svc.durationMinutes} min
                </span>

                {/* 2D Stick-Art Stage */}
                <div className="w-full max-w-[200px] h-[126px] mx-auto rounded-[14px] bg-gradient-to-b from-[#FDFBF5] to-[#F4EBDA]/75 border border-[#EFE5D2] p-2 flex items-center justify-center overflow-hidden">
                  <ArtComponent />
                </div>

                {/* Short, plain title & 1-line explanation */}
                <div className="flex flex-col gap-1 flex-1">
                  <h3 className="font-headline text-[19px] leading-snug text-[#221C18] font-medium">
                    {svc.id === "Mobile Numerology" ? "Mobile Numerology" : `${svc.id} Guidance`}
                  </h3>
                  <span className="font-label text-[10.5px] uppercase tracking-[0.08em] text-[#8B4726]">
                    {meta.shortLabel}
                  </span>
                  <p className="font-body text-[12.5px] text-[#5B524A] leading-relaxed mt-1">
                    {meta.summary}
                  </p>
                </div>

                {/* Simple 3-word scannable focus line */}
                <p className="font-label text-[10.5px] text-[#7A7168] tracking-[0.04em] border-t border-[#F0E8DA] pt-2.5 w-full">
                  {meta.focusPoints.join("  ·  ")}
                </p>

                {/* Price + Centered Button */}
                <div className="w-full flex flex-col items-center gap-2.5 pt-0.5">
                  <span className="font-mono text-[15px] font-bold text-[#221C18] tabular-nums">
                    {formatINR(svc.price)}
                    <span className="font-body text-[11px] font-normal text-[#7A7168] ml-1">
                      · {svc.modes.join(" / ")}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectService(svc.id);
                    }}
                    className={`w-full max-w-[190px] mx-auto rounded-full px-4 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.07em] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#8B4726] text-white"
                        : "bg-[#221C18] text-white group-hover:bg-[#8B4726]"
                    }`}
                  >
                    <span>{isSelected ? "Selected · Book" : "Select & Book"}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[#8B4726] text-white flex items-center justify-center"
                  >
                    <Check className="w-3 h-3" strokeWidth={2.5} />
                  </span>
                )}
              </article>
            );
          })}
        </div>

        {/* Centered quick links to Free Tools */}
        {onOpenTools && (
          <div className="flex flex-col items-center gap-2.5 pt-1">
            <span className="font-label text-[10.5px] uppercase tracking-[0.14em] text-[#7A7168]">
              Try Free Self-Check Tools First
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenTools("kundali")}
                className="rounded-full border border-[#D8CBB3] bg-white hover:border-[#8B4726] hover:text-[#8B4726] text-[#221C18] px-4 py-2 font-label text-[11.5px] font-medium transition-colors cursor-pointer"
              >
                Free Kundali Maker
              </button>
              <button
                type="button"
                onClick={() => onOpenTools("numerology")}
                className="rounded-full border border-[#D8CBB3] bg-white hover:border-[#8B4726] hover:text-[#8B4726] text-[#221C18] px-4 py-2 font-label text-[11.5px] font-medium transition-colors cursor-pointer"
              >
                Numerology &amp; Mulank Calculator
              </button>
              <button
                type="button"
                onClick={() => onOpenTools("vastu")}
                className="rounded-full border border-[#D8CBB3] bg-white hover:border-[#8B4726] hover:text-[#8B4726] text-[#221C18] px-4 py-2 font-label text-[11.5px] font-medium transition-colors cursor-pointer"
              >
                Vastu Direction Guide
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

/* Compact 3-type strip for NumerologyVastuPage visitors */
const ConsultationMiniStrip = ({ onPick }) => {
  const items = [
    { id: "Astrology", title: "Astrology", hint: "Birth chart & timing", Art: AstrologyStickArt },
    { id: "Numerology", title: "Numerology", hint: "Birth & name numbers", Art: NumerologyStickArt },
    { id: "Vastu", title: "Vastu", hint: "Home & office harmony", Art: VastuStickArt }
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
      {items.map(({ id, title, hint, Art }) => (
        <button
          key={id}
          type="button"
          onClick={() => onPick(id)}
          className="group rounded-[16px] bg-white border border-[#E7DCC9] hover:border-[#8B4726] p-4 flex flex-col items-center text-center gap-2 transition-all hover:-translate-y-0.5 cursor-pointer"
        >
          <div className="w-full max-w-[165px] h-[104px] rounded-[12px] bg-[#FDFBF5] border border-[#F0E8DA] p-1.5 flex items-center justify-center overflow-hidden">
            <Art />
          </div>
          <span className="font-headline text-[18px] text-[#221C18] group-hover:text-[#8B4726] transition-colors">
            {title}
          </span>
          <span className="font-body text-[12px] text-[#625B54]">{hint}</span>
        </button>
      ))}
    </div>
  );
};

export {
  AstrologyStickArt,
  NumerologyStickArt,
  MobileNumerologyStickArt,
  VastuStickArt,
  ConsultationTypesShowcase,
  ConsultationMiniStrip
};
