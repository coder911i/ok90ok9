import React, { useRef, useState } from "react";

const GoogleGLogo = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M21.805 10.023H12.2v3.955h5.524c-.238 1.28-1.434 3.753-5.524 3.753-3.326 0-6.038-2.753-6.038-6.15s2.712-6.15 6.038-6.15c1.894 0 3.162.807 3.887 1.503l2.648-2.553C17.04 2.796 14.84 1.85 12.2 1.85 6.814 1.85 2.45 6.214 2.45 11.6s4.364 9.75 9.75 9.75c5.63 0 9.365-3.958 9.365-9.528 0-.64-.07-1.128-.16-1.799z"
      fill="#4285F4"
    />
    <path
      d="M3.53 7.115l3.246 2.38C7.656 7.31 9.75 5.43 12.2 5.43c1.894 0 3.162.807 3.887 1.503l2.648-2.553C17.04 2.796 14.84 1.85 12.2 1.85c-3.748 0-6.993 2.13-8.67 5.265z"
      fill="#EA4335"
    />
    <path
      d="M12.2 21.35c2.586 0 4.756-.853 6.342-2.317l-2.928-2.404c-.813.567-1.86.95-3.414.95-2.61 0-4.826-1.762-5.616-4.132l-3.22 2.482C5.03 19.146 8.35 21.35 12.2 21.35z"
      fill="#34A853"
    />
    <path
      d="M21.805 10.023H12.2v3.955h5.524c-.266 1.432-1.116 2.64-2.586 3.45l2.928 2.404c1.712-1.577 3.499-3.904 3.499-8.01 0-.64-.07-1.128-.16-1.799z"
      fill="#FBBC05"
    />
  </svg>
);

/**
 * True multi-plane CSS-3D story diorama:
 * A friendly AstroLogical Solutions person handing a sacred wrapped product box
 * to a smiling customer, flanked by two floating 3D Google & AstroLogical logo coins.
 * Deep cast shadow + stacked extrusion plates give genuine physical 3D tilt depth.
 */
const StickArt3DScene = ({
  compact = false,
  className = ""
}) => {
  const stageRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handlePointerMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -ny * 22, y: nx * 26 });
  };

  const resetTilt = () => {
    setHovered(false);
    setTilt({ x: 0, y: 0 });
  };

  const sizeClass = compact
    ? "w-[288px] h-[182px]"
    : "w-[300px] h-[210px] sm:w-[330px] sm:h-[230px]";

  return (
    <div
      ref={stageRef}
      onPointerEnter={() => setHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      aria-hidden="true"
      className={`stick-3d-viewport relative flex items-center justify-center select-none ${sizeClass} mx-auto ${className}`}
      style={{ perspective: "780px" }}
    >
      {/* Floating ground shadow underneath the 3D card */}
      <div
        className="pointer-events-none absolute bottom-1 w-[78%] h-5 rounded-full bg-[#22140A]/28 blur-[12px]"
        style={{ transform: "rotateX(75deg)" }}
      />

      <div
        className={`stick-3d-stack relative w-full h-full flex items-center justify-center ${hovered ? "" : "stick-3d-ambient"}`}
        style={{
          transformStyle: "preserve-3d",
          transform: hovered
            ? `rotateX(${tilt.x.toFixed(1)}deg) rotateY(${tilt.y.toFixed(1)}deg)`
            : undefined
        }}
      >
        {/* Physical 3D Extrusion Slab — Back Bronze Layer (Z: -16px) */}
        <div
          className="pointer-events-none absolute w-[248px] h-[142px] sm:w-[266px] sm:h-[152px] rounded-[20px] bg-[#6E3B1D] opacity-95"
          style={{ transform: "translateZ(-16px) translateY(5px)" }}
        />

        {/* Physical 3D Extrusion Slab — Mid Antique Gold Layer (Z: -8px) */}
        <div
          className="pointer-events-none absolute w-[248px] h-[142px] sm:w-[266px] sm:h-[152px] rounded-[20px] bg-[#B89242]"
          style={{ transform: "translateZ(-8px) translateY(2.5px)" }}
        />

        {/* Front 3D Stage Card (Z: 12px) — Person Handing Product Stick-Art Story */}
        <div
          className="relative w-[248px] h-[142px] sm:w-[266px] sm:h-[152px] rounded-[20px] border-[1.8px] border-[#C3A362] bg-[linear-gradient(175deg,#FFFDF9_0%,#FAF0DE_65%,#F0DEC0_100%)] shadow-[0_18px_30px_-10px_rgba(24,14,8,0.34)] flex items-center justify-center overflow-visible"
          style={{ transform: "translateZ(12px)", transformStyle: "preserve-3d" }}
        >
          {/* Inner hairline gold border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[5px] rounded-[15px] border border-[#C3A362]/45"
          />

          {/* Story Stick-Art SVG: Friendly studio artisan handing a sacred product box to customer */}
          <svg
            viewBox="0 0 260 144"
            fill="none"
            className="relative z-10 w-[96%] h-[96%] overflow-visible"
          >
            {/* Floor ground line */}
            <path d="M22 126 H238" stroke="#8B4726" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M44 131 H216" stroke="#C3A362" strokeWidth="1" strokeDasharray="3 4" strokeLinecap="round" />

            {/* Soft spotlight glow behind the product handoff */}
            <ellipse cx="130" cy="82" rx="34" ry="28" fill="#EED9A8" opacity="0.48" />

            {/* LEFT PERSON — AstroLogical Studio Artisan handing the product */}
            <g className="stick-float" style={{ animationDelay: "0.2s" }}>
              {/* Head */}
              <circle cx="72" cy="46" r="14" fill="#FFFDF8" stroke="#221C18" strokeWidth="2.1" />
              {/* Subtle neat hair crown */}
              <path d="M58.5 43 C61 32, 82 32, 85.5 43 C80 39, 64 39, 58.5 43 Z" fill="#221C18" />
              {/* Warm tiny tilak dot */}
              <circle cx="72" cy="41.5" r="1.4" fill="#8B4726" />
              {/* Friendly eyes & smile */}
              <circle cx="67.5" cy="47" r="1.3" fill="#221C18" />
              <circle cx="76.5" cy="47" r="1.3" fill="#221C18" />
              <path d="M68 52 C70.5 54.5, 73.5 54.5, 76 52" stroke="#8B4726" strokeWidth="1.4" strokeLinecap="round" />

              {/* Body / Traditional Kurta */}
              <path
                d="M55 103 L60 66 C61 61, 83 61, 84 66 L89 103 Z"
                fill="#8B4726"
                stroke="#221C18"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Kurta neck placket */}
              <path d="M72 62 V79" stroke="#F6E2B8" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M57.5 96 H86.5" stroke="#EED9A8" strokeWidth="1.4" />
              {/* Legs */}
              <path d="M65 103 V124 M79 103 V124" stroke="#221C18" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M65 124 H71 M79 124 H85" stroke="#221C18" strokeWidth="2.4" strokeLinecap="round" />

              {/* Extended arm handing over the box */}
              <path
                d="M83 72 C95 74, 103 77, 110 78"
                stroke="#221C18"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle cx="111.5" cy="78" r="3.4" fill="#FFFDF8" stroke="#221C18" strokeWidth="1.7" />
            </g>

            {/* RIGHT PERSON — Happy Customer receiving the product */}
            <g className="stick-float" style={{ animationDelay: "0.7s" }}>
              {/* Head */}
              <circle cx="188" cy="46" r="14" fill="#FFFDF8" stroke="#221C18" strokeWidth="2.1" />
              {/* Hair */}
              <path d="M174.5 44 C176 31, 199 31, 201.5 44 C196 38, 180 38, 174.5 44 Z" fill="#1C2A39" />
              {/* Smiling eyes & expression */}
              <circle cx="183.5" cy="47" r="1.3" fill="#221C18" />
              <circle cx="192.5" cy="47" r="1.3" fill="#221C18" />
              <path d="M184 52 C186.5 55, 189.5 55, 192 52" stroke="#1C2A39" strokeWidth="1.4" strokeLinecap="round" />

              {/* Body */}
              <path
                d="M171 103 L176 66 C177 61, 199 61, 200 66 L205 103 Z"
                fill="#1C2A39"
                stroke="#221C18"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M174 96 H202" stroke="#C3A362" strokeWidth="1.4" />
              {/* Legs */}
              <path d="M181 103 V124 M195 103 V124" stroke="#221C18" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M175 124 H181 M189 124 H195" stroke="#221C18" strokeWidth="2.4" strokeLinecap="round" />

              {/* Reaching arm receiving the sacred box */}
              <path
                d="M177 72 C165 74, 157 77, 150 78"
                stroke="#221C18"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle cx="148.5" cy="78" r="3.4" fill="#FFFDF8" stroke="#221C18" strokeWidth="1.7" />
            </g>

            {/* CENTER — Sacred Wrapped Product Box being handed across */}
            <g className="stick-float">
              <rect
                x="113"
                y="62"
                width="34"
                height="28"
                rx="4"
                fill="#FFFDF8"
                stroke="#221C18"
                strokeWidth="2"
              />
              {/* Box lid */}
              <rect
                x="110.5"
                y="57"
                width="39"
                height="8"
                rx="2.5"
                fill="#EED9A8"
                stroke="#221C18"
                strokeWidth="1.8"
              />
              {/* Gold ribbon cross */}
              <path d="M130 57 V90" stroke="#8B4726" strokeWidth="2.4" />
              <path d="M113 76 H147" stroke="#C3A362" strokeWidth="1.8" />
              {/* Ribbon bow */}
              <path
                d="M130 57 C124 49, 118 52, 123 57 M130 57 C136 49, 142 52, 137 57"
                stroke="#8B4726"
                strokeWidth="1.7"
                strokeLinecap="round"
                fill="none"
              />
              {/* Twinkling sparkle above the handed-over box */}
              <path
                d="M130 33 L132 38.5 L137.5 40.5 L132 42.5 L130 48 L128 42.5 L122.5 40.5 L128 38.5 Z"
                fill="#C3A362"
                className="stick-twinkle"
              />
            </g>
          </svg>
        </div>

        {/* FLOATING 3D COIN #1 (Z: 56px) — Official Google 'G' Logo */}
        <div
          className="absolute -top-2 left-0 sm:left-1 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border-[2px] border-[#C3A362] shadow-[0_14px_24px_-8px_rgba(18,12,8,0.42),0_3px_0_0_#A67E32] flex items-center justify-center stick-float"
          style={{ transform: "translateZ(56px)", animationDelay: "0.1s" }}
        >
          <GoogleGLogo className="w-6 h-6 sm:w-7 sm:h-7" />
        </div>

        {/* FLOATING 3D COIN #2 (Z: 60px) — Real AstroLogical Solutions Logo */}
        <div
          className="absolute -top-2 right-0 sm:right-1 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border-[2px] border-[#C3A362] shadow-[0_14px_24px_-8px_rgba(18,12,8,0.42),0_3px_0_0_#A67E32] flex items-center justify-center p-1 stick-float"
          style={{ transform: "translateZ(60px)", animationDelay: "0.85s" }}
        >
          <img
            src="/favicon.png"
            alt="AstroLogical Solutions"
            className="w-full h-full object-contain rounded-full"
          />
        </div>

        {/* Subtle golden connector arc between Google & AstroLogical coins */}
        <svg
          viewBox="0 0 220 40"
          fill="none"
          className="pointer-events-none absolute -top-1 w-[170px] h-8 opacity-70"
          style={{ transform: "translateZ(42px)" }}
        >
          <path d="M12 28 Q110 -8 208 28" stroke="#C3A362" strokeWidth="1.2" strokeDasharray="3 4" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
};

export { GoogleGLogo, StickArt3DScene };
