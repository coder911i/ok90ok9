import { useEffect, useMemo, useState } from "react";
import { AdminLayout } from "../components/AdminLayout";
import { GlassButton } from "../components/ui/GlassButton";
import { GlassInput, GlassSelect } from "../components/ui/GlassInput";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../data/seedData";
import { exportWorkbookXlsx } from "../utils/excel";
const AdminSalesPage = () => {
  const {
    products,
    inHouseSales,
    salesPartners,
    outsourcedSales,
    partnerPayouts,
    refreshSalesData,
    saveInHouseSale,
    deleteInHouseSale,
    saveSalesPartner,
    deleteSalesPartner,
    saveOutsourcedSale,
    updateOutsourcedSale,
    deleteOutsourcedSale,
    createPartnerPayout
  } = useStore();
  const [tab, setTab] = useState("inhouse");
  const [notice, setNotice] = useState(null);
  const [ihDate, setIhDate] = useState((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
  const [ihCustomer, setIhCustomer] = useState("");
  const [ihPhone, setIhPhone] = useState("");
  const [ihEmail, setIhEmail] = useState("");
  const [ihChannel, setIhChannel] = useState("Walk-in Studio");
  const [ihProdId, setIhProdId] = useState("");
  const [ihQty, setIhQty] = useState(1);
  const [ihUnitPrice, setIhUnitPrice] = useState(0);
  const [ihDiscount, setIhDiscount] = useState(0);
  const [ihTaxPct, setIhTaxPct] = useState(3);
  const [ihPayMethod, setIhPayMethod] = useState("UPI");
  const [ihPayStatus, setIhPayStatus] = useState("Paid");
  const [ihDeductStock, setIhDeductStock] = useState(true);
  const [ihNotes, setIhNotes] = useState("");
  const [pName, setPName] = useState("");
  const [pBusiness, setPBusiness] = useState("");
  const [pPhone, setPPhone] = useState("");
  const [pEmail, setPEmail] = useState("");
  const [pCommType, setPCommType] = useState("percentage");
  const [pCommRate, setPCommRate] = useState(10);
  const [osPartnerId, setOsPartnerId] = useState("");
  const [osDate, setOsDate] = useState((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
  const [osRef, setOsRef] = useState("");
  const [osCustomer, setOsCustomer] = useState("");
  const [osSummary, setOsSummary] = useState("");
  const [osAmount, setOsAmount] = useState(0);
  const [osStatus, setOsStatus] = useState("Confirmed");
  const [osNotes, setOsNotes] = useState("");
  const [selectedSaleIds, setSelectedSaleIds] = useState([]);
  const [payoutPartnerId, setPayoutPartnerId] = useState("");
  const [payoutMode, setPayoutMode] = useState("Bank Transfer (NEFT/IMPS)");
  const [payoutRef, setPayoutRef] = useState("");
  useEffect(() => {
    void refreshSalesData();
  }, []);
  const flash = (ok, msg) => {
    setNotice({ ok, msg });
    window.setTimeout(() => setNotice(null), 4500);
  };
  const selectedProduct = products.find((p) => p.id === ihProdId);
  useEffect(() => {
    if (selectedProduct) {
      setIhUnitPrice(selectedProduct.price);
    }
  }, [selectedProduct]);
  const ihSubtotal = Math.max(0, ihUnitPrice * ihQty);
  const ihAfterDiscount = Math.max(0, ihSubtotal - ihDiscount);
  const ihTaxAmount = Math.round(ihAfterDiscount * ihTaxPct / (100 + ihTaxPct));
  const ihTotal = ihAfterDiscount;
  const totals = useMemo(() => {
    const inHouseRev = inHouseSales.reduce((s, r) => s + r.totalAmount, 0);
    const outRev = outsourcedSales.filter((r) => r.orderStatus !== "Cancelled").reduce((s, r) => s + r.grossAmount, 0);
    const pendingComm = outsourcedSales.filter((r) => r.orderStatus !== "Cancelled" && r.settlementStatus === "Unsettled").reduce((s, r) => s + r.commissionAmount, 0);
    const settledComm = partnerPayouts.reduce((s, p) => s + p.amount, 0);
    return { inHouseRev, outRev, pendingComm, settledComm };
  }, [inHouseSales, outsourcedSales, partnerPayouts]);
  const handleSaveInHouse = async (e) => {
    e.preventDefault();
    if (!ihCustomer.trim() || ihTotal <= 0) {
      flash(false, "Enter customer name and a valid item/price.");
      return;
    }
    const items = [
      {
        productId: selectedProduct?.id,
        sku: selectedProduct?.sku || "MANUAL-SKU",
        name: selectedProduct?.name || "Manual Sale Item",
        quantity: Math.max(1, ihQty),
        unitPrice: Math.max(0, ihUnitPrice)
      }
    ];
    const res = await saveInHouseSale({
      saleDate: ihDate,
      customerName: ihCustomer.trim(),
      customerPhone: ihPhone.trim(),
      customerEmail: ihEmail.trim(),
      salesChannel: ihChannel,
      items,
      subtotal: ihSubtotal,
      discountAmount: ihDiscount,
      taxPercent: ihTaxPct,
      taxAmount: ihTaxAmount,
      totalAmount: ihTotal,
      paymentMethod: ihPayMethod,
      paymentStatus: ihPayStatus,
      notes: ihNotes.trim() || void 0,
      deductInventory: ihDeductStock,
      deductStock: ihDeductStock
    });
    if (res.ok) {
      setIhCustomer("");
      setIhPhone("");
      setIhEmail("");
      setIhNotes("");
      setIhDiscount(0);
      setIhQty(1);
      flash(true, "In-house sale recorded and saved.");
    } else {
      flash(false, res.message || "Could not record sale.");
    }
  };
  const handleSavePartner = async (e) => {
    e.preventDefault();
    if (!pName.trim()) return;
    const res = await saveSalesPartner({
      name: pName.trim(),
      businessName: pBusiness.trim() || void 0,
      contactPhone: pPhone.trim(),
      contactEmail: pEmail.trim(),
      partnerType: "Outsourced Seller",
      commissionType: pCommType,
      commissionRate: Number(pCommRate) || 0,
      status: "Active"
    });
    if (res.ok) {
      setPName("");
      setPBusiness("");
      setPPhone("");
      setPEmail("");
      flash(true, "Sales partner added.");
    } else {
      flash(false, res.message || "Could not save partner.");
    }
  };
  const handleSaveOutsourced = async (e) => {
    e.preventDefault();
    if (!osPartnerId || !osRef.trim() || !osCustomer.trim() || osAmount <= 0) {
      flash(false, "Select partner, enter unique order ref, customer, and sale amount.");
      return;
    }
    const res = await saveOutsourcedSale({
      partnerId: osPartnerId,
      saleDate: osDate,
      orderRef: osRef.trim(),
      customerName: osCustomer.trim(),
      itemSummary: osSummary.trim() || "Partner Referred Sale",
      grossAmount: osAmount,
      orderStatus: osStatus,
      notes: osNotes.trim() || void 0
    });
    if (res.ok) {
      setOsRef("");
      setOsCustomer("");
      setOsSummary("");
      setOsAmount(0);
      setOsNotes("");
      flash(true, "Outsourced sale recorded with server-computed commission.");
    } else {
      flash(false, res.message || "Could not save outsourced sale.");
    }
  };
  const handleSettlePayout = async () => {
    if (!payoutPartnerId || selectedSaleIds.length === 0) {
      flash(false, "Select a partner and check one or more unsettled sales to settle.");
      return;
    }
    const amount = outsourcedSales.filter((s) => selectedSaleIds.includes(s.id)).reduce((sum, s) => sum + s.commissionAmount, 0);
    if (amount <= 0) {
      flash(false, "Selected sales have zero payable commission.");
      return;
    }
    const res = await createPartnerPayout({
      partnerId: payoutPartnerId,
      saleIds: selectedSaleIds,
      amount,
      method: payoutMode,
      referenceNo: payoutRef.trim() || `PAY-${Date.now().toString().slice(-6)}`
    });
    if (res.ok) {
      setSelectedSaleIds([]);
      setPayoutRef("");
      flash(true, "Payout settled and linked sales marked Settled.");
    } else {
      flash(false, res.message || "Settlement failed.");
    }
  };
  const exportSalesWorkbook = () => {
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    exportWorkbookXlsx(`astro-sales-management-${today}.xlsx`, [
      {
        name: "In-House Sales",
        rows: inHouseSales.map((s) => ({
          "Sale ID": s.id,
          Date: s.saleDate,
          Invoice: s.invoiceNo,
          Channel: s.salesChannel,
          Customer: s.customerName,
          Phone: s.customerPhone || "",
          Subtotal: s.subtotal,
          Discount: s.discountAmount,
          "Tax INR": s.taxAmount,
          "Total INR": s.totalAmount,
          "Payment Method": s.paymentMethod,
          Status: s.paymentStatus,
          Notes: s.notes || ""
        }))
      },
      {
        name: "Outsourced Sales",
        rows: outsourcedSales.map((s) => ({
          "Sale ID": s.id,
          Date: s.saleDate,
          Partner: s.partnerName,
          "Order Ref": s.orderRef,
          Customer: s.customerName || "",
          Items: s.itemSummary,
          "Gross INR": s.grossAmount,
          "Comm Type": s.commissionType,
          "Comm Rate": s.commissionRate,
          "Comm INR": s.commissionAmount,
          Settlement: s.settlementStatus,
          "Order Status": s.orderStatus
        }))
      },
      {
        name: "Sales Partners",
        rows: salesPartners.map((p) => ({
          "Partner ID": p.id,
          Name: p.name,
          Business: p.businessName || "",
          Phone: p.contactPhone || "",
          Email: p.contactEmail || "",
          "Commission Type": p.commissionType,
          Rate: p.commissionRate,
          Status: p.status
        }))
      },
      {
        name: "Partner Payouts",
        rows: partnerPayouts.map((p) => ({
          "Payout ID": p.id,
          Date: p.payoutDate,
          Partner: p.partnerName,
          "Amount INR": p.amount,
          Mode: p.method,
          Reference: p.referenceNo || "",
          "Sales Count": p.saleIds.length,
          Notes: p.notes || ""
        }))
      }
    ]);
    flash(true, "Excel workbook exported (.xlsx).");
  };
  return <AdminLayout
    title="Sales Management — In-House & Outsourced"
    subtitle="Track walk-in, phone & WhatsApp direct sales alongside outsourced partner commissions and payout settlements"
    headerActions={<div className="flex flex-wrap gap-2">
          <GlassButton size="sm" variant="secondary" rounded="xl" onClick={exportSalesWorkbook}>
            Export Sales Excel (.xlsx)
          </GlassButton>
        </div>}
  >
      {notice && <div
    role="status"
    className={`rounded-xl px-4 py-3 text-xs font-mono border ${notice.ok ? "bg-success/10 border-success/30 text-success" : "bg-error/10 border-error/30 text-error"}`}
  >
          {notice.msg}
        </div>}

      {
    /* KPI Summary */
  }
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-light-outline-variant/80 p-5">
          <span className="font-label text-xs text-light-on-surface-variant">In-House Revenue</span>
          <p className="font-display text-headline-md text-light-on-surface tabular-nums mt-1">{formatINR(totals.inHouseRev)}</p>
          <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">{inHouseSales.length} direct sales</span>
        </div>
        <div className="bg-white rounded-xl border border-light-outline-variant/80 p-5">
          <span className="font-label text-xs text-light-on-surface-variant">Outsourced Revenue</span>
          <p className="font-display text-headline-md text-light-on-surface tabular-nums mt-1">{formatINR(totals.outRev)}</p>
          <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">{outsourcedSales.length} partner sales</span>
        </div>
        <div className="bg-white rounded-xl border border-light-outline-variant/80 p-5">
          <span className="font-label text-xs text-light-on-surface-variant">Pending Commissions</span>
          <p className="font-display text-headline-md text-warning tabular-nums mt-1">{formatINR(totals.pendingComm)}</p>
          <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">{salesPartners.length} active partners</span>
        </div>
        <div className="bg-white rounded-xl border border-light-outline-variant/80 p-5">
          <span className="font-label text-xs text-light-on-surface-variant">Settled Payouts</span>
          <p className="font-display text-headline-md text-success tabular-nums mt-1">{formatINR(totals.settledComm)}</p>
          <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">{partnerPayouts.length} settlements</span>
        </div>
      </section>

      {
    /* Tabs */
  }
      <div className="flex flex-wrap gap-2">
        <GlassButton size="sm" rounded="xl" variant={tab === "inhouse" ? "primary" : "secondary"} onClick={() => setTab("inhouse")}>
          In-House Sales ({inHouseSales.length})
        </GlassButton>
        <GlassButton size="sm" rounded="xl" variant={tab === "outsourced" ? "primary" : "secondary"} onClick={() => setTab("outsourced")}>
          Outsourced Sales &amp; Payouts ({outsourcedSales.length})
        </GlassButton>
        <GlassButton size="sm" rounded="xl" variant={tab === "partners" ? "primary" : "secondary"} onClick={() => setTab("partners")}>
          Sales Partners ({salesPartners.length})
        </GlassButton>
      </div>

      {
    /* IN-HOUSE SALES */
  }
      {tab === "inhouse" && <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSaveInHouse} className="xl:col-span-5 bg-white rounded-xl border border-light-outline-variant/80 p-5 flex flex-col gap-3">
            <h2 className="font-title text-title-lg text-light-on-surface">Record Direct Sale</h2>
            <div className="grid grid-cols-2 gap-3">
              <GlassInput label="Sale Date" type="date" value={ihDate} onChange={(e) => setIhDate(e.target.value)} required />
              <GlassSelect
    label="Channel"
    value={ihChannel}
    onChange={(e) => setIhChannel(e.target.value)}
  >
                {["Walk-in Studio", "Phone Order", "WhatsApp", "Instagram", "Manual Website"].map((c) => <option key={c} value={c}>{c}</option>)}
              </GlassSelect>
            </div>
            <GlassInput label="Customer Name *" value={ihCustomer} onChange={(e) => setIhCustomer(e.target.value)} required />
            <div className="grid grid-cols-2 gap-3">
              <GlassInput label="Phone" value={ihPhone} onChange={(e) => setIhPhone(e.target.value)} />
              <GlassInput label="Email" type="email" value={ihEmail} onChange={(e) => setIhEmail(e.target.value)} />
            </div>
            <GlassSelect label="Select Catalog SKU (optional)" value={ihProdId} onChange={(e) => setIhProdId(e.target.value)}>
              <option value="">— Manual / Custom Item —</option>
              {products.map((p) => <option key={p.id} value={p.id}>
                  {p.name} ({p.sku}) · {formatINR(p.price)} · {p.stock} left
                </option>)}
            </GlassSelect>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <GlassInput label="Qty" type="number" min={1} value={ihQty} onChange={(e) => setIhQty(Math.max(1, Number(e.target.value) || 1))} />
              <GlassInput label="Unit ₹" type="number" min={0} value={ihUnitPrice} onChange={(e) => setIhUnitPrice(Math.max(0, Number(e.target.value) || 0))} />
              <GlassInput label="Discount ₹" type="number" min={0} value={ihDiscount} onChange={(e) => setIhDiscount(Math.max(0, Number(e.target.value) || 0))} />
              <GlassInput label="GST %" type="number" min={0} value={ihTaxPct} onChange={(e) => setIhTaxPct(Math.max(0, Number(e.target.value) || 0))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <GlassSelect
    label="Payment Method"
    value={ihPayMethod}
    onChange={(e) => setIhPayMethod(e.target.value)}
  >
                {["Cash", "UPI", "Card", "NetBanking", "COD"].map((m) => <option key={m} value={m}>{m}</option>)}
              </GlassSelect>
              <GlassSelect
    label="Payment Status"
    value={ihPayStatus}
    onChange={(e) => setIhPayStatus(e.target.value)}
  >
                {["Paid", "Pending", "Partially Paid", "Refunded"].map((st) => <option key={st} value={st}>{st}</option>)}
              </GlassSelect>
            </div>
            <GlassInput label="Notes" value={ihNotes} onChange={(e) => setIhNotes(e.target.value)} placeholder="Receipt reference, handover details..." />
            <label className="inline-flex items-center gap-2 text-xs text-light-on-surface-variant cursor-pointer">
              <input type="checkbox" checked={ihDeductStock} onChange={(e) => setIhDeductStock(e.target.checked)} />
              <span>Deduct quantity from inventory ledger when SKU is selected</span>
            </label>
            <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant/60 text-sm font-mono tabular-nums">
              <span>Total Payable (incl. GST)</span>
              <strong className="text-light-primary text-base">{formatINR(ihTotal)}</strong>
            </div>
            <GlassButton type="submit" variant="primary" size="md" rounded="xl" fullWidth>
              Save In-House Sale
            </GlassButton>
          </form>

          <div className="xl:col-span-7 bg-white rounded-xl border border-light-outline-variant/80 overflow-hidden">
            <div className="px-5 py-4 border-b border-light-outline-variant/60">
              <h2 className="font-title text-title-lg text-light-on-surface">In-House Sales Ledger</h2>
            </div>
            {inHouseSales.length === 0 ? <p className="p-6 text-sm text-light-on-surface-variant">No in-house sales recorded yet.</p> : <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-light-surface-container-low/60 font-label text-light-on-surface-variant">
                    <tr>
                      <th className="py-2.5 px-4">Invoice / Date</th>
                      <th className="py-2.5 px-4">Customer / Channel</th>
                      <th className="py-2.5 px-4">Payment</th>
                      <th className="py-2.5 px-4 text-right">Total</th>
                      <th className="py-2.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant/60">
                    {inHouseSales.map((s) => <tr key={s.id}>
                        <td className="py-3 px-4 font-mono tabular-nums">
                          <div className="font-semibold text-light-on-surface">{s.invoiceNo}</div>
                          <div className="text-light-on-surface-variant">{s.saleDate}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-light-on-surface">{s.customerName}</div>
                          <div className="text-light-on-surface-variant">
                            {s.salesChannel} · {s.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono">
                          {s.paymentMethod} · {s.paymentStatus}
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-right tabular-nums">{formatINR(s.totalAmount)}</td>
                        <td className="py-3 px-4 text-right">
                          <button
    type="button"
    onClick={async () => {
      const r = await deleteInHouseSale(s.id);
      flash(r.ok, r.ok ? "Sale deleted." : r.message || "Delete failed.");
    }}
    className="text-error hover:underline font-label cursor-pointer"
  >
                            Delete
                          </button>
                        </td>
                      </tr>)}
                  </tbody>
                </table>
              </div>}
          </div>
        </div>}

      {
    /* OUTSOURCED SALES & PAYOUTS */
  }
      {tab === "outsourced" && <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSaveOutsourced} className="xl:col-span-5 bg-white rounded-xl border border-light-outline-variant/80 p-5 flex flex-col gap-3">
            <h2 className="font-title text-title-lg text-light-on-surface">Log Outsourced Partner Sale</h2>
            {salesPartners.length === 0 ? <p className="text-xs text-light-on-surface-variant">
                Add at least one sales partner in the <strong>Sales Partners</strong> tab first.
              </p> : <>
                <GlassSelect label="Sales Partner *" value={osPartnerId} onChange={(e) => setOsPartnerId(e.target.value)} required>
                  <option value="">Select partner...</option>
                  {salesPartners.map((p) => <option key={p.id} value={p.id}>
                      {p.name} ({p.commissionType === "percentage" ? `${p.commissionRate}%` : formatINR(p.commissionRate)})
                    </option>)}
                </GlassSelect>
                <div className="grid grid-cols-2 gap-3">
                  <GlassInput label="Sale Date" type="date" value={osDate} onChange={(e) => setOsDate(e.target.value)} required />
                  <GlassInput label="Unique Order Ref *" value={osRef} onChange={(e) => setOsRef(e.target.value)} placeholder="e.g. PTR-2026-001" required />
                </div>
                <GlassInput label="Customer Name *" value={osCustomer} onChange={(e) => setOsCustomer(e.target.value)} required />
                <GlassInput label="Product Summary" value={osSummary} onChange={(e) => setOsSummary(e.target.value)} placeholder="Item names or SKU codes" />
                <div className="grid grid-cols-2 gap-3">
                  <GlassInput label="Sale Amount ₹ *" type="number" min={1} value={osAmount} onChange={(e) => setOsAmount(Math.max(0, Number(e.target.value) || 0))} required />
                  <GlassSelect
    label="Order Status"
    value={osStatus}
    onChange={(e) => setOsStatus(e.target.value)}
  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </GlassSelect>
                </div>
                <GlassInput label="Notes" value={osNotes} onChange={(e) => setOsNotes(e.target.value)} />
                <GlassButton type="submit" variant="primary" size="md" rounded="xl" fullWidth>
                  Record Partner Sale
                </GlassButton>
              </>}
          </form>

          <div className="xl:col-span-7 flex flex-col gap-5">
            <div className="bg-white rounded-xl border border-light-outline-variant/80 p-5 flex flex-col gap-3">
              <h3 className="font-title text-title-md text-light-on-surface">Settle Pending Commission Payout</h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
                <GlassSelect label="Partner" value={payoutPartnerId} onChange={(e) => {
    setPayoutPartnerId(e.target.value);
    setSelectedSaleIds([]);
  }}>
                  <option value="">Choose partner</option>
                  {salesPartners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </GlassSelect>
                <GlassSelect
    label="Mode"
    value={payoutMode}
    onChange={(e) => setPayoutMode(e.target.value)}
  >
                  <option value="Bank Transfer (NEFT/IMPS)">Bank Transfer (NEFT/IMPS)</option>
                  <option value="UPI">UPI</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Cash">Cash</option>
                </GlassSelect>
                <GlassInput label="Reference No." value={payoutRef} onChange={(e) => setPayoutRef(e.target.value)} placeholder="UTR / Ref" />
                <GlassButton size="md" variant="primary" rounded="xl" onClick={handleSettlePayout}>
                  Settle ({selectedSaleIds.length})
                </GlassButton>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-light-outline-variant/80 overflow-hidden">
              <div className="px-5 py-4 border-b border-light-outline-variant/60">
                <h2 className="font-title text-title-lg text-light-on-surface">Outsourced Sales &amp; Commission Ledger</h2>
              </div>
              {outsourcedSales.length === 0 ? <p className="p-6 text-sm text-light-on-surface-variant">No outsourced sales recorded yet.</p> : <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-light-surface-container-low/60 font-label text-light-on-surface-variant">
                      <tr>
                        <th className="py-2.5 px-3">Pick</th>
                        <th className="py-2.5 px-3">Ref / Partner</th>
                        <th className="py-2.5 px-3 text-right">Sale</th>
                        <th className="py-2.5 px-3 text-right">Commission</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant/60">
                      {outsourcedSales.map((s) => {
    const selectable = s.settlementStatus === "Unsettled" && s.orderStatus !== "Cancelled" && (!payoutPartnerId || s.partnerId === payoutPartnerId);
    return <tr key={s.id}>
                            <td className="py-3 px-3">
                              <input
      type="checkbox"
      disabled={!selectable}
      checked={selectedSaleIds.includes(s.id)}
      onChange={(e) => {
        if (!payoutPartnerId) setPayoutPartnerId(s.partnerId);
        setSelectedSaleIds(
          (prev) => e.target.checked ? [...prev, s.id] : prev.filter((id) => id !== s.id)
        );
      }}
    />
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-mono font-semibold text-light-on-surface">{s.orderRef}</div>
                              <div className="text-light-on-surface-variant">{s.partnerName} · {s.customerName || s.itemSummary}</div>
                            </td>
                            <td className="py-3 px-3 font-mono text-right tabular-nums">{formatINR(s.grossAmount)}</td>
                            <td className="py-3 px-3 font-mono text-right tabular-nums">
                              <div className="font-semibold text-light-primary">{formatINR(s.commissionAmount)}</div>
                              <div className="text-[10px] text-light-on-surface-variant">
                                {s.commissionType === "percentage" ? `${s.commissionRate}%` : `${formatINR(s.commissionRate)} fixed`}
                              </div>
                            </td>
                            <td className="py-3 px-3 font-mono">
                              <span className={s.settlementStatus === "Settled" ? "text-success font-semibold" : "text-warning"}>
                                {s.settlementStatus}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right space-x-2">
                              {s.orderStatus !== "Cancelled" && s.settlementStatus === "Unsettled" && <button
      type="button"
      onClick={() => void updateOutsourcedSale(s.id, { orderStatus: "Cancelled" })}
      className="text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
    >
                                  Cancel
                                </button>}
                              <button
      type="button"
      onClick={async () => {
        const r = await deleteOutsourcedSale(s.id);
        flash(r.ok, r.ok ? "Deleted." : r.message || "Delete failed.");
      }}
      className="text-error hover:underline cursor-pointer"
    >
                                Delete
                              </button>
                            </td>
                          </tr>;
  })}
                    </tbody>
                  </table>
                </div>}
            </div>
          </div>
        </div>}

      {
    /* SALES PARTNERS */
  }
      {tab === "partners" && <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSavePartner} className="xl:col-span-5 bg-white rounded-xl border border-light-outline-variant/80 p-5 flex flex-col gap-3">
            <h2 className="font-title text-title-lg text-light-on-surface">Add Sales Partner</h2>
            <GlassInput label="Partner / Agency Name *" value={pName} onChange={(e) => setPName(e.target.value)} required />
            <GlassInput label="Business Name" value={pBusiness} onChange={(e) => setPBusiness(e.target.value)} />
            <div className="grid grid-cols-2 gap-3">
              <GlassInput label="Phone" value={pPhone} onChange={(e) => setPPhone(e.target.value)} />
              <GlassInput label="Email" type="email" value={pEmail} onChange={(e) => setPEmail(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <GlassSelect
    label="Commission Type"
    value={pCommType}
    onChange={(e) => setPCommType(e.target.value)}
  >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed INR (₹)</option>
              </GlassSelect>
              <GlassInput
    label={pCommType === "percentage" ? "Rate (%)" : "Fixed Amount (₹)"}
    type="number"
    min={0}
    value={pCommRate}
    onChange={(e) => setPCommRate(Number(e.target.value) || 0)}
  />
            </div>
            <GlassButton type="submit" variant="primary" size="md" rounded="xl" fullWidth>
              Save Sales Partner
            </GlassButton>
          </form>

          <div className="xl:col-span-7 bg-white rounded-xl border border-light-outline-variant/80 overflow-hidden">
            <div className="px-5 py-4 border-b border-light-outline-variant/60">
              <h2 className="font-title text-title-lg text-light-on-surface">Registered Partners</h2>
            </div>
            {salesPartners.length === 0 ? <p className="p-6 text-sm text-light-on-surface-variant">No sales partners added yet.</p> : <div className="divide-y divide-light-outline-variant/60">
                {salesPartners.map((p) => <div key={p.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-title text-[15px] text-light-on-surface">{p.name}</p>
                      <p className="font-mono text-xs text-light-on-surface-variant">
                        {p.businessName || "—"} · {p.contactPhone || "—"} ·{" "}
                        {p.commissionType === "percentage" ? `${p.commissionRate}% commission` : `${formatINR(p.commissionRate)} fixed`}
                      </p>
                    </div>
                    <button
    type="button"
    onClick={async () => {
      const r = await deleteSalesPartner(p.id);
      flash(r.ok, r.ok ? "Partner removed." : r.message || "Delete failed.");
    }}
    className="text-xs font-label text-error hover:underline cursor-pointer"
  >
                      Remove
                    </button>
                  </div>)}
              </div>}
          </div>
        </div>}
    </AdminLayout>;
};
export {
  AdminSalesPage
};
