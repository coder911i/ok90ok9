import React from "react";

/* Delicate animated 2D stick-art scene visually explaining how a Vedic Janma Kundali works.
   Designed as an atmospheric background layer behind the Kundali Maker header card. */
const KundaliStickArtBg = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none select-none absolute inset-0 overflow-hidden rounded-[inherit]"
  >
    {/* Subtle warm radial veil keeping center typography crisp and legible */}
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,253,248,0.92)_0%,rgba(253,249,240,0.68)_52%,rgba(246,236,216,0.52)_100%)]" />

    {/* Left scene: Rotating zodiac wheel + friendly stick-art astrologer explaining planetary positions */}
    <svg
      viewBox="0 0 280 210"
      className="hidden sm:block absolute -left-4 md:left-1 top-1/2 -translate-y-1/2 h-[112%] w-auto opacity-[0.42] md:opacity-[0.58]"
      fill="none"
    >
      {/* Slowly rotating zodiac mandala ring */}
      <g className="stick-orbit" style={{ transformOrigin: "152px 92px" }}>
        <circle cx="152" cy="92" r="58" stroke="#C3A362" strokeWidth="1.2" strokeDasharray="4 5" />
        <circle cx="152" cy="92" r="42" stroke="#8B4726" strokeWidth="0.95" opacity="0.7" />
        {/* 12 house tick dividers */}
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const x1 = 152 + Math.cos(rad) * 42;
          const y1 = 92 + Math.sin(rad) * 42;
          const x2 = 152 + Math.cos(rad) * 58;
          const y2 = 92 + Math.sin(rad) * 58;
          return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#C3A362" strokeWidth="0.9" />;
        })}
        {/* Orbiting planet markers (Surya, Chandra, Guru) */}
        <circle cx="152" cy="34" r="5" fill="#EED9A8" stroke="#8B4726" strokeWidth="1.3" />
        <circle cx="204" cy="116" r="3.8" fill="#FFFDF8" stroke="#221C18" strokeWidth="1.2" />
        <circle cx="101" cy="122" r="4.2" fill="#8B4726" opacity="0.85" />
      </g>

      {/* Center Sun burst */}
      <circle cx="152" cy="92" r="9" fill="#F6E9CB" stroke="#8B4726" strokeWidth="1.2" />
      <circle cx="152" cy="92" r="3.2" fill="#8B4726" />

      {/* Ground oval */}
      <ellipse cx="76" cy="186" rx="46" ry="6" fill="#DFCEB0" opacity="0.55" />

      {/* Animated stick-art astrologer pointing a stylus toward the zodiac wheel */}
      <g className="stick-float-slow">
        {/* Head & tilak */}
        <circle cx="64" cy="96" r="12" fill="#FFFDF8" stroke="#221C18" strokeWidth="1.8" />
        <path d="M64 90 V94" stroke="#8B4726" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="60" cy="96.5" r="1.2" fill="#221C18" />
        <circle cx="68" cy="96.5" r="1.2" fill="#221C18" />
        <path d="M60.5 101 Q64 103.5 67.5 101" stroke="#221C18" strokeWidth="1.3" strokeLinecap="round" />
        {/* Robe */}
        <path d="M49 164 L55 114 Q64 109 73 114 L79 164 Z" fill="#F5EBDA" stroke="#221C18" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M55 116 L75 150" stroke="#8B4726" strokeWidth="3.2" strokeLinecap="round" opacity="0.7" />
        {/* Left arm holding rolled birth parchment */}
        <path d="M53 122 L38 136 L47 143" stroke="#221C18" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="37" y="135" width="16" height="7" rx="3" transform="rotate(-14 37 135)" fill="#EED9A8" stroke="#8B4726" strokeWidth="1.3" />
        {/* Right arm raised pointing stylus at rotating chart */}
        <path d="M74 120 L98 110 L114 98" stroke="#221C18" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="116" cy="96.5" r="2.4" fill="#8B4726" />
        {/* Feet */}
        <path d="M57 164 V183 H52 M71 164 V183 H76" stroke="#221C18" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Subtle twinkling stars */}
      <path d="M34 52 L36 57 L41 59 L36 61 L34 66 L32 61 L27 59 L32 57 Z" fill="#C3A362" className="stick-twinkle" />
      <path d="M98 30 L99.8 33.8 L103.6 35.6 L99.8 37.4 L98 41.2 L96.2 37.4 L92.4 35.6 L96.2 33.8 Z" fill="#8B4726" className="stick-twinkle stick-twinkle-delay" />
      {/* Tiny dotted explanation label arc */}
      <path d="M122 152 Q145 162 170 152" stroke="#8B4726" strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
    </svg>

    {/* Right scene: Animated North Indian Lagna Diamond Chart + curious stick-art seeker */}
    <svg
      viewBox="0 0 280 210"
      className="hidden sm:block absolute -right-4 md:right-1 top-1/2 -translate-y-1/2 h-[112%] w-auto opacity-[0.42] md:opacity-[0.58]"
      fill="none"
    >
      {/* Floating North Indian Diamond Kundali Chart */}
      <g className="stick-float">
        <rect x="64" y="34" width="108" height="108" rx="10" fill="#FFFDF8" stroke="#8B4726" strokeWidth="1.8" />
        <rect x="72" y="42" width="92" height="92" rx="6" stroke="#C3A362" strokeWidth="1.1" />
        {/* 12-house diagonals */}
        <path d="M72 42 L164 134 M164 42 L72 134" stroke="#221C18" strokeWidth="1.1" opacity="0.5" />
        {/* Central diamond */}
        <path d="M118 42 L164 88 L118 134 L72 88 Z" stroke="#8B4726" strokeWidth="1.4" fill="#F6E9CB" fillOpacity="0.4" />
        {/* Lagna (1st House) gentle breathing dot */}
        <circle cx="118" cy="61" r="4.5" fill="#8B4726" className="stick-twinkle" />
        {/* House markers */}
        <text x="118" y="84" textAnchor="middle" fill="#8B4726" fontSize="8" fontWeight="700" fontFamily="serif">LAGNA</text>
        <text x="118" y="114" textAnchor="middle" fill="#221C18" fontSize="8" fontWeight="600" fontFamily="serif">VII</text>
        <text x="91" y="91" textAnchor="middle" fill="#221C18" fontSize="8" fontWeight="600" fontFamily="serif">IV</text>
        <text x="145" y="91" textAnchor="middle" fill="#221C18" fontSize="8" fontWeight="600" fontFamily="serif">X</text>
        {/* Subtle planet dots inside houses */}
        <circle cx="94" cy="54" r="2.8" fill="#C3A362" />
        <circle cx="144" cy="55" r="2.8" fill="#221C18" opacity="0.7" />
        <circle cx="93" cy="122" r="2.6" fill="#8B4726" opacity="0.75" />
        <circle cx="143" cy="122" r="2.8" fill="#C3A362" />
      </g>

      {/* Crescent Moon floating above chart */}
      <g className="stick-sway">
        <path d="M62 24 C56 26 54 33 59 38 C53 38 48 33 49 26 C50 20 57 17 62 20 Z" fill="#EED9A8" stroke="#8B4726" strokeWidth="1.2" />
      </g>

      {/* Constellation dotted links */}
      <path d="M32 62 L46 46 L60 58" stroke="#C3A362" strokeWidth="1" strokeDasharray="2.5 3" opacity="0.7" />
      <circle cx="32" cy="62" r="2.2" fill="#C3A362" className="stick-twinkle" />
      <circle cx="46" cy="46" r="2.5" fill="#8B4726" className="stick-twinkle stick-twinkle-delay" />

      {/* Ground oval */}
      <ellipse cx="212" cy="186" rx="40" ry="6" fill="#DFCEB0" opacity="0.55" />

      {/* Friendly stick-art seeker reading the Kundali chart */}
      <g className="stick-float-slow">
        <circle cx="212" cy="100" r="11.5" fill="#FFFDF8" stroke="#221C18" strokeWidth="1.8" />
        <circle cx="208" cy="100" r="1.1" fill="#221C18" />
        <circle cx="216" cy="100" r="1.1" fill="#221C18" />
        <path d="M208.5 104.5 Q212 107 215.5 104.5" stroke="#221C18" strokeWidth="1.3" strokeLinecap="round" />
        {/* Kurta / robe */}
        <path d="M198 164 L203 117 Q212 112 221 117 L226 164 Z" fill="#FDFBF5" stroke="#221C18" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M202.5 124 H221.5" stroke="#C3A362" strokeWidth="2.4" />
        {/* Hand raised looking at chart houses */}
        <path d="M202 124 L183 110 L172 96" stroke="#221C18" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        {/* Right arm holding small magnifying lens/pen */}
        <path d="M222 124 L236 138 L229 147" stroke="#221C18" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="227" cy="150" r="4.5" fill="#F6E9CB" stroke="#8B4726" strokeWidth="1.3" />
        {/* Feet */}
        <path d="M205 164 V183 H200 M219 164 V183 H224" stroke="#221C18" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Sparkles */}
      <path d="M244 48 L245.8 52 L249.8 53.8 L245.8 55.6 L244 59.6 L242.2 55.6 L238.2 53.8 L242.2 52 Z" fill="#C3A362" className="stick-twinkle" />
      <path d="M188 158 L189.4 161 L192.4 162.4 L189.4 163.8 L188 166.8 L186.6 163.8 L183.6 162.4 L186.6 161 Z" fill="#8B4726" className="stick-twinkle stick-twinkle-delay" />
    </svg>

    {/* Subtle compact mobile background diamond chart watermark */}
    <svg
      viewBox="0 0 120 120"
      className="sm:hidden absolute right-[-18px] top-1/2 -translate-y-1/2 w-[112px] h-[112px] opacity-20 stick-orbit"
      fill="none"
    >
      <circle cx="60" cy="60" r="50" stroke="#C3A362" strokeWidth="1.2" strokeDasharray="3 4" />
      <rect x="28" y="28" width="64" height="64" stroke="#8B4726" strokeWidth="1.2" />
      <path d="M28 28 L92 92 M92 28 L28 92" stroke="#8B4726" strokeWidth="0.9" />
      <path d="M60 28 L92 60 L60 92 L28 60 Z" stroke="#C3A362" strokeWidth="1.1" />
    </svg>
  </div>
);

export { KundaliStickArtBg };
