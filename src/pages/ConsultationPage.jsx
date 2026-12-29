import { useEffect, useRef, useState } from "react";
import { ConsultationTypesShowcase } from "../components/ConsultationStickArt";
import { SmartImage } from "../components/SmartImage";
import { StorefrontLayout } from "../components/StorefrontLayout";
import { GlassButton } from "../components/ui/GlassButton";
import { GlassInput, GlassSelect, GlassTextarea } from "../components/ui/GlassInput";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../data/seedData";
const ConsultationPage = () => {
  const {
    consultationServices,
    consultants,
    consultationSlots,
    blockedDates,
    selectedConsultationService,
    profile,
    bookConsultation,
    navigate
  } = useStore();
  const visibleServices = consultationServices.filter((s) => s.visible);
  const [activeService, setActiveService] = useState(selectedConsultationService || "Astrology");
  useEffect(() => {
    setActiveService(selectedConsultationService);
  }, [selectedConsultationService]);
  const serviceObj = visibleServices.find((s) => s.id === activeService) ?? visibleServices[0];
  const matchingConsultants = consultants.filter((c) => c.expertise.includes(activeService));
  const [consultantId, setConsultantId] = useState(matchingConsultants[0]?.id ?? consultants[0]?.id ?? "");
  useEffect(() => {
    if (matchingConsultants.length > 0 && !matchingConsultants.some((c) => c.id === consultantId)) {
      setConsultantId(matchingConsultants[0].id);
    }
  }, [activeService, matchingConsultants, consultantId]);
  const [selectedDate, setSelectedDate] = useState("");
  const [slotLabel, setSlotLabel] = useState(consultationSlots[0]?.timeLabel ?? "10:30 AM – 11:15 AM");
  const [mode, setMode] = useState(serviceObj?.modes[0] ?? "Video");
  const [paymentMode, setPaymentMode] = useState("Online Gateway");
  const [customerName, setCustomerName] = useState(profile.isSignedIn ? profile.fullName || "" : "");
  const [customerPhone, setCustomerPhone] = useState(profile.isSignedIn ? profile.phone || "" : "");
  const [customerEmail, setCustomerEmail] = useState(profile.isSignedIn ? profile.email || "" : "");
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [birthPlace, setBirthPlace] = useState("");
  const [question, setQuestion] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(true);
  const [isCustomRequest, setIsCustomRequest] = useState(false);
  const [customNotes, setCustomNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const bookingFormRef = useRef(null);
  const isDateBlocked = selectedDate ? blockedDates.includes(selectedDate) : false;
  const handleSelectService = (svcId) => {
    setActiveService(svcId);
    const chosen = visibleServices.find((s) => s.id === svcId);
    if (chosen?.modes?.[0]) setMode(chosen.modes[0]);
    setTimeout(() => {
      bookingFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!customerName.trim() || !customerPhone.trim() || !customerEmail.trim()) {
      setErrorMsg("Please enter your name, mobile number, and email for appointment confirmation & reminders.");
      return;
    }
    if (!selectedDate) {
      setErrorMsg("Please choose your preferred consultation date.");
      return;
    }
    if (isDateBlocked) {
      setErrorMsg("The selected date is blocked on the studio calendar. Please choose another available date.");
      return;
    }
    if (!privacyConsent) {
      setErrorMsg("Please acknowledge the DPDP privacy notice so we can store your birth chart details securely.");
      return;
    }
    const chosenConsultant = consultants.find((c) => c.id === consultantId) ?? consultants[0];
    const booking = bookConsultation({
      service: activeService,
      consultantId: chosenConsultant.id,
      consultantName: chosenConsultant.name,
      date: selectedDate,
      slotLabel,
      mode,
      fee: serviceObj?.price ?? 1100,
      paymentMode,
      paymentStatus: paymentMode === "Online Gateway" ? "Paid" : "Enquiry Pending",
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      birthDetails: {
        birthDate: birthDate || "Not provided",
        birthTime: birthTime || "Approximate",
        birthPlace: birthPlace || "India",
        question: question.trim() || "Comprehensive birth chart & remedy review",
        privacyConsent
      },
      isCustomRequest,
      customNotes: isCustomRequest ? customNotes.trim() : void 0
    });
    setConfirmedBooking(booking);
  };
  return <StorefrontLayout>
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-8 md:py-10 flex flex-col gap-8 md:gap-10">
        {
    /* Unified 2D Stick-Art Consultation Types Showcase */
  }
        <ConsultationTypesShowcase
    services={visibleServices}
    activeService={activeService}
    onSelectService={handleSelectService}
    onOpenTools={(target) => navigate(target)}
  />

        {confirmedBooking ? <section className="glass-card-elevated rounded-2xl p-6 sm:p-8 flex flex-col gap-5 max-w-2xl mx-auto w-full text-center">
            <span className="w-14 h-14 mx-auto rounded-full bg-success/15 text-success flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md">event_available</span>
            </span>
            <div>
              <span className="font-mono text-mono-md text-light-primary">
                Booking {confirmedBooking.id} · {confirmedBooking.status}
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface mt-1">
                {confirmedBooking.service} Session Recorded
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-2">
                Confirmation and appointment reminders will be sent via Email, WhatsApp, and SMS. You can reschedule or
                cancel anytime from My Account &rarr; Consultation History.
              </p>
            </div>
            <div className="glass-subtle rounded-xl p-4 text-left flex flex-col gap-2 font-body text-body-md">
              <div className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Consultant</span>
                <span className="font-title text-title-md">{confirmedBooking.consultantName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Schedule</span>
                <span className="font-mono text-mono-md tabular-nums">
                  {confirmedBooking.date} · {confirmedBooking.slotLabel} ({confirmedBooking.mode})
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Fee &amp; Status</span>
                <span className="font-mono text-mono-md tabular-nums">
                  {formatINR(confirmedBooking.fee)} · {confirmedBooking.paymentStatus}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <GlassButton variant="primary" size="md" onClick={() => navigate("profile")}>
                View in My Account
              </GlassButton>
              <GlassButton variant="secondary" size="md" onClick={() => setConfirmedBooking(null)}>
                Book Another Session
              </GlassButton>
            </div>
          </section> : <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {
    /* Consultant Profiles & Deliverables */
  }
            <aside className="lg:col-span-5 flex flex-col gap-5">
              <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Select Your Consultant
                </h2>
                <div className="flex flex-col gap-3">
                  {consultants.map((c) => {
    const selected = c.id === consultantId;
    return <button
      key={c.id}
      type="button"
      onClick={() => setConsultantId(c.id)}
      className={`rounded-xl border p-4 text-left flex items-start gap-3 transition-all cursor-pointer ${selected ? "border-light-primary bg-light-primary-container/90 shadow-sm" : "glass-subtle hover:border-light-primary/45"}`}
    >
                        <SmartImage imageKey={c.imageKey} alt={c.name} className="w-14 h-14 rounded-full object-cover shrink-0 border border-white/80" />
                        <div className="min-w-0">
                          <h3 className="font-title text-title-md text-light-on-surface">{c.name}</h3>
                          <p className="font-mono text-mono-sm text-light-primary tabular-nums">
                            {c.experienceYears} yrs exp · {c.languages.join(", ")}
                          </p>
                          <p className="font-body text-body-md text-light-on-surface-variant mt-1">{c.bio}</p>
                        </div>
                      </button>;
  })}
                </div>
              </div>

              {serviceObj && <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-3">
                  <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">Session Scope</span>
                  <h3 className="font-title text-title-lg text-light-on-surface">{serviceObj.title}</h3>
                  <ul className="list-disc pl-5 flex flex-col gap-1.5 font-body text-body-md text-light-on-surface-variant">
                    {serviceObj.deliverables.map((d) => <li key={d}>{d}</li>)}
                  </ul>
                </div>}
            </aside>

            {
    /* Booking & Birth Details Form */
  }
            <form
    ref={bookingFormRef}
    onSubmit={handleSubmit}
    className="lg:col-span-7 glass-card-elevated rounded-2xl p-5 sm:p-8 flex flex-col gap-5 scroll-mt-24"
  >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant/60 pb-3">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Schedule &amp; Private Birth Details
                </h2>
                <label className="inline-flex items-center gap-2 font-label text-label-sm text-light-primary cursor-pointer">
                  <input
    type="checkbox"
    checked={isCustomRequest}
    onChange={(e) => setIsCustomRequest(e.target.checked)}
    className="w-4 h-4 rounded border-light-outline"
  />
                  <span>Custom Consultation Request</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <GlassInput
    label="Consultation Date *"
    type="date"
    value={selectedDate}
    onChange={(e) => setSelectedDate(e.target.value)}
    errorText={isDateBlocked ? "Holiday / Blocked by Studio" : void 0}
    className="font-mono"
  />
                <GlassSelect
    label="Available Time Slot *"
    value={slotLabel}
    onChange={(e) => setSlotLabel(e.target.value)}
  >
                  {consultationSlots.map((sl) => {
    const full = sl.bookedCount >= sl.maxCapacity;
    return <option key={sl.id} value={sl.timeLabel} disabled={full}>
                        {sl.timeLabel} ({sl.maxCapacity - sl.bookedCount} left)
                      </option>;
  })}
                </GlassSelect>
                <GlassSelect
    label="Mode *"
    value={mode}
    onChange={(e) => setMode(e.target.value)}
  >
                  {(serviceObj?.modes ?? ["Call", "Video", "In Person"]).map((m) => <option key={m} value={m}>
                      {m}
                    </option>)}
                </GlassSelect>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <GlassInput
    label="Your Name *"
    type="text"
    required
    value={customerName}
    onChange={(e) => setCustomerName(e.target.value)}
  />
                <GlassInput
    label="Mobile / WhatsApp *"
    type="tel"
    required
    value={customerPhone}
    onChange={(e) => setCustomerPhone(e.target.value)}
    className="font-mono"
  />
                <GlassInput
    label="Email *"
    type="email"
    required
    value={customerEmail}
    onChange={(e) => setCustomerEmail(e.target.value)}
  />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <GlassInput
    label="Date of Birth"
    type="date"
    value={birthDate}
    onChange={(e) => setBirthDate(e.target.value)}
    className="font-mono"
  />
                <GlassInput
    label="Time of Birth"
    type="time"
    value={birthTime}
    onChange={(e) => setBirthTime(e.target.value)}
    className="font-mono"
  />
                <GlassInput
    label="Place of Birth"
    type="text"
    value={birthPlace}
    onChange={(e) => setBirthPlace(e.target.value)}
    placeholder="City, State"
  />
              </div>

              <GlassTextarea
    label="Key Question / Areas of Focus"
    rows={3}
    value={question}
    onChange={(e) => setQuestion(e.target.value)}
    placeholder="e.g. Career alignment, mobile number compatibility, or home NE orientation..."
  />

              {isCustomRequest && <GlassTextarea
    label="Custom Request Specifications"
    rows={2}
    value={customNotes}
    onChange={(e) => setCustomNotes(e.target.value)}
    placeholder="Describe extended family charts, commercial Vastu blueprints, or preferred timing..."
  />}

              <div className="flex flex-wrap justify-center gap-2.5">
                {["Online Gateway", "Enquiry Only"].map((pm) => <GlassButton
    key={pm}
    size="sm"
    rounded="full"
    variant={paymentMode === pm ? "primary" : "secondary"}
    onClick={() => setPaymentMode(pm)}
    className="tabular-nums"
  >
                    {pm === "Online Gateway" ? `Pay Online Now (${formatINR(serviceObj?.price ?? 1100)})` : "Submit Enquiry First (Pay After Review)"}
                  </GlassButton>)}
              </div>

              <label className="flex items-start gap-2.5 font-body text-body-md text-light-on-surface-variant cursor-pointer">
                <input
    type="checkbox"
    checked={privacyConsent}
    onChange={(e) => setPrivacyConsent(e.target.checked)}
    className="mt-1 w-4 h-4 rounded border-light-outline text-light-primary"
  />
                <span>
                  I consent to AstroLogical Solutions<sup>™</sup> securely storing my birth &amp; query details under the{" "}
                  <button
    type="button"
    onClick={() => navigate("legal", { legalDoc: "privacy" })}
    className="text-light-primary underline cursor-pointer"
  >
                    India DPDP Act Privacy Policy
                  </button>
                  . Consultations provide traditional Vedic insight without guaranteed outcomes.
                </span>
              </label>

              {errorMsg && <p className="font-body text-body-md text-error text-center">{errorMsg}</p>}

              <div className="flex justify-center pt-1">
                <GlassButton type="submit" variant="primary" size="lg" rounded="full" className="mx-auto tabular-nums px-8">
                  {paymentMode === "Online Gateway" ? `Confirm & Pay ${formatINR(serviceObj?.price ?? 1100)}` : "Submit Consultation Request"}
                </GlassButton>
              </div>
            </form>
          </section>}
      </main>
    </StorefrontLayout>;
};
export {
  ConsultationPage
};
