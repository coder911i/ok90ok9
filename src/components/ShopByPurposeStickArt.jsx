import React from "react";
import { ArrowRight } from "lucide-react";
import { CornerMandala, StarSparkle } from "./ShopByRashiBanner";
import { getCategoryDisplayName } from "./SubcategoryIcon";
import shaligramVishnuImg from "../assets/images/purpose_shaligram_vishnu_1798458001291.jpg";
import shivaAltarImg from "../assets/images/purpose_shiva_altar_1798458002153.jpg";
import dattatreyaGraceImg from "../assets/images/purpose_dattatreya_grace_1798458001345.jpg";
import poojaHawanWatercolorImg from "../assets/images/bento_pooja_watercolor_1798459470519.jpg";
import sacredMistWatercolorImg from "../assets/images/purpose_mist_watercolor_1798459473458.jpg";
import rudrakshaFocusWatercolorImg from "../assets/images/bento_rudraksha_watercolor_1798459472970.jpg";
import braceletsWristWatercolorImg from "../assets/images/purpose_bracelet_watercolor_1798459474496.jpg";
import shankhOfferingsWatercolorImg from "../assets/images/bento_shankh_watercolor_1798459472541.jpg";

const EditorialImageIllustration = ({ src, alt, positionClass = "object-center", scaleClass = "" }) => (
  <div className="relative w-full h-full overflow-hidden rounded-[10px] bg-[#FAF4E8]">
    <img
      src={src}
      alt={alt}
      loading="eager"
      decoding="async"
      referrerPolicy="no-referrer"
      className={`w-full h-full object-cover ${positionClass} ${scaleClass} transition-transform duration-500 ease-out group-hover:scale-[1.06]`}
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[10px] ring-1 ring-inset ring-[#C3A362]/35"
    />
  </div>
);



const PURPOSE_ITEMS = [
  {
    id: "heritage",
    title: "Shaligram & Vishnu Grace",
    subtitle: "Laddu Gopal, Sudarshan & Laxmi-Narayan Shaligram ji",
    category: "Shaligram",
    art: (
      <EditorialImageIllustration
        src={shaligramVishnuImg}
        alt="Sacred Gandaki Shaligram and Vishnu worship botanical illustration"
      />
    )
  },
  {
    id: "altar",
    title: "Shiva Altar Worship",
    subtitle: "Narmadeshwar, Parad, Brass, Copper & Quartz Shivlings",
    category: "Shivling",
    art: (
      <EditorialImageIllustration
        src={shivaAltarImg}
        alt="Sacred Narmadeshwar Shivling with Bilva leaves 2D illustration"
      />
    )
  },
  {
    id: "peace",
    title: "Dattatreya & Japa Grace",
    subtitle: "108-bead Tulsi, Chandan, Karungali & Paduka worship",
    category: "Tulsi & Wood Malas",
    art: (
      <EditorialImageIllustration
        src={dattatreyaGraceImg}
        alt="Dattatreya triple halo, sacred Paduka and Rudraksha mala illustration"
      />
    )
  },
  {
    id: "puja",
    title: "Daily Puja & Havan",
    subtitle: "Loban hawan kunds, temple dhoop sticks & ritual care",
    category: "Pooja Essentials",
    art: (
      <EditorialImageIllustration
        src={poojaHawanWatercolorImg}
        alt="Antique brass hawan kund, diya lamp, marigold blossoms and temple bell watercolor illustration"
        positionClass="object-[88%_55%]"
      />
    )
  },
  {
    id: "aroma",
    title: "Sacred Fragrances",
    subtitle: "Lotus, Rose, Kesar, Chandan & Oud devotional sprays",
    category: "Sacred Devotional Mist",
    art: (
      <EditorialImageIllustration
        src={sacredMistWatercolorImg}
        alt="Vintage sacred devotional mist glass bottle with lotus and saffron watercolor illustration"
      />
    )
  },
  {
    id: "focus",
    title: "Focus & Rudraksh",
    subtitle: "3 to 7 Mukhi Nepal Rudraksh beads & daily malas",
    category: "Rudraksh",
    art: (
      <EditorialImageIllustration
        src={rudrakshaFocusWatercolorImg}
        alt="Authentic Nepal Rudraksha beads and 108-bead japa mala with bilva leaves watercolor illustration"
        positionClass="object-[92%_50%]"
        scaleClass="scale-[1.08]"
      />
    )
  },
  {
    id: "balance",
    title: "Everyday Wristwear",
    subtitle: "Pyrite, Tiger Eye, Lapis, Karungali & Tulsi bracelets",
    category: "Bracelets",
    art: (
      <EditorialImageIllustration
        src={braceletsWristWatercolorImg}
        alt="Beaded tiger eye, karungali, pyrite and aventurine spiritual bracelets watercolor illustration"
      />
    )
  },
  {
    id: "harmony",
    title: "Traditional Offerings",
    subtitle: "Moti & Padam Shankh, stands, Kowries & Gomti Chakra",
    category: "Shankh & Sea Shells",
    art: (
      <EditorialImageIllustration
        src={shankhOfferingsWatercolorImg}
        alt="Natural Dakshinavarti Shankh on brass stand with cowrie shells and Gomti chakra watercolor illustration"
        positionClass="object-[90%_52%]"
      />
    )
  }
];

const CategoryStickArtIcon = ({
  category,
  className = "w-6 h-6"
}) => {
  const c = category.toLowerCase();
  if (c.includes("pooja") || c.includes("puja")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 4c2 2.6 3.2 4.5 2.4 7a2.6 2.6 0 0 1-4.8 0C8.8 8.5 10 6.6 12 4Z" />
        <path d="M4 14h16l-2 4H6l-2-4Z" />
        <path d="M7 18h10l-1 2.5H8L7 18Z" />
      </svg>
    );
  }
  if (c.includes("mist") || c.includes("spray") || c.includes("fragrance")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="8" y="3" width="6" height="3.5" rx="0.8" />
        <path d="M6.5 10a2.5 2.5 0 0 1 2.5-2.5h4a2.5 2.5 0 0 1 2.5 2.5v8.5A2.5 2.5 0 0 1 13 21H9a2.5 2.5 0 0 1-2.5-2.5V10Z" />
        <path d="M16.5 5h.01M19.5 4h.01M19 7.5h.01" strokeWidth="2.2" />
      </svg>
    );
  }
  if (c.includes("rudraksh")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="2" />
        <path d="M12 4v6M19.6 9.5l-5.7 1.8M16.7 18.5l-3.5-4.9M7.3 18.5l3.5-4.9M4.4 9.5l5.7 1.8" />
      </svg>
    );
  }
  if (c.includes("shankh") || c.includes("shell")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 12.5C5 8.5 8.5 5 13.5 5c3.5 0 6 2.2 6.2 5.5.2 4-2.5 7.5-7 8.3-3.5.6-7-1.8-8.7-6.3Z" />
        <path d="M9 7.2c1.8 2.4 1.8 7 0 9.6M13.5 5.4c2 3 2 8.2 0 12.5" />
      </svg>
    );
  }
  if (c.includes("bracelet")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        {[
          [12, 5],
          [16.9, 7],
          [19, 12],
          [16.9, 17],
          [12, 19],
          [7.1, 17],
          [5, 12],
          [7.1, 7]
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="2.1" />
        ))}
      </svg>
    );
  }
  if (c.includes("tulsi") || c.includes("mala") || c.includes("wood")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="9.5" r="5.5" strokeDasharray="2.5 2.5" />
        <circle cx="12" cy="15.5" r="1.8" />
        <path d="M12 17.3V21M12 18.5l-2 2.5M12 18.5l2 2.5" />
      </svg>
    );
  }
  if (c.includes("shivling")) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8.5 15V8.5a3.5 3.5 0 0 1 7 0V15" />
        <path d="M10.2 9.5h3.6M10.2 12h3.6" />
        <path d="M4 15h16.5c.8 0 .8 2 0 2H4.5a1 1 0 0 1-.5-2Z" />
        <path d="M7.5 17h9l-1 3.2h-7L7.5 17Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <ellipse cx="12" cy="12" rx="8.5" ry="7" />
      <path d="M12 12m-1 0a1 1 0 1 0 2 0a2.8 2.8 0 1 0-5.6 0a4.6 4.6 0 1 0 9.2 0" />
    </svg>
  );
};

const ShopByPurposeStickArt = ({
  products,
  onSelectCategory,
  onViewAll
}) => {
  const categoryCounts = React.useMemo(() => {
    const map = new Map();
    for (const p of products) {
      map.set(p.category, (map.get(p.category) || 0) + 1);
    }
    return map;
  }, [products]);
  const itemsWithCounts = PURPOSE_ITEMS.filter((item) => (categoryCounts.get(item.category) || 0) > 0);
  const displayItems = itemsWithCounts.length >= 4 ? itemsWithCounts : PURPOSE_ITEMS;

  return (
    <section
      aria-labelledby="shop-by-purpose-heading"
      className="relative w-full bg-[radial-gradient(ellipse_at_top,#FFFDF8_0%,#FBF5EA_62%,#F6ECDC_100%)] border-b border-[#EAE2D6] py-12 sm:py-16 overflow-hidden"
    >
      <CornerMandala className="absolute -top-20 -left-20 sm:-top-24 sm:-left-24 w-[210px] h-[210px] sm:w-[300px] sm:h-[300px] lg:w-[360px] lg:h-[360px]" />
      <CornerMandala className="absolute -top-20 -right-20 sm:-top-24 sm:-right-24 w-[210px] h-[210px] sm:w-[300px] sm:h-[300px] lg:w-[360px] lg:h-[360px] -scale-x-100" />
      <CornerMandala className="hidden sm:block absolute -bottom-28 -left-24 lg:-bottom-32 lg:-left-28 w-[260px] h-[260px] lg:w-[340px] lg:h-[340px] -scale-y-100 opacity-75" />
      <CornerMandala className="hidden sm:block absolute -bottom-28 -right-24 lg:-bottom-32 lg:-right-28 w-[260px] h-[260px] lg:w-[340px] lg:h-[340px] -scale-x-100 -scale-y-100 opacity-75" />
      <StarSparkle size={18} className="absolute top-10 left-[8%] sm:left-[15%] opacity-75" />
      <StarSparkle size={22} className="absolute top-16 right-[7%] sm:right-[14%] opacity-80" />
      <StarSparkle size={16} className="hidden sm:block absolute bottom-10 left-[12%] opacity-65" />
      <StarSparkle size={20} className="hidden sm:block absolute bottom-12 right-[12%] opacity-70" />

      <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-9">
        <div className="text-center max-w-2xl mx-auto flex flex-col items-center gap-2">
          <span className="font-label text-[11px] uppercase tracking-[0.16em] text-[#8B4726] font-semibold">
            Shop by Purpose
          </span>
          <h2
            id="shop-by-purpose-heading"
            className="font-headline text-[30px] sm:text-[40px] leading-[1.12] font-normal text-[#221C18]"
          >
            Sacred Essentials for <em className="italic text-[#8B4726]">Every Intention</em>
          </h2>
          <div className="flex items-center justify-center gap-3 my-1" aria-hidden="true">
            <span className="w-16 h-px bg-gradient-to-r from-transparent to-[#C3A362]" />
            <span className="text-[#C3A362] text-[12px]">✦</span>
            <span className="w-16 h-px bg-gradient-to-l from-transparent to-[#C3A362]" />
          </div>
          <p className="font-body text-[13.5px] sm:text-[14.5px] text-[#5E554D] leading-relaxed">
            Explore authentic collections by Shaligram &amp; Vishnu grace, Shiva altar worship, Dattatreya &amp; japa, sacred fragrances, and daily rituals.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
          {displayItems.map((item) => {
            const count = categoryCounts.get(item.category) || 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectCategory(item.category)}
                className="group relative h-full bg-white hover:bg-[#FFFEFA] border border-[#E2D4BD] hover:border-[#8B4726] rounded-[16px] p-3.5 sm:p-4 flex flex-col items-center justify-between text-center gap-3.5 transition-all duration-200 hover:-translate-y-1 shadow-[0_6px_18px_-12px_rgba(34,28,24,0.14)] hover:shadow-[0_18px_34px_-16px_rgba(139,71,38,0.22)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#8B4726]"
              >
                <div className="w-full aspect-[4/3] flex items-center justify-center rounded-[12px] bg-[#FCF7EC] border border-[#EAE0CE] p-1 overflow-hidden shrink-0">
                  {item.art}
                </div>
                <div className="flex flex-col items-center justify-between gap-2 min-w-0 w-full flex-1 px-0.5">
                  <div className="flex flex-col items-center gap-1 min-w-0 w-full">
                    <h3 className="font-headline text-[15px] sm:text-[17.5px] leading-snug font-medium text-[#221C18] group-hover:text-[#8B4726] transition-colors">
                      {item.title}
                    </h3>
                    <p className="font-body text-[11.5px] sm:text-[12px] text-[#625B54] leading-snug">
                      {item.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 text-[11px] font-label text-[#8B4726] pt-1 w-full min-w-0 tabular-nums border-t border-[#F2EAE0]">
                    <span className="truncate">{getCategoryDisplayName(item.category)}</span>
                    {count > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="whitespace-nowrap font-semibold">{count} items</span>
                      </>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={onViewAll}
            className="group inline-flex items-center gap-3 rounded-full bg-[#1C2A39] hover:bg-[#8B4726] border border-[#C3A362]/80 pl-6 pr-2 py-2 text-white font-label text-[12px] font-semibold tracking-[0.04em] transition-colors cursor-pointer"
          >
            <span>Browse All Collections</span>
            <span className="w-8 h-8 rounded-full bg-[#C3A362] text-[#1E160E] flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};

export {
  CategoryStickArtIcon,
  ShopByPurposeStickArt
};
