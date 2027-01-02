import { useState } from "react";
import { Lock } from "lucide-react";
import { ConsultationMiniStrip } from "../components/ConsultationStickArt";
import { SmartImage } from "../components/SmartImage";
import { StorefrontLayout } from "../components/StorefrontLayout";
import { GlassButton } from "../components/ui/GlassButton";
import { GlassInput } from "../components/ui/GlassInput";
import { useStore } from "../context/StoreContext";
import { MULANK_DATA } from "../data/seedData";
const NumerologyVastuPage = () => {
  const { navigate, route, profile } = useStore();
  const openCalculatorAuth = (calculatorName = "Mulank & Numerology Calculator") => {
    window.dispatchEvent(
      new CustomEvent("als-open-auth-popup", {
        detail: {
          reason: "calculator",
          calculatorName,
          redirectRoute: route || "numerology",
          scrollTarget: "numerology-page-calculators"
        }
      })
    );
  };
  const requireAuth = (calculatorName = "Mulank & Numerology Calculator") => {
    if (!profile.isSignedIn) {
      openCalculatorAuth(calculatorName);
      return false;
    }
    return true;
  };
  const [selectedNum, setSelectedNum] = useState("1");
  const [birthDay, setBirthDay] = useState("");
  const [mobileInput, setMobileInput] = useState("");
  const info = MULANK_DATA[selectedNum] ?? MULANK_DATA["1"];
  const handleCalculateBirthDay = (val) => {
    if (!requireAuth("Mulank Calculator")) return;
    setBirthDay(val);
    if (!val) return;
    const day = Number(val.split("-")[2]);
    if (!day) return;
    let root = day;
    while (root > 9) {
      root = String(root).split("").reduce((a, b) => a + Number(b), 0);
    }
    setSelectedNum(String(root));
  };
  const computeMobileCompound = (numStr) => {
    const digits = numStr.replace(/\D/g, "").split("").map(Number);
    if (digits.length === 0) return { compound: 0, root: 0 };
    const compound = digits.reduce((s, d) => s + d, 0);
    let root = compound;
    while (root > 9) {
      root = String(root).split("").reduce((s, d) => s + Number(d), 0);
    }
    return { compound, root };
  };
  const mobileCalc = computeMobileCompound(mobileInput);
  return <StorefrontLayout>
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-8 md:py-10 flex flex-col gap-10 md:gap-12">
        {
    /* Intro */
  }
        <section className="glass-card-elevated rounded-2xl p-6 md:p-10 flex flex-col items-center text-center gap-6">
          <div className="max-w-2xl flex flex-col items-center gap-3">
            <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
              {route === "vastu" ? "Vastu Shastra & Spatial Energy" : "Sacred Numbers & Spatial Harmony"}
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface">
              {route === "vastu" ? "Vastu Shastra Advisory & Spatial Remedies" : "Numerology, Mobile Ank & Vastu Guide"}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Discover how Vedic Ank Jyotish (Mulank, Bhagyank &amp; Mobile Number Totals) and Vastu directional alignment
              pair with crystals, Yantras, and Vedic essentials. Book a private Vaidik consultation for personalized guidance.
            </p>
          </div>
          <div className="w-full flex flex-wrap items-center justify-center gap-3">
            <GlassButton
    variant="primary"
    size="md"
    rounded="full"
    onClick={() => navigate("astrology", { consultationService: route === "vastu" ? "Vastu" : "Numerology" })}
  >
              Book {route === "vastu" ? "Vastu" : "Numerology"} Consultation
            </GlassButton>
            <GlassButton
    variant="outline"
    size="md"
    rounded="full"
    onClick={() => navigate("astrology", { consultationService: "Mobile Numerology" })}
  >
              Book Mobile Numerology
            </GlassButton>
          </div>
          <ConsultationMiniStrip onPick={(svc) => navigate("astrology", { consultationService: svc })} />
        </section>

        {
    /* Interactive Mulank + Mobile Numerology Calculator */
  }
        <section id="numerology-page-calculators" className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div
              className="glass-card rounded-2xl p-6 flex flex-col gap-4"
              onClickCapture={(e) => {
                if (!profile.isSignedIn) {
                  e.preventDefault();
                  e.stopPropagation();
                  openCalculatorAuth("Mulank Calculator");
                }
              }}
              onFocusCapture={(e) => {
                if (!profile.isSignedIn) {
                  e.target?.blur?.();
                  openCalculatorAuth("Mulank Calculator");
                }
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-headline-md text-light-on-surface">Find Your Mulank (Birth Number)</h2>
                {!profile.isSignedIn && (
                  <span className="inline-flex items-center gap-1 font-label text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FBF5EA] border border-[#C3A362] text-[#6E240E] shrink-0">
                    <Lock className="w-3 h-3" aria-hidden="true" /> Locked
                  </span>
                )}
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Select your birth-day root number (1–9) or pick your birth date to view its ruling planet and recommended
                artifact.
              </p>
              <GlassInput
    label="Quick Date Calculator"
    type="date"
    value={birthDay}
    onChange={(e) => handleCalculateBirthDay(e.target.value)}
    className="font-mono"
  />
              <div className="grid grid-cols-3 gap-2.5">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((n) => {
    const active = profile.isSignedIn && selectedNum === n;
    return <GlassButton
      key={n}
      variant={active ? "primary" : "secondary"}
      rounded="xl"
      size="md"
      onClick={() => {
        if (requireAuth("Mulank Calculator")) setSelectedNum(n);
      }}
      className="font-mono tabular-nums"
    >
                      {n}
                    </GlassButton>;
  })}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">Mobile Numerology Helper</span>
                {!profile.isSignedIn && (
                  <span className="inline-flex items-center gap-1 font-label text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FBF5EA] border border-[#C3A362] text-[#6E240E] shrink-0">
                    <Lock className="w-3 h-3" aria-hidden="true" /> Locked
                  </span>
                )}
              </div>
              <h3 className="font-title text-title-lg text-light-on-surface">Instant Mobile Digit Sum</h3>
              <div
                onClickCapture={(e) => {
                  if (!profile.isSignedIn) {
                    e.preventDefault();
                    e.stopPropagation();
                    openCalculatorAuth("Numerology Calculator");
                  }
                }}
                onFocusCapture={(e) => {
                  if (!profile.isSignedIn) {
                    e.target?.blur?.();
                    openCalculatorAuth("Numerology Calculator");
                  }
                }}
              >
                <GlassInput
    type="tel"
    maxLength={10}
    value={mobileInput}
    onChange={(e) => {
      if (!requireAuth("Numerology Calculator")) return;
      setMobileInput(e.target.value.replace(/\D/g, "").slice(0, 10));
    }}
    placeholder="10-digit mobile number"
    className="font-mono tabular-nums"
  />
              </div>
              <div className="glass-subtle rounded-xl p-3.5 flex items-center justify-between gap-2">
                {profile.isSignedIn ? (
                  <span className="font-body text-body-md tabular-nums">
                    Compound: <strong className="font-mono">{mobileCalc.compound}</strong> · Root:{" "}
                    <strong className="font-mono text-light-primary">{mobileCalc.root}</strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => openCalculatorAuth("Numerology Calculator")}
                    className="font-body text-[12.5px] text-[#625B54] hover:text-[#8B4726] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 text-[#8B4726]" aria-hidden="true" />
                    Register / Sign In to view result
                  </button>
                )}
                <button
    type="button"
    onClick={() => navigate("astrology", { consultationService: "Mobile Numerology" })}
    className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
  >
                  Full Report &rarr;
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 glass-card-elevated bg-light-primary-container/80 border-light-primary/25 rounded-2xl p-6 md:p-8 flex flex-col gap-4">
            {profile.isSignedIn ? (
              <>
                <span className="font-label text-label-sm text-light-on-primary-container uppercase tracking-wider">{info.planet}</span>
                <h3 className="font-headline text-headline-lg text-light-on-primary-container">{info.title}</h3>
                <p className="font-body text-body-md text-light-on-primary-container">{info.desc}</p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <GlassButton
    variant="primary"
    size="md"
    rounded="full"
    onClick={() => navigate("shop", { searchQuery: info.productQuery })}
  >
                    Shop Matching Artifacts
                  </GlassButton>
                  <GlassButton
    variant="secondary"
    size="md"
    rounded="full"
    onClick={() => navigate("astrology", { consultationService: "Numerology" })}
  >
                    Book Numerology Reading
                  </GlassButton>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center text-center gap-3 py-6">
                <span className="w-12 h-12 rounded-full bg-white/90 border border-[#C3A362] text-[#8B4726] flex items-center justify-center">
                  <Lock className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-headline text-headline-md text-light-on-primary-container">
                  Sign In to Unlock Your Vedic Calculator Result
                </h3>
                <p className="font-body text-body-md text-light-on-primary-container/85 max-w-md">
                  Registration is compulsory to use the Mulank and Numerology calculators. Continue free with Google or Mobile OTP.
                </p>
                <GlassButton
                  variant="primary"
                  size="md"
                  rounded="full"
                  onClick={() => openCalculatorAuth("Mulank & Numerology Calculator")}
                >
                  Register / Sign In Now
                </GlassButton>
              </div>
            )}
          </div>
        </section>

        {
    /* Vastu Directional Zones */
  }
        <section className="flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-4">
            <div>
              <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">Spatial Energy</span>
              <h2 className="font-headline text-headline-lg text-light-on-surface mt-1">
                Vastu Zones &amp; Recommended Placements
              </h2>
            </div>
            <GlassButton
    variant="outline"
    size="sm"
    rounded="full"
    onClick={() => navigate("astrology", { consultationService: "Vastu" })}
  >
              Schedule Home / Office Vastu Audit
            </GlassButton>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="glass-card rounded-2xl p-6 flex flex-col gap-3">
              <span className="font-mono text-mono-md text-light-primary">North-East (Ishan)</span>
              <h3 className="font-title text-title-lg text-light-on-surface">Meditation &amp; Water Element</h3>
              <p className="font-body text-body-md text-light-on-surface-variant flex-1">
                Keep light, serene, and clutter-free. Ideal for Dakshinavarti Shankh and Tulsi altars.
              </p>
              <SmartImage
    imageKey="shankh"
    alt="Dakshinavarti Shankh for North-East Vastu"
    className="w-full h-40 rounded-xl object-cover mt-2"
  />
            </article>

            <article className="glass-card rounded-2xl p-6 flex flex-col gap-3">
              <span className="font-mono text-mono-md text-light-primary">North (Kuber Sthan)</span>
              <h3 className="font-title text-title-lg text-light-on-surface">Prosperity &amp; Career Flow</h3>
              <p className="font-body text-body-md text-light-on-surface-variant flex-1">
                Place a handcrafted Crystal Tree or Panchdhatu Shri Yantra facing East or North.
              </p>
              <SmartImage
    imageKey="crystalTree"
    alt="Crystal Tree for North Vastu"
    className="w-full h-40 rounded-xl object-cover mt-2"
  />
            </article>

            <article className="glass-card rounded-2xl p-6 flex flex-col gap-3">
              <span className="font-mono text-mono-md text-light-primary">Center (Brahmasthan)</span>
              <h3 className="font-title text-title-lg text-light-on-surface">Sacred Core &amp; Harmony</h3>
              <p className="font-body text-body-md text-light-on-surface-variant flex-1">
                Energize the heart of your home with sacred Sri Yantra geometry and soft natural light.
              </p>
              <SmartImage
    imageKey="shriYantra"
    alt="Shri Yantra for Brahmasthan"
    className="w-full h-40 rounded-xl object-cover mt-2"
  />
            </article>
          </div>
        </section>
      </main>
    </StorefrontLayout>;
};
export {
  NumerologyVastuPage
};
