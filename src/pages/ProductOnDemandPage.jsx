import { useState } from "react";
import { StorefrontLayout } from "../components/StorefrontLayout";
import { GlassButton } from "../components/ui/GlassButton";
import { GlassInput, GlassSelect, GlassTextarea } from "../components/ui/GlassInput";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../data/seedData";
const ProductOnDemandPage = () => {
  const { categories, podRequests, profile, addresses, submitPodRequest, decidePodRequest, navigate } = useStore();
  const [customerName, setCustomerName] = useState(profile.isSignedIn ? profile.fullName || "" : "");
  const [phone, setPhone] = useState(profile.isSignedIn ? profile.phone || "" : "");
  const [email, setEmail] = useState(profile.isSignedIn ? profile.email || "" : "");
  const [productTitle, setProductTitle] = useState("");
  const [category, setCategory] = useState("Rudraksh");
  const [desiredMaterial, setDesiredMaterial] = useState("");
  const [sizeSpec, setSizeSpec] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [budgetRange, setBudgetRange] = useState("₹5,000 – ₹15,000");
  const [referenceImageUrl, setReferenceImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [submittedId, setSubmittedId] = useState(null);
  const [selectedAddressId, setSelectedAddressId] = useState(addresses.find((a) => a.isDefault)?.id || addresses[0]?.id || "");
  const [paymentMethods, setPaymentMethods] = useState({});
  const [declineReasons, setDeclineReasons] = useState({});
  const [busyPodId, setBusyPodId] = useState(null);
  const [decisionFeedback, setDecisionFeedback] = useState(null);
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!productTitle.trim() || !customerName.trim() || !phone.trim()) return;
    const req = submitPodRequest({
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      productTitle: productTitle.trim(),
      category,
      desiredMaterial: desiredMaterial.trim() || "Nepal Rudraksh / 925 Silver",
      sizeSpec: sizeSpec.trim() || "Standard Custom Specification",
      quantity: Math.max(1, quantity),
      budgetRange,
      referenceImageUrl: referenceImageUrl.trim() || void 0,
      description: description.trim() || productTitle.trim()
    });
    setSubmittedId(req.id);
    setProductTitle("");
    setDescription("");
  };
  const handleDecision = async (podId, decision) => {
    setBusyPodId(podId);
    setDecisionFeedback(null);
    const chosenAddress = addresses.find((a) => a.id === selectedAddressId) || addresses[0];
    const method = paymentMethods[podId] || "UPI";
    const res = await decidePodRequest(podId, decision, {
      reason: decision === "declined" ? declineReasons[podId]?.trim() || "Customer declined quote" : void 0,
      address: chosenAddress,
      paymentMethod: method
    });
    setBusyPodId(null);
    if (!res.ok) {
      setDecisionFeedback({ ok: false, msg: res.message || "Unable to process quote decision." });
      return;
    }
    if (decision === "accepted" && res.order) {
      setDecisionFeedback({
        ok: true,
        msg: `Quote accepted! Linked Order ${res.order.id} created and moved to studio production.`
      });
    } else {
      setDecisionFeedback({ ok: true, msg: `Quote ${podId} marked as Declined.` });
    }
  };
  return <StorefrontLayout>
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-8 md:py-10 flex flex-col gap-8 md:gap-10">
        <section className="glass-card-elevated rounded-2xl p-6 md:p-10">
          <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">Made-to-Order · PRD Section 12</span>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface mt-1">
            Product on Demand &amp; Custom Sourcing
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-2xl mt-2">
            Request rare Mukhi combinations, bespoke Siddh Malas, custom wrist sizes, or silver-mounted Jyotish stones.
            Our studio evaluates sourcing availability and sends a transparent price and production timeline quote.
          </p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <form
    onSubmit={handleSubmit}
    className="lg:col-span-7 glass-card-elevated rounded-2xl p-5 sm:p-8 flex flex-col gap-4"
  >
            <h2 className="font-headline text-headline-md text-light-on-surface">Submit Custom Specification</h2>

            {submittedId && <div className="rounded-xl bg-success/10 border border-success/30 p-4 flex items-center justify-between gap-3">
                <p className="font-body text-body-md text-success">
                  Request <strong>{submittedId}</strong> submitted for studio review. Updates will arrive via email &amp; WhatsApp.
                </p>
              </div>}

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
    value={phone}
    onChange={(e) => setPhone(e.target.value)}
    className="font-mono"
  />
              <GlassInput
    label="Email"
    type="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
  />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <GlassInput
    label="Item / Product Title *"
    type="text"
    required
    value={productTitle}
    onChange={(e) => setProductTitle(e.target.value)}
    placeholder="e.g. 108-Bead 8mm Nepal 5 Mukhi Siddh Mala"
  />
              <GlassSelect
    label="Category"
    value={category}
    onChange={(e) => setCategory(e.target.value)}
  >
                {categories.map((c) => <option key={c.id} value={c.id}>
                    {c.label}
                  </option>)}
              </GlassSelect>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <GlassInput
    label="Material / Origin"
    type="text"
    value={desiredMaterial}
    onChange={(e) => setDesiredMaterial(e.target.value)}
    placeholder="Nepal / Silver 925 / Citrine"
  />
              <GlassInput
    label="Size / Length / mm"
    type="text"
    value={sizeSpec}
    onChange={(e) => setSizeSpec(e.target.value)}
    placeholder="8 mm beads / 7.5 in wrist"
  />
              <GlassInput
    label="Quantity"
    type="number"
    min={1}
    max={100}
    value={quantity}
    onChange={(e) => setQuantity(Number(e.target.value) || 1)}
    className="font-mono tabular-nums"
  />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <GlassInput
    label="Estimated Budget"
    type="text"
    value={budgetRange}
    onChange={(e) => setBudgetRange(e.target.value)}
  />
              <GlassInput
    label="Reference Image URL / Note (Optional)"
    type="text"
    value={referenceImageUrl}
    onChange={(e) => setReferenceImageUrl(e.target.value)}
    placeholder="Paste link or mounting preference"
  />
            </div>

            <GlassTextarea
    label="Production &amp; Ritual Notes"
    rows={3}
    value={description}
    onChange={(e) => setDescription(e.target.value)}
    placeholder="Include knotting style, capping metal, ring size, or certification preference..."
  />

            <div className="flex justify-center pt-1">
              <GlassButton type="submit" variant="primary" size="lg">
                Submit Custom Quote Request
              </GlassButton>
            </div>
          </form>

          {
    /* Active Custom Requests & Quote Approval */
  }
          <aside className="lg:col-span-5 flex flex-col gap-4">
            <h2 className="font-headline text-headline-md text-light-on-surface">Recent Studio Quotes</h2>

            {decisionFeedback && <div
    className={`rounded-xl border p-3.5 text-xs font-body flex flex-col gap-2 ${decisionFeedback.ok ? "bg-success/10 border-success/30 text-success" : "bg-error/10 border-error/30 text-error"}`}
  >
                <span>{decisionFeedback.msg}</span>
                {decisionFeedback.ok && <GlassButton size="xs" rounded="full" variant="primary" onClick={() => navigate("orders")} className="self-center">
                    Track Order in My Orders &rarr;
                  </GlassButton>}
              </div>}

            {podRequests.map((req) => <article
    key={req.id}
    className="glass-card rounded-2xl p-5 flex flex-col gap-2.5"
  >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-light-primary">{req.id}</span>
                  <span
    className={`rounded-full px-2.5 py-0.5 font-label text-label-sm border ${req.status === "Approved & In Production" ? "bg-success/15 border-success/30 text-success" : req.status === "Declined" ? "bg-error/10 border-error/25 text-error" : "bg-light-primary-container/90 border-light-primary/25 text-light-on-primary-container"}`}
  >
                    {req.status}
                  </span>
                </div>
                <h3 className="font-title text-title-md text-light-on-surface">{req.productTitle}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                  {req.desiredMaterial} · {req.sizeSpec} · Qty {req.quantity}
                </p>
                {req.quotedPrice && <p className="font-mono text-mono-md text-light-primary tabular-nums font-semibold">
                    Studio Quote: {formatINR(req.quotedPrice)} ({req.estimatedTimeline})
                  </p>}
                {req.adminNotes && <p className="font-body text-body-md text-light-on-surface-variant italic">“{req.adminNotes}”</p>}

                {req.linkedOrderId && <div className="glass-subtle rounded-xl p-3 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-success">Linked Order: {req.linkedOrderId}</span>
                    <GlassButton size="xs" variant="secondary" onClick={() => navigate("orders")}>
                      View Order
                    </GlassButton>
                  </div>}

                {req.status === "Declined" && req.declineReason && <p className="font-mono text-xs text-error">Decline reason: {req.declineReason}</p>}

                {req.status === "Quoted" && <div className="border-t border-light-outline-variant/60 pt-3 mt-1 flex flex-col gap-2.5">
                    {addresses.length > 0 && <GlassSelect
    label="Dispatch Address"
    value={selectedAddressId}
    onChange={(e) => setSelectedAddressId(e.target.value)}
    className="text-xs"
  >
                        {addresses.map((a) => <option key={a.id} value={a.id}>
                            {a.label}: {a.city} ({a.pincode})
                          </option>)}
                      </GlassSelect>}

                    <GlassSelect
    label="Payment Method"
    value={paymentMethods[req.id] || "UPI"}
    onChange={(e) => setPaymentMethods((prev) => ({ ...prev, [req.id]: e.target.value }))}
    className="text-xs"
  >
                      <option value="UPI">UPI (Instant Custom Order)</option>
                      <option value="Card">Debit / Credit Card</option>
                      <option value="COD">Cash on Delivery</option>
                    </GlassSelect>

                    <div className="flex flex-wrap gap-2">
                      <GlassButton
    type="button"
    variant="primary"
    size="sm"
    disabled={busyPodId === req.id}
    onClick={() => void handleDecision(req.id, "accepted")}
    className="flex-1"
  >
                        {busyPodId === req.id ? "Creating Order..." : "Accept Quote & Create Order"}
                      </GlassButton>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <GlassInput
    type="text"
    value={declineReasons[req.id] || ""}
    onChange={(e) => setDeclineReasons((prev) => ({ ...prev, [req.id]: e.target.value }))}
    placeholder="Optional decline reason..."
    containerClassName="flex-1"
    className="text-xs"
  />
                      <GlassButton
    type="button"
    variant="danger"
    size="xs"
    disabled={busyPodId === req.id}
    onClick={() => void handleDecision(req.id, "declined")}
  >
                        Decline Quote
                      </GlassButton>
                    </div>
                  </div>}
              </article>)}
          </aside>
        </div>
      </main>
    </StorefrontLayout>;
};
export {
  ProductOnDemandPage
};
