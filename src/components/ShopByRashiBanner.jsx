import { useMemo, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { formatINR } from "../data/seedData";
import { SmartImage } from "./SmartImage";
const RASHI_LIST = [
  {
    id: "aries",
    en: "Aries",
    sanskrit: "Mesh",
    ruler: "Mangal (Mars)",
    rulerQuery: "Shiva",
    element: "Fire (Agni)",
    guidance: "Energetic and pioneering. Traditionally paired with grounding Rudraksh, bracelets, and focused puja discipline.",
    preferredCategories: ["Rudraksh", "Bracelets", "Pooja Essentials"]
  },
  {
    id: "taurus",
    en: "Taurus",
    sanskrit: "Vrishabh",
    ruler: "Shukra (Venus)",
    rulerQuery: "Shukra",
    element: "Earth (Prithvi)",
    guidance: "Steadfast and harmonious. Traditionally associated with serene fragrances, devotional mists, and balanced wristwear.",
    preferredCategories: ["Sacred Devotional Mist", "Bracelets", "Pooja Essentials"]
  },
  {
    id: "gemini",
    en: "Gemini",
    sanskrit: "Mithun",
    ruler: "Budh (Mercury)",
    rulerQuery: "Budh",
    element: "Air (Vayu)",
    guidance: "Curious and expressive. Traditionally linked with clarity-supporting malas, study-desk harmony, and mindful rituals.",
    preferredCategories: ["Tulsi & Wood Malas", "Bracelets", "Rudraksh"]
  },
  {
    id: "cancer",
    en: "Cancer",
    sanskrit: "Kark",
    ruler: "Chandra (Moon)",
    rulerQuery: "Chandra",
    element: "Water (Jal)",
    guidance: "Intuitive and nurturing. Traditionally harmonized through natural Shankh, soothing aromas, and lunar serenity.",
    preferredCategories: ["Shankh & Sea Shells", "Sacred Devotional Mist", "Pooja Essentials"]
  },
  {
    id: "leo",
    en: "Leo",
    sanskrit: "Simha",
    ruler: "Surya (Sun)",
    rulerQuery: "Surya",
    element: "Fire (Agni)",
    guidance: "Radiant and resolute. Traditionally aligned with sacred Rudraksh, morning altar worship, and copper/brass rituals.",
    preferredCategories: ["Rudraksh", "Pooja Essentials", "Shivling"]
  },
  {
    id: "virgo",
    en: "Virgo",
    sanskrit: "Kanya",
    ruler: "Budh (Mercury)",
    rulerQuery: "Vishnu",
    element: "Earth (Prithvi)",
    guidance: "Discerning and composed. Traditionally supported by Tulsi malas, clean sattvic rituals, and organized altar spaces.",
    preferredCategories: ["Tulsi & Wood Malas", "Pooja Essentials", "Bracelets"]
  },
  {
    id: "libra",
    en: "Libra",
    sanskrit: "Tula",
    ruler: "Shukra (Venus)",
    rulerQuery: "Shukra",
    element: "Air (Vayu)",
    guidance: "Balanced and graceful. Traditionally resonated with sacred devotional sprays, natural bracelets, and refined spaces.",
    preferredCategories: ["Sacred Devotional Mist", "Bracelets", "Shankh & Sea Shells"]
  },
  {
    id: "scorpio",
    en: "Scorpio",
    sanskrit: "Vrishchik",
    ruler: "Mangal (Mars)",
    rulerQuery: "Shiva",
    element: "Water (Jal)",
    guidance: "Deep and transformative. Traditionally connected with Shiva worship, Narmadeshwar Shivling, and protective Rudraksh.",
    preferredCategories: ["Shivling", "Rudraksh", "Pooja Essentials"]
  },
  {
    id: "sagittarius",
    en: "Sagittarius",
    sanskrit: "Dhanu",
    ruler: "Guru (Jupiter)",
    rulerQuery: "Vishnu",
    element: "Fire (Agni)",
    guidance: "Philosophical and expansive. Traditionally paired with Shaligram, Tulsi malas, and wisdom-focused Vedic practice.",
    preferredCategories: ["Shaligram", "Tulsi & Wood Malas", "Pooja Essentials"]
  },
  {
    id: "capricorn",
    en: "Capricorn",
    sanskrit: "Makar",
    ruler: "Shani (Saturn)",
    rulerQuery: "Navagraha",
    element: "Earth (Prithvi)",
    guidance: "Disciplined and enduring. Traditionally grounded with steady daily devotion, Rudraksh beads, and wrist bracelets.",
    preferredCategories: ["Bracelets", "Rudraksh", "Shaligram"]
  },
  {
    id: "aquarius",
    en: "Aquarius",
    sanskrit: "Kumbh",
    ruler: "Shani (Saturn)",
    rulerQuery: "Navagraha",
    element: "Air (Vayu)",
    guidance: "Visionary and calm. Traditionally balanced with Shankh acoustics, meditative prayer beads, and mindful sacred aromas.",
    preferredCategories: ["Shankh & Sea Shells", "Bracelets", "Sacred Devotional Mist"]
  },
  {
    id: "pisces",
    en: "Pisces",
    sanskrit: "Meen",
    ruler: "Guru (Jupiter)",
    rulerQuery: "Vishnu",
    element: "Water (Jal)",
    guidance: "Compassionate and spiritual. Traditionally aligned with Shaligram, Tulsi devotion, and tranquil sacred Shankh.",
    preferredCategories: ["Shaligram", "Shankh & Sea Shells", "Tulsi & Wood Malas"]
  }
];
const StarSparkle = ({ className = "", size = 20 }) => <svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  aria-hidden="true"
  className={`pointer-events-none select-none ${className}`}
>
    <path
  d="M12 1.5C12.5 8.2 15.8 11.5 22.5 12C15.8 12.5 12.5 15.8 12 22.5C11.5 15.8 8.2 12.5 1.5 12C8.2 11.5 11.5 8.2 12 1.5Z"
  fill="none"
  stroke="#C59A45"
  strokeWidth="1.2"
  strokeLinejoin="round"
/>
    <circle cx="12" cy="12" r="1.4" fill="#C59A45" />
  </svg>;
const CornerMandala = ({ className = "" }) => <svg
  viewBox="0 0 260 260"
  fill="none"
  aria-hidden="true"
  className={`pointer-events-none select-none ${className}`}
>
    <g stroke="#C59A45" strokeWidth="0.95" opacity="0.48">
      <circle cx="130" cy="130" r="18" />
      <circle cx="130" cy="130" r="34" strokeDasharray="3 3" />
      <circle cx="130" cy="130" r="56" />
      <circle cx="130" cy="130" r="88" strokeWidth="0.7" />
      <circle cx="130" cy="130" r="118" strokeWidth="0.7" strokeDasharray="2 4" />
      {Array.from({ length: 12 }).map((_, i) => <g key={`inner-${i}`} transform={`rotate(${i * 30} 130 130)`}>
          <path d="M130 96 C140 108, 140 118, 130 126 C120 118, 120 108, 130 96 Z" />
          <path d="M130 62 C148 80, 144 100, 130 112 C116 100, 112 80, 130 62 Z" />
          <path d="M130 22 C154 50, 152 78, 130 94 C108 78, 106 50, 130 22 Z" strokeWidth="0.8" />
          <circle cx="130" cy="14" r="2.2" fill="#C59A45" stroke="none" opacity="0.6" />
        </g>)}
      {Array.from({ length: 12 }).map((_, i) => <g key={`mid-${i}`} transform={`rotate(${i * 30 + 15} 130 130)`}>
          <path d="M130 42 C144 64, 140 82, 130 94 C120 82, 116 64, 130 42 Z" strokeWidth="0.65" />
          <path d="M130 4 L134 18 L130 28 L126 18 Z" strokeWidth="0.65" />
        </g>)}
    </g>
  </svg>;
const BotanicalDivider = () => <svg
  viewBox="0 0 320 26"
  fill="none"
  aria-hidden="true"
  className="w-[210px] sm:w-[270px] h-auto mx-auto"
>
    <g stroke="#B98E3A" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <line x1="16" y1="13" x2="108" y2="13" />
      <line x1="78" y1="10" x2="228" y2="10" opacity="0.7" />
      <line x1="94" y1="16" x2="254" y2="16" opacity="0.7" />
      <line x1="210" y1="13" x2="302" y2="13" />
    </g>
    <g fill="#B98E3A">
      {
  /* Left leaf sprig */
}
      <path d="M114 13 C110 7, 102 6, 98 9 C103 13, 109 14, 114 13 Z" />
      <path d="M114 13 C111 19, 103 21, 99 18 C104 14, 109 13, 114 13 Z" />
      <path d="M106 13 C109 6, 117 4, 121 7 C116 11, 111 13, 106 13 Z" opacity="0.85" />
      {
  /* Center accents */
}
      <circle cx="158" cy="13" r="1.4" />
      <circle cx="164" cy="13" r="1" opacity="0.7" />
      <circle cx="152" cy="13" r="1" opacity="0.7" />
      {
  /* Right leaf sprig */
}
      <path d="M226 13 C230 7, 238 6, 242 9 C237 13, 231 14, 226 13 Z" />
      <path d="M226 13 C229 19, 237 21, 241 18 C236 14, 231 13, 226 13 Z" />
      <path d="M234 13 C231 6, 223 4, 219 7 C224 11, 229 13, 234 13 Z" opacity="0.85" />
      {
  /* Trailing dots */
}
      <circle cx="8" cy="13" r="1.2" />
      <circle cx="3" cy="13" r="0.9" opacity="0.6" />
      <circle cx="310" cy="13" r="1.2" />
      <circle cx="315" cy="13" r="0.9" opacity="0.6" />
    </g>
  </svg>;
const SprigPair = () => <g fill="#123442" opacity="0.88">
    {
  /* Left sprig */
}
    <path d="M24 58 C18 52, 16 42, 20 34" fill="none" stroke="#C59A45" strokeWidth="1" strokeLinecap="round" />
    <ellipse cx="17" cy="48" rx="2.6" ry="1.3" transform="rotate(-35 17 48)" />
    <ellipse cx="21" cy="43" rx="2.6" ry="1.3" transform="rotate(28 21 43)" />
    <ellipse cx="17" cy="39" rx="2.4" ry="1.2" transform="rotate(-40 17 39)" />
    <ellipse cx="21" cy="53" rx="2.4" ry="1.2" transform="rotate(25 21 53)" />
    {
  /* Right sprig */
}
    <path d="M56 58 C62 52, 64 42, 60 34" fill="none" stroke="#C59A45" strokeWidth="1" strokeLinecap="round" />
    <ellipse cx="63" cy="48" rx="2.6" ry="1.3" transform="rotate(35 63 48)" />
    <ellipse cx="59" cy="43" rx="2.6" ry="1.3" transform="rotate(-28 59 43)" />
    <ellipse cx="63" cy="39" rx="2.4" ry="1.2" transform="rotate(40 63 39)" />
    <ellipse cx="59" cy="53" rx="2.4" ry="1.2" transform="rotate(-25 59 53)" />
  </g>;
const RashiEmblemSvg = ({ id, className = "w-full h-full" }) => {
  return <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      {
    /* Subtle cream halo inside medallion */
  }
      <circle cx="40" cy="40" r="34" fill="#F5ECD8" />
      <circle cx="40" cy="40" r="32.5" stroke="#DFCFAF" strokeWidth="0.8" />

      {
    /* Top accent stars */
  }
      <circle cx="40" cy="14" r="1.2" fill="#C59A45" />
      <circle cx="30" cy="19" r="0.9" fill="#C59A45" opacity="0.8" />
      <circle cx="50" cy="19" r="0.9" fill="#C59A45" opacity="0.8" />

      {id === "aries" && <g>
          {
    /* Ram sweeping golden horns */
  }
          <path
    d="M36 33 C25 22, 13 30, 17 44 C20 51, 27 49, 27 43 C27 38, 22 38, 23 42"
    stroke="#C59A45"
    strokeWidth="3.2"
    strokeLinecap="round"
    fill="none"
  />
          <path
    d="M44 33 C55 22, 67 30, 63 44 C60 51, 53 49, 53 43 C53 38, 58 38, 57 42"
    stroke="#C59A45"
    strokeWidth="3.2"
    strokeLinecap="round"
    fill="none"
  />
          {
    /* Ram face stick-art */
  }
          <path
    d="M31 34 C31 28, 49 28, 49 34 L46 54 C44 60, 36 60, 34 54 Z"
    fill="#123442"
    stroke="#123442"
    strokeWidth="1.2"
    strokeLinejoin="round"
  />
          <path d="M35 37 L40 43 L45 37" stroke="#F5ECD8" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M40 43 V52 M37.5 52 Q40 54.5 42.5 52" stroke="#F5ECD8" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="35.5" cy="40.5" r="1.2" fill="#E6C57A" />
          <circle cx="44.5" cy="40.5" r="1.2" fill="#E6C57A" />
          {
    /* Crescent above */
  }
          <path d="M36.5 21 A4.5 4.5 0 1 0 43.5 21 A3.4 3.4 0 1 1 36.5 21 Z" fill="#123442" />
        </g>}

      {id === "taurus" && <g>
          <SprigPair />
          {
    /* Sweeping bull horns */
  }
          <path
    d="M28 33 C17 24, 18 16, 26 20 C24 22, 24 27, 32 30"
    fill="#C59A45"
    stroke="#123442"
    strokeWidth="0.9"
    strokeLinejoin="round"
  />
          <path
    d="M52 33 C63 24, 62 16, 54 20 C56 22, 56 27, 48 30"
    fill="#C59A45"
    stroke="#123442"
    strokeWidth="0.9"
    strokeLinejoin="round"
  />
          {
    /* Ears */
  }
          <ellipse cx="26" cy="36" rx="5" ry="2.2" transform="rotate(-18 26 36)" fill="#123442" />
          <ellipse cx="54" cy="36" rx="5" ry="2.2" transform="rotate(18 54 36)" fill="#123442" />
          {
    /* Bull head */
  }
          <path d="M30 30 H50 L47 52 C45 58, 35 58, 33 52 Z" fill="#123442" />
          <path d="M40 31 L42 35 L40 39 L38 35 Z" fill="#C59A45" />
          <circle cx="35.5" cy="40" r="1.2" fill="#F5ECD8" />
          <circle cx="44.5" cy="40" r="1.2" fill="#F5ECD8" />
          <ellipse cx="40" cy="51.5" rx="6" ry="4" fill="#C59A45" />
          <circle cx="37.8" cy="51.5" r="1" fill="#123442" />
          <circle cx="42.2" cy="51.5" r="1" fill="#123442" />
        </g>}

      {id === "gemini" && <g>
          {
    /* Twin facing profiles with flowing navy hair */
  }
          <path d="M39 29 C30 27, 23 35, 25 46 L27 57 C33 58, 38 56, 39 50 Z" fill="#123442" />
          <path d="M41 29 C50 27, 57 35, 55 46 L53 57 C47 58, 42 56, 41 50 Z" fill="#123442" />
          {
    /* Left profile face */
  }
          <path d="M33 34 C38 34, 39 40, 39 44 L36 45 L38.5 48 C37 51, 34 52, 31 50 Z" fill="#E8CFA0" />
          {
    /* Right profile face */
  }
          <path d="M47 34 C42 34, 41 40, 41 44 L44 45 L41.5 48 C43 51, 46 52, 49 50 Z" fill="#E8CFA0" />
          {
    /* Vertical twin line */
  }
          <line x1="40" y1="24" x2="40" y2="59" stroke="#C59A45" strokeWidth="1.2" />
          {
    /* Crescent moon above */
  }
          <path d="M37 19 A4 4 0 1 0 43 19 A3 3 0 1 1 37 19 Z" fill="#C59A45" />
          <circle cx="35.5" cy="40.5" r="0.9" fill="#123442" />
          <circle cx="44.5" cy="40.5" r="0.9" fill="#123442" />
          {
    /* Gold leaf crown hints */
  }
          <path d="M24 44 L19 41 M24 49 L19 48 M56 44 L61 41 M56 49 L61 48" stroke="#C59A45" strokeWidth="1.2" strokeLinecap="round" />
        </g>}

      {id === "cancer" && <g>
          {
    /* Crab claws */
  }
          <path
    d="M28 40 C20 35, 19 25, 28 24 C25 28, 26 32, 31 32 C31 28, 33 25, 35 28"
    stroke="#123442"
    strokeWidth="2.4"
    strokeLinecap="round"
    fill="#C59A45"
  />
          <path
    d="M52 40 C60 35, 61 25, 52 24 C55 28, 54 32, 49 32 C49 28, 47 25, 45 28"
    stroke="#123442"
    strokeWidth="2.4"
    strokeLinecap="round"
    fill="#C59A45"
  />
          {
    /* Legs */
  }
          <path
    d="M27 43 L18 46 M28 47 L19 52 M30 51 L23 57 M53 43 L62 46 M52 47 L61 52 M50 51 L57 57"
    stroke="#123442"
    strokeWidth="1.9"
    strokeLinecap="round"
  />
          {
    /* Shell */
  }
          <ellipse cx="40" cy="45" rx="12" ry="9" fill="#C59A45" stroke="#123442" strokeWidth="1.5" />
          <path d="M32 45 Q40 39 48 45 M34 49 Q40 44 46 49" stroke="#123442" strokeWidth="1.1" fill="none" />
          {
    /* Crescent above */
  }
          <path d="M36.5 20 A4.5 4.5 0 1 0 43.5 20 A3.3 3.3 0 1 1 36.5 20 Z" fill="#123442" />
        </g>}

      {id === "leo" && <g>
          {
    /* Radiant golden mane petals */
  }
          {Array.from({ length: 12 }).map((_, i) => <ellipse
    key={i}
    cx="40"
    cy="26"
    rx="4.5"
    ry="7.5"
    transform={`rotate(${i * 30} 40 42)`}
    fill={i % 2 === 0 ? "#123442" : "#C59A45"}
  />)}
          {
    /* Inner lion face */
  }
          <circle cx="40" cy="42" r="11" fill="#F2E2BA" stroke="#123442" strokeWidth="1.3" />
          <path d="M35 39 L37 40 M45 39 L43 40" stroke="#123442" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M37 45 H43 L40 48 Z" fill="#123442" />
          <path d="M40 48 V50.5 M37 51 Q40 53 43 51" stroke="#123442" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          {
    /* Sun star above */
  }
          <path d="M40 12 L41.5 16 L45.5 17 L41.5 18.5 L40 22 L38.5 18.5 L34.5 17 L38.5 16 Z" fill="#C59A45" />
        </g>}

      {id === "virgo" && <g>
          {
    /* Flowing dark-teal hair */
  }
          <path
    d="M40 22 C26 22, 22 36, 26 52 C28 57, 32 59, 34 55 C30 48, 32 39, 40 39 C48 39, 50 48, 46 55 C48 59, 52 57, 54 52 C58 36, 54 22, 40 22 Z"
    fill="#123442"
  />
          {
    /* Face */
  }
          <ellipse cx="40" cy="39" rx="8.5" ry="11" fill="#F1DFBD" stroke="#123442" strokeWidth="1.1" />
          {
    /* Serene closed eyes */
  }
          <path d="M34.5 39 Q36.8 41 39 39" stroke="#123442" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <path d="M41 39 Q43.2 41 45.5 39" stroke="#123442" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <path d="M38 45 Q40 46.8 42 45" stroke="#B68934" strokeWidth="1.1" strokeLinecap="round" fill="none" />
          {
    /* Golden tiara & crescent */
  }
          <path d="M33 29 Q40 24 47 29" stroke="#C59A45" strokeWidth="1.6" fill="none" />
          <path d="M37 21 A3.5 3.5 0 1 0 43 21 A2.6 2.6 0 1 1 37 21 Z" fill="#C59A45" />
          {
    /* Botanical side accents */
  }
          <path d="M22 46 Q18 51 24 55 M58 46 Q62 51 56 55" stroke="#C59A45" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        </g>}

      {id === "libra" && <g>
          {
    /* Central pillar & ornate base */
  }
          <line x1="40" y1="22" x2="40" y2="56" stroke="#123442" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M30 56 H50 M33 59 H47" stroke="#C59A45" strokeWidth="2" strokeLinecap="round" />
          {
    /* Balanced beam */
  }
          <path d="M20 30 Q40 25 60 30" stroke="#C59A45" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          {
    /* Left pan holding Sun */
  }
          <path d="M22 30 L17 44 H27 Z" stroke="#123442" strokeWidth="1.1" fill="none" />
          <path d="M16 44 Q22 49 28 44 Z" fill="#123442" />
          <circle cx="22" cy="40" r="2.6" fill="#C59A45" />
          {
    /* Right pan holding Crescent Moon */
  }
          <path d="M58 30 L53 44 H63 Z" stroke="#123442" strokeWidth="1.1" fill="none" />
          <path d="M52 44 Q58 49 64 44 Z" fill="#123442" />
          <path d="M56.5 38 A2.8 2.8 0 1 0 60.5 41 A2.1 2.1 0 1 1 56.5 38 Z" fill="#C59A45" />
          {
    /* Top star */
  }
          <circle cx="40" cy="21" r="2.5" fill="#C59A45" />
        </g>}

      {id === "scorpio" && <g>
          <SprigPair />
          {
    /* Scorpion pincers */
  }
          <path
    d="M35 30 C29 27, 29 21, 33 20 M45 30 C51 27, 51 21, 47 20"
    stroke="#123442"
    strokeWidth="2.2"
    strokeLinecap="round"
    fill="none"
  />
          {
    /* Legs */
  }
          <path
    d="M36 36 L27 34 M36 41 L27 42 M37 46 L29 49 M44 36 L53 34 M44 41 L53 42 M43 46 L51 49"
    stroke="#123442"
    strokeWidth="1.5"
    strokeLinecap="round"
  />
          {
    /* Segmented body & curving tail */
  }
          <ellipse cx="40" cy="36" rx="4.2" ry="3.2" fill="#123442" />
          <ellipse cx="40" cy="42" rx="4.4" ry="3.2" fill="#123442" />
          <ellipse cx="40" cy="48" rx="3.8" ry="3" fill="#123442" />
          <path
    d="M40 51 C40 60, 50 61, 50 54 C50 51, 47 50, 45.5 52"
    stroke="#123442"
    strokeWidth="2.5"
    strokeLinecap="round"
    fill="none"
  />
          <circle cx="45" cy="52.5" r="1.4" fill="#C59A45" />
        </g>}

      {id === "sagittarius" && <g>
          <SprigPair />
          {
    /* Bow arc */
  }
          <path d="M22 42 Q40 18 58 42" stroke="#123442" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          {
    /* Bowstring */
  }
          <path d="M22 42 L40 48 L58 42" stroke="#C59A45" strokeWidth="1.2" fill="none" />
          {
    /* Upward golden arrow */
  }
          <line x1="40" y1="58" x2="40" y2="20" stroke="#123442" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M40 16 L35.5 24 L40 21.5 L44.5 24 Z" fill="#C59A45" />
          {
    /* Arrow feathers */
  }
          <path d="M40 52 L35 58 M40 52 L45 58 M40 48 L36 53 M40 48 L44 53" stroke="#C59A45" strokeWidth="1.5" strokeLinecap="round" />
          {
    /* Crescent motif */
  }
          <path d="M35 38 A6 6 0 0 0 45 38" stroke="#C59A45" strokeWidth="1.5" fill="none" />
        </g>}

      {id === "capricorn" && <g>
          <SprigPair />
          {
    /* Sweeping goat horns */
  }
          <path
    d="M35 31 C28 19, 17 22, 23 36 C25 32, 30 30, 34 33"
    stroke="#123442"
    strokeWidth="2.5"
    strokeLinecap="round"
    fill="#C59A45"
  />
          <path
    d="M45 31 C52 19, 63 22, 57 36 C55 32, 50 30, 46 33"
    stroke="#123442"
    strokeWidth="2.5"
    strokeLinecap="round"
    fill="#C59A45"
  />
          {
    /* Face */
  }
          <path d="M32 32 H48 L44 54 C42.5 59, 37.5 59, 36 54 Z" fill="#123442" />
          <circle cx="36" cy="40" r="1.2" fill="#E8C97E" />
          <circle cx="44" cy="40" r="1.2" fill="#E8C97E" />
          <path d="M40 41 V52" stroke="#C59A45" strokeWidth="1.2" strokeLinecap="round" />
          {
    /* Beard tuft */
  }
          <path d="M37 56 L40 62 L43 56" stroke="#123442" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </g>}

      {id === "aquarius" && <g>
          {
    /* Water waves streaming from top */
  }
          <path d="M29 22 Q34 18 40 22 T51 22" stroke="#C59A45" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          {
    /* Amphora vase */
  }
          <path d="M34 26 H46 L44 33 H36 Z" fill="#C59A45" stroke="#123442" strokeWidth="1.1" />
          <path
    d="M36 33 C28 36, 27 50, 34 57 H46 C53 50, 52 36, 44 33 Z"
    fill="#123442"
  />
          {
    /* Handles */
  }
          <path d="M33 36 C25 36, 25 46, 31 46 M47 36 C55 36, 55 46, 49 46" stroke="#C59A45" strokeWidth="1.8" fill="none" />
          {
    /* Decorative zig-zag waves across vase */
  }
          <path d="M31 43 Q35.5 39 40 43 T49 43" stroke="#E7C980" strokeWidth="1.4" fill="none" />
          <path d="M32 49 Q36 45 40 49 T48 49" stroke="#E7C980" strokeWidth="1.4" fill="none" />
          <path d="M33 60 H47" stroke="#C59A45" strokeWidth="2" strokeLinecap="round" />
        </g>}

      {id === "pisces" && <g>
          {
    /* Two curved yin-yang fish */
  }
          <path
    d="M31 24 C20 29, 20 49, 32 54 C28 47, 29 36, 36 30 C38 28, 37 22, 31 24 Z"
    fill="#123442"
  />
          <path
    d="M49 56 C60 51, 60 31, 48 26 C52 33, 51 44, 44 50 C42 52, 43 58, 49 56 Z"
    fill="#C59A45"
  />
          {
    /* Tails */
  }
          <path d="M31 54 L27 60 L35 58 Z" fill="#123442" />
          <path d="M49 26 L53 20 L45 22 Z" fill="#C59A45" />
          {
    /* Connecting golden wave cord */
  }
          <path d="M30 40 Q40 37 50 40" stroke="#C59A45" strokeWidth="1.3" strokeDasharray="2 2" fill="none" />
          <circle cx="30" cy="30" r="1.2" fill="#F5ECD8" />
          <circle cx="50" cy="50" r="1.2" fill="#123442" />
        </g>}
    </svg>;
};
const ShopByRashiBanner = ({
  products,
  onNavigate,
  onOpenProduct
}) => {
  const [selectedRashi, setSelectedRashi] = useState(null);
  const [showAllModal, setShowAllModal] = useState(false);
  const matchingProducts = useMemo(() => {
    if (!selectedRashi) return [];
    const q = selectedRashi.rulerQuery.toLowerCase();
    const byGraha = products.filter(
      (p) => p.publishStatus === "published" && (p.graha.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || p.tags.some((t) => t.toLowerCase().includes(q)))
    );
    const byCat = products.filter(
      (p) => p.publishStatus === "published" && selectedRashi.preferredCategories.includes(p.category) && !byGraha.some((g) => g.id === p.id)
    );
    return [...byGraha, ...byCat].slice(0, 4);
  }, [selectedRashi, products]);
  return <section
    aria-labelledby="shop-by-rashi-heading"
    className="relative w-full overflow-hidden border-y border-[#ECE0C9] bg-[radial-gradient(ellipse_at_center,#FDF9F0_0%,#FBF2E2_58%,#F4E5CA_100%)] py-12 sm:py-16 lg:py-[72px]"
  >
      {
    /* Top-Left & Top-Right Botanical Gold Mandala Watermarks */
  }
      <CornerMandala className="absolute -top-24 -left-24 sm:-top-20 sm:-left-20 w-[230px] h-[230px] sm:w-[320px] sm:h-[320px] lg:w-[380px] lg:h-[380px]" />
      <CornerMandala className="absolute -top-24 -right-24 sm:-top-20 sm:-right-20 w-[230px] h-[230px] sm:w-[320px] sm:h-[320px] lg:w-[380px] lg:h-[380px] -scale-x-100" />

      {
    /* Scattered 4-Point Gold Star Sparkles */
  }
      <StarSparkle size={20} className="hidden sm:block absolute top-[38%] left-[10%] opacity-80" />
      <StarSparkle size={24} className="hidden sm:block absolute top-[18%] right-[14%] opacity-85" />
      <StarSparkle size={22} className="absolute bottom-[10%] left-[4%] sm:left-[5%] opacity-75" />
      <StarSparkle size={18} className="absolute bottom-[6%] right-[5%] sm:right-[7%] opacity-75" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center">
        {
    /* Centered Header */
  }
        <div className="text-center flex flex-col items-center gap-2.5 mb-8 sm:mb-11">
          <span className="font-label text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B68934]">
            Discover Your Zodiac Match
          </span>
          <h2
    id="shop-by-rashi-heading"
    className="font-headline text-[32px] sm:text-[44px] lg:text-[50px] font-medium text-[#0E1F2F] leading-[1.08] tracking-[-0.015em]"
  >
            Shop by Rashi
          </h2>
          <BotanicalDivider />
          <p className="font-body text-[13.5px] sm:text-[15.5px] text-[#1A2B3A] max-w-md mt-1">
            Bracelets &amp; gemstones matched to your Rashi.
          </p>
        </div>

        {/* 12 Zodiac Emblems — 6 columns × 2 rows on mobile, tablet, and desktop */}
        <div className="w-full max-w-[1160px] mx-auto grid grid-cols-6 gap-y-5 gap-x-1 sm:gap-x-3 lg:gap-x-0 mb-10 sm:mb-12">
          {RASHI_LIST.map((rashi, idx) => (
            <button
              key={rashi.id}
              type="button"
              onClick={() => setSelectedRashi(rashi)}
              className={`group relative flex flex-col items-center gap-1.5 sm:gap-2.5 px-0.5 sm:px-2 py-1.5 sm:py-2 min-w-0 transition-transform duration-200 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C59A45] rounded-xl cursor-pointer ${
                idx % 6 !== 0 ? "lg:border-l lg:border-[#E5D7BE]" : ""
              } ${idx >= 6 ? "lg:border-t lg:border-[#E5D7BE]/70 lg:pt-5" : ""}`}
              aria-label={`Explore ${rashi.en} (${rashi.sanskrit}) matches`}
            >
              <span className="w-[42px] h-[42px] min-[400px]:w-[48px] min-[400px]:h-[48px] sm:w-[68px] sm:h-[68px] lg:w-[74px] lg:h-[74px] rounded-full bg-gradient-to-b from-white to-[#F7F1E5] p-1 sm:p-1.5 shadow-[0_8px_18px_-10px_rgba(14,31,47,0.22)] ring-1 ring-[#EAE0CB] group-hover:ring-[#C59A45] group-hover:shadow-[0_14px_28px_-10px_rgba(197,154,69,0.38)] transition-all duration-200 flex items-center justify-center shrink-0">
                <RashiEmblemSvg id={rashi.id} className="w-full h-full transition-transform duration-300 group-hover:scale-105" />
              </span>
              <span className="font-body text-[9.5px] min-[400px]:text-[10.5px] sm:text-[13px] font-medium text-[#182736] group-hover:text-[#0E1F2F] leading-tight text-center break-words w-full">
                {rashi.en}
              </span>
            </button>
          ))}
        </div>

        {
    /* Centered Navy-to-Teal Pill CTA with Gold Border & Gold Arrow Circle */
  }
        <button
    type="button"
    onClick={() => setShowAllModal(true)}
    className="group inline-flex items-center gap-4 pl-7 sm:pl-8 pr-2 py-2 rounded-full bg-[linear-gradient(90deg,#0D1B2A_0%,#164452_100%)] border-[1.5px] border-[#C59A45] shadow-[0_14px_28px_-10px_rgba(13,27,42,0.48)] hover:shadow-[0_16px_32px_-8px_rgba(13,27,42,0.62)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
  >
          <span className="font-label text-[13.5px] sm:text-[14.5px] font-semibold text-white tracking-[0.02em] whitespace-nowrap">
            Explore All Rashis
          </span>
          <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#C59A45] text-[#0E1F2F] flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5">
            <ArrowRight className="w-4 h-4 sm:w-[18px] sm:h-[18px]" strokeWidth={2} aria-hidden="true" />
          </span>
        </button>
      </div>

      {
    /* Interactive Single-Rashi Match Modal */
  }
      {selectedRashi && <div
    role="dialog"
    aria-modal="true"
    aria-label={`${selectedRashi.en} (${selectedRashi.sanskrit}) recommendations`}
    className="fixed inset-0 z-50 flex justify-center overflow-y-auto overscroll-contain bg-[#0D1B2A]/55 backdrop-blur-[3px] p-3 sm:p-6"
    onClick={() => setSelectedRashi(null)}
  >
          <div
    className="relative my-auto shrink-0 w-full max-w-2xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[88vh] overflow-y-auto overscroll-contain rounded-[18px] border border-[#DFCEB0] bg-[#FDF9F0] shadow-2xl p-5 sm:p-7"
    onClick={(e) => e.stopPropagation()}
  >
            <button
    type="button"
    onClick={() => setSelectedRashi(null)}
    aria-label="Close Rashi guide"
    className="absolute top-4 right-4 w-9 h-9 rounded-full border border-[#E5D7BE] bg-white hover:border-[#0E1F2F] flex items-center justify-center text-[#0E1F2F] cursor-pointer"
  >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 border-b border-[#EAE0CB] pb-5">
              <div className="w-20 h-20 rounded-full bg-white p-1.5 ring-1 ring-[#C59A45] shadow-md shrink-0">
                <RashiEmblemSvg id={selectedRashi.id} />
              </div>
              <div className="text-center sm:text-left pr-0 sm:pr-8">
                <span className="font-label text-[10.5px] uppercase tracking-[0.16em] text-[#B68934] font-semibold">
                  {selectedRashi.sanskrit} Rashi · {selectedRashi.element}
                </span>
                <h3 className="font-headline text-[28px] font-medium text-[#0E1F2F] leading-tight">
                  {selectedRashi.en} ({selectedRashi.sanskrit})
                </h3>
                <p className="font-label text-[12px] font-semibold text-[#164452] mt-0.5">
                  Ruling Planet: {selectedRashi.ruler}
                </p>
                <p className="font-body text-[13px] text-[#354452] mt-2 leading-relaxed">
                  {selectedRashi.guidance}
                </p>
              </div>
            </div>

            <div className="py-5">
              <h4 className="font-label text-[11px] uppercase tracking-[0.14em] text-[#B68934] font-semibold mb-3">
                Curated Store Matches
              </h4>
              {matchingProducts.length === 0 ? <p className="font-body text-[13px] text-[#52606C]">
                  Browse our full catalog or book a personal consultation for tailored recommendations.
                </p> : <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {matchingProducts.map((prod) => <button
    key={prod.id}
    type="button"
    onClick={() => {
      setSelectedRashi(null);
      onOpenProduct(prod.id);
    }}
    className="group text-left bg-white border border-[#EAE0CB] hover:border-[#C59A45] rounded-[12px] overflow-hidden flex flex-col cursor-pointer transition-colors"
  >
                      <div className="aspect-square bg-[#F5EFE4] overflow-hidden">
                        <SmartImage
    imageKey={prod.imageKey}
    src={prod.imageUrl}
    alt={prod.name}
    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
  />
                      </div>
                      <div className="p-2.5 flex flex-col gap-0.5">
                        <span className="font-title text-[11.5px] font-semibold text-[#0E1F2F] line-clamp-2 leading-snug">
                          {prod.name}
                        </span>
                        <span className="font-mono text-[11.5px] font-semibold text-[#8B4726] tabular-nums">
                          {formatINR(prod.price)}
                        </span>
                      </div>
                    </button>)}
                </div>}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 border-t border-[#EAE0CB] pt-4">
              <div className="w-full flex flex-wrap items-center justify-center gap-2.5">
                <button
    type="button"
    onClick={() => {
      const cat = selectedRashi.preferredCategories[0] ?? "All";
      setSelectedRashi(null);
      onNavigate("shop", { categoryFilter: cat, searchQuery: "" });
    }}
    className="rounded-full bg-[linear-gradient(90deg,#0D1B2A_0%,#164452_100%)] text-white px-5 py-2.5 font-label text-[11.5px] font-semibold uppercase tracking-[0.06em] border border-[#C59A45] cursor-pointer"
  >
                  Shop {selectedRashi.en} Matches →
                </button>
                <button
    type="button"
    onClick={() => {
      setSelectedRashi(null);
      onNavigate("kundali");
    }}
    className="rounded-full bg-white hover:bg-[#F5ECD8] text-[#0E1F2F] border border-[#DFCEB0] px-4 py-2 font-label text-[11px] font-semibold cursor-pointer"
  >
                  Free Kundali
                </button>
                <button
    type="button"
    onClick={() => {
      setSelectedRashi(null);
      onNavigate("astrology", { consultationService: "Astrology" });
    }}
    className="rounded-full bg-[#8B4726] hover:bg-[#70381C] text-white px-4 py-2 font-label text-[11px] font-semibold cursor-pointer"
  >
                  Book Consultation
                </button>
              </div>
            </div>
          </div>
        </div>}

      {
    /* Interactive Explore All 12 Rashis Directory Modal */
  }
      {showAllModal && <div
    role="dialog"
    aria-modal="true"
    aria-label="All 12 Rashis Directory"
    className="fixed inset-0 z-50 flex justify-center overflow-y-auto overscroll-contain bg-[#0D1B2A]/55 backdrop-blur-[3px] p-3 sm:p-6"
    onClick={() => setShowAllModal(false)}
  >
          <div
    className="relative my-auto shrink-0 w-full max-w-4xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[88vh] overflow-y-auto overscroll-contain rounded-[18px] border border-[#DFCEB0] bg-[#FDF9F0] shadow-2xl p-5 sm:p-7"
    onClick={(e) => e.stopPropagation()}
  >
            <button
    type="button"
    onClick={() => setShowAllModal(false)}
    aria-label="Close all Rashis directory"
    className="absolute top-4 right-4 w-9 h-9 rounded-full border border-[#E5D7BE] bg-white hover:border-[#0E1F2F] flex items-center justify-center text-[#0E1F2F] cursor-pointer"
  >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center mb-6 pr-6 sm:pr-0">
              <span className="font-label text-[10.5px] uppercase tracking-[0.2em] text-[#B68934] font-semibold">
                Vedic Zodiac Directory
              </span>
              <h3 className="font-headline text-[28px] sm:text-[34px] font-medium text-[#0E1F2F]">
                Explore All 12 Rashis
              </h3>
              <p className="font-body text-[13px] text-[#354452] mt-1">
                Select any Rashi to view its ruling Graha, guidance note, and matching sacred products.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {RASHI_LIST.map((r) => <button
    key={r.id}
    type="button"
    onClick={() => {
      setShowAllModal(false);
      setSelectedRashi(r);
    }}
    className="group bg-white border border-[#EAE0CB] hover:border-[#C59A45] rounded-[14px] p-3.5 flex flex-col items-center text-center gap-2 transition-all hover:-translate-y-0.5 cursor-pointer"
  >
                  <span className="w-16 h-16 rounded-full bg-[#FAF4E8] p-1 ring-1 ring-[#EAE0CB] group-hover:ring-[#C59A45]">
                    <RashiEmblemSvg id={r.id} />
                  </span>
                  <div>
                    <span className="block font-headline text-[16px] font-medium text-[#0E1F2F]">
                      {r.en}
                    </span>
                    <span className="block font-label text-[10.5px] text-[#B68934] font-semibold">
                      {r.sanskrit}
                    </span>
                    <span className="block font-body text-[11px] text-[#52606C] mt-0.5">
                      {r.ruler}
                    </span>
                  </div>
                </button>)}
            </div>
          </div>
        </div>}
    </section>;
};
export {
  CornerMandala,
  RashiEmblemSvg,
  ShopByRashiBanner,
  StarSparkle
};
