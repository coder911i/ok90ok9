import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Lock } from "lucide-react";
import { formatINR, MULANK_DATA } from "../data/seedData";
import { useStore } from "../context/StoreContext";
import { CornerMandala } from "./ShopByRashiBanner";
import { SmartImage } from "./SmartImage";
import { getCategoryDisplayName, isNamastubhyamProduct, NamastubhyamLogoBadge } from "./SubcategoryIcon";
import { AstroDatePicker } from "./ui/AstroDatePicker";

const MUKHI_GOALS = [
  { id: "peace", label: "Peace & Mental Calm", mukhi: 5, desc: "Panchmukhi for Guru wisdom" },
  { id: "wealth", label: "Wealth & Prosperity", mukhi: 7, desc: "Saptamukhi for Mahalakshmi" },
  { id: "career", label: "Leadership & Authority", mukhi: 1, desc: "Ekamukhi for Surya energy" },
  { id: "health", label: "Healing & Vitality", mukhi: 3, desc: "Tinmukhi for Agni balance" },
  { id: "focus", label: "Wisdom & Focus", mukhi: 6, desc: "Chahmukhi for Kartikeya grace" }
];

const MULANK_TO_MUKHI = {
  1: 1,
  2: 2,
  3: 5,
  4: 8,
  5: 4,
  6: 6,
  7: 9,
  8: 7,
  9: 3
};

const MULANK_PLANET_KEYWORDS = {
  1: /surya|sun|ruby|1 mukhi|ekamukhi|rudraksh/i,
  2: /chandra|moon|pearl|shankh|2 mukhi/i,
  3: /guru|jupiter|pukhraj|yellow sapphire|5 mukhi|shaligram/i,
  4: /rahu|gomed|8 mukhi|rudraksh/i,
  5: /budh|mercury|emerald|panna|4 mukhi|tulsi/i,
  6: /shukra|venus|6 mukhi|crystal|quartz|rose|bracelet/i,
  7: /ketu|9 mukhi|yantra|cat/i,
  8: /shani|saturn|neelam|blue sapphire|7 mukhi|karungali/i,
  9: /mangal|mars|coral|moonga|3 mukhi|shivling/i
};

function reduceToSingleDigit(input) {
  let sum = String(input)
    .replace(/\D/g, "")
    .split("")
    .reduce((s, c) => s + parseInt(c || "0", 10), 0);
  while (sum > 9) {
    sum = String(sum)
      .split("")
      .reduce((s, c) => s + parseInt(c || "0", 10), 0);
  }
  return sum === 0 ? 1 : sum;
}

export const HomepageCalculatorsSection = ({
  products,
  onOpenProduct,
  onAddToCart,
  onQuickView,
  navigate
}) => {
  const { profile } = useStore();
  const [activeTab, setActiveTab] = useState("rudraksha");
  const rudrakshaRef = useRef(null);
  const numerologyRef = useRef(null);

  const openCalculatorAuth = (tab = activeTab, calculatorName = "") => {
    const isRudraksha = tab === "rudraksha";
    const resolvedName =
      calculatorName || (isRudraksha ? "Rudraksha Calculator" : "Mulank & Numerology Calculator");
    window.dispatchEvent(
      new CustomEvent("als-open-auth-popup", {
        detail: {
          reason: "calculator",
          calculatorName: resolvedName,
          calculatorTab: tab,
          redirectRoute: "home",
          scrollTarget: isRudraksha ? "rudraksha-calculator" : "numerology-calculator"
        }
      })
    );
  };

  const requireAuth = (tab = activeTab, calculatorName = "") => {
    if (!profile.isSignedIn) {
      openCalculatorAuth(tab, calculatorName);
      return false;
    }
    return true;
  };

  useEffect(() => {
    const handleAuthSuccess = (e) => {
      const tab = e?.detail?.calculatorTab;
      if (tab === "rudraksha" || tab === "numerology") {
        setActiveTab(tab);
        const targetRef = tab === "rudraksha" ? rudrakshaRef : numerologyRef;
        window.setTimeout(() => {
          targetRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 80);
      }
    };
    window.addEventListener("als-auth-success", handleAuthSuccess);
    return () => window.removeEventListener("als-auth-success", handleAuthSuccess);
  }, []);

  /* Rudraksha Calculator State */
  const [selectedGoal, setSelectedGoal] = useState("peace");
  const [rudrakshaDob, setRudrakshaDob] = useState("");
  const [calculatedMukhi, setCalculatedMukhi] = useState(5);

  const handleGoalSelect = (goal) => {
    if (!requireAuth("rudraksha", "Rudraksha Calculator")) return;
    setActiveTab("rudraksha");
    setSelectedGoal(goal);
    const hit = MUKHI_GOALS.find((g) => g.id === goal);
    setCalculatedMukhi(hit ? hit.mukhi : 5);
  };

  const handleRudrakshaDob = (val) => {
    if (!requireAuth("rudraksha", "Rudraksha Calculator")) return;
    setActiveTab("rudraksha");
    setRudrakshaDob(val);
    if (!val) return;
    const dayPart = val.split("-")[2];
    if (!dayPart) return;
    const mulank = reduceToSingleDigit(dayPart);
    setCalculatedMukhi(MULANK_TO_MUKHI[mulank] || 5);
  };

  /* Numerology Calculator State */
  const [numerologyDob, setNumerologyDob] = useState("1994-08-15");
  const [birthDay, setBirthDay] = useState(15);
  const [birthMonth, setBirthMonth] = useState(8);
  const [birthYear, setBirthYear] = useState(1994);
  const [mobileInput, setMobileInput] = useState("");
  const [calculatedMulank, setCalculatedMulank] = useState(6);
  const [calculatedBhagyank, setCalculatedBhagyank] = useState(9);

  const handleNumerologyDob = (val) => {
    if (!requireAuth("numerology", "Mulank & Numerology Calculator")) return;
    setActiveTab("numerology");
    setNumerologyDob(val);
    if (!val) return;
    const [yr, mo, dy] = val.split("-").map((part) => parseInt(part, 10));
    if (!yr || !mo || !dy) return;
    setBirthDay(dy);
    setBirthMonth(mo);
    setBirthYear(yr);
    setCalculatedMulank(reduceToSingleDigit(dy));
    setCalculatedBhagyank(reduceToSingleDigit(`${dy}${mo}${yr}`));
  };

  const calculateNumerology = (e) => {
    e?.preventDefault();
    if (!requireAuth("numerology", "Mulank & Numerology Calculator")) return;
    setActiveTab("numerology");
    setCalculatedMulank(reduceToSingleDigit(birthDay));
    setCalculatedBhagyank(reduceToSingleDigit(`${birthDay}${birthMonth}${birthYear}`));
  };

  const mobileCompound = useMemo(() => {
    if (!profile.isSignedIn) return null;
    const digits = mobileInput.replace(/\D/g, "");
    if (!digits) return null;
    const compound = digits.split("").reduce((s, d) => s + Number(d), 0);
    return { compound, root: reduceToSingleDigit(compound) };
  }, [mobileInput, profile.isSignedIn]);

  const mulankInfo = MULANK_DATA[String(calculatedMulank)] || MULANK_DATA["1"];

  const switchCalculator = (tab) => {
    if (!requireAuth(tab)) return;
    setActiveTab(tab);
    const targetRef = tab === "rudraksha" ? rudrakshaRef : numerologyRef;
    targetRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  /* Recommended Products matching active calculation */
  const recommendedProducts = useMemo(() => {
    if (!products || products.length === 0) return [];
    const published = products.filter((p) => p.publishStatus === "published");
    const matchesText = (p, rx) =>
      rx.test(
        [
          p.name || p.title || "",
          p.subtitle || "",
          p.category || "",
          p.graha || "",
          ...(p.tags || []),
          ...(p.variants || []).map((v) => v.label || "")
        ].join(" ")
      );

    if (activeTab === "rudraksha") {
      const exactMukhiRx = new RegExp(`\\b${calculatedMukhi}\\s*mukhi`, "i");
      const exactMatches = published.filter((p) => matchesText(p, exactMukhiRx));
      const rudrakshMatches = published.filter(
        (p) => !exactMatches.includes(p) && /rudraksh|mala|bracelet/i.test(`${p.category} ${p.name}`)
      );
      const combined = [...exactMatches, ...rudrakshMatches];
      return combined.length > 0 ? combined.slice(0, 4) : published.slice(0, 4);
    }

    const planetRx = MULANK_PLANET_KEYWORDS[calculatedMulank] || /gemstone|sapphire|bracelet|yantra/i;
    const directMatches = published.filter((p) => matchesText(p, planetRx));
    const fallbackMatches = published.filter(
      (p) => !directMatches.includes(p) && /gemstone|bracelet|yantra|crystal|rudraksh/i.test(`${p.category} ${p.name}`)
    );
    const combined = [...directMatches, ...fallbackMatches];
    return combined.length > 0 ? combined.slice(0, 4) : published.slice(0, 4);
  }, [products, activeTab, calculatedMukhi, calculatedMulank]);

  return (
    <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="relative overflow-hidden rounded-[22px] bg-[#FDF9F1] border border-[#DFCEB0] p-5 sm:p-10 shadow-[0_14px_38px_-18px_rgba(34,28,24,0.16)]">
        {/* Corner Mandala accents matching Shop by Rashi */}
        <CornerMandala className="hidden sm:block absolute -top-12 -left-12 w-32 h-32 opacity-35 pointer-events-none" />
        <CornerMandala className="hidden sm:block absolute -top-12 -right-12 w-32 h-32 -scale-x-100 opacity-35 pointer-events-none" />

        {/* Section Header */}
        <div className="relative z-10 flex flex-col items-center text-center gap-2 mb-8">
          <div className="font-label text-[11px] uppercase tracking-[0.14em] text-[#8B4726] font-semibold">
            Explore Vedic Tools
          </div>
          <h2 className="font-headline text-[30px] sm:text-[38px] leading-tight font-normal text-[#221C18]">
            Discover Your <em className="italic text-[#8B4726]">Numerology</em> &amp; Sacred Match
          </h2>
          <p className="font-body text-[13.5px] sm:text-[14.5px] text-[#5E554D] max-w-2xl leading-relaxed">
            Explore your recommended Nepal Rudraksha Mukhi by birth date or intention, alongside Moolank, Bhagyank, and mobile number root calculations with tailored catalog matches.
          </p>

          {/* Clean Two-Pill Calculator Switcher */}
          <div className="mx-auto w-full max-w-[460px] grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-2 bg-[#EFE5D4]/80 border border-[#DFCEB0] rounded-[16px] mt-4">
            <button
              type="button"
              onClick={() => switchCalculator("rudraksha")}
              className={`min-h-[44px] py-2.5 px-4 rounded-[12px] font-label text-[11.5px] font-semibold uppercase tracking-[0.05em] transition-all cursor-pointer flex items-center justify-center text-center leading-snug ${
                activeTab === "rudraksha"
                  ? "bg-[#8B4726] text-white shadow-[0_8px_20px_-10px_rgba(139,71,38,0.45)]"
                  : "bg-white text-[#221C18] border border-[#DFCEB0] hover:border-[#8B4726]"
              }`}
            >
              Rudraksh Calculator
            </button>
            <button
              type="button"
              onClick={() => switchCalculator("numerology")}
              className={`min-h-[44px] py-2.5 px-4 rounded-[12px] font-label text-[11.5px] font-semibold uppercase tracking-[0.05em] transition-all cursor-pointer flex items-center justify-center text-center leading-snug ${
                activeTab === "numerology"
                  ? "bg-[#8B4726] text-white shadow-[0_8px_20px_-10px_rgba(139,71,38,0.45)]"
                  : "bg-white text-[#221C18] border border-[#DFCEB0] hover:border-[#8B4726]"
              }`}
            >
              Numerology Calculator
            </button>
          </div>
        </div>

        {/* Calculator Body Grid — Both Calculators Visible on Left, Matching Recommendations on Right */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Both Interactive Calculators */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            {/* Calculator 1: Rudraksha Mukhi Calculator */}
            <div
              id="rudraksha-calculator"
              ref={rudrakshaRef}
              onClickCapture={(e) => {
                if (!profile.isSignedIn) {
                  e.preventDefault();
                  e.stopPropagation();
                  openCalculatorAuth("rudraksha", "Rudraksha Calculator");
                }
              }}
              onFocusCapture={(e) => {
                if (!profile.isSignedIn) {
                  e.target?.blur?.();
                  openCalculatorAuth("rudraksha", "Rudraksha Calculator");
                }
              }}
              onClick={() => setActiveTab("rudraksha")}
              className={`flex flex-col gap-4 sm:gap-5 bg-white rounded-[18px] p-4 sm:p-7 border transition-all max-w-full overflow-hidden ${
                activeTab === "rudraksha"
                  ? "border-[#8B4726] ring-1 ring-[#C3A362]/40 shadow-[0_10px_28px_-14px_rgba(139,71,38,0.22)]"
                  : "border-[#DFCEB0] shadow-xs"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D6] pb-3.5">
                <div>
                  <span className="font-label text-[10px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold block">
                    Nepal Bead Finder
                  </span>
                  <h3 className="font-headline text-[21px] sm:text-[23px] font-normal text-[#221C18]">
                    Rudraksha Mukhi Calculator
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 font-label text-[11.5px] px-3.5 py-1 rounded-full bg-[#FBF5EA] border-[1.5px] border-[#C3A362] text-[#6E240E] font-bold whitespace-nowrap">
                  {profile.isSignedIn ? `Match: ${calculatedMukhi} Mukhi` : (
                    <>
                      <Lock className="w-3 h-3" aria-hidden="true" />
                      <span>Sign In Required</span>
                    </>
                  )}
                </span>
              </div>

              <div className="flex flex-col gap-1.5 min-w-0 w-full">
                <AstroDatePicker
                  label="Calculate by Birth Date (Optional)"
                  value={rudrakshaDob}
                  onChange={(iso) => handleRudrakshaDob(iso)}
                  placeholder="Select birth date (DD/MM/YYYY)"
                  containerClassName="w-full min-w-0"
                  className="!bg-[#FDFBF5] !border-[#DFCEB0] focus:!border-[#8B4726]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MUKHI_GOALS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleGoalSelect(item.id);
                    }}
                    className={`text-left p-4 rounded-[14px] border transition-colors cursor-pointer flex flex-col gap-1 ${
                      idx === MUKHI_GOALS.length - 1 ? "sm:col-span-2 sm:w-[calc(50%-0.375rem)] sm:mx-auto" : ""
                    } ${
                      selectedGoal === item.id && activeTab === "rudraksha"
                        ? "bg-[#8B4726] text-white border-[#8B4726] shadow-sm"
                        : "bg-[#FDFBF5] hover:bg-[#F5EFE4] text-[#221C18] border-[#E8DEC9]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-[13px] font-semibold">{item.label}</span>
                      <span
                        className={`text-[11px] font-label font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                          selectedGoal === item.id && activeTab === "rudraksha"
                            ? "bg-white text-[#8B4726]"
                            : "bg-[#F5EFE4] text-[#8B4726] border border-[#DFCEB0]"
                        }`}
                      >
                        {item.mukhi} Mukhi
                      </span>
                    </div>
                    <span
                      className={`font-body text-[12px] ${
                        selectedGoal === item.id && activeTab === "rudraksha" ? "text-white/90" : "text-[#5E554D]"
                      }`}
                    >
                      {item.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Calculator 2: Numerology, Mulank & Mobile Calculator */}
            <div
              id="numerology-calculator"
              ref={numerologyRef}
              onClickCapture={(e) => {
                if (!profile.isSignedIn) {
                  e.preventDefault();
                  e.stopPropagation();
                  openCalculatorAuth("numerology", "Mulank & Numerology Calculator");
                }
              }}
              onFocusCapture={(e) => {
                if (!profile.isSignedIn) {
                  e.target?.blur?.();
                  openCalculatorAuth("numerology", "Mulank & Numerology Calculator");
                }
              }}
              onClick={() => setActiveTab("numerology")}
              className={`flex flex-col gap-4 sm:gap-5 bg-white rounded-[18px] p-4 sm:p-7 border transition-all max-w-full overflow-hidden ${
                activeTab === "numerology"
                  ? "border-[#8B4726] ring-1 ring-[#C3A362]/40 shadow-[0_10px_28px_-14px_rgba(139,71,38,0.22)]"
                  : "border-[#DFCEB0] shadow-xs"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D6] pb-3.5">
                <div>
                  <span className="font-label text-[10px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold block">
                    Vedic Numerology Guide
                  </span>
                  <h3 className="font-headline text-[21px] sm:text-[23px] font-normal text-[#221C18]">
                    Moolank &amp; Bhagyank Calculator
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 font-label text-[11.5px] px-3.5 py-1 rounded-full bg-[#FBF5EA] border-[1.5px] border-[#C3A362] text-[#6E240E] font-bold whitespace-nowrap">
                  {profile.isSignedIn ? `Moolank ${calculatedMulank} · Bhagyank ${calculatedBhagyank}` : (
                    <>
                      <Lock className="w-3 h-3" aria-hidden="true" />
                      <span>Sign In Required</span>
                    </>
                  )}
                </span>
              </div>

              <form onSubmit={calculateNumerology} className="flex flex-col gap-4 min-w-0 w-full">
                <div className="flex flex-col gap-1.5 min-w-0 w-full">
                  <AstroDatePicker
                    label="Calculate by Birth Date"
                    value={numerologyDob}
                    onChange={(iso) => handleNumerologyDob(iso)}
                    placeholder="Select birth date (DD/MM/YYYY)"
                    containerClassName="w-full min-w-0"
                    className="!bg-[#FDFBF5] !border-[#DFCEB0] focus:!border-[#8B4726]"
                  />
                </div>

                <div className="flex flex-col gap-1.5 min-w-0 w-full">
                  <label className="font-label text-[11px] uppercase tracking-wider text-[#5E554D] font-semibold">
                    Mobile Number Root (Optional)
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={mobileInput}
                    onChange={(e) => {
                      if (!requireAuth("numerology", "Mulank & Numerology Calculator")) return;
                      setMobileInput(e.target.value.replace(/\D/g, "").slice(0, 10));
                    }}
                    placeholder="Enter 10-digit mobile number"
                    className="w-full max-w-full min-w-0 box-border bg-[#FDFBF5] border border-[#DFCEB0] rounded-[12px] px-3.5 py-2.5 font-body text-sm font-medium tabular-nums text-[#221C18] focus:outline-none focus:border-[#8B4726]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full backdrop-blur-md bg-[#8B4726]/92 hover:bg-[#70381C] border border-[#E6C57A]/60 shadow-[0_10px_24px_-12px_rgba(139,71,38,0.5)] text-white py-3 font-label text-[12px] font-semibold uppercase tracking-[0.07em] transition-all cursor-pointer"
                >
                  {profile.isSignedIn ? "Calculate Mulank & Matches →" : "Register / Sign In to Calculate →"}
                </button>
              </form>

              {profile.isSignedIn ? (
                <div className="rounded-[12px] bg-[#FDFBF5] border border-[#E8DEC9] p-4 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-label text-[10.5px] uppercase tracking-wider text-[#8B4726] font-semibold">
                      Ruling Planet · {mulankInfo?.planet || "Vedic Graha"}
                    </span>
                    <span className="font-mono text-[11px] text-[#5E554D] tabular-nums">
                      Moolank {calculatedMulank} · Bhagyank {calculatedBhagyank}
                    </span>
                  </div>
                  <p className="font-body text-[12.5px] text-[#221C18] leading-relaxed">
                    <strong>{mulankInfo?.title}:</strong> {mulankInfo?.desc}
                  </p>
                  <p className="font-body text-[11.5px] text-[#625B54] leading-relaxed">
                    Moolank reflects your birth-day core temperament; Bhagyank combines your full date, month, and year of birth.
                  </p>
                  {mobileCompound && (
                    <p className="font-mono text-[11.5px] text-[#221C18] pt-1 border-t border-[#EAE0D0]">
                      Mobile Compound: {mobileCompound.compound} · Root Number: {mobileCompound.root}
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-[12px] bg-[#FDFBF5] border border-dashed border-[#C3A362] p-4 flex items-center gap-3 text-left">
                  <span className="w-9 h-9 rounded-full bg-[#F5EFE4] border border-[#DFCEB0] text-[#8B4726] flex items-center justify-center shrink-0">
                    <Lock className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-title text-[13px] font-semibold text-[#221C18]">
                      Free Registration Required
                    </p>
                    <p className="font-body text-[11.5px] text-[#625B54]">
                      Sign in with Google or Mobile OTP to unlock your Moolank, Bhagyank &amp; Mobile Numerology results.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Personalized Catalog Recommendations */}
          <div className="lg:col-span-6 flex flex-col gap-4 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-3 border-b border-[#DFCEB0] pb-3">
              <div>
                <span className="font-label text-[10.5px] uppercase tracking-[0.14em] text-[#8B4726] font-semibold block">
                  Catalog Recommendations
                </span>
                <h3 className="font-headline text-[21px] sm:text-[24px] font-normal text-[#221C18]">
                  {!profile.isSignedIn
                    ? "Sign In to View Personal Matches"
                    : activeTab === "rudraksha"
                      ? `Recommended Beads for ${calculatedMukhi} Mukhi`
                      : `Recommended Items for Mulank ${calculatedMulank}`}
                </h3>
              </div>
              <span className="font-label text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8B4726] bg-[#F5EFE4] border border-[#DFCEB0] px-3 py-1 rounded-full whitespace-nowrap shrink-0">
                {profile.isSignedIn ? `${recommendedProducts.length} Matches` : "Locked"}
              </span>
            </div>

            <div className="flex flex-col gap-3.5">
              {recommendedProducts.map((prod) => {
                const productTitle = prod.name || prod.title;
                const productMrp = prod.mrp ?? prod.originalPrice;
                const outOfStock = prod.stock <= 0 || prod.stockStatus === "out_of_stock";
                const hasVariants = (prod.variants?.length ?? 0) > 1;
                const hasRequiredOptions = Boolean(prod.customOptions?.some((o) => o.required));

                return (
                  <div
                    key={prod.id}
                    className="relative group bg-white rounded-[16px] border-[1.5px] border-[#DFCEB0] hover:border-[#C3A362] p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-4 transition-all hover:shadow-[0_12px_28px_-14px_rgba(139,71,38,0.2)]"
                  >
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-[12px] bg-[#FDFBF5] overflow-hidden shrink-0 relative border border-[#E6D7BE] p-1.5 flex items-center justify-center">
                      <SmartImage
                        imageKey={prod.imageKey}
                        src={prod.imageUrl}
                        strictSrc={Boolean(prod.imageUrl)}
                        alt={productTitle}
                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                      {isNamastubhyamProduct(prod.category) && (
                        <NamastubhyamLogoBadge className="absolute bottom-1 right-1 z-10 w-11 h-8" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col gap-1.5 text-center sm:text-left w-full">
                      <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
                        <span className="font-label text-[10px] uppercase tracking-[0.09em] text-[#8B4726] font-semibold">
                          {getCategoryDisplayName(prod.category)}
                        </span>
                        <span className="font-body text-[14.5px] font-bold text-[#6E240E] tabular-nums">
                          {formatINR(prod.price)}
                          {productMrp > prod.price && (
                            <span className="font-mono text-[11px] text-[#8A7F74] line-through ml-1.5 font-normal">
                              {formatINR(productMrp)}
                            </span>
                          )}
                        </span>
                      </div>

                      <h4
                        onClick={() => onOpenProduct(prod.id)}
                        className="font-headline text-[16px] font-semibold text-[#221C18] hover:text-[#8B4726] cursor-pointer transition-colors truncate"
                      >
                        {productTitle}
                      </h4>

                      <p className="font-body text-[12px] text-[#6B6057] line-clamp-2 leading-snug">
                        {prod.subtitle || prod.description || "Authentic hand-selected spiritual item with clear origin disclosure."}
                      </p>

                      {/* Identical button layout & style to HomePage ProductCard */}
                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => onQuickView(prod)}
                          className="flex-1 min-w-0 h-[36px] px-3 text-[10.5px] sm:text-[11px] font-label font-semibold tracking-[0.06em] uppercase border border-[#C3A362] text-[#6E240E] bg-white hover:bg-[#8B4726] hover:border-[#8B4726] hover:text-white transition-colors rounded-full whitespace-nowrap cursor-pointer"
                        >
                          QUICK VIEW
                        </button>
                        {!outOfStock && !hasVariants && !hasRequiredOptions && (
                          <button
                            type="button"
                            onClick={() => onAddToCart(prod.id)}
                            aria-label={`Add ${productTitle} to cart`}
                            title="Add to Cart"
                            className="w-[36px] h-[36px] rounded-full border border-[#DFCEB0] bg-[#FDFBF5] hover:bg-[#8B4726] hover:border-[#8B4726] hover:text-white text-[#6E240E] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              add_shopping_cart
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => navigate("shop")}
                className="font-label text-[12px] font-semibold uppercase tracking-[0.07em] text-[#221C18] hover:text-[#8B4726] inline-flex items-center gap-1.5 border-b border-[#C3A362] hover:border-[#8B4726] pb-0.5 transition-colors cursor-pointer"
              >
                Explore Complete Store Catalog <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
