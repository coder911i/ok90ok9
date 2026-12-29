import React from "react";

const CATEGORY_LABEL_FALLBACKS = {
  "Pooja Essentials": "Namastubhyam",
  "pooja-essentials": "Namastubhyam",
  "namastubhyam": "Namastubhyam"
};

/**
 * Returns the customer-facing display label for any category ID/slug,
 * preserving backend IDs and URLs intact.
 */
function getCategoryDisplayName(categoryId, categories = []) {
  if (!categoryId) return "";
  const match = Array.isArray(categories)
    ? categories.find((c) => c.id === categoryId || c.slug === categoryId)
    : null;
  if (match?.label) {
    return match.label === "Pooja Essentials" ? "Namastubhyam" : match.label;
  }
  return CATEGORY_LABEL_FALLBACKS[categoryId] || categoryId;
}

const STROKE = "#7C3F1E";
const INK = "#2B211A";
const GOLD = "#C3A362";
const GOLD_SOFT = "#F4E8CE";
const SAGE_SOFT = "#E7EFE4";
const BLUSH_SOFT = "#F6E2E0";
const SKY_SOFT = "#DCE5F2";
const SLATE = "#4C443D";

function renderSubcategoryGlyph(key) {
  switch (key) {
    /* 1. RUDRAKSH */
    case "1–7 mukhi nepal":
      return (
        <>
          <circle cx="18" cy="19" r="10.5" fill={GOLD_SOFT} stroke={STROKE} strokeWidth="1.5" />
          <path d="M18 8.8 C15 13, 15 25, 18 29.2" stroke={STROKE} strokeWidth="1.2" fill="none" />
          <path d="M18 8.8 C21 13, 21 25, 18 29.2" stroke={STROKE} strokeWidth="1.2" fill="none" />
          <path d="M18 8.8 C11.5 13, 11.5 25, 18 29.2" stroke={INK} strokeWidth="1" opacity="0.65" fill="none" />
          <path d="M18 8.8 C24.5 13, 24.5 25, 18 29.2" stroke={INK} strokeWidth="1" opacity="0.65" fill="none" />
          <path d="M18 8.8 L18 29.2" stroke={INK} strokeWidth="1.15" opacity="0.7" />
          <circle cx="18" cy="6.2" r="1.4" fill={GOLD} />
          <path d="M18 2.8 L18 4.4 M14.8 4.4 L16 5.4 M21.2 4.4 L20 5.4" stroke={GOLD} strokeWidth="1.2" strokeLinecap="round" />
        </>
      );

    case "rudraksh malas":
      return (
        <>
          <ellipse cx="18" cy="15.5" rx="9.5" ry="10.5" fill="none" stroke={STROKE} strokeWidth="1.2" strokeDasharray="0.1 4.2" strokeLinecap="round" />
          {[
            [18, 5], [22.8, 6.4], [26.2, 10], [27.5, 15.2], [26.2, 20.5],
            [22.6, 24.2], [13.4, 24.2], [9.8, 20.5], [8.5, 15.2], [9.8, 10], [13.2, 6.4]
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="2.2" fill={GOLD_SOFT} stroke={STROKE} strokeWidth="1.2" />
          ))}
          <circle cx="18" cy="26.2" r="2.7" fill={GOLD} stroke={STROKE} strokeWidth="1.1" />
          <path d="M18 28.9 L15.5 33.4 M18 28.9 L18 33.8 M18 28.9 L20.5 33.4" stroke={STROKE} strokeWidth="1.3" strokeLinecap="round" />
        </>
      );

    case "rudraksh bracelets":
      return (
        <>
          <circle cx="18" cy="18" r="10.2" fill="none" stroke={GOLD} strokeWidth="1.1" opacity="0.55" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x = 18 + Math.cos(rad) * 10;
            const y = 18 + Math.sin(rad) * 10;
            return (
              <g key={deg}>
                <circle cx={x} cy={y} r="3.1" fill={GOLD_SOFT} stroke={STROKE} strokeWidth="1.25" />
                <path d={`M${x - 1.2} ${y - 1.8} L${x - 1.2} ${y + 1.8} M${x + 1.2} ${y - 1.8} L${x + 1.2} ${y + 1.8}`} stroke={INK} strokeWidth="0.7" opacity="0.55" />
              </g>
            );
          })}
          <circle cx="18" cy="8" r="1.4" fill={GOLD} />
        </>
      );

    /* 2. TULSI & WOOD MALAS */
    case "vrindavan tulsi 108":
      return (
        <>
          <path d="M18 4.2 C22.5 5.8, 23 10.2, 18 12.2 C13 10.2, 13.5 5.8, 18 4.2 Z" fill={SAGE_SOFT} stroke="#3E663D" strokeWidth="1.25" />
          <path d="M18 5.2 L18 11.4" stroke="#3E663D" strokeWidth="1" />
          {[
            [11.2, 14], [9, 18.6], [10.8, 23.4], [14.4, 26.8],
            [21.6, 26.8], [25.2, 23.4], [27, 18.6], [24.8, 14]
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="2.1" fill="#EFE4CC" stroke={STROKE} strokeWidth="1.15" />
          ))}
          <circle cx="18" cy="27.6" r="2.4" fill={GOLD} stroke={STROKE} strokeWidth="1.1" />
          <path d="M18 30 L16 33.4 M18 30 L20 33.4" stroke="#3E663D" strokeWidth="1.25" strokeLinecap="round" />
        </>
      );

    case "karungali ebony mala":
      return (
        <>
          {[
            [18, 6.2], [23.2, 8], [26.8, 12.4], [27.4, 18], [25.2, 23.2],
            [21.6, 26.6], [14.4, 26.6], [10.8, 23.2], [8.6, 18], [9.2, 12.4], [12.8, 8]
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="2.2" fill={INK} stroke="#4C3E35" strokeWidth="0.9" />
          ))}
          <circle cx="18" cy="27.4" r="2.7" fill={GOLD} stroke={INK} strokeWidth="1" />
          <path d="M18 30.1 L18 33.6 M15.8 33 L18 30.2 L20.2 33" stroke={GOLD} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );

    case "chandan & haldi strands":
      return (
        <>
          {[
            [18, 7], [23.4, 9], [26.8, 14], [26.6, 19.8], [23, 24.4],
            [13, 24.4], [9.4, 19.8], [9.2, 14], [12.6, 9]
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="2.35" fill={i % 2 === 0 ? "#F0CA73" : "#E8BE96"} stroke={STROKE} strokeWidth="1.1" />
          ))}
          <path d="M18 13.5 C20.2 17, 20.6 19.6, 18 21 C15.4 19.6, 15.8 17, 18 13.5 Z" fill="#D99B29" stroke={STROKE} strokeWidth="1.1" />
          <circle cx="18" cy="26.5" r="2.6" fill={GOLD} stroke={STROKE} strokeWidth="1.1" />
          <path d="M18 29.1 L16.2 32.8 M18 29.1 L19.8 32.8" stroke="#D99B29" strokeWidth="1.2" strokeLinecap="round" />
        </>
      );

    /* 3. BRACELETS */
    case "crystal & stone bracelets":
    case "gemstone stretch bracelets":
      return (
        <>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const x = 18 + Math.cos(rad) * 10;
            const y = 18 + Math.sin(rad) * 10;
            const fills = [SAGE_SOFT, SKY_SOFT, BLUSH_SOFT, GOLD_SOFT];
            return (
              <polygon
                key={deg}
                points={`${x},${y - 3.3} ${x + 3.1},${y} ${x},${y + 3.3} ${x - 3.1},${y}`}
                fill={fills[idx % fills.length]}
                stroke={INK}
                strokeWidth="1.1"
              />
            );
          })}
          <path d="M18 12.2 L19.1 16.9 L23.8 18 L19.1 19.1 L18 23.8 L16.9 19.1 L12.2 18 L16.9 16.9 Z" fill={GOLD} opacity="0.7" />
        </>
      );

    case "tulsi & wood bracelets":
      return (
        <>
          <circle cx="18" cy="18" r="10" fill="none" stroke={STROKE} strokeWidth="1.1" opacity="0.3" />
          {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const x = 18 + Math.cos(rad) * 10;
            const y = 18 + Math.sin(rad) * 10;
            return (
              <circle
                key={deg}
                cx={x}
                cy={y}
                r={idx === 0 ? "2.6" : "2.7"}
                fill={idx === 0 ? GOLD : idx % 2 === 0 ? "#EFE0C4" : "#D6B08A"}
                stroke={STROKE}
                strokeWidth="1.15"
              />
            );
          })}
        </>
      );

    case "rudraksh wrist bracelets":
      return (
        <>
          {[0, 60, 120, 180, 240, 300].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const x = 18 + Math.cos(rad) * 9.5;
            const y = 18 + Math.sin(rad) * 9.5;
            return (
              <circle
                key={deg}
                cx={x}
                cy={y}
                r="3.2"
                fill={GOLD_SOFT}
                stroke={STROKE}
                strokeWidth="1.3"
              />
            );
          })}
          {[30, 90, 150, 210, 270, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x = 18 + Math.cos(rad) * 9.5;
            const y = 18 + Math.sin(rad) * 9.5;
            return <circle key={deg} cx={x} cy={y} r="1.4" fill={GOLD} stroke={STROKE} strokeWidth="0.6" />;
          })}
          <circle cx="18" cy="18" r="2.2" fill={GOLD} opacity="0.5" />
        </>
      );

    /* 4. SHANKH & SEA SHELLS */
    case "dakshinavarti shankh":
      return (
        <>
          <path
            d="M18 5 C25 8, 29.5 14.5, 27.5 22.5 C26 27.5, 21.5 30.8, 17 31.2 C11.5 31.5, 7.5 26.8, 8 20.5 C8.5 13.5, 13 8, 18 5 Z"
            fill="#FFF7EB"
            stroke={STROKE}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path d="M18 5 C19.5 11.5, 21.5 18, 17.5 26 C15.2 28.5, 12.2 27.2, 12 24 C11.8 20.2, 15.8 18.8, 18.5 21" stroke={GOLD} strokeWidth="1.3" fill="none" strokeLinecap="round" />
          <path d="M15 9.5 C19 10, 22.5 12, 24.5 15" stroke={STROKE} strokeWidth="1.1" fill="none" opacity="0.7" />
        </>
      );

    case "blowing vamavarti":
      return (
        <>
          <path
            d="M9 22 C11 14, 17.5 10.2, 24.5 13 C27.5 14.2, 28 18.2, 24.8 20.5 C21 23, 14.5 26.5, 9 29 Z"
            fill="#FFF8ED"
            stroke={STROKE}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M14 17.5 C17 15, 20.5 15.2, 23 17.5" stroke={GOLD} strokeWidth="1.2" fill="none" />
          <path d="M27.5 9.5 C30 11, 31.5 13.5, 31.5 16" stroke={GOLD} strokeWidth="1.3" strokeLinecap="round" fill="none" />
          <path d="M29.8 6.8 C32.8 9, 34 12.2, 34 15.5" stroke={STROKE} strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.65" />
        </>
      );

    case "kowries & shankh stands":
      return (
        <>
          <path d="M9 12 C12.5 17.5, 23.5 17.5, 27 12" stroke={GOLD} strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M18 16.2 L18 22.8 M11 22.8 L25 22.8" stroke={STROKE} strokeWidth="1.5" strokeLinecap="round" />
          <ellipse cx="18" cy="28.2" rx="7.5" ry="4" fill="#FFF7EB" stroke={STROKE} strokeWidth="1.3" />
          <path d="M12.5 28.2 L23.5 28.2 M14.8 26.8 L14.8 29.6 M18 26.5 L18 29.9 M21.2 26.8 L21.2 29.6" stroke={GOLD} strokeWidth="1.05" strokeLinecap="round" />
        </>
      );

    /* 5. SHIVLING */
    case "narmadeshwar shivling":
      return (
        <>
          <ellipse cx="18" cy="14.5" rx="5.8" ry="8.8" fill="#8C593A" stroke={INK} strokeWidth="1.3" />
          <path d="M14.5 12.2 L21.5 12.2 M14.2 14.3 L21.8 14.3 M14.6 16.4 L21.4 16.4" stroke="#FFF4DC" strokeWidth="1" strokeLinecap="round" />
          <circle cx="18" cy="14.3" r="0.85" fill="#EBB94B" />
          <path d="M6.5 24 L29.5 24 L27.5 27.6 L8.5 27.6 Z" fill={GOLD_SOFT} stroke={STROKE} strokeWidth="1.35" strokeLinejoin="round" />
          <path d="M29.5 25 L33.5 25.6 L28.5 26.8" fill={GOLD_SOFT} stroke={STROKE} strokeWidth="1.2" strokeLinejoin="round" />
          <rect x="11" y="27.6" width="14" height="3.2" rx="1" fill={GOLD} stroke={STROKE} strokeWidth="1.2" />
        </>
      );

    case "parad shivling":
      return (
        <>
          <ellipse cx="18" cy="14.2" rx="5.8" ry="8.8" fill="#E5E7EB" stroke={SLATE} strokeWidth="1.35" />
          <path d="M15.4 8.8 C14.2 12, 14.2 16.5, 15.6 19.6" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" opacity="0.9" />
          <path d="M7.5 24 L28.5 24 L26 28.4 L10 28.4 Z" fill="#F1F3F5" stroke={SLATE} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M11 30.8 L25 30.8" stroke={GOLD} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M26 7.5 L26.6 9.4 L28.5 10 L26.6 10.6 L26 12.5 L25.4 10.6 L23.5 10 L25.4 9.4 Z" fill={GOLD} />
        </>
      );

    case "brass, copper & crystal":
      return (
        <>
          <path d="M9 21 C9 10, 27 10, 27 21" stroke={GOLD} strokeWidth="1.35" fill="none" strokeDasharray="2 1.8" />
          <ellipse cx="18" cy="15.8" rx="4.6" ry="7" fill={BLUSH_SOFT} stroke={STROKE} strokeWidth="1.3" />
          <path d="M18 9.2 L16.2 16.2 L18 22.2 L19.8 16.2 Z" fill="#FFFFFF" opacity="0.45" />
          <path d="M8.5 23.6 L27.5 23.6 L25 27.6 L11 27.6 Z" fill={GOLD} stroke={STROKE} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M12.5 27.6 L11 31.8 M23.5 27.6 L25 31.8 M18 27.6 L18 31.8" stroke={STROKE} strokeWidth="1.35" strokeLinecap="round" />
        </>
      );

    /* 6. SHALIGRAM */
    case "sudarshan shaligram":
      return (
        <>
          <ellipse cx="18" cy="18.5" rx="11.5" ry="9.5" fill={INK} stroke="#4C3E35" strokeWidth="1.3" />
          <circle cx="18" cy="18.5" r="6.4" fill="none" stroke={GOLD} strokeWidth="1.3" />
          <circle cx="18" cy="18.5" r="2.1" fill={GOLD} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={18 + Math.cos(rad) * 2.1}
                y1={18.5 + Math.sin(rad) * 2.1}
                x2={18 + Math.cos(rad) * 6.4}
                y2={18.5 + Math.sin(rad) * 6.4}
                stroke={GOLD}
                strokeWidth="1.05"
              />
            );
          })}
        </>
      );

    case "laxmi narayan & vishnu":
      return (
        <>
          <path d="M6 22.5 C10 18.5, 14 21, 18 25 C22 21, 26 18.5, 30 22.5 C26.5 27.8, 22.2 29.8, 18 30 C13.8 29.8, 9.5 27.8, 6 22.5 Z" fill={BLUSH_SOFT} stroke={STROKE} strokeWidth="1.2" />
          <ellipse cx="18" cy="15.5" rx="8.8" ry="7.4" fill={INK} stroke={GOLD} strokeWidth="1.25" />
          <path d="M15.4 11.4 L18 18.6 L20.6 11.4" stroke={GOLD} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="18" cy="16" r="1.2" fill="#EBB94B" />
        </>
      );

    case "laddu gopal & harihar":
      return (
        <>
          <ellipse cx="16.5" cy="21" rx="9" ry="7" fill={INK} stroke="#4C3E35" strokeWidth="1.25" />
          <circle cx="14" cy="21" r="2.7" fill="none" stroke={GOLD} strokeWidth="1.1" />
          <circle cx="19" cy="21" r="2.7" fill="none" stroke={GOLD} strokeWidth="1.1" />
          <path d="M21 15.5 C22.5 8.5, 28 5, 31 5.5 C30 9.5, 26.5 14, 21 15.5 Z" fill={SAGE_SOFT} stroke="#3E663D" strokeWidth="1.2" />
          <ellipse cx="26.8" cy="9.2" rx="1.9" ry="2.6" fill="#2A5B87" />
          <circle cx="26.8" cy="9.4" r="0.95" fill={GOLD} />
        </>
      );

    /* 7. SACRED DEVOTIONAL MIST */
    case "temple & dham mists":
    case "ammogh™ aura mist":
      return (
        <>
          <rect x="14.5" y="5.5" width="7" height="4.8" rx="1.5" fill={GOLD} stroke={STROKE} strokeWidth="1.2" />
          <path d="M12.5 11.5 L23.5 11.5 L25.5 16.5 L25.5 29 C25.5 30.8, 24 32, 22 32 L14 32 C12 32, 10.5 30.8, 10.5 29 L10.5 16.5 Z" fill={GOLD_SOFT} stroke={STROKE} strokeWidth="1.35" strokeLinejoin="round" />
          <rect x="13.5" y="19" width="9" height="8" rx="1.5" fill="#FFFFFF" stroke={GOLD} strokeWidth="1" />
          <circle cx="18" cy="23" r="1.6" fill={STROKE} opacity="0.6" />
          <path d="M25.5 6.5 L29 5 M26.5 9 L30.8 9" stroke={GOLD} strokeWidth="1.2" strokeLinecap="round" />
        </>
      );

    case "chandan & herbal sprays":
      return (
        <>
          <rect x="15" y="5" width="6" height="4.5" rx="1" fill={GOLD} stroke={STROKE} strokeWidth="1.2" />
          <rect x="12" y="11" width="12" height="20.5" rx="3" fill="#EFE4CC" stroke={STROKE} strokeWidth="1.35" />
          <path d="M18 16 C21.5 17.8, 21.8 22.8, 18 25.5 C14.2 22.8, 14.5 17.8, 18 16 Z" fill={SAGE_SOFT} stroke="#3E663D" strokeWidth="1.15" />
          <path d="M18 17.2 L18 24.5" stroke="#3E663D" strokeWidth="0.9" />
          <circle cx="28" cy="6.8" r="1.1" fill={GOLD} />
          <circle cx="30.5" cy="9.4" r="0.85" fill="#3E663D" opacity="0.7" />
        </>
      );

    case "flora & oud hydrosols":
      return (
        <>
          <path d="M18 7 C21 10.5, 25 14, 25 22 C25 28, 21.8 31.5, 18 31.5 C14.2 31.5, 11 28, 11 22 C11 14, 15 10.5, 18 7 Z" fill={BLUSH_SOFT} stroke={STROKE} strokeWidth="1.35" />
          <rect x="15.4" y="4.2" width="5.2" height="3.2" rx="1" fill={GOLD} stroke={STROKE} strokeWidth="1.1" />
          <path d="M14.5 23 C16.5 20.5, 19.5 20.5, 21.5 23 C19.5 25.5, 16.5 25.5, 14.5 23 Z" fill="#FFFFFF" stroke={STROKE} strokeWidth="1" opacity="0.85" />
          <circle cx="18" cy="23" r="1.2" fill={GOLD} />
        </>
      );

    /* 8. NAMASTUBHYAM (formerly Pooja Essentials) */
    case "jyotirlinga dhoop sticks":
      return (
        <>
          <path d="M15 24.5 L12.5 11.5 M20.5 24.5 L23 10" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="12.5" cy="11.2" r="1.7" fill="#E86526" />
          <circle cx="23" cy="9.7" r="1.7" fill="#E86526" />
          <path d="M12.5 9.2 C10.5 6.8, 14.2 5, 12.2 2.8" stroke={GOLD} strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <path d="M23 7.8 C25 5.4, 21.2 3.8, 23.4 2" stroke={GOLD} strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <path d="M8.5 25 L27.5 25 C26.5 29.8, 22.8 31.2, 18 31.2 C13.2 31.2, 9.5 29.8, 8.5 25 Z" fill={GOLD} stroke={STROKE} strokeWidth="1.3" strokeLinejoin="round" />
        </>
      );

    case "natural hawan kund":
      return (
        <>
          <path d="M18 4.8 C21.5 9, 22.2 12.8, 18 16.2 C13.8 12.8, 14.5 9, 18 4.8 Z" fill="#F29E38" stroke={STROKE} strokeWidth="1.2" />
          <path d="M18 8.8 C19.5 11, 19.6 13, 18 14.6 C16.4 13, 16.5 11, 18 8.8 Z" fill="#FFF2B8" />
          <polygon points="6.5,18.2 29.5,18.2 26.8,22.8 9.2,22.8" fill={GOLD_SOFT} stroke={STROKE} strokeWidth="1.35" strokeLinejoin="round" />
          <polygon points="9.2,22.8 26.8,22.8 24.4,27.2 11.6,27.2" fill="#E3B37E" stroke={STROKE} strokeWidth="1.3" strokeLinejoin="round" />
          <polygon points="11.6,27.2 24.4,27.2 22.2,30.8 13.8,30.8" fill={GOLD} stroke={STROKE} strokeWidth="1.25" strokeLinejoin="round" />
        </>
      );

    case "yantras & gomti chakra":
    case "panchdhatu yantras":
      return (
        <>
          <rect x="6.5" y="6.5" width="23" height="23" rx="2" fill={GOLD_SOFT} stroke={STROKE} strokeWidth="1.4" />
          <polygon points="18,9.8 25.5,22.8 10.5,22.8" fill="none" stroke={STROKE} strokeWidth="1.3" strokeLinejoin="round" />
          <polygon points="18,26.2 25.5,13.2 10.5,13.2" fill="none" stroke={GOLD} strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="18" cy="18" r="1.7" fill="#B23F2D" />
        </>
      );

    /* 9. VASTU SHASHTRA PRODUCTS */
    case "meru energy plates":
    case "copper swastik & pyramids":
      return (
        <>
          <polygon points="18,5.2 29.5,27.5 6.5,27.5" fill={GOLD_SOFT} stroke={STROKE} strokeWidth="1.4" strokeLinejoin="round" />
          <line x1="18" y1="5.2" x2="18" y2="27.5" stroke={GOLD} strokeWidth="1.15" />
          <line x1="13" y1="15" x2="23" y2="15" stroke={STROKE} strokeWidth="1.15" />
          <line x1="10" y1="21.2" x2="26" y2="21.2" stroke={STROKE} strokeWidth="1.15" />
          <rect x="5" y="27.5" width="26" height="3.2" rx="1" fill={GOLD} stroke={STROKE} strokeWidth="1.2" />
        </>
      );

    case "gomti chakra & kowries":
      return (
        <>
          <circle cx="13.5" cy="18" r="7.2" fill="#FFF8EC" stroke={STROKE} strokeWidth="1.35" />
          <path d="M13.5 18 C14.5 16.5, 16.5 17.5, 15.6 19.6 C14.5 21.8, 10.8 21.2, 10.6 18 C10.4 14.4, 14.2 13, 17 15" stroke={GOLD} strokeWidth="1.25" strokeLinecap="round" fill="none" />
          <ellipse cx="25.5" cy="19.5" rx="4.8" ry="8" fill="#FFF4E1" stroke={STROKE} strokeWidth="1.3" />
          <path d="M25.5 13 L25.5 26 M23.8 16.5 L27.2 16.5 M23.6 19.5 L27.4 19.5 M23.8 22.5 L27.2 22.5" stroke={STROKE} strokeWidth="1" strokeLinecap="round" opacity="0.7" />
        </>
      );

    case "brass stands":
      return (
        <>
          <ellipse cx="18" cy="10.2" rx="10" ry="3.2" fill={GOLD_SOFT} stroke={STROKE} strokeWidth="1.35" />
          <path d="M12.5 13 L9 28.5 M23.5 13 L27 28.5 M18 13.4 L18 29.2" stroke={STROKE} strokeWidth="1.65" strokeLinecap="round" />
          <path d="M10.8 21.5 L25.2 21.5" stroke={GOLD} strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="9" cy="29.4" r="1.8" fill={GOLD} stroke={STROKE} strokeWidth="1" />
          <circle cx="18" cy="29.8" r="1.8" fill={GOLD} stroke={STROKE} strokeWidth="1" />
          <circle cx="27" cy="29.4" r="1.8" fill={GOLD} stroke={STROKE} strokeWidth="1" />
        </>
      );

    /* 10. CRYSTALS */
    case "prosperity crystals":
    case "prosperity trees":
      return (
        <>
          <polygon points="18,4.8 22.8,10.5 22.8,26.8 13.2,26.8 13.2,10.5" fill={SAGE_SOFT} stroke="#3E663D" strokeWidth="1.35" strokeLinejoin="round" />
          <polygon points="10.8,14 13.6,17.2 13.6,26.8 7.5,26.8 7.5,17.6" fill={GOLD_SOFT} stroke={STROKE} strokeWidth="1.25" strokeLinejoin="round" />
          <polygon points="25.2,15 28.5,18.4 28.5,26.8 22.4,26.8 22.4,18.2" fill={SAGE_SOFT} stroke="#3E663D" strokeWidth="1.25" strokeLinejoin="round" />
          <path d="M18 5.4 L18 26.2" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.7" />
          <rect x="6.5" y="26.8" width="23" height="3.2" rx="1.4" fill={GOLD} stroke={STROKE} strokeWidth="1.2" />
        </>
      );

    case "rose quartz forms":
      return (
        <>
          <path
            d="M18 29.8 C18 29.8, 6.8 22.6, 6.8 14.5 C6.8 9.8, 10.5 7, 14.5 7 C16.6 7, 17.6 8.2, 18 9.4 C18.4 8.2, 19.4 7, 21.5 7 C25.5 7, 29.2 9.8, 29.2 14.5 C29.2 22.6, 18 29.8, 18 29.8 Z"
            fill={BLUSH_SOFT}
            stroke="#9E4A52"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M11.6 12.2 C10.4 13.8, 10.4 15.8, 11.4 17.4" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />
          <path d="M18 11.5 L20 17.5 L16 21" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" opacity="0.45" fill="none" />
        </>
      );

    case "natural wrist strands":
      return (
        <>
          <circle cx="18" cy="18" r="10.2" fill="none" stroke={GOLD} strokeWidth="1.1" opacity="0.5" />
          {[
            [18, 7.8, SAGE_SOFT], [25, 11.2, BLUSH_SOFT], [28.2, 18, GOLD_SOFT],
            [25, 24.8, SKY_SOFT], [18, 28.2, SAGE_SOFT], [11, 24.8, GOLD_SOFT],
            [7.8, 18, BLUSH_SOFT], [11, 11.2, SKY_SOFT]
          ].map(([cx, cy, fill], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx="3" ry="2.2" transform={`rotate(${i * 45} ${cx} ${cy})`} fill={fill} stroke={INK} strokeWidth="1.05" />
          ))}
        </>
      );

    /* 11. GEMSTONES */
    case "yellow sapphire (pukhraj)":
      return (
        <>
          <ellipse cx="18" cy="18" rx="10" ry="12.5" fill="#FBE38E" stroke="#9B6E14" strokeWidth="1.4" />
          <ellipse cx="18" cy="18" rx="5.5" ry="7.4" fill="#FFF2B8" stroke="#9B6E14" strokeWidth="1" />
          <path d="M18 5.5 L18 10.6 M18 25.4 L18 30.5 M8 18 L12.5 18 M23.5 18 L28 18 M11 9.5 L14 12.8 M25 9.5 L22 12.8 M11 26.5 L14 23.2 M25 26.5 L22 23.2" stroke="#9B6E14" strokeWidth="0.95" />
        </>
      );

    case "blue sapphire (neelam)":
      return (
        <>
          <rect x="8.2" y="7" width="19.6" height="22" rx="6.5" fill="#3B5B9A" stroke="#1E2F54" strokeWidth="1.4" />
          <rect x="12.8" y="11.6" width="10.4" height="12.8" rx="2.6" fill="#6F90CE" stroke="#E0ECFF" strokeWidth="1" />
          <path d="M10.4 9.6 L13.4 12.4 M25.6 9.6 L22.6 12.4 M10.4 26.4 L13.4 23.6 M25.6 26.4 L22.6 23.6" stroke="#E0ECFF" strokeWidth="0.95" opacity="0.85" />
        </>
      );

    case "planetary stone strands":
      return (
        <>
          <path d="M6 23 C9.5 11.5, 26.5 11.5, 30 23" fill="none" stroke={GOLD} strokeWidth="1.2" opacity="0.65" />
          {[
            [7.4, 21.8, "#E7C44F"],
            [11.6, 15.8, "#C9483B"],
            [18, 13.6, "#3B5B9A"],
            [24.4, 15.8, "#4A8B5B"],
            [28.6, 21.8, "#D889A1"]
          ].map(([cx, cy, fill], i) => (
            <circle key={i} cx={cx} cy={cy} r="2.8" fill={fill} stroke={INK} strokeWidth="1.05" />
          ))}
          <circle cx="18" cy="24.6" r="3" fill="#FFF7EB" stroke={GOLD} strokeWidth="1.3" />
        </>
      );

    default:
      return (
        <>
          <circle cx="18" cy="18" r="9.5" fill={GOLD_SOFT} stroke={STROKE} strokeWidth="1.35" />
          <path d="M18 11 L20 16 L25 18 L20 20 L18 25 L16 20 L11 18 L16 16 Z" fill={GOLD} stroke={STROKE} strokeWidth="0.9" />
        </>
      );
  }
}

const SubcategoryIcon = ({ name, className = "w-5 h-5" }) => {
  const key = String(name || "").trim().toLowerCase();
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {renderSubcategoryGlyph(key)}
    </svg>
  );
};

const NAMASTUBHYAM_LOGO_SRC = "/assets/aistudio/namas_e096ba48.jpeg";

const isNamastubhyamProduct = (category) => {
  const v = String(category || "").trim().toLowerCase();
  return v === "pooja essentials" || v === "pooja-essentials" || v === "namastubhyam";
};

const NamastubhyamLogoBadge = ({ className = "relative w-14 h-10" }) => (
  <span
    title="Namastubhyam™"
    className={`inline-block overflow-hidden rounded-[6px] border border-[#C3A362] bg-black shadow-[0_2px_10px_rgba(0,0,0,0.32)] shrink-0 pointer-events-none ${className}`}
  >
    <img
      src={NAMASTUBHYAM_LOGO_SRC}
      alt="Namastubhyam™"
      loading="eager"
      decoding="async"
      className="w-full h-full object-cover object-[50%_40%] scale-[1.15]"
    />
  </span>
);

export {
  SubcategoryIcon,
  getCategoryDisplayName,
  NAMASTUBHYAM_LOGO_SRC,
  isNamastubhyamProduct,
  NamastubhyamLogoBadge
};
