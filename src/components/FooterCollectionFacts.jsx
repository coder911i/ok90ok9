import React from "react";

/* Dark-footer-ready animated 2D stick-art illustrations sharing truthful facts about real collections */

const RudrakshaFactArt = () => (
  <svg viewBox="0 0 96 76" className="w-[74px] h-[58px] shrink-0 overflow-visible" fill="none" aria-hidden="true">
    {/* Aura ring */}
    <circle cx="44" cy="36" r="24" stroke="#C3A362" strokeWidth="1" strokeDasharray="3 4" opacity="0.55" className="stick-ripple" />
    {/* Sacred Rudraksha bead mala */}
    <g className="stick-sway">
      {[
        [44, 15], [55, 18], [62, 26], [64, 36], [60, 46],
        [52, 53], [44, 55], [36, 53], [28, 46], [24, 36], [26, 26], [33, 18]
      ].map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={idx === 0 ? 4 : 3.1}
          fill={idx % 2 === 0 ? "#C3A362" : "#3A2F26"}
          stroke="#F3E6C6"
          strokeWidth="1.1"
        />
      ))}
      <path d="M44 59 L40 69 M44 59 L48 69" stroke="#C3A362" strokeWidth="1.3" strokeLinecap="round" />
    </g>
    {/* Tiny magnifying glass inspection icon */}
    <g className="stick-float">
      <circle cx="72" cy="24" r="8" fill="#221C18" stroke="#F3E6C6" strokeWidth="1.3" />
      <path d="M77.5 29.5 L84 36" stroke="#C3A362" strokeWidth="2" strokeLinecap="round" />
      <path d="M69 24 H75 M72 21 V27" stroke="#C3A362" strokeWidth="1" strokeLinecap="round" />
    </g>
  </svg>
);

const GemstoneFactArt = () => (
  <svg viewBox="0 0 96 76" className="w-[74px] h-[58px] shrink-0 overflow-visible" fill="none" aria-hidden="true">
    {/* Sparkling rays */}
    <path d="M48 8 L50 13 L55 15 L50 17 L48 22 L46 17 L41 15 L46 13 Z" fill="#F3E6C6" className="stick-twinkle" />
    <path d="M78 24 L79.5 27.5 L83 29 L79.5 30.5 L78 34 L76.5 30.5 L73 29 L76.5 27.5 Z" fill="#C3A362" className="stick-twinkle stick-twinkle-delay" />
    {/* Faceted gemstone silhouette */}
    <g className="stick-float-slow">
      <polygon
        points="31,26 65,26 76,39 48,65 20,39"
        fill="#33281F"
        stroke="#C3A362"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M20 39 H76 M31 26 L40 39 L48 65 L56 39 L65 26 M40 39 L48 26 L56 39" stroke="#F3E6C6" strokeWidth="0.95" opacity="0.72" />
    </g>
    {/* Subtle carat scale bar */}
    <path d="M20 70 H76" stroke="#C3A362" strokeWidth="1" opacity="0.5" />
    <circle cx="48" cy="70" r="2" fill="#F3E6C6" />
  </svg>
);

const CrystalBraceletFactArt = () => (
  <svg viewBox="0 0 96 76" className="w-[74px] h-[58px] shrink-0 overflow-visible" fill="none" aria-hidden="true">
    {/* Orbiting sizing ring */}
    <ellipse cx="48" cy="54" rx="34" ry="10" stroke="#C3A362" strokeWidth="1" strokeDasharray="3 4" opacity="0.55" className="stick-ripple" />
    {/* Crystal cluster rising */}
    <g className="stick-float">
      <polygon points="48,10 56,28 53,54 43,54 40,28" fill="#3A2F26" stroke="#F3E6C6" strokeWidth="1.35" strokeLinejoin="round" />
      <polygon points="32,26 39,34 42,54 31,54 27,37" fill="#2A221C" stroke="#C3A362" strokeWidth="1.25" strokeLinejoin="round" />
      <polygon points="64,24 69,36 65,54 54,54 57,33" fill="#2A221C" stroke="#C3A362" strokeWidth="1.25" strokeLinejoin="round" />
      <path d="M48 10 V54" stroke="#C3A362" strokeWidth="0.9" opacity="0.65" />
    </g>
    {/* Twinkling sparkles */}
    <circle cx="24" cy="20" r="1.8" fill="#F3E6C6" className="stick-twinkle" />
    <circle cx="74" cy="18" r="1.6" fill="#C3A362" className="stick-twinkle stick-twinkle-delay" />
  </svg>
);

const ShankhMistFactArt = () => (
  <svg viewBox="0 0 96 76" className="w-[74px] h-[58px] shrink-0 overflow-visible" fill="none" aria-hidden="true">
    {/* Rising sacred mist wisps */}
    <path d="M42 28 C38 20, 46 14, 42 7" stroke="#F3E6C6" strokeWidth="1.25" strokeLinecap="round" className="stick-wisp" />
    <path d="M56 26 C60 18, 52 12, 56 6" stroke="#C3A362" strokeWidth="1.25" strokeLinecap="round" className="stick-wisp stick-wisp-delay" />
    {/* Minimal sacred Shankh / conch contour */}
    <g className="stick-float-slow">
      <path
        d="M22 48 C24 34, 40 27, 56 32 C66 35, 75 43, 78 48 C70 55, 58 60, 43 59 C31 58, 23 54, 22 48 Z"
        fill="#33281F"
        stroke="#F3E6C6"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path d="M36 44 C42 38, 52 38, 56 45 C52 51, 44 52, 41 48" stroke="#C3A362" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="48" cy="45" r="2" fill="#F3E6C6" />
    </g>
    {/* Tiny mist dots */}
    <circle cx="70" cy="24" r="1.5" fill="#F3E6C6" className="stick-mist" />
    <circle cx="28" cy="24" r="1.5" fill="#C3A362" className="stick-mist stick-mist-delay" />
  </svg>
);

const COLLECTION_FACTS = [
  {
    id: "rudraksha",
    tag: "Rudraksha",
    title: "1–24 Mukhi Origins",
    fact: "Nepal & Java beads listed across 3–14 mm sizes with cleft details and lab inspection notes.",
    Art: RudrakshaFactArt
  },
  {
    id: "gemstones",
    tag: "Gemstones",
    title: "Honest Origin Grading",
    fact: "Jyotish Ratna catalogued with transparent carat weight, natural vs treated disclosure, and source info.",
    Art: GemstoneFactArt
  },
  {
    id: "bracelets",
    tag: "Crystals & Bracelets",
    title: "Custom Wrist Sizing",
    fact: "Pyrite, quartz & gemstone malas offered in S, M, L, XL and bespoke fit for comfortable daily wear.",
    Art: CrystalBraceletFactArt
  },
  {
    id: "puja",
    tag: "Puja, Shankh & Mist",
    title: "Altar & Aroma Craft",
    fact: "Dakshinavarti Shankh, Meru Shri Yantras, and sacred devotional mists curated without synthetic propellants.",
    Art: ShankhMistFactArt
  }
];

const FooterCollectionFacts = () => (
  <div className="border-b border-white/12 bg-[#1A1512]/80">
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-9">
      <div className="text-center mb-6">
        <span className="font-label text-[10.5px] uppercase tracking-[0.16em] text-[#C3A362] font-semibold">
          Collection Facts · Stick-Art Guide
        </span>
        <h2 className="font-headline text-[21px] sm:text-[24px] font-medium text-white mt-0.5">
          Inside Our Sacred Collections
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {COLLECTION_FACTS.map(({ id, tag, title, fact, Art }) => (
          <div
            key={id}
            className="rounded-[14px] border border-[#C3A362]/28 bg-white/[0.03] hover:bg-white/[0.055] hover:border-[#C3A362]/55 transition-colors p-4 flex items-center gap-3.5"
          >
            <div className="rounded-xl bg-[#221C18] border border-white/10 p-1 flex items-center justify-center shrink-0">
              <Art />
            </div>
            <div className="min-w-0 flex flex-col gap-0.5">
              <span className="font-label text-[9.5px] uppercase tracking-[0.14em] text-[#C3A362] font-semibold truncate">
                {tag}
              </span>
              <h3 className="font-headline text-[15px] font-semibold text-white leading-snug">
                {title}
              </h3>
              <p className="font-body text-[11.5px] text-[#CFC7BB] leading-relaxed">
                {fact}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export { FooterCollectionFacts };
