import { useMemo, useState } from "react";
const ZODIAC_SIGNS = [
  { num: 1, en: "Mesha (Aries)", hi: "मेष", ta: "மேஷம்", symbol: "♈", lord: "Mars", element: "Fire", color: "#F59E0B" },
  { num: 2, en: "Vrishabha (Taurus)", hi: "वृषभ", ta: "ரிஷபம்", symbol: "♉", lord: "Venus", element: "Earth", color: "#10B981" },
  { num: 3, en: "Mithuna (Gemini)", hi: "मिथुन", ta: "மிதுனம்", symbol: "♊", lord: "Mercury", element: "Air", color: "#38BDF8" },
  { num: 4, en: "Karka (Cancer)", hi: "कर्क", ta: "கடகம்", symbol: "♋", lord: "Moon", element: "Water", color: "#818CF8" },
  { num: 5, en: "Simha (Leo)", hi: "सिंह", ta: "சிம்மம்", symbol: "♌", lord: "Sun", element: "Fire", color: "#FB923C" },
  { num: 6, en: "Kanya (Virgo)", hi: "कन्या", ta: "கன்னி", symbol: "♍", lord: "Mercury", element: "Earth", color: "#34D399" },
  { num: 7, en: "Tula (Libra)", hi: "तुला", ta: "துலாம்", symbol: "♎", lord: "Venus", element: "Air", color: "#60A5FA" },
  { num: 8, en: "Vrishchika (Scorpio)", hi: "वृश्चिक", ta: "விருச்சிகம்", symbol: "♏", lord: "Mars", element: "Water", color: "#A78BFA" },
  { num: 9, en: "Dhanu (Sagittarius)", hi: "धनु", ta: "தனுசு", symbol: "♐", lord: "Jupiter", element: "Fire", color: "#FBBF24" },
  { num: 10, en: "Makara (Capricorn)", hi: "मकर", ta: "மகரம்", symbol: "♑", lord: "Saturn", element: "Earth", color: "#2DD4BF" },
  { num: 11, en: "Kumbha (Aquarius)", hi: "कुंभ", ta: "கும்பம்", symbol: "♒", lord: "Saturn", element: "Air", color: "#38BDF8" },
  { num: 12, en: "Meena (Pisces)", hi: "मीन", ta: "மீனம்", symbol: "♓", lord: "Jupiter", element: "Water", color: "#C084FC" }
];
const HoroscopeWheel3D = ({
  highlightLagnaIndex,
  highlightMoonIndex,
  planets = [],
  compact = false,
  onActionClick,
  actionLabel
}) => {
  const [selectedIndex, setSelectedIndex] = useState(
    highlightLagnaIndex !== void 0 ? highlightLagnaIndex : 0
  );
  const [paused, setPaused] = useState(false);
  const activeSign = ZODIAC_SIGNS[selectedIndex] || ZODIAC_SIGNS[0];
  const planetsBySign = useMemo(() => {
    const map = {};
    for (const p of planets) {
      if (!map[p.rashiIndex]) map[p.rashiIndex] = [];
      map[p.rashiIndex].push(p.code);
    }
    return map;
  }, [planets]);
  const size = compact ? 310 : 380;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.46;
  const innerR = size * 0.3;
  const midR = (outerR + innerR) / 2;
  return <div className="flex flex-col items-center gap-4 w-full select-none">
      {
    /* 3D Perspective Stage */
  }
      <div
    className="relative flex items-center justify-center w-full"
    style={{ perspective: "1000px" }}
    onMouseEnter={() => setPaused(true)}
    onMouseLeave={() => setPaused(false)}
  >
        <div
    className="relative transition-transform duration-700"
    style={{
      width: size,
      height: size,
      transformStyle: "preserve-3d",
      transform: "rotateX(22deg) rotateZ(-4deg)"
    }}
  >
          {
    /* Ambient back glow halo */
  }
          <div
    className="absolute inset-4 rounded-full pointer-events-none"
    style={{
      background: "radial-gradient(circle, rgba(255,214,107,0.22) 0%, rgba(0,201,216,0.12) 48%, rgba(8,13,32,0) 74%)",
      transform: "translateZ(-28px)"
    }}
  />

          {
    /* Tilted Outer Brass Ring */
  }
          <div
    className={`absolute inset-0 rounded-full border border-solar-gold/40 pointer-events-none ${paused ? "" : "animate-[horoscopeSpinRev_48s_linear_infinite]"}`}
    style={{
      boxShadow: "0 0 40px -10px rgba(255,214,107,0.35), inset 0 0 28px rgba(0,201,216,0.16)",
      transform: "translateZ(-10px)"
    }}
  />

          {
    /* Main Rotating 3D SVG Rashi Wheel */
  }
          <svg
    viewBox={`0 0 ${size} ${size}`}
    className={`w-full h-full drop-shadow-[0_24px_38px_rgba(0,0,0,0.55)] ${paused ? "" : "animate-[horoscopeSpin_64s_linear_infinite]"}`}
    role="img"
    aria-label="Animated 3D Vedic Horoscope Rashi Wheel"
  >
            <defs>
              <radialGradient id="wheelCoreGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1E294E" />
                <stop offset="70%" stopColor="#0D1430" />
                <stop offset="100%" stopColor="#050816" />
              </radialGradient>
              <linearGradient id="goldRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFE599" />
                <stop offset="50%" stopColor="#D8B45B" />
                <stop offset="100%" stopColor="#8F6B22" />
              </linearGradient>
            </defs>

            {
    /* Base disc */
  }
            <circle cx={cx} cy={cy} r={outerR} fill="url(#wheelCoreGrad)" stroke="url(#goldRimGrad)" strokeWidth="2.5" />
            <circle cx={cx} cy={cy} r={outerR - 6} fill="none" stroke="rgba(255,214,107,0.35)" strokeWidth="1" strokeDasharray="3 5" />
            <circle cx={cx} cy={cy} r={innerR} fill="rgba(4,8,24,0.86)" stroke="url(#goldRimGrad)" strokeWidth="1.8" />
            <circle cx={cx} cy={cy} r={innerR * 0.56} fill="rgba(16,24,54,0.9)" stroke="rgba(0,201,216,0.45)" strokeWidth="1.2" />

            {
    /* 12 Rashi Wedges */
  }
            {ZODIAC_SIGNS.map((sign, i) => {
    const startDeg = i * 30 - 90;
    const endDeg = startDeg + 30;
    const midDeg = startDeg + 15;
    const rad = (deg) => deg * Math.PI / 180;
    const x1o = cx + outerR * Math.cos(rad(startDeg));
    const y1o = cy + outerR * Math.sin(rad(startDeg));
    const x2o = cx + outerR * Math.cos(rad(endDeg));
    const y2o = cy + outerR * Math.sin(rad(endDeg));
    const x1i = cx + innerR * Math.cos(rad(startDeg));
    const y1i = cy + innerR * Math.sin(rad(startDeg));
    const x2i = cx + innerR * Math.cos(rad(endDeg));
    const y2i = cy + innerR * Math.sin(rad(endDeg));
    const isSelected = i === selectedIndex;
    const isLagna = i === highlightLagnaIndex;
    const isMoon = i === highlightMoonIndex;
    const pList = planetsBySign[i] || [];
    const labelX = cx + midR * Math.cos(rad(midDeg));
    const labelY = cy + midR * Math.sin(rad(midDeg));
    const planetX = cx + innerR * 0.78 * Math.cos(rad(midDeg));
    const planetY = cy + innerR * 0.78 * Math.sin(rad(midDeg));
    const pathD = [
      `M ${x1i} ${y1i}`,
      `L ${x1o} ${y1o}`,
      `A ${outerR} ${outerR} 0 0 1 ${x2o} ${y2o}`,
      `L ${x2i} ${y2i}`,
      `A ${innerR} ${innerR} 0 0 0 ${x1i} ${y1i}`,
      "Z"
    ].join(" ");
    return <g
      key={sign.num}
      onClick={() => setSelectedIndex(i)}
      className="cursor-pointer transition-opacity"
    >
                  <path
      d={pathD}
      fill={isLagna ? "rgba(0, 201, 216, 0.34)" : isMoon ? "rgba(255, 214, 107, 0.28)" : isSelected ? "rgba(255, 214, 107, 0.2)" : "rgba(255,255,255,0.02)"}
      stroke={isSelected || isLagna ? "#FFD66B" : "rgba(216,180,91,0.38)"}
      strokeWidth={isSelected || isLagna ? "1.8" : "0.9"}
    />
                  <text
      x={labelX}
      y={labelY - 5}
      textAnchor="middle"
      dominantBaseline="middle"
      fill={isSelected ? "#FFE599" : "#FFFFFF"}
      fontSize={compact ? "15" : "18"}
      fontWeight="700"
    >
                    {sign.symbol}
                  </text>
                  <text
      x={labelX}
      y={labelY + (compact ? 11 : 13)}
      textAnchor="middle"
      dominantBaseline="middle"
      fill={isSelected ? "#FFD66B" : "#CBD5E1"}
      fontSize={compact ? "8.5" : "9.5"}
      fontWeight="600"
    >
                    {sign.en.split(" ")[0]}
                  </text>
                  {pList.length > 0 && <text
      x={planetX}
      y={planetY}
      textAnchor="middle"
      dominantBaseline="middle"
      fill="#6CD5E5"
      fontSize="9"
      fontWeight="700"
    >
                      {pList.slice(0, 2).join("·")}
                    </text>}
                </g>;
  })}

            {
    /* Center Sacred Geometry Star */
  }
            <polygon
    points={`${cx},${cy - innerR * 0.42} ${cx + innerR * 0.36},${cy + innerR * 0.22} ${cx - innerR * 0.36},${cy + innerR * 0.22}`}
    fill="none"
    stroke="rgba(255,214,107,0.55)"
    strokeWidth="1.2"
  />
            <polygon
    points={`${cx},${cy + innerR * 0.42} ${cx + innerR * 0.36},${cy - innerR * 0.22} ${cx - innerR * 0.36},${cy - innerR * 0.22}`}
    fill="none"
    stroke="rgba(0,201,216,0.55)"
    strokeWidth="1.2"
  />
            <circle cx={cx} cy={cy} r="5" fill="#FFD66B" />
          </svg>
        </div>
      </div>

      {
    /* Selected Sign Readout */
  }
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-center px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 backdrop-blur-xs">
        <span className="text-lg" style={{ color: activeSign.color }} aria-hidden="true">
          {activeSign.symbol}
        </span>
        <span className="font-title text-sm text-white font-semibold">
          {activeSign.en}
        </span>
        <span className="text-white/40" aria-hidden="true">·</span>
        <span className="font-label text-xs text-solar-gold">
          Lord: {activeSign.lord}
        </span>
        <span className="text-white/40" aria-hidden="true">·</span>
        <span className="font-label text-xs text-dark-on-surface-variant">
          {activeSign.element} Sign
        </span>
        {highlightLagnaIndex === selectedIndex && <span className="font-label text-[11px] font-semibold text-aqua">• Your Lagna</span>}
        {highlightMoonIndex === selectedIndex && <span className="font-label text-[11px] font-semibold text-solar-gold">• Your Moon</span>}
        {onActionClick && actionLabel && <button
    type="button"
    onClick={onActionClick}
    className="font-label text-xs font-semibold text-solar-gold underline underline-offset-4 hover:text-white cursor-pointer ml-1"
  >
            {actionLabel}
          </button>}
      </div>
    </div>;
};
export {
  HoroscopeWheel3D
};
