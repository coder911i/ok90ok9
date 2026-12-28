import { SmartImage } from "../components/SmartImage";
import { StorefrontLayout } from "../components/StorefrontLayout";
import { GlassButton } from "../components/ui/GlassButton";
import { useStore } from "../context/StoreContext";
const AboutUsPage = () => {
  const { settings, navigate } = useStore();
  return <StorefrontLayout>
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col gap-8 sm:gap-12">
        <section className="glass-card-elevated rounded-2xl p-5 sm:p-8 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
              Our Heritage &amp; Studio
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface">
              AstroLogical Solutions<sup>™</sup>
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Founded by Maniesh RK Sharma in Muzaffarnagar, Uttar Pradesh, AstroLogical Solutions<sup>™</sup> pairs traditional
              Vaidik Vidhya scholarship with curated gemstones, Rudraksha, malas, puja and Vastu products, transparent
              MRP/GST disclosures, and insured pan-India fulfillment.
            </p>
            <div className="w-full flex flex-wrap items-center justify-center gap-3 pt-2">
              <GlassButton type="button" variant="primary" rounded="full" onClick={() => navigate("shop")}>
                Explore Products
              </GlassButton>
              <GlassButton
    type="button"
    variant="outline"
    rounded="full"
    onClick={() => navigate("astrology", { consultationService: "Astrology" })}
  >
                Book Consultation
              </GlassButton>
            </div>
          </div>
          <div className="lg:col-span-5">
            <SmartImage
    imageKey="editorialGuidance"
    alt="AstroLogical Solutions™ Studio"
    className="w-full h-64 sm:h-72 object-cover border border-[#E8E0D4]"
  />
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          <article className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-2">
            <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
              Evidence-Led Standards
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface">Honest Provenance &amp; Certificates</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              We distinguish natural, untreated, treated, and handcrafted items transparently. Where verification reports
              exist, reference numbers are clearly disclosed prior to checkout.
            </p>
          </article>
          <article className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-2">
            <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
              Registered Business
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface">{settings.businessLegalName}</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              GSTIN: <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">{settings.gstin}</span>
              <br />
              Studio Dispatch: {settings.dispatchAddress}
            </p>
          </article>
          <article className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-2">
            <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
              Vaidik Advisory
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface">Astrology, Numerology &amp; Vastu</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              One-on-one consultations grounded in traditional Vedic astrology, numerology, and Vastu principles —
              respectful of client privacy and free of exaggerated promises.
            </p>
          </article>
        </section>

        <section className="glass-card rounded-2xl p-5 sm:p-7 flex flex-col items-center text-center gap-4">
          <div className="max-w-2xl">
            <h2 className="font-headline text-headline-md text-light-on-surface">Looking for a Custom Specification?</h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Submit custom gemstone settings, mala specifications, or curated puja kits via Product on Demand.
            </p>
          </div>
          <div className="w-full flex flex-wrap items-center justify-center gap-3">
            <GlassButton type="button" variant="primary" rounded="full" onClick={() => navigate("product-on-demand")}>
              Product on Demand
            </GlassButton>
            <GlassButton type="button" variant="secondary" rounded="full" onClick={() => navigate("contact")}>
              Contact Studio
            </GlassButton>
          </div>
        </section>
      </main>
    </StorefrontLayout>;
};
export {
  AboutUsPage
};
