import { useId } from "react";

const DhoopSticksCorner = ({ className = "", variant = "light" }) => {
  const uid = useId().replace(/:/g, "");
  const isDark = variant === "dark";

  const glowA = `dhoopGlowA-${uid}`;
  const glowB = `dhoopGlowB-${uid}`;
  const brassBowl = `dhoopBrassBowl-${uid}`;
  const brassRim = `dhoopBrassRim-${uid}`;
  const smokeMain = `dhoopSmokeMain-${uid}`;
  const smokeSoft = `dhoopSmokeSoft-${uid}`;

  const smokeMainStops = isDark
    ? [
        { offset: "0%", color: "#F7EFE4", opacity: "0.46" },
        { offset: "40%", color: "#EAE0D2", opacity: "0.30" },
        { offset: "78%", color: "#DCCFC0", opacity: "0.14" },
        { offset: "100%", color: "#D4C7B6", opacity: "0" }
      ]
    : [
        { offset: "0%", color: "#8B7A69", opacity: "0.42" },
        { offset: "40%", color: "#9E8F80", opacity: "0.28" },
        { offset: "78%", color: "#B4A79A", opacity: "0.14" },
        { offset: "100%", color: "#C8BEB3", opacity: "0" }
      ];

  const smokeSoftStops = isDark
    ? [
        { offset: "0%", color: "#F5ECE0", opacity: "0.34" },
        { offset: "48%", color: "#E6DACB", opacity: "0.19" },
        { offset: "100%", color: "#D6C9B9", opacity: "0" }
      ]
    : [
        { offset: "0%", color: "#9A8978", opacity: "0.30" },
        { offset: "48%", color: "#B0A294", opacity: "0.18" },
        { offset: "100%", color: "#CFC6BB", opacity: "0" }
      ];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <svg
        viewBox="0 0 180 185"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <radialGradient id={glowA} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF9E3D" stopOpacity={isDark ? "1" : "0.95"} />
            <stop offset="40%" stopColor="#D94B18" stopOpacity={isDark ? "0.56" : "0.48"} />
            <stop offset="100%" stopColor="#D94B18" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={glowB} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFB352" stopOpacity={isDark ? "0.98" : "0.92"} />
            <stop offset="42%" stopColor="#C94114" stopOpacity={isDark ? "0.50" : "0.42"} />
            <stop offset="100%" stopColor="#C94114" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={brassBowl} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8A642B" />
            <stop offset="28%" stopColor="#D9BC7A" />
            <stop offset="52%" stopColor="#B88E46" />
            <stop offset="78%" stopColor="#DFC78B" />
            <stop offset="100%" stopColor="#7C5623" />
          </linearGradient>

          <linearGradient id={brassRim} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7D5822" />
            <stop offset="50%" stopColor="#EDD7A0" />
            <stop offset="100%" stopColor="#7D5822" />
          </linearGradient>

          <linearGradient id={smokeMain} x1="0%" y1="100%" x2="0%" y2="0%">
            {smokeMainStops.map((s) => (
              <stop key={s.offset} offset={s.offset} stopColor={s.color} stopOpacity={s.opacity} />
            ))}
          </linearGradient>

          <linearGradient id={smokeSoft} x1="0%" y1="100%" x2="0%" y2="0%">
            {smokeSoftStops.map((s) => (
              <stop key={s.offset} offset={s.offset} stopColor={s.color} stopOpacity={s.opacity} />
            ))}
          </linearGradient>
        </defs>

        {/* Rising delicate incense smoke ribbons from Stick 1 (no CPU-heavy animated blur filters) */}
        <g style={{ willChange: "transform, opacity" }}>
          <path
            d="M73 102 C63 82, 86 64, 71 42 C58 23, 82 5, 62 -28"
            stroke={`url(#${smokeSoft})`}
            strokeWidth="12"
            strokeLinecap="round"
            opacity="0.34"
            className="dhoop-smoke-plume dhoop-smoke-a"
          />
          <path
            d="M73 102 C63 82, 86 64, 71 42 C58 23, 82 5, 62 -28"
            stroke={`url(#${smokeSoft})`}
            strokeWidth="6.5"
            strokeLinecap="round"
            opacity="0.58"
            className="dhoop-smoke-plume dhoop-smoke-a"
          />
          <path
            d="M73 102 C82 78, 56 56, 79 31 C94 14, 67 -6, 86 -34"
            stroke={`url(#${smokeSoft})`}
            strokeWidth="10"
            strokeLinecap="round"
            opacity="0.28"
            className="dhoop-smoke-plume dhoop-smoke-b"
          />
          <path
            d="M73 102 C68 85, 81 71, 69 52 C59 35, 76 16, 61 -16"
            stroke={`url(#${smokeMain})`}
            strokeWidth="3.2"
            strokeLinecap="round"
            className="dhoop-smoke-plume dhoop-smoke-c"
          />
        </g>

        {/* Rising delicate incense smoke ribbons from Stick 2 */}
        <g style={{ willChange: "transform, opacity" }}>
          <path
            d="M114 94 C104 72, 128 54, 111 30 C98 11, 124 -8, 103 -38"
            stroke={`url(#${smokeSoft})`}
            strokeWidth="12.5"
            strokeLinecap="round"
            opacity="0.34"
            className="dhoop-smoke-plume dhoop-smoke-b"
          />
          <path
            d="M114 94 C104 72, 128 54, 111 30 C98 11, 124 -8, 103 -38"
            stroke={`url(#${smokeSoft})`}
            strokeWidth="6.5"
            strokeLinecap="round"
            opacity="0.58"
            className="dhoop-smoke-plume dhoop-smoke-b"
          />
          <path
            d="M114 94 C126 74, 98 50, 121 24 C135 8, 112 -14, 130 -40"
            stroke={`url(#${smokeSoft})`}
            strokeWidth="10"
            strokeLinecap="round"
            opacity="0.26"
            className="dhoop-smoke-plume dhoop-smoke-d"
          />
          <path
            d="M114 94 C109 78, 122 61, 110 42 C100 25, 118 8, 105 -22"
            stroke={`url(#${smokeMain})`}
            strokeWidth="3"
            strokeLinecap="round"
            className="dhoop-smoke-plume dhoop-smoke-a"
          />
        </g>

        {/* Soft ambient shadow under the brass dhoop holder */}
        <ellipse
          cx="94"
          cy="171"
          rx="44"
          ry="5.5"
          fill={isDark ? "#000000" : "#221C18"}
          opacity={isDark ? "0.28" : "0.11"}
        />

        {/* Two sandalwood dhoop sticks rising from the holder */}
        <g>
          <path
            d="M90 156 L74 103"
            stroke="#3C2318"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
          <path
            d="M90 156 L74 103"
            stroke={isDark ? "#8A4F30" : "#6C3B22"}
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.8"
          />
          <path
            d="M75.5 107.8 L73.5 102"
            stroke={isDark ? "#B7ADA2" : "#9D9388"}
            strokeWidth="4.4"
            strokeLinecap="round"
          />
        </g>

        <g>
          <path
            d="M97 156 L114 95"
            stroke="#361E14"
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          <path
            d="M97 156 L114 95"
            stroke={isDark ? "#915433" : "#734026"}
            strokeWidth="2.9"
            strokeLinecap="round"
            opacity="0.82"
          />
          <path
            d="M112.5 100.2 L114.2 94.5"
            stroke={isDark ? "#BEB4A9" : "#A49A8F"}
            strokeWidth="4.6"
            strokeLinecap="round"
          />
        </g>

        {/* Heirloom brass lotus dhoopdan / holder */}
        <g>
          <path
            d="M78 164 L110 164 L114 169 C114 171, 74 171, 74 169 Z"
            fill={`url(#${brassBowl})`}
            stroke="#5E4018"
            strokeWidth="1.2"
          />
          <path
            d="M54 150 C58 163, 75 166, 94 166 C113 166, 130 163, 134 150 Z"
            fill={`url(#${brassBowl})`}
            stroke="#5E4018"
            strokeWidth="1.3"
          />
          <path
            d="M66 153 C70 161, 76 163, 81 163 M94 153 L94 165 M122 153 C118 161, 112 163, 107 163"
            stroke="#6B4719"
            strokeWidth="0.9"
            opacity="0.55"
            strokeLinecap="round"
          />
          <ellipse
            cx="94"
            cy="150"
            rx="40"
            ry="6.8"
            fill={`url(#${brassRim})`}
            stroke="#5E4018"
            strokeWidth="1.2"
          />
          <ellipse cx="94" cy="150.3" rx="34" ry="4.4" fill="#B5ABA0" opacity="0.68" />
          <ellipse cx="94" cy="150.8" rx="22" ry="2.6" fill="#7D7267" opacity="0.48" />
          <path
            d="M84 151 C85 147, 103 147, 104 151 L106 155 C106 156.5, 82 156.5, 82 155 Z"
            fill={`url(#${brassBowl})`}
            stroke="#5E4018"
            strokeWidth="1"
          />
          <circle cx="77" cy="151" r="1" fill="#ECE6DE" opacity="0.8" />
          <circle cx="111" cy="150" r="1.2" fill="#E6DFD5" opacity="0.75" />
          <circle cx="105" cy="152" r="0.8" fill="#5D5349" opacity="0.65" />
          <circle cx="82" cy="152" r="0.75" fill="#5D5349" opacity="0.55" />
        </g>

        {/* Glowing warm ember halos & live embers at both tips */}
        <g>
          <circle cx="73.5" cy="102" r="13" fill={`url(#${glowA})`} className="dhoop-ember-halo" />
          <circle cx="73.5" cy="102" r="3" fill="#FF6B24" className="dhoop-ember-core" />
          <circle cx="73.5" cy="101.6" r="1.4" fill="#FFD38A" className="dhoop-ember-core" />
        </g>
        <g>
          <circle cx="114.2" cy="94.5" r="14" fill={`url(#${glowB})`} className="dhoop-ember-halo-delay" />
          <circle cx="114.2" cy="94.5" r="3.1" fill="#FF6B24" className="dhoop-ember-core-delay" />
          <circle cx="114.2" cy="94.1" r="1.4" fill="#FFD896" className="dhoop-ember-core-delay" />
        </g>
      </svg>
    </div>
  );
};

export { DhoopSticksCorner };
