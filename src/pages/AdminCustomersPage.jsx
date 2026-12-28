import { useEffect, useState } from "react";
import { AdminLayout } from "../components/AdminLayout";
import { GlassButton } from "../components/ui/GlassButton";
import { GlassInput, GlassSelect } from "../components/ui/GlassInput";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../data/seedData";
import { apiClient } from "../services/apiClient";
import { downloadSafeCsv } from "../utils/excel";
const AdminCustomersPage = () => {
  const {
    customers,
    updateCustomerRole,
    reviews,
    moderateReview,
    consultations,
    consultationServices,
    consultants,
    addConsultant,
    deleteConsultant,
    blockedDates,
    updateConsultationService,
    toggleBlockedDate,
    updateConsultationStatus,
    podRequests,
    quotePodRequest,
    tickets,
    replySupportTicket,
    updateSupportTicketStatus
  } = useStore();
  const [view, setView] = useState("customers");
  const [kundaliLeads, setKundaliLeads] = useState([]);
  const [kundaliLoading, setKundaliLoading] = useState(false);
  const [kundaliSearch, setKundaliSearch] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);
  const [inspectLead, setInspectLead] = useState(null);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [newBlockedDate, setNewBlockedDate] = useState("");
  const [consultFilter, setConsultFilter] = useState("all");
  const [newConsName, setNewConsName] = useState("");
  const [newConsLangs, setNewConsLangs] = useState("Hindi, English");
  const [newConsYears, setNewConsYears] = useState("12");
  const [newConsExpertise, setNewConsExpertise] = useState("Astrology");
  const [podQuoteDrafts, setPodQuoteDrafts] = useState(
    {}
  );
  const [ticketReplies, setTicketReplies] = useState({});
  useEffect(() => {
    let active = true;
    const loadLeads = async () => {
      setKundaliLoading(true);
      const res = await apiClient.fetchKundaliLeads(250);
      if (active && res.ok && res.data) {
        setKundaliLeads(res.data);
      }
      if (active) setKundaliLoading(false);
    };
    void loadLeads();
    return () => {
      active = false;
    };
  }, [view]);
  const handleDownloadLeadPdf = async (lead) => {
    setDownloadingId(lead.id);
    const safeName = lead.name.replace(/[^a-zA-Z0-9_-]+/g, "_") || "Kundali";
    await apiClient.downloadKundaliLeadPdf(lead.id, `Kundali_${safeName}_${lead.dob}.pdf`);
    setDownloadingId(null);
  };
  const exportKundaliLeadsCsv = () => {
    const rows = [
      ["ID", "Name", "Gender", "Birth Date", "Birth Time", "Birth Place", "Lagna", "Moon Rashi", "Nakshatra", "Pada", "Phone", "Email", "Created At"],
      ...kundaliLeads.map((k) => [
        k.id,
        k.name,
        k.gender,
        k.dob,
        k.tob,
        k.place,
        k.lagnaName,
        k.moonName,
        k.nakshatra,
        k.pada ?? 1,
        k.phone || "",
        k.email || "",
        k.createdAt
      ])
    ];
    downloadSafeCsv(`kundali_leads_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`, rows);
  };
  const pendingRevCount = reviews.filter((r) => r.status === "Pending").length;
  const exportCustomersCsv = () => {
    const rows = [
      ["ID", "Name", "Email", "Phone", "City", "Orders", "LTV INR", "Tier"],
      ...customers.map((c) => [
        c.id,
        c.name,
        c.email,
        c.phone,
        c.city,
        String(c.ordersCount),
        String(c.lifetimeValue),
        c.tier
      ])
    ];
    downloadSafeCsv(`astro-logical-customers-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`, rows);
  };
  return <AdminLayout
    title="Customers, Kundali Leads, Reviews & Support"
    subtitle="Customer directory, Kundali Maker user leads with PDF export, real-review moderation & Vaidik bookings"
    headerActions={view === "kundali_leads" ? <GlassButton type="button" size="sm" variant="outline" onClick={exportKundaliLeadsCsv}>
            Export Kundali Leads CSV
          </GlassButton> : <GlassButton type="button" size="sm" variant="outline" onClick={exportCustomersCsv}>
            Export Customers CSV
          </GlassButton>}
  >
      {
    /* Tabs */
  }
      <div className="flex flex-wrap gap-2 border-b border-light-outline-variant/70 pb-3">
        {[
    { id: "kundali_leads", label: `Kundali Maker Leads (${kundaliLeads.length})` },
    { id: "customers", label: `Customers (${customers.length})` },
    { id: "reviews", label: `Reviews Moderation (${pendingRevCount} pending)` },
    { id: "consultations", label: `Consultations & Slots (${consultations.length})` },
    { id: "pod_tickets", label: `PoD (${podRequests.length}) & Tickets (${tickets.length})` }
  ].map((t) => <GlassButton
    key={t.id}
    type="button"
    size="sm"
    variant={view === t.id ? "primary" : "secondary"}
    onClick={() => setView(t.id)}
  >
            {t.label}
          </GlassButton>)}
      </div>

      {
    /* Tab 1: Customers */
  }
      {view === "customers" && <section className="glass-card rounded-2xl overflow-hidden">
          {
    /* Mobile Cards */
  }
          <div className="md:hidden p-4 flex flex-col gap-3">
            {customers.map((cust) => <div key={cust.id} className="glass-subtle rounded-xl p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-title-md text-light-on-surface">{cust.name}</span>
                  <span className="rounded-full bg-light-primary-container text-light-on-primary-container px-3 py-0.5 font-label text-xs">
                    {cust.tier}
                  </span>
                </div>
                <p className="font-mono text-xs text-light-on-surface-variant break-all">
                  {cust.email} · {cust.phone}
                </p>
                <div className="flex items-center justify-between font-mono text-mono-sm tabular-nums">
                  <span>
                    {cust.city} · {cust.ordersCount} orders
                  </span>
                  <span className="font-semibold text-light-on-surface">{formatINR(cust.lifetimeValue)}</span>
                </div>
                <GlassSelect
    label="Access Role"
    value={cust.role}
    onChange={(e) => updateCustomerRole(cust.id, e.target.value)}
    aria-label={`Role for ${cust.name}`}
    className="font-mono text-mono-sm"
  >
                  <option value="CUSTOMER">CUSTOMER</option>
                  <option value="SUPPORT">SUPPORT</option>
                  <option value="ADMIN">ADMIN</option>
                </GlassSelect>
              </div>)}
          </div>

          {
    /* Desktop Table */
  }
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant/70 bg-white/50 font-label text-label-sm text-light-on-surface-variant">
                  <th className="py-3 px-6">Customer</th>
                  <th className="py-3 px-6">Contact</th>
                  <th className="py-3 px-6">City</th>
                  <th className="py-3 px-6">Orders</th>
                  <th className="py-3 px-6">Lifetime Value</th>
                  <th className="py-3 px-6">Tier</th>
                  <th className="py-3 px-6">Access Role</th>
                </tr>
              </thead>
              <tbody className="font-body text-body-md divide-y divide-light-outline-variant/60">
                {customers.map((cust) => <tr key={cust.id} className="hover:bg-white/50 transition-colors">
                    <td className="py-3.5 px-6 font-title text-title-md">{cust.name}</td>
                    <td className="py-3.5 px-6 font-mono text-mono-sm text-light-on-surface-variant">
                      {cust.email} · {cust.phone}
                    </td>
                    <td className="py-3.5 px-6">{cust.city}</td>
                    <td className="py-3.5 px-6 font-mono tabular-nums">{cust.ordersCount}</td>
                    <td className="py-3.5 px-6 font-mono tabular-nums">{formatINR(cust.lifetimeValue)}</td>
                    <td className="py-3.5 px-6">
                      <span className="rounded-full bg-light-primary-container text-light-on-primary-container px-3 py-1 font-label text-label-sm whitespace-nowrap">
                        {cust.tier}
                      </span>
                    </td>
                    <td className="py-3.5 px-6">
                      <select
    value={cust.role}
    onChange={(e) => updateCustomerRole(cust.id, e.target.value)}
    aria-label={`Role for ${cust.name}`}
    className="rounded-xl border border-light-outline-variant bg-white px-2.5 py-1.5 font-mono text-mono-sm"
  >
                        <option value="CUSTOMER">CUSTOMER</option>
                        <option value="SUPPORT">SUPPORT</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </section>}

      {
    /* Tab 2: Review Moderation with Reply & Feature Toggle */
  }
      {view === "reviews" && <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {reviews.map((rev) => <article key={rev.id} className="glass-card rounded-2xl p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-title text-title-md">{rev.customerName}</span>
                  {rev.verifiedPurchase && <span className="rounded-full bg-success/15 text-success px-2.5 py-0.5 font-label text-xs">
                      Verified Purchase
                    </span>}
                  <span className="font-mono text-xs text-light-on-surface-variant">[{rev.status}]</span>
                  {(rev.reports?.length ?? 0) > 0 && <span className="rounded-full bg-error/15 text-error px-2.5 py-0.5 font-label text-xs tabular-nums">
                      Reported {rev.reports.length}
                    </span>}
                </div>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">{rev.rating}/5</span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">“{rev.comment}”</p>
              {(rev.reports?.length ?? 0) > 0 && <div className="glass-subtle rounded-lg px-3 py-2 text-xs font-mono text-error">
                  Reports: {rev.reports.map((rp) => rp.reason).join(" · ")}
                </div>}
              <GlassInput
    type="text"
    value={replyDrafts[rev.id] ?? rev.adminReply ?? ""}
    onChange={(e) => setReplyDrafts({ ...replyDrafts, [rev.id]: e.target.value })}
    placeholder="Write official studio reply..."
  />
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-2">
                  <GlassButton
    type="button"
    size="xs"
    variant="primary"
    onClick={() => moderateReview(rev.id, "Approved", replyDrafts[rev.id] ?? rev.adminReply, rev.featuredOnHome)}
  >
                    Approve &amp; Reply
                  </GlassButton>
                  <GlassButton
    type="button"
    size="xs"
    variant="danger"
    onClick={() => moderateReview(rev.id, "Flagged", replyDrafts[rev.id] ?? rev.adminReply, false)}
  >
                    Flag / Hide
                  </GlassButton>
                </div>
                <label className="inline-flex items-center gap-1.5 font-label text-label-sm min-h-[36px] cursor-pointer">
                  <input
    type="checkbox"
    checked={Boolean(rev.featuredOnHome)}
    onChange={(e) => moderateReview(rev.id, "Approved", rev.adminReply, e.target.checked)}
    className="w-4 h-4 accent-light-primary"
  />
                  <span>Feature on Home</span>
                </label>
              </div>
            </article>)}
        </section>}

      {
    /* Tab 3: Consultations, Service Pricing & Blocked Dates */
  }
      {view === "consultations" && <div className="flex flex-col gap-6">
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {consultationServices.map((svc) => <div key={svc.id} className="glass-card rounded-2xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-title-md">{svc.id}</span>
                  <GlassButton
    type="button"
    size="xs"
    variant={svc.visible ? "secondary" : "danger"}
    onClick={() => updateConsultationService({ ...svc, visible: !svc.visible })}
  >
                    {svc.visible ? "Visible" : "Hidden"}
                  </GlassButton>
                </div>
                <GlassInput
    label="Fee INR"
    type="number"
    value={svc.price}
    onChange={(e) => updateConsultationService({ ...svc, price: Number(e.target.value) || 0 })}
    className="font-mono text-mono-sm tabular-nums"
  />
              </div>)}
          </section>

          <section className="glass-card rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-title text-title-lg">Blocked Calendar Dates</h2>
              <div className="flex flex-wrap gap-2 mt-2">
                {blockedDates.map((d) => <GlassButton
    key={d}
    type="button"
    size="xs"
    variant="danger"
    onClick={() => toggleBlockedDate(d)}
    className="font-mono tabular-nums"
  >
                    {d} &times;
                  </GlassButton>)}
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <GlassInput
    type="date"
    value={newBlockedDate}
    onChange={(e) => setNewBlockedDate(e.target.value)}
    className="font-mono text-mono-sm"
  />
              <GlassButton type="button" size="sm" variant="primary" onClick={() => toggleBlockedDate(newBlockedDate)}>
                Block Date
              </GlassButton>
            </div>
          </section>

          {
    /* Consultants Directory & Add Consultant */
  }
          <section className="glass-card rounded-2xl p-5 flex flex-col gap-4">
            <h2 className="font-title text-title-lg">Vaidik Vidhya Consultants ({consultants.length})</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {consultants.map((c) => <div key={c.id} className="glass-subtle rounded-xl p-3.5 flex justify-between items-start gap-2">
                  <div>
                    <p className="font-title text-title-md">{c.name}</p>
                    <p className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {c.expertise.join(", ")} · {c.experienceYears} yrs
                    </p>
                    <p className="font-body text-body-md text-light-on-surface-variant">{c.languages.join(", ")}</p>
                  </div>
                  <GlassButton type="button" size="xs" variant="danger" onClick={() => deleteConsultant(c.id)}>
                    Remove
                  </GlassButton>
                </div>)}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-3 border-t border-light-outline-variant/60 items-center">
              <GlassInput
    type="text"
    value={newConsName}
    onChange={(e) => setNewConsName(e.target.value)}
    placeholder="Consultant Name"
    containerClassName="lg:col-span-2"
  />
              <GlassSelect
    value={newConsExpertise}
    onChange={(e) => setNewConsExpertise(e.target.value)}
  >
                <option value="Astrology">Astrology</option>
                <option value="Numerology">Numerology</option>
                <option value="Mobile Numerology">Mobile Numerology</option>
                <option value="Vastu">Vastu</option>
              </GlassSelect>
              <GlassInput
    type="text"
    value={newConsLangs}
    onChange={(e) => setNewConsLangs(e.target.value)}
    placeholder="Languages"
  />
              <GlassButton
    type="button"
    size="sm"
    variant="primary"
    onClick={() => {
      if (!newConsName.trim()) return;
      addConsultant({
        name: newConsName.trim(),
        expertise: [newConsExpertise],
        languages: newConsLangs.split(",").map((s) => s.trim()).filter(Boolean),
        experienceYears: Number(newConsYears) || 10,
        bio: `Studio-empanelled ${newConsExpertise} specialist.`,
        imageKey: "heroNavagraha"
      });
      setNewConsName("");
      setNewConsYears("12");
    }}
  >
                + Add Consultant
              </GlassButton>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-title text-title-lg">Consultation Bookings &amp; Custom Requests</h2>
            <div className="flex gap-2">
              {["all", "custom"].map((mode) => <GlassButton
    key={mode}
    type="button"
    size="xs"
    variant={consultFilter === mode ? "primary" : "secondary"}
    onClick={() => setConsultFilter(mode)}
  >
                  {mode === "all" ? "All Bookings" : "Custom Requests Only"}
                </GlassButton>)}
            </div>
          </div>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {consultations.filter((b) => consultFilter === "custom" ? Boolean(b.isCustomRequest) : true).map((b) => <article key={b.id} className="glass-card rounded-2xl p-5 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {b.id} · {b.service} {b.isCustomRequest ? "· Custom Request" : ""}
                    </span>
                    <select
    value={b.status}
    onChange={(e) => updateConsultationStatus(b.id, e.target.value)}
    className="rounded-xl border border-light-outline-variant bg-white px-2.5 py-1.5 font-label text-label-sm"
  >
                      {["Confirmed", "Pending Admin Review", "Rescheduled", "Completed", "Cancelled"].map(
    (s) => <option key={s} value={s}>
                            {s}
                          </option>
  )}
                    </select>
                  </div>
                  <p className="font-title text-title-md">
                    {b.customerName} ({b.customerPhone})
                  </p>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {b.date} · {b.slotLabel} · {b.mode} · {b.consultantName}
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Birth: {b.birthDetails.birthDate} {b.birthDetails.birthTime} ({b.birthDetails.birthPlace}) — Query: “
                    {b.birthDetails.question}”
                  </p>
                  {b.customNotes && <p className="font-mono text-mono-sm text-light-primary">Custom Notes: {b.customNotes}</p>}
                </article>)}
          </section>
        </div>}

      {
    /* Tab 4: Product on Demand Quotes & Support Tickets */
  }
      {view === "pod_tickets" && <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <section className="flex flex-col gap-4">
            <h2 className="font-headline text-headline-md">Product on Demand Requests</h2>
            {podRequests.map((req) => {
    const draft = podQuoteDrafts[req.id] ?? {
      price: String(req.quotedPrice ?? 4500),
      timeline: req.estimatedTimeline ?? "7–10 business days",
      notes: req.adminNotes ?? ""
    };
    return <article key={req.id} className="glass-card rounded-2xl p-5 flex flex-col gap-3">
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {req.id} · {req.category}
                    </span>
                    <span className="rounded-full bg-light-primary-container px-2.5 py-0.5 font-label text-label-sm">
                      {req.status}
                    </span>
                  </div>
                  <h3 className="font-title text-title-md">{req.productTitle}</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                    {req.customerName} ({req.phone}) · {req.sizeSpec} · Qty {req.quantity}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <GlassInput
      type="number"
      value={draft.price}
      onChange={(e) => setPodQuoteDrafts({ ...podQuoteDrafts, [req.id]: { ...draft, price: e.target.value } })}
      placeholder="Quote INR"
      className="font-mono text-mono-sm tabular-nums"
    />
                    <GlassInput
      type="text"
      value={draft.timeline}
      onChange={(e) => setPodQuoteDrafts({ ...podQuoteDrafts, [req.id]: { ...draft, timeline: e.target.value } })}
      placeholder="Timeline"
    />
                  </div>
                  <GlassInput
      type="text"
      value={draft.notes}
      onChange={(e) => setPodQuoteDrafts({ ...podQuoteDrafts, [req.id]: { ...draft, notes: e.target.value } })}
      placeholder="Admin notes / sourcing update..."
    />
                  <div className="flex flex-wrap gap-2">
                    {["Quoted", "Approved & In Production", "Declined"].map(
      (st) => <GlassButton
        key={st}
        type="button"
        size="xs"
        variant="outline"
        onClick={() => quotePodRequest(req.id, Number(draft.price) || 0, draft.timeline, st, draft.notes)}
      >
                          {st}
                        </GlassButton>
    )}
                  </div>
                </article>;
  })}
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="font-headline text-headline-md">Customer Support Tickets</h2>
            {tickets.length === 0 ? <div className="glass-card rounded-2xl p-6 text-body-md text-light-on-surface-variant">
                No support tickets submitted yet. Visitors can submit tickets from Contact &amp; Support Center.
              </div> : tickets.map((t) => <article key={t.id} className="glass-card rounded-2xl p-5 flex flex-col gap-3">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {t.id} · {t.name}
                    </span>
                    <select
    value={t.ticketStatus}
    onChange={(e) => updateSupportTicketStatus(t.id, e.target.value)}
    aria-label={`Status for ticket ${t.id}`}
    className="rounded-xl border border-light-outline-variant bg-white px-2.5 py-1.5 font-label text-label-sm"
  >
                      <option value="open">open</option>
                      <option value="pending">pending</option>
                      <option value="resolved">resolved</option>
                      <option value="closed">closed</option>
                    </select>
                  </div>
                  <p className="font-body text-body-md">{t.message}</p>
                  {t.replies.map((r, idx) => <div key={idx} className="glass-subtle rounded-lg p-2.5 font-body text-body-md">
                      <strong>{r.sender}:</strong> {r.message}
                    </div>)}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <GlassInput
    type="text"
    value={ticketReplies[t.id] ?? ""}
    onChange={(e) => setTicketReplies({ ...ticketReplies, [t.id]: e.target.value })}
    placeholder="Reply to customer..."
    containerClassName="flex-1"
  />
                    <GlassButton
    type="button"
    size="sm"
    variant="primary"
    onClick={() => {
      if (!ticketReplies[t.id]?.trim()) return;
      replySupportTicket(t.id, ticketReplies[t.id].trim());
      setTicketReplies({ ...ticketReplies, [t.id]: "" });
    }}
  >
                      Send Reply
                    </GlassButton>
                  </div>
                </article>)}
          </section>
        </div>}

      {
    /* Tab 5: Kundali Maker Leads & Full Vector PDF Downloads */
  }
      {view === "kundali_leads" && <div className="flex flex-col gap-5">
          {
    /* Top Metric Strip */
  }
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-card-elevated rounded-2xl p-5 flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">Total Kundalis Generated</span>
              <span className="font-display text-headline-lg text-[#008F9E] tabular-nums font-bold">
                {kundaliLeads.length}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">Storefront visitor horoscopes</span>
            </div>
            <div className="glass-card-elevated rounded-2xl p-5 flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">Unique Birth Cities</span>
              <span className="font-display text-headline-lg text-light-on-surface tabular-nums font-bold">
                {new Set(kundaliLeads.map((k) => k.place)).size}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">Across India & global locations</span>
            </div>
            <div className="glass-card-elevated rounded-2xl p-5 flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">Latest Lead Captured</span>
              <span className="font-display text-headline-sm text-light-primary truncate">
                {kundaliLeads[0] ? `${kundaliLeads[0].name} (${kundaliLeads[0].place})` : "Awaiting first lead"}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                {kundaliLeads[0] ? new Date(kundaliLeads[0].createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "Ready"}
              </span>
            </div>
          </section>

          {
    /* Search Bar */
  }
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="w-full sm:max-w-md">
              <GlassInput
    type="text"
    placeholder="Search by user name, city, lagna, rashi, or nakshatra..."
    value={kundaliSearch}
    onChange={(e) => setKundaliSearch(e.target.value)}
  />
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              Showing {kundaliLeads.filter((k) => {
    if (!kundaliSearch.trim()) return true;
    const q = kundaliSearch.toLowerCase();
    return k.name.toLowerCase().includes(q) || k.place.toLowerCase().includes(q) || k.lagnaName.toLowerCase().includes(q) || k.moonName.toLowerCase().includes(q) || k.nakshatra.toLowerCase().includes(q) || k.phone && k.phone.includes(q) || k.email && k.email.toLowerCase().includes(q);
  }).length} of {kundaliLeads.length} leads
            </span>
          </div>

          {
    /* Leads Table & Cards */
  }
          <section className="glass-card rounded-2xl overflow-hidden">
            {kundaliLoading ? <div className="p-12 text-center font-mono text-mono-sm text-light-on-surface-variant animate-pulse">
                Loading Kundali Maker leads from database...
              </div> : kundaliLeads.length === 0 ? <div className="p-12 text-center flex flex-col items-center gap-2">
                <span className="font-title text-title-lg text-light-on-surface">No Kundalis Generated Yet</span>
                <p className="font-body text-body-sm text-light-on-surface-variant max-w-md">
                  Whenever any visitor uses the Kundali Maker tool at `/kundali`, their complete birth chart and contact details will appear here automatically with one-click PDF downloads.
                </p>
              </div> : <>
                {
    /* Mobile Cards */
  }
                <div className="md:hidden p-4 flex flex-col gap-3">
                  {kundaliLeads.filter((k) => {
    if (!kundaliSearch.trim()) return true;
    const q = kundaliSearch.toLowerCase();
    return k.name.toLowerCase().includes(q) || k.place.toLowerCase().includes(q) || k.lagnaName.toLowerCase().includes(q) || k.moonName.toLowerCase().includes(q) || k.nakshatra.toLowerCase().includes(q);
  }).map((lead) => <div key={lead.id} className="glass-subtle rounded-xl p-4 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-title text-title-md text-light-on-surface font-semibold">{lead.name}</span>
                          <span className="rounded-full bg-[#008F9E]/15 text-[#008F9E] border border-[#008F9E]/30 px-2.5 py-0.5 font-label text-xs">
                            {lead.gender}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs font-mono text-light-on-surface-variant">
                          <div>
                            <span className="text-light-on-surface-variant/70">Birth:</span> {lead.dob} @ {lead.tob}
                          </div>
                          <div>
                            <span className="text-light-on-surface-variant/70">Place:</span> {lead.place}
                          </div>
                          <div>
                            <span className="text-light-on-surface-variant/70">Lagna:</span> {lead.lagnaName}
                          </div>
                          <div>
                            <span className="text-light-on-surface-variant/70">Rashi:</span> {lead.moonName}
                          </div>
                          <div className="col-span-2">
                            <span className="text-light-on-surface-variant/70">Nakshatra:</span> {lead.nakshatra} (Pada {lead.pada || 1})
                          </div>
                        </div>
                        <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant/40">
                          <GlassButton
    type="button"
    size="xs"
    variant="primary"
    disabled={downloadingId === lead.id}
    onClick={() => void handleDownloadLeadPdf(lead)}
    className="flex-1"
  >
                            {downloadingId === lead.id ? "Generating PDF..." : "Download Kundali PDF"}
                          </GlassButton>
                          <GlassButton
    type="button"
    size="xs"
    variant="secondary"
    onClick={() => setInspectLead(lead)}
  >
                            Inspect Chart
                          </GlassButton>
                        </div>
                      </div>)}
                </div>

                {
    /* Desktop Table */
  }
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left font-body text-body-sm">
                    <thead className="border-b border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-on-surface-variant">
                      <tr>
                        <th className="p-4">Devotee Name</th>
                        <th className="p-4">Gender</th>
                        <th className="p-4">Birth Date &amp; Time</th>
                        <th className="p-4">Birth Place</th>
                        <th className="p-4">Lagna (Asc)</th>
                        <th className="p-4">Moon Sign (Rashi)</th>
                        <th className="p-4">Nakshatra</th>
                        <th className="p-4">Generated At</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant/60">
                      {kundaliLeads.filter((k) => {
    if (!kundaliSearch.trim()) return true;
    const q = kundaliSearch.toLowerCase();
    return k.name.toLowerCase().includes(q) || k.place.toLowerCase().includes(q) || k.lagnaName.toLowerCase().includes(q) || k.moonName.toLowerCase().includes(q) || k.nakshatra.toLowerCase().includes(q) || k.phone && k.phone.includes(q) || k.email && k.email.toLowerCase().includes(q);
  }).map((lead) => <tr key={lead.id} className="hover:bg-light-primary-container/20 transition-colors">
                            <td className="p-4 font-semibold text-light-on-surface">
                              <div className="flex flex-col">
                                <span>{lead.name}</span>
                                {(lead.email || lead.phone) && <span className="font-mono text-[11px] text-light-on-surface-variant">
                                    {lead.email || lead.phone}
                                  </span>}
                              </div>
                            </td>
                            <td className="p-4 font-mono text-xs text-light-on-surface-variant">
                              {lead.gender}
                            </td>
                            <td className="p-4 font-mono text-xs tabular-nums text-light-on-surface">
                              {lead.dob} <span className="text-light-on-surface-variant">@ {lead.tob}</span>
                            </td>
                            <td className="p-4 text-light-on-surface">
                              {lead.place}
                            </td>
                            <td className="p-4 font-mono text-xs font-semibold text-light-primary">
                              {lead.lagnaName}
                            </td>
                            <td className="p-4 font-mono text-xs font-semibold text-[#008F9E]">
                              {lead.moonName}
                            </td>
                            <td className="p-4 font-mono text-xs text-light-on-surface-variant">
                              {lead.nakshatra} <span className="opacity-70">(P{lead.pada || 1})</span>
                            </td>
                            <td className="p-4 font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                              {new Date(lead.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  })}
                            </td>
                            <td className="p-4 text-right">
                              <div className="inline-flex items-center gap-2">
                                <GlassButton
    type="button"
    size="xs"
    variant="secondary"
    onClick={() => setInspectLead(lead)}
  >
                                  Inspect
                                </GlassButton>
                                <GlassButton
    type="button"
    size="xs"
    variant="primary"
    disabled={downloadingId === lead.id}
    onClick={() => void handleDownloadLeadPdf(lead)}
  >
                                  {downloadingId === lead.id ? "Generating..." : "Download PDF"}
                                </GlassButton>
                              </div>
                            </td>
                          </tr>)}
                    </tbody>
                  </table>
                </div>
              </>}
          </section>

          {
    /* Modal Inspector for Selected Kundali */
  }
          {inspectLead && <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
              <div className="glass-card-elevated rounded-2xl max-w-2xl w-full p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-light-outline-variant/60 pb-3">
                  <div>
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      Kundali Chart: {inspectLead.name}
                    </h3>
                    <p className="font-mono text-xs text-light-on-surface-variant">
                      {inspectLead.dob} · {inspectLead.tob} · {inspectLead.place} (Lat {inspectLead.lat}, Lon {inspectLead.lon})
                    </p>
                  </div>
                  <GlassButton type="button" size="xs" variant="ghost" onClick={() => setInspectLead(null)}>
                    ✕ Close
                  </GlassButton>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                  <div className="glass-subtle rounded-xl p-3 flex flex-col">
                    <span className="text-light-on-surface-variant text-[11px]">Ascendant (Lagna)</span>
                    <span className="font-bold text-light-on-surface text-sm">{inspectLead.lagnaName}</span>
                    <span className="text-light-on-surface-variant">{inspectLead.lagnaDeg?.toFixed(2)}°</span>
                  </div>
                  <div className="glass-subtle rounded-xl p-3 flex flex-col">
                    <span className="text-light-on-surface-variant text-[11px]">Moon Sign (Rashi)</span>
                    <span className="font-bold text-light-on-surface text-sm">{inspectLead.moonName}</span>
                  </div>
                  <div className="glass-subtle rounded-xl p-3 flex flex-col">
                    <span className="text-light-on-surface-variant text-[11px]">Nakshatra</span>
                    <span className="font-bold text-light-on-surface text-sm">{inspectLead.nakshatra}</span>
                    <span className="text-light-on-surface-variant">Pada {inspectLead.pada || 1}</span>
                  </div>
                  <div className="glass-subtle rounded-xl p-3 flex flex-col">
                    <span className="text-light-on-surface-variant text-[11px]">Ayanamsa (Lahiri)</span>
                    <span className="font-bold text-light-on-surface text-sm">{inspectLead.ayanamsa?.toFixed(2)}°</span>
                  </div>
                </div>

                {inspectLead.planets && inspectLead.planets.length > 0 && <div className="flex flex-col gap-2">
                    <span className="font-label text-label-sm text-light-on-surface font-semibold">Planetary Coordinates</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono">
                      {inspectLead.planets.map((p, idx) => <div key={idx} className="glass-subtle rounded-lg p-2.5 flex items-center justify-between">
                          <div>
                            <span className="font-bold text-light-primary">{p.name} ({p.code})</span>
                            <div className="text-[11px] text-light-on-surface-variant">House {p.house} · {p.rashi}</div>
                          </div>
                          {p.degreeInRashi !== void 0 && <span className="tabular-nums text-[11px] text-light-on-surface-variant">{p.degreeInRashi.toFixed(1)}°</span>}
                        </div>)}
                    </div>
                  </div>}

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-light-outline-variant/60">
                  <GlassButton
    type="button"
    size="sm"
    variant="primary"
    disabled={downloadingId === inspectLead.id}
    onClick={() => void handleDownloadLeadPdf(inspectLead)}
  >
                    {downloadingId === inspectLead.id ? "Generating PDF..." : "Download Official Kundali PDF"}
                  </GlassButton>
                </div>
              </div>
            </div>}
        </div>}
    </AdminLayout>;
};
export {
  AdminCustomersPage
};
