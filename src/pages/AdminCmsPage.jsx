import { useState } from "react";
import { AdminLayout } from "../components/AdminLayout";
import { SmartImage } from "../components/SmartImage";
import { GlassButton } from "../components/ui/GlassButton";
import { GlassInput, GlassSelect, GlassTextarea } from "../components/ui/GlassInput";
import { useStore } from "../context/StoreContext";
import { downloadSafeCsv } from "../utils/excel";
const AdminCmsPage = () => {
  const {
    coupons,
    toggleCoupon,
    addCoupon,
    deleteCoupon,
    promoPopup,
    updatePromoPopup,
    uploadStudioMedia,
    heroConfig,
    updateHeroConfig,
    banners,
    addBanner,
    toggleBanner,
    announcements,
    addAnnouncement,
    toggleAnnouncement,
    whyChooseUs,
    updateWhyChooseUs,
    whatsappConfig,
    updateWhatsAppConfig,
    faqItems,
    updateFaqItems,
    subscribers,
    unsubscribeNewsletter,
    contactSubmissions,
    markContactSubmissionStatus,
    articles,
    publishArticle,
    deleteArticle,
    seoConfigs,
    updateSeoConfig,
    settings,
    products,
    navigate
  } = useStore();
  const [tab, setTab] = useState("coupons");
  const [popupDraft, setPopupDraft] = useState(promoPopup);
  const [popupSavedMsg, setPopupSavedMsg] = useState(null);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [code, setCode] = useState("");
  const [couponType, setCouponType] = useState("percentage");
  const [discount, setDiscount] = useState("10");
  const [fixedAmt, setFixedAmt] = useState("250");
  const [minOrder, setMinOrder] = useState("999");
  const [expiresAt, setExpiresAt] = useState("2027-03-31");
  const [desc, setDesc] = useState("");
  const [heroDraft, setHeroDraft] = useState(heroConfig);
  const [banTitle, setBanTitle] = useState("");
  const [banSub, setBanSub] = useState("");
  const [banRoute, setBanRoute] = useState("shop");
  const [banImage, setBanImage] = useState("heroNavagraha");
  const [banStart, setBanStart] = useState("2026-12-18");
  const [banEnd, setBanEnd] = useState("2027-01-31");
  const [annText, setAnnText] = useState("");
  const [annLinkLabel, setAnnLinkLabel] = useState("Shop Now");
  const [annRoute, setAnnRoute] = useState("shop");
  const [waDraft, setWaDraft] = useState(whatsappConfig);
  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");
  const [newFaqCat, setNewFaqCat] = useState("Certification");
  const [cmsSavedMsg, setCmsSavedMsg] = useState(null);
  const [editingArtId, setEditingArtId] = useState(null);
  const [artTitle, setArtTitle] = useState("");
  const [artSlug, setArtSlug] = useState("");
  const [artCategory, setArtCategory] = useState("rudraksha");
  const [artStatus, setArtStatus] = useState("Live");
  const [artScheduledAt, setArtScheduledAt] = useState("");
  const [artTags, setArtTags] = useState("");
  const [artExcerpt, setArtExcerpt] = useState("");
  const [artBody, setArtBody] = useState("");
  const [artSeoTitle, setArtSeoTitle] = useState("");
  const [artSeoDesc, setArtSeoDesc] = useState("");
  const [seoEdit, setSeoEdit] = useState(
    seoConfigs[0] ?? { route: "home", metaTitle: "", metaDescription: "", metaKeywords: "", canonicalSlug: "home" }
  );
  const resetArticleForm = () => {
    setEditingArtId(null);
    setArtTitle("");
    setArtSlug("");
    setArtCategory("rudraksha");
    setArtStatus("Live");
    setArtScheduledAt("");
    setArtTags("");
    setArtExcerpt("");
    setArtBody("");
    setArtSeoTitle("");
    setArtSeoDesc("");
  };
  const handleAddCoupon = (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    addCoupon({
      code: code.trim().toUpperCase(),
      description: desc.trim() || `${code.trim().toUpperCase()} discount`,
      type: couponType,
      discountPercent: couponType === "percentage" || couponType === "first_order" ? Number(discount) || 10 : 0,
      fixedAmount: couponType === "fixed" ? Number(fixedAmt) || 250 : void 0,
      minOrderValue: Number(minOrder) || 0,
      usageLimit: 500,
      expiresAt,
      active: true
    });
    setCode("");
    setDesc("");
  };
  const handleExportSubscribersCsv = () => {
    const rows = [
      ["Email", "Topics", "Consent", "Subscribed At", "Status"],
      ...subscribers.map((s) => [
        s.email,
        s.topics.join(" | "),
        String(s.consentAccepted),
        s.subscribedAt,
        s.status
      ])
    ];
    downloadSafeCsv(`astro-logical-newsletter-subscribers-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`, rows);
  };
  return <AdminLayout
    title="Coupons, Banners, Newsletter, Journal & SEO CMS"
    subtitle="Edit hero banners, WhatsApp support settings, Why Choose Us, FAQs, coupons & Schema/Meta tags live"
  >
      {
    /* Tabs */
  }
      <div className="flex flex-wrap gap-2 border-b border-light-outline-variant/70 pb-3">
        {[
    { id: "coupons", label: `Coupon Management (${coupons.length})` },
    { id: "popup", label: `Promotional Pop-up (${promoPopup.enabled ? "ON" : "OFF"})` },
    { id: "banners_faq", label: "Hero, Scheduled Banners, Announcements & FAQs" },
    { id: "newsletter", label: `Newsletter (${subscribers.length}) & Contact Inbox (${contactSubmissions.length})` },
    { id: "journal_seo", label: `Vedic Journal (${articles.length}) & SEO Manager` }
  ].map((t) => <GlassButton
    key={t.id}
    type="button"
    size="sm"
    variant={tab === t.id ? "primary" : "secondary"}
    onClick={() => setTab(t.id)}
  >
            {t.label}
          </GlassButton>)}
      </div>

      {
    /* Tab 1: Coupons */
  }
      {tab === "coupons" && <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleAddCoupon} className="xl:col-span-5 glass-card-elevated rounded-2xl p-5 sm:p-6 flex flex-col gap-3">
            <h2 className="font-title text-title-lg">Create Promo Coupon</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <GlassInput
    type="text"
    value={code}
    onChange={(e) => setCode(e.target.value)}
    placeholder="Code (e.g. SHIVA15)"
    required
    className="font-mono text-mono-sm uppercase"
  />
              <GlassSelect
    value={couponType}
    onChange={(e) => setCouponType(e.target.value)}
  >
                <option value="percentage">Percentage Off</option>
                <option value="fixed">Fixed INR Off</option>
                <option value="free_shipping">Free Shipping</option>
                <option value="first_order">First Order Offer</option>
              </GlassSelect>
              {couponType === "fixed" ? <GlassInput
    type="number"
    value={fixedAmt}
    onChange={(e) => setFixedAmt(e.target.value)}
    placeholder="INR Off"
    className="font-mono text-mono-sm tabular-nums"
  /> : <GlassInput
    type="number"
    value={discount}
    onChange={(e) => setDiscount(e.target.value)}
    placeholder="% Off"
    className="font-mono text-mono-sm tabular-nums"
  />}
              <GlassInput
    type="number"
    value={minOrder}
    onChange={(e) => setMinOrder(e.target.value)}
    placeholder="Min Order INR"
    className="font-mono text-mono-sm tabular-nums"
  />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <GlassInput
    type="date"
    value={expiresAt}
    onChange={(e) => setExpiresAt(e.target.value)}
    className="font-mono text-mono-sm"
  />
              <GlassInput
    type="text"
    value={desc}
    onChange={(e) => setDesc(e.target.value)}
    placeholder="Short description"
  />
            </div>
            <GlassButton type="submit" fullWidth variant="primary">
              Create Coupon
            </GlassButton>
          </form>

          <section className="xl:col-span-7 flex flex-col gap-3">
            {coupons.map((c) => <div key={c.code} className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-mono-md text-light-primary font-semibold">{c.code}</span>
                  <span className="ml-2 font-mono text-mono-sm text-light-on-surface-variant">[{c.type}]</span>
                  <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                    {c.description} · Min ₹{c.minOrderValue} · {c.redemptions}/{c.usageLimit} used · Exp {c.expiresAt}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <GlassButton
    type="button"
    size="xs"
    variant={c.active ? "secondary" : "outline"}
    onClick={() => toggleCoupon(c.code)}
  >
                    {c.active ? "Active" : "Paused"}
                  </GlassButton>
                  <GlassButton
    type="button"
    size="xs"
    variant="danger"
    onClick={() => deleteCoupon(c.code)}
  >
                    Delete
                  </GlassButton>
                </div>
              </div>)}
          </section>
        </div>}

      {
    /* Tab 1B: Admin-Controlled Promotional Coupon Pop-up */
  }
      {tab === "popup" && <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <form
    onSubmit={async (e) => {
      e.preventDefault();
      await updatePromoPopup(popupDraft);
      setPopupSavedMsg(
        popupDraft.enabled ? "Promotional pop-up ENABLED on storefront!" : "Promotional pop-up DISABLED cleanly."
      );
    }}
    className="xl:col-span-7 glass-card-elevated rounded-2xl p-5 sm:p-6 flex flex-col gap-4"
  >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant/60 pb-3">
              <div>
                <h2 className="font-title text-title-lg text-light-on-surface">
                  Storefront Promotional Coupon Pop-up
                </h2>
                <p className="font-body text-xs text-light-on-surface-variant">
                  Default is OFF. Enable only when running an active coupon campaign.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 font-label text-label-sm min-h-[38px] px-3 rounded-xl glass-subtle cursor-pointer">
                <input
    type="checkbox"
    checked={popupDraft.enabled}
    onChange={(e) => setPopupDraft({ ...popupDraft, enabled: e.target.checked })}
    className="w-4 h-4 accent-light-primary"
  />
                <span>{popupDraft.enabled ? "Enabled on Storefront" : "Disabled (Hidden)"}</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <GlassInput
    label="Campaign Headline"
    type="text"
    value={popupDraft.title}
    onChange={(e) => setPopupDraft({ ...popupDraft, title: e.target.value })}
  />
              <GlassInput
    label="Highlight Badge Text"
    type="text"
    value={popupDraft.discountText}
    onChange={(e) => setPopupDraft({ ...popupDraft, discountText: e.target.value })}
    placeholder="e.g. Save 10% on Siddh Artifacts"
  />
            </div>

            <GlassTextarea
    label="Campaign Description"
    rows={2}
    value={popupDraft.description}
    onChange={(e) => setPopupDraft({ ...popupDraft, description: e.target.value })}
  />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <GlassSelect
    label="Linked Promo Coupon"
    value={popupDraft.couponCode}
    onChange={(e) => setPopupDraft({ ...popupDraft, couponCode: e.target.value })}
  >
                <option value="">No Code</option>
                {coupons.map((c) => <option key={c.code} value={c.code}>
                    {c.code} ({c.active ? "Active" : "Paused"})
                  </option>)}
              </GlassSelect>
              <GlassInput
    label="CTA Button Label"
    type="text"
    value={popupDraft.ctaLabel}
    onChange={(e) => setPopupDraft({ ...popupDraft, ctaLabel: e.target.value })}
  />
              <GlassSelect
    label="CTA Target Page"
    value={popupDraft.ctaRoute}
    onChange={(e) => setPopupDraft({ ...popupDraft, ctaRoute: e.target.value })}
  >
                <option value="shop">Shop Catalogue</option>
                <option value="cart">Bag &amp; Checkout</option>
                <option value="astrology">Consultations</option>
                <option value="product-on-demand">Product on Demand</option>
              </GlassSelect>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <GlassInput
    label="Start Date (Optional)"
    type="date"
    value={popupDraft.startsAt ?? ""}
    onChange={(e) => setPopupDraft({ ...popupDraft, startsAt: e.target.value })}
    className="font-mono text-mono-sm"
  />
              <GlassInput
    label="End Date (Optional)"
    type="date"
    value={popupDraft.endsAt ?? ""}
    onChange={(e) => setPopupDraft({ ...popupDraft, endsAt: e.target.value })}
    className="font-mono text-mono-sm"
  />
              <GlassSelect
    label="Display Frequency"
    value={popupDraft.frequency}
    onChange={(e) => setPopupDraft({
      ...popupDraft,
      frequency: e.target.value
    })}
  >
                <option value="once_per_session">Once per Session</option>
                <option value="once_per_day">Once per Day</option>
                <option value="always">Every Page Load (until closed)</option>
              </GlassSelect>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <GlassSelect
    label="Fallback Studio Artwork"
    value={popupDraft.bannerImageKey}
    onChange={(e) => setPopupDraft({ ...popupDraft, bannerImageKey: e.target.value })}
  >
                <option value="heroNavagraha">Navagraha Studio</option>
                <option value="rudraksha">1 Mukhi Rudraksh</option>
                <option value="shriYantra">Shree Yantra</option>
                <option value="yellowSapphire">Yellow Sapphire</option>
                <option value="crystalTree">Gemstone Tree</option>
              </GlassSelect>
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">Upload Custom Banner Image</span>
                <input
    type="file"
    accept="image/*"
    onChange={(e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        if (typeof reader.result === "string") {
          setUploadingBanner(true);
          const up = await uploadStudioMedia(file.name, reader.result);
          setUploadingBanner(false);
          if (up.ok && up.url) {
            setPopupDraft((d) => ({ ...d, bannerImageUrl: up.url }));
          }
        }
      };
      reader.readAsDataURL(file);
    }}
    className="text-xs font-body"
  />
                {uploadingBanner && <span className="font-mono text-xs text-light-primary">Uploading...</span>}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <GlassButton type="submit" variant="primary" size="md">
                Save Promotional Pop-up
              </GlassButton>
              {popupSavedMsg && <span className="font-mono text-xs text-success">{popupSavedMsg}</span>}
            </div>
          </form>

          {
    /* Live Preview */
  }
          <aside className="xl:col-span-5 glass-card rounded-2xl overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-light-outline-variant/60 flex items-center justify-between">
              <span className="font-label text-label-sm uppercase text-light-primary">Live Pop-up Preview</span>
              <span
    className={`rounded-full px-2.5 py-0.5 font-mono text-xs ${popupDraft.enabled ? "bg-success/15 text-success" : "bg-white/70 text-light-on-surface-variant"}`}
  >
                {popupDraft.enabled ? "Live on Storefront" : "Hidden"}
              </span>
            </div>
            <SmartImage
    src={popupDraft.bannerImageUrl}
    imageKey={popupDraft.bannerImageKey}
    alt={popupDraft.title}
    className="w-full h-44 object-cover"
  />
            <div className="p-5 flex flex-col gap-2">
              <span className="font-label text-xs text-light-primary uppercase">{popupDraft.discountText}</span>
              <h3 className="font-headline text-headline-md text-light-on-surface">{popupDraft.title}</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">{popupDraft.description}</p>
              {popupDraft.couponCode && <span className="self-start rounded-lg glass-subtle px-3 py-1 font-mono text-mono-md text-light-primary font-semibold">
                  Code: {popupDraft.couponCode}
                </span>}
            </div>
          </aside>
        </div>}

      {
    /* Tab 2: Hero Banner, Why Choose Us, WhatsApp & FAQs */
  }
      {tab === "banners_faq" && <div className="flex flex-col gap-6">
          {cmsSavedMsg && <p className="font-mono text-mono-sm text-success">{cmsSavedMsg}</p>}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-3">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h2 className="font-title text-title-lg">R01 Hero Banner &amp; 3D Control</h2>
                <label className="inline-flex items-center gap-2 font-label text-label-sm min-h-[36px] cursor-pointer">
                  <input
    type="checkbox"
    checked={heroDraft.show3D}
    onChange={(e) => setHeroDraft({ ...heroDraft, show3D: e.target.checked })}
    className="w-4 h-4 accent-light-primary"
  />
                  <span>Show Lazy 3D Layer</span>
                </label>
              </div>
              <GlassInput
    type="text"
    value={heroDraft.headline}
    onChange={(e) => setHeroDraft({ ...heroDraft, headline: e.target.value })}
  />
              <GlassTextarea
    rows={2}
    value={heroDraft.description}
    onChange={(e) => setHeroDraft({ ...heroDraft, description: e.target.value })}
  />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <GlassInput
    type="text"
    value={heroDraft.primaryCtaLabel}
    onChange={(e) => setHeroDraft({ ...heroDraft, primaryCtaLabel: e.target.value })}
  />
                <GlassInput
    type="text"
    value={heroDraft.secondaryCtaLabel}
    onChange={(e) => setHeroDraft({ ...heroDraft, secondaryCtaLabel: e.target.value })}
  />
              </div>
              <GlassButton
    type="button"
    size="sm"
    variant="primary"
    onClick={() => {
      updateHeroConfig(heroDraft);
      setCmsSavedMsg("Hero banner settings saved to live homepage.");
    }}
    className="self-start"
  >
                Save Hero Banner
              </GlassButton>
            </section>

            <section className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-3">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h2 className="font-title text-title-lg">R10 Floating WhatsApp Support</h2>
                <label className="inline-flex items-center gap-2 font-label text-label-sm min-h-[36px] cursor-pointer">
                  <input
    type="checkbox"
    checked={waDraft.enabled}
    onChange={(e) => setWaDraft({ ...waDraft, enabled: e.target.checked })}
    className="w-4 h-4 accent-light-primary"
  />
                  <span>Enabled Site-Wide</span>
                </label>
              </div>
              <GlassInput
    type="text"
    value={waDraft.phoneNumber}
    onChange={(e) => setWaDraft({ ...waDraft, phoneNumber: e.target.value })}
    placeholder="WhatsApp number (with country code)"
    className="font-mono text-mono-sm"
  />
              <GlassInput
    type="text"
    value={waDraft.supportHours}
    onChange={(e) => setWaDraft({ ...waDraft, supportHours: e.target.value })}
    placeholder="Support hours label"
  />
              <GlassInput
    type="text"
    value={waDraft.defaultMessage}
    onChange={(e) => setWaDraft({ ...waDraft, defaultMessage: e.target.value })}
    placeholder="Pre-filled greeting message"
  />
              <GlassButton
    type="button"
    size="sm"
    variant="primary"
    onClick={() => {
      updateWhatsAppConfig(waDraft);
      setCmsSavedMsg("WhatsApp settings updated.");
    }}
    className="self-start"
  >
                Save WhatsApp Settings
              </GlassButton>
            </section>
          </div>

          {
    /* Scheduled Hero Banners & Storefront Top Announcement Bar */
  }
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-3">
              <h2 className="font-title text-title-lg">Scheduled Promotional Banners ({banners.length})</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <GlassInput
    type="text"
    value={banTitle}
    onChange={(e) => setBanTitle(e.target.value)}
    placeholder="Banner title"
  />
                <GlassInput
    type="text"
    value={banSub}
    onChange={(e) => setBanSub(e.target.value)}
    placeholder="Subtitle"
  />
                <GlassInput
    type="date"
    value={banStart}
    onChange={(e) => setBanStart(e.target.value)}
    className="font-mono text-mono-sm"
  />
                <GlassInput
    type="date"
    value={banEnd}
    onChange={(e) => setBanEnd(e.target.value)}
    className="font-mono text-mono-sm"
  />
                <GlassSelect value={banRoute} onChange={(e) => setBanRoute(e.target.value)}>
                  <option value="shop">Link: /shop</option>
                  <option value="astrology">Link: /astrology</option>
                  <option value="product-on-demand">Link: /product-on-demand</option>
                </GlassSelect>
                <GlassSelect value={banImage} onChange={(e) => setBanImage(e.target.value)}>
                  <option value="heroNavagraha">Navagraha Studio Banner</option>
                  <option value="rudraksha">Rudraksh Banner</option>
                  <option value="shriYantra">Shree Yantra Banner</option>
                </GlassSelect>
              </div>
              <GlassButton
    type="button"
    size="sm"
    variant="primary"
    onClick={() => {
      if (!banTitle.trim()) return;
      addBanner({
        title: banTitle.trim(),
        subtitle: banSub.trim() || "Featured seasonal collection",
        ctaLabel: "Explore Collection",
        ctaRoute: banRoute,
        imageKey: banImage,
        startDate: banStart,
        endDate: banEnd,
        active: true
      });
      setBanTitle("");
      setBanSub("");
    }}
    className="self-start"
  >
                + Schedule Banner
              </GlassButton>
              <div className="flex flex-col gap-2 pt-2">
                {banners.map((b) => <div key={b.id} className="glass-subtle rounded-xl p-3 flex justify-between items-center gap-2">
                    <div className="min-w-0">
                      <p className="font-title text-title-md truncate">{b.title}</p>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        {b.startDate} to {b.endDate} · /{b.ctaRoute}
                      </span>
                    </div>
                    <GlassButton
    type="button"
    size="xs"
    variant={b.active ? "secondary" : "danger"}
    onClick={() => toggleBanner(b.id)}
  >
                      {b.active ? "Active" : "Paused"}
                    </GlassButton>
                  </div>)}
              </div>
            </section>

            <section className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-3">
              <h2 className="font-title text-title-lg">Top Storefront Announcement Strip ({announcements.length})</h2>
              <GlassInput
    type="text"
    value={annText}
    onChange={(e) => setAnnText(e.target.value)}
    placeholder="Announcement message across header top strip..."
  />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <GlassInput
    type="text"
    value={annLinkLabel}
    onChange={(e) => setAnnLinkLabel(e.target.value)}
    placeholder="Link CTA label"
  />
                <GlassSelect value={annRoute} onChange={(e) => setAnnRoute(e.target.value)}>
                  <option value="shop">Go to Shop</option>
                  <option value="auth">Go to Sign In (5% Google Offer)</option>
                  <option value="astrology">Go to Consultation</option>
                </GlassSelect>
              </div>
              <GlassButton
    type="button"
    size="sm"
    variant="primary"
    onClick={() => {
      if (!annText.trim()) return;
      addAnnouncement({
        text: annText.trim(),
        linkLabel: annLinkLabel.trim() || void 0,
        linkRoute: annRoute,
        active: true
      });
      setAnnText("");
    }}
    className="self-start"
  >
                + Publish Announcement
              </GlassButton>
              <div className="flex flex-col gap-2 pt-2">
                {announcements.map((a) => <div key={a.id} className="glass-subtle rounded-xl p-3 flex justify-between items-center gap-2">
                    <span className="font-body text-body-md truncate">{a.text}</span>
                    <GlassButton
    type="button"
    size="xs"
    variant={a.active ? "secondary" : "danger"}
    onClick={() => toggleAnnouncement(a.id)}
  >
                      {a.active ? "Visible" : "Hidden"}
                    </GlassButton>
                  </div>)}
              </div>
            </section>
          </div>

          {
    /* Why Choose Us Visibility & Wording */
  }
          <section className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-3">
            <h2 className="font-title text-title-lg">R09 Why Choose Us (Approved Verifiable Claims Only)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {whyChooseUs.map((pt) => <div key={pt.id} className="glass-subtle rounded-xl p-3.5 flex flex-col gap-2">
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-title text-title-md">{pt.title}</span>
                    <GlassButton
    type="button"
    size="xs"
    variant={pt.visible ? "secondary" : "danger"}
    onClick={() => updateWhyChooseUs(whyChooseUs.map((x) => x.id === pt.id ? { ...x, visible: !x.visible } : x))}
  >
                      {pt.visible ? "Visible" : "Hidden"}
                    </GlassButton>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant">{pt.description}</p>
                </div>)}
            </div>
          </section>

          {
    /* Admin-Managed FAQ Manager */
  }
          <section className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
            <h2 className="font-title text-title-lg">FAQ Categories &amp; Answers ({faqItems.length})</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 items-center">
              <GlassInput
    type="text"
    value={newFaqCat}
    onChange={(e) => setNewFaqCat(e.target.value)}
    placeholder="Category"
  />
              <GlassInput
    type="text"
    value={newFaqQ}
    onChange={(e) => setNewFaqQ(e.target.value)}
    placeholder="FAQ Question"
    containerClassName="md:col-span-2"
  />
              <GlassButton
    type="button"
    size="sm"
    variant="primary"
    onClick={() => {
      if (!newFaqQ.trim() || !newFaqA.trim()) return;
      updateFaqItems([
        ...faqItems,
        {
          id: `faq-${Date.now()}`,
          category: newFaqCat,
          question: newFaqQ.trim(),
          answer: newFaqA.trim(),
          visible: true
        }
      ]);
      setNewFaqQ("");
      setNewFaqA("");
    }}
  >
                + Add FAQ
              </GlassButton>
            </div>
            <GlassInput
    type="text"
    value={newFaqA}
    onChange={(e) => setNewFaqA(e.target.value)}
    placeholder="FAQ Answer (use factual wording only)..."
  />
            <div className="flex flex-col gap-2">
              {faqItems.map((f) => <div key={f.id} className="glass-subtle rounded-xl p-3 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-mono-sm text-light-primary">[{f.category}]</span>{" "}
                    <span className="font-title text-title-md">{f.question}</span>
                  </div>
                  <GlassButton
    type="button"
    size="xs"
    variant={f.visible ? "secondary" : "danger"}
    onClick={() => updateFaqItems(faqItems.map((x) => x.id === f.id ? { ...x, visible: !x.visible } : x))}
  >
                    {f.visible ? "Visible" : "Hidden"}
                  </GlassButton>
                </div>)}
            </div>
          </section>
        </div>}

      {
    /* Tab 3: Newsletter Subscribers & Contact Form Inbox */
  }
      {tab === "newsletter" && <div className="flex flex-col gap-6">
          <section className="glass-card rounded-2xl overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-title text-title-lg">R11 Newsletter Opt-In Subscribers</h2>
              <GlassButton type="button" size="xs" variant="primary" onClick={handleExportSubscribersCsv}>
                Export Subscribers CSV
              </GlassButton>
            </div>

            {
    /* Mobile Cards */
  }
            <div className="md:hidden p-4 flex flex-col gap-3">
              {subscribers.map((sub) => <div key={sub.email} className="glass-subtle rounded-xl p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-light-on-surface break-all">{sub.email}</span>
                    <span className="rounded-full bg-light-primary-container px-2.5 py-0.5 font-label text-xs shrink-0">
                      {sub.status}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant">{sub.topics.join(", ")}</p>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-success">
                      {sub.consentAccepted ? "Verified" : "Pending"} · {sub.subscribedAt}
                    </span>
                    {sub.status === "Active" && <GlassButton
    type="button"
    size="xs"
    variant="danger"
    onClick={() => unsubscribeNewsletter(sub.email)}
  >
                        Unsubscribe
                      </GlassButton>}
                  </div>
                </div>)}
            </div>

            {
    /* Desktop Table */
  }
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant/70 bg-white/50 font-label text-label-sm text-light-on-surface-variant">
                    <th className="py-3 px-5">Email</th>
                    <th className="py-3 px-5">Topics Selected</th>
                    <th className="py-3 px-5">Consent</th>
                    <th className="py-3 px-5">Subscribed Date</th>
                    <th className="py-3 px-5">Status / Action</th>
                  </tr>
                </thead>
                <tbody className="font-body text-body-md divide-y divide-light-outline-variant/60">
                  {subscribers.map((sub) => <tr key={sub.email} className="hover:bg-white/50 transition-colors">
                      <td className="py-3 px-5 font-mono text-mono-sm">{sub.email}</td>
                      <td className="py-3 px-5">{sub.topics.join(", ")}</td>
                      <td className="py-3 px-5 text-success">{sub.consentAccepted ? "Verified" : "Pending"}</td>
                      <td className="py-3 px-5 font-mono text-mono-sm">{sub.subscribedAt}</td>
                      <td className="py-3 px-5 flex items-center gap-2">
                        <span className="rounded-full bg-light-primary-container px-2.5 py-0.5 font-label text-label-sm">
                          {sub.status}
                        </span>
                        {sub.status === "Active" && <GlassButton
    type="button"
    size="xs"
    variant="danger"
    onClick={() => unsubscribeNewsletter(sub.email)}
  >
                            Unsubscribe
                          </GlassButton>}
                      </td>
                    </tr>)}
                </tbody>
              </table>
            </div>
          </section>

          <section className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
            <h2 className="font-title text-title-lg">Contact Us Form Submissions Inbox ({contactSubmissions.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {contactSubmissions.map((msg) => <article key={msg.id} className="glass-subtle rounded-2xl p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {msg.id} · {msg.submittedAt}
                    </span>
                    <span className="font-label text-label-sm">{msg.status}</span>
                  </div>
                  <p className="font-title text-title-md">{msg.subject}</p>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant">
                    {msg.name} ({msg.email}
                    {msg.phone ? ` · ${msg.phone}` : ""})
                  </p>
                  <p className="font-body text-body-md">{msg.message}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {["Unread", "Reviewed", "Converted to Ticket"].map((st) => <GlassButton
    key={st}
    type="button"
    size="xs"
    variant={msg.status === st ? "primary" : "secondary"}
    onClick={() => markContactSubmissionStatus(msg.id, st)}
  >
                        {st}
                      </GlassButton>)}
                  </div>
                </article>)}
            </div>
          </section>
        </div>}

      {
    /* Tab 4: Vedic Journal & SEO Meta / Schema Manager */
  }
      {tab === "journal_seo" && <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-6 glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex justify-between items-center gap-2">
              <h2 className="font-title text-title-lg">
                {editingArtId ? "Edit Journal Article" : "Vedic Journal CMS"}
              </h2>
              <div className="flex gap-2">
                {editingArtId && <GlassButton type="button" size="xs" variant="secondary" onClick={resetArticleForm}>
                    + New
                  </GlassButton>}
                <GlassButton type="button" size="xs" variant="ghost" onClick={() => navigate("journal")}>
                  View Live
                </GlassButton>
              </div>
            </div>
            <div className="flex flex-col gap-2.5">
              <GlassInput
    type="text"
    value={artTitle}
    onChange={(e) => setArtTitle(e.target.value)}
    placeholder="Article Headline"
  />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <GlassSelect
    value={artCategory}
    onChange={(e) => setArtCategory(e.target.value)}
  >
                  <option value="rudraksha">Rudraksh</option>
                  <option value="gemstones">Gemstones</option>
                  <option value="rituals">Rituals</option>
                </GlassSelect>
                <GlassSelect
    value={artStatus}
    onChange={(e) => setArtStatus(e.target.value)}
  >
                  <option value="Live">Live (Published)</option>
                  <option value="Draft">Draft</option>
                  <option value="Scheduled">Scheduled</option>
                </GlassSelect>
              </div>
              {artStatus === "Scheduled" && <GlassInput
    label="Publish Date"
    type="date"
    value={artScheduledAt}
    onChange={(e) => setArtScheduledAt(e.target.value)}
    className="font-mono text-mono-sm"
  />}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <GlassInput
    type="text"
    value={artSlug}
    onChange={(e) => setArtSlug(e.target.value)}
    placeholder="URL slug (auto if blank)"
    className="font-mono text-mono-sm"
  />
                <GlassInput
    type="text"
    value={artTags}
    onChange={(e) => setArtTags(e.target.value)}
    placeholder="Tags (comma-separated)"
  />
              </div>
              <GlassTextarea
    rows={2}
    value={artExcerpt}
    onChange={(e) => setArtExcerpt(e.target.value)}
    placeholder="Short excerpt..."
  />
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="font-label text-xs text-light-on-surface-variant mr-1">Format:</span>
                {[
    { label: "H2", snippet: "\n## Section Heading\n" },
    { label: "Bullet", snippet: "\n• Key point\n" },
    { label: "Quote", snippet: "\n> Research note\n" }
  ].map((tool) => <GlassButton
    key={tool.label}
    type="button"
    size="xs"
    variant="secondary"
    onClick={() => setArtBody((prev) => `${prev}${tool.snippet}`)}
  >
                    {tool.label}
                  </GlassButton>)}
              </div>
              <GlassTextarea
    rows={4}
    value={artBody}
    onChange={(e) => setArtBody(e.target.value)}
    placeholder="Article body content (use ## for section headings, • for bullet points)..."
  />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <GlassInput
    type="text"
    value={artSeoTitle}
    onChange={(e) => setArtSeoTitle(e.target.value)}
    placeholder="SEO Title (optional)"
  />
                <GlassInput
    type="text"
    value={artSeoDesc}
    onChange={(e) => setArtSeoDesc(e.target.value)}
    placeholder="SEO Description (optional)"
  />
              </div>
              <GlassButton
    type="button"
    size="sm"
    variant="primary"
    onClick={() => {
      if (!artTitle.trim() || !artExcerpt.trim()) return;
      publishArticle({
        id: editingArtId ?? void 0,
        title: artTitle.trim(),
        category: artCategory,
        excerpt: artExcerpt.trim(),
        status: artStatus,
        scheduledAt: artStatus === "Scheduled" ? artScheduledAt || void 0 : void 0,
        slug: artSlug.trim() || void 0,
        tags: artTags.split(",").map((t) => t.trim()).filter(Boolean),
        contentHtml: artBody.trim() || void 0,
        seoTitle: artSeoTitle.trim() || void 0,
        seoDescription: artSeoDesc.trim() || void 0
      });
      setCmsSavedMsg(editingArtId ? "Article updated." : "Article saved to Journal CMS.");
      resetArticleForm();
    }}
    className="self-start"
  >
                {editingArtId ? "Update Article" : "Save Article"}
              </GlassButton>
            </div>
            <div className="flex flex-col gap-2 max-h-80 overflow-y-auto">
              {articles.map((a) => <div key={a.id} className="glass-subtle rounded-xl p-3 flex flex-wrap justify-between items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="font-title text-title-md block truncate">{a.title}</span>
                    <span className="font-mono text-xs text-light-on-surface-variant">
                      {a.status} · {a.categoryLabel}
                      {a.scheduledAt ? ` · ${a.scheduledAt}` : ""}
                    </span>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <GlassButton
    type="button"
    size="xs"
    variant="outline"
    onClick={() => {
      setEditingArtId(a.id);
      setArtTitle(a.title);
      setArtSlug(a.slug);
      setArtCategory(a.category);
      setArtStatus(a.status);
      setArtScheduledAt(a.scheduledAt ?? "");
      setArtTags((a.tags ?? []).join(", "));
      setArtExcerpt(a.excerpt);
      setArtBody(a.contentHtml ?? "");
      setArtSeoTitle(a.seoTitle ?? "");
      setArtSeoDesc(a.seoDescription ?? "");
    }}
  >
                      Edit
                    </GlassButton>
                    <GlassButton
    type="button"
    size="xs"
    variant="danger"
    onClick={() => void deleteArticle(a.id)}
  >
                      Delete
                    </GlassButton>
                  </div>
                </div>)}
            </div>
          </section>

          <section className="lg:col-span-6 glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
            <h2 className="font-title text-title-lg">SEO &amp; GEO Route Meta Manager</h2>
            <GlassSelect
    value={seoEdit.route}
    onChange={(e) => {
      const found = seoConfigs.find((s) => s.route === e.target.value);
      if (found) setSeoEdit(found);
    }}
    className="font-mono text-mono-sm"
  >
              {seoConfigs.map((s) => <option key={s.route} value={s.route}>
                  Route: /{s.route}
                </option>)}
            </GlassSelect>
            <GlassInput
    type="text"
    value={seoEdit.metaTitle}
    onChange={(e) => setSeoEdit({ ...seoEdit, metaTitle: e.target.value })}
    placeholder="Meta Title"
  />
            <GlassTextarea
    rows={2}
    value={seoEdit.metaDescription}
    onChange={(e) => setSeoEdit({ ...seoEdit, metaDescription: e.target.value })}
    placeholder="Meta Description"
  />
            <GlassInput
    type="text"
    value={seoEdit.metaKeywords ?? ""}
    onChange={(e) => setSeoEdit({ ...seoEdit, metaKeywords: e.target.value })}
    placeholder="Meta Keywords (comma-separated)"
  />
            <GlassInput
    type="text"
    value={seoEdit.canonicalSlug}
    onChange={(e) => setSeoEdit({ ...seoEdit, canonicalSlug: e.target.value })}
    placeholder="Canonical Slug"
    className="font-mono text-mono-sm"
  />
            <div className="glass-subtle rounded-xl p-3 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              Indexed Routes: {seoConfigs.length} · Published SKUs for Sitemap:{" "}
              {products.filter((p) => p.publishStatus === "published").length} · Schema JSON-LD active (Product, Offer,
              Review, Organization, Breadcrumb)
            </div>
            <div className="glass-subtle rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-body text-light-on-surface-variant">
                Google Business Review Link:{" "}
                <strong className="text-light-on-surface">
                  {settings.googleBusinessReviewUrl ? "Configured" : "Not configured yet"}
                </strong>
              </div>
              <GlassButton type="button" size="xs" variant="outline" onClick={() => navigate("admin-settings")}>
                Configure in Settings
              </GlassButton>
            </div>
            <GlassButton
    type="button"
    size="sm"
    variant="primary"
    onClick={() => {
      updateSeoConfig(seoEdit);
      setCmsSavedMsg(`SEO metadata updated for /${seoEdit.route}.`);
    }}
    className="self-start"
  >
              Save SEO Meta
            </GlassButton>
          </section>
        </div>}
    </AdminLayout>;
};
export {
  AdminCmsPage
};
