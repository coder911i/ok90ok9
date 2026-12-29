import { useEffect, useState } from "react";
import { AdminLayout } from "../components/AdminLayout";
import { GlassButton } from "../components/ui/GlassButton";
import { GlassInput } from "../components/ui/GlassInput";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../data/seedData";
import { apiClient } from "../services/apiClient";
import { downloadSafeCsv } from "../utils/excel";
const AdminDashboardPage = () => {
  const {
    orders,
    products,
    categories,
    paymentLog,
    consultations,
    podRequests,
    reviews,
    tickets,
    coupons,
    inHouseSales,
    outsourcedSales,
    bestSellerMode,
    setBestSellerMode,
    navigate
  } = useStore();
  const [range, setRange] = useState("30d");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  useEffect(() => {
    if (range === "custom" && (!fromDate || !toDate)) return;
    let active = true;
    setLoadingAnalytics(true);
    void apiClient.fetchAdminAnalytics(range, fromDate || void 0, toDate || void 0).then((res) => {
      if (!active) return;
      setLoadingAnalytics(false);
      if (res.ok && res.data) {
        setAnalytics(res.data);
      }
    });
    return () => {
      active = false;
    };
  }, [range, fromDate, toDate, orders.length]);
  const paidOrders = orders.filter((o) => o.status !== "Cancelled");
  const grossRevenue = analytics ? analytics.totalSales : paidOrders.reduce((s, o) => s + o.amount, 0);
  const totalOrdersCount = analytics ? analytics.totalOrders : orders.length;
  const avgOrderValue = analytics ? analytics.averageOrderValue : Math.round(grossRevenue / Math.max(1, paidOrders.length));
  const awaitingDispatch = analytics ? analytics.pendingOrders : orders.filter((o) => !["Delivered", "Cancelled"].includes(o.status)).length;
  const deliveredCount = analytics ? analytics.deliveredOrders : orders.filter((o) => o.status === "Delivered").length;
  const cancelledCount = analytics ? analytics.cancelledOrders : orders.filter((o) => o.status === "Cancelled").length;
  const capturedTxns = paymentLog.filter((p) => p.status === "Captured").length;
  const paymentSuccessRate = paymentLog.length > 0 ? `${Math.round(capturedTxns / paymentLog.length * 100)}%` : "No data";
  const lowStockProducts = products.filter((p) => p.stock <= 8 || p.variants.some((v) => v.stock <= 4)).slice(0, 5);
  const pendingReviewsCount = reviews.filter((r) => r.status === "Pending").length;
  const pendingConsultCount = consultations.filter((c) => c.status === "Pending Admin Review").length;
  const pendingPodCount = podRequests.filter((p) => p.status === "Pending Review").length;
  const openTicketsCount = tickets.filter((t) => t.status !== "Resolved").length;
  const trend = analytics?.revenueTrend ?? [];
  const maxTrendRev = Math.max(1, ...trend.map((t) => t.revenue));
  const liveCategoryNames = Array.from(
    /* @__PURE__ */ new Set([
      ...categories.filter((c) => c.visible).map((c) => c.id),
      ...products.map((p) => p.category)
    ])
  ).filter(Boolean);
  const handleDownloadCsv = (type) => {
    const rows = type === "orders" ? [
      ["Order ID", "Date", "Customer", "PIN", "Items", "Amount INR", "Payment", "Status"],
      ...orders.map((o) => [
        o.id,
        o.placedDate,
        o.customerName,
        o.pincode,
        o.productName,
        String(o.amount),
        `${o.paymentMethod} (${o.paymentStatus})`,
        o.status
      ])
    ] : [
      ["Category", "SKU Count", "Total Stock"],
      ...liveCategoryNames.map((cat) => {
        const list = products.filter((p) => p.category === cat);
        return [cat, String(list.length), String(list.reduce((s, p) => s + p.stock, 0))];
      })
    ];
    downloadSafeCsv(`astro-logical-${type}-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`, rows);
  };
  return <AdminLayout
    title="Executive Dashboard & Reports"
    subtitle="Live storefront metrics, revenue analytics, pending actions & CSV exports"
    headerActions={<>
          <GlassButton
      type="button"
      size="sm"
      variant="secondary"
      onClick={() => setBestSellerMode(bestSellerMode === "auto" ? "manual" : "auto")}
    >
            Best Sellers: {bestSellerMode === "auto" ? "Automatic (Sales)" : "Manual Curated"}
          </GlassButton>
          <GlassButton
      type="button"
      size="sm"
      variant="outline"
      onClick={() => handleDownloadCsv("orders")}
    >
            Export Orders CSV
          </GlassButton>
          <GlassButton type="button" size="sm" variant="primary" onClick={() => navigate("home")}>
            View Storefront
          </GlassButton>
        </>}
  >
      {
    /* Analytics Date Filter Bar */
  }
      <section className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
    { id: "today", label: "Today" },
    { id: "7d", label: "7 Days" },
    { id: "30d", label: "30 Days" },
    { id: "90d", label: "90 Days" },
    { id: "custom", label: "Custom Range" }
  ].map((f) => <GlassButton
    key={f.id}
    type="button"
    size="xs"
    variant={range === f.id ? "primary" : "secondary"}
    onClick={() => setRange(f.id)}
  >
              {f.label}
            </GlassButton>)}
        </div>

        {range === "custom" && <div className="flex flex-wrap items-center gap-2">
            <GlassInput
    type="date"
    value={fromDate}
    onChange={(e) => setFromDate(e.target.value)}
    aria-label="From Date"
    className="font-mono text-xs !min-h-[36px]"
  />
            <span className="font-mono text-xs text-light-on-surface-variant">to</span>
            <GlassInput
    type="date"
    value={toDate}
    onChange={(e) => setToDate(e.target.value)}
    aria-label="To Date"
    className="font-mono text-xs !min-h-[36px]"
  />
          </div>}

        <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
          {loadingAnalytics ? "Refreshing server analytics..." : `${totalOrdersCount} orders in window · Delivered ${deliveredCount} · Cancelled ${cancelledCount}`}
        </span>
      </section>

      {
    /* KPI Cards */
  }
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        <div className="glass-card-elevated rounded-2xl p-5 flex flex-col gap-2">
          <span className="font-label text-label-sm text-light-on-surface-variant">Total Sales ({range.toUpperCase()})</span>
          <span className="font-display text-headline-lg text-light-on-surface tabular-nums">
            {formatINR(grossRevenue)}
          </span>
          <span className="font-mono text-mono-sm text-success tabular-nums">
            AOV {formatINR(avgOrderValue)} · {analytics?.totalCustomers ?? "—"} customers
          </span>
        </div>
        <div className="glass-card-elevated rounded-2xl p-5 flex flex-col gap-2">
          <span className="font-label text-label-sm text-light-on-surface-variant">Orders Awaiting Dispatch</span>
          <span className="font-display text-headline-lg text-light-on-surface tabular-nums">{awaitingDispatch}</span>
          <span className="font-mono text-mono-sm text-light-primary tabular-nums">
            Delivered: {deliveredCount} · Shipped: {analytics?.shippingSummary.shippedCount ?? 0}
          </span>
        </div>
        <div className="glass-card-elevated rounded-2xl p-5 flex flex-col gap-2">
          <span className="font-label text-label-sm text-light-on-surface-variant">Payment &amp; Shipping Mix</span>
          <span className="font-display text-headline-lg text-light-on-surface tabular-nums">{paymentSuccessRate}</span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Prepaid {formatINR(analytics?.paymentSummary.prepaidRevenue ?? 0)} · COD {formatINR(analytics?.paymentSummary.codRevenue ?? 0)}
          </span>
        </div>
        <div className="glass-card-elevated rounded-2xl p-5 flex flex-col gap-2">
          <span className="font-label text-label-sm text-light-on-surface-variant">Pending Operations</span>
          <span className="font-display text-headline-lg text-light-on-surface tabular-nums">
            {pendingConsultCount + pendingPodCount + pendingReviewsCount + openTicketsCount}
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {pendingConsultCount} consult · {pendingPodCount} PoD · {pendingReviewsCount} rev · {openTicketsCount} tkt
          </span>
        </div>
      </section>

      {
    /* Revenue Trend SVG Chart & Top-Selling Products */
  }
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface">Revenue Trend</h2>
              <p className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                Shipping collected: {formatINR(analytics?.shippingSummary.totalShippingCollected ?? 0)} · Free-shipping orders: {analytics?.shippingSummary.freeShippingOrders ?? 0}
              </p>
            </div>
            <span className="font-mono text-xs text-light-primary uppercase">{range} window</span>
          </div>

          {trend.length > 0 ? <div className="w-full overflow-x-auto">
              <svg viewBox="0 0 600 180" className="w-full min-w-[420px] h-44" role="img" aria-label="Revenue trend chart">
                {trend.map((pt, idx) => {
    const slotW = 560 / Math.max(1, trend.length);
    const barW = Math.max(10, slotW * 0.62);
    const x = 20 + idx * slotW + (slotW - barW) / 2;
    const barH = Math.max(4, Math.round(pt.revenue / maxTrendRev * 124));
    const y = 144 - barH;
    return <g key={`${pt.label}-${idx}`}>
                      <rect
      x={x}
      y={y}
      width={barW}
      height={barH}
      rx={5}
      fill={pt.revenue > 0 ? "#8B4726" : "#E8E0D4"}
    />
                      <text
      x={x + barW / 2}
      y={164}
      textAnchor="middle"
      fontSize="10"
      fill="#556066"
      fontFamily="Source Code Pro, monospace"
    >
                        {pt.label.split(" ")[0]}
                      </text>
                    </g>;
  })}
              </svg>
            </div> : <div className="glass-subtle rounded-xl p-6 text-center font-body text-body-md text-light-on-surface-variant">
              Sales trend buckets populate as orders accumulate in this date range.
            </div>}
        </div>

        <div className="xl:col-span-5 glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-3">
          <h2 className="font-title text-title-lg text-light-on-surface">Top-Selling Artifacts</h2>
          {(analytics?.topProducts ?? []).length === 0 ? <p className="font-body text-body-md text-light-on-surface-variant">
              No product sales recorded inside the selected date filter.
            </p> : <div className="flex flex-col gap-2.5">
              {analytics.topProducts.map((tp) => <div key={tp.productId} className="glass-subtle rounded-xl p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-light-on-surface truncate">{tp.name}</p>
                    <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                      {tp.units} unit{tp.units === 1 ? "" : "s"} sold
                    </span>
                  </div>
                  <span className="font-mono text-mono-md text-light-primary font-semibold tabular-nums shrink-0">
                    {formatINR(tp.revenue)}
                  </span>
                </div>)}
            </div>}
        </div>
      </section>

      {
    /* Merged Google Analytics 4 (GA4) Telemetry & E-Commerce Funnel */
  }
      <section className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant/60 pb-3.5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-title text-title-lg text-light-on-surface">
                Google Analytics 4 (GA4) Live Funnel
              </h2>
              <span
    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] border ${analytics?.ga4?.measurementId && analytics.ga4.enabled ? "bg-success/15 border-success/30 text-success" : "bg-light-primary-container/70 border-light-outline-variant text-light-primary"}`}
  >
                {analytics?.ga4?.measurementId && analytics.ga4.enabled ? `Connected · ${analytics.ga4.measurementId}` : "First-Party Stream Active"}
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              Real-time GA4 storefront events (`page_view`, `view_item`, `add_to_cart`, `begin_checkout`, `purchase`, `login`) in the {range.toUpperCase()} window.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <GlassButton type="button" size="xs" variant="outline" onClick={() => navigate("admin-reports")}>
              GA4 Reports &amp; Export
            </GlassButton>
            <GlassButton type="button" size="xs" variant="secondary" onClick={() => navigate("admin-settings")}>
              {analytics?.ga4?.measurementId ? "GA4 Tag Settings" : "Connect GA4 G-ID"}
            </GlassButton>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
    { label: "Page Views", val: analytics?.ga4?.pageViews ?? 0, sub: `${analytics?.ga4?.uniqueSessions ?? 0} sessions` },
    { label: "Item Views", val: analytics?.ga4?.productViews ?? 0, sub: "view_item" },
    { label: "Add to Cart", val: analytics?.ga4?.addToCartCount ?? 0, sub: "add_to_cart" },
    { label: "Checkout Starts", val: analytics?.ga4?.beginCheckoutCount ?? 0, sub: "begin_checkout" },
    { label: "Purchases & Logins", val: analytics?.ga4?.purchaseCount ?? 0, sub: `${analytics?.ga4?.loginCount ?? 0} Google logins` },
    { label: "Session Conv.", val: `${analytics?.ga4?.conversionRate ?? 0}%`, sub: `${analytics?.ga4?.totalEvents ?? 0} total events` }
  ].map((kpi) => <div key={kpi.label} className="glass-subtle rounded-xl p-3.5 flex flex-col gap-1">
              <span className="font-label text-[11px] text-light-on-surface-variant">{kpi.label}</span>
              <span className="font-display text-title-lg text-light-on-surface tabular-nums">{kpi.val}</span>
              <span className="font-mono text-[11px] text-light-primary tabular-nums">{kpi.sub}</span>
            </div>)}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 glass-subtle rounded-xl p-4 flex flex-col gap-3">
            <h3 className="font-title text-title-md text-light-on-surface">Top Storefront Routes (`page_view`)</h3>
            {(analytics?.ga4?.topPages ?? []).length === 0 ? <p className="font-body text-body-sm text-light-on-surface-variant">
                Route pageviews appear automatically as shoppers browse the storefront.
              </p> : <div className="flex flex-col gap-2.5">
                {analytics.ga4.topPages.map((pg) => {
    const maxViews = Math.max(1, analytics.ga4.topPages[0]?.views ?? 1);
    const pct = Math.max(10, Math.round(pg.views / maxViews * 100));
    return <div key={pg.pagePath} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span className="text-light-on-surface truncate">/{pg.pagePath.replace(/^\/+/, "")}</span>
                        <span className="text-light-primary tabular-nums">{pg.views} views</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/70 overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-[#8B4726] to-[#C3A362]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>;
  })}
              </div>}
          </div>

          <div className="lg:col-span-6 glass-subtle rounded-xl p-4 flex flex-col gap-3">
            <h3 className="font-title text-title-md text-light-on-surface">GA4 Event Stream Breakdown</h3>
            {(analytics?.ga4?.eventBreakdown ?? []).length === 0 ? <p className="font-body text-body-sm text-light-on-surface-variant">
                Events populate as visitors view products, sign in with Google, add to bag, or complete checkout.
              </p> : <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {analytics.ga4.eventBreakdown.slice(0, 8).map((ev) => <div key={ev.eventName} className="rounded-xl bg-white/70 border border-white/80 px-3 py-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-semibold text-light-on-surface block truncate">{ev.eventName}</span>
                      {ev.totalValue > 0 && <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                          {formatINR(ev.totalValue)}
                        </span>}
                    </div>
                    <span className="font-mono text-xs font-semibold text-light-primary tabular-nums shrink-0">
                      {ev.count}
                    </span>
                  </div>)}
              </div>}
          </div>
        </div>
      </section>

      {
    /* Pending Action Shortcuts */
  }
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
        <button
    type="button"
    onClick={() => navigate("admin-orders")}
    className="glass-card rounded-2xl p-4 text-left hover:border-light-primary/60 transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
  >
          <span className="font-label text-label-sm text-light-primary">Fulfillment Queue</span>
          <p className="font-title text-title-md mt-1 tabular-nums">{awaitingDispatch} Orders to Process &rarr;</p>
        </button>
        <button
    type="button"
    onClick={() => navigate("admin-customers")}
    className="glass-card rounded-2xl p-4 text-left hover:border-light-primary/60 transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
  >
          <span className="font-label text-label-sm text-light-primary">Kundali Maker Leads</span>
          <p className="font-title text-title-md mt-1">Horoscopes &amp; PDF Export &rarr;</p>
        </button>
        <button
    type="button"
    onClick={() => navigate("admin-customers")}
    className="glass-card rounded-2xl p-4 text-left hover:border-light-primary/60 transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
  >
          <span className="font-label text-label-sm text-light-primary">Vaidik Vidhya Desk</span>
          <p className="font-title text-title-md mt-1 tabular-nums">{consultations.length} Consult Bookings &rarr;</p>
        </button>
        <button
    type="button"
    onClick={() => navigate("admin-customers")}
    className="glass-card rounded-2xl p-4 text-left hover:border-light-primary/60 transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
  >
          <span className="font-label text-label-sm text-light-primary">Product on Demand</span>
          <p className="font-title text-title-md mt-1 tabular-nums">{podRequests.length} Custom Requests &rarr;</p>
        </button>
        <button
    type="button"
    onClick={() => navigate("admin-sales")}
    className="glass-card rounded-2xl p-4 text-left hover:border-light-primary/60 transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
  >
          <span className="font-label text-label-sm text-light-primary">In-House &amp; Partner Sales</span>
          <p className="font-title text-title-md mt-1 tabular-nums">
            {formatINR(
    inHouseSales.reduce((s, r) => s + r.totalAmount, 0) + outsourcedSales.filter((r) => r.orderStatus !== "Cancelled").reduce((s, r) => s + r.grossAmount, 0)
  )}{" "}
            &rarr;
          </p>
        </button>
      </section>

      {
    /* Reports & Low Stock Alerts */
  }
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface">
              Inventory &amp; Sales Reports by Category
            </h2>
            <GlassButton
    type="button"
    size="xs"
    variant="outline"
    onClick={() => handleDownloadCsv("sales-summary")}
  >
              Export Report CSV
            </GlassButton>
          </div>
          <div className="flex flex-col gap-3">
            {liveCategoryNames.length === 0 ? <p className="font-body text-body-md text-light-on-surface-variant">
                No product categories configured yet.
              </p> : liveCategoryNames.map((cat) => {
    const catProducts = products.filter((p) => p.category === cat);
    const catStock = catProducts.reduce((s, p) => s + p.stock, 0);
    const pct = catStock > 0 ? Math.min(100, Math.max(8, Math.round(catStock / 60 * 100))) : 0;
    return <div key={cat} className="flex flex-col gap-1">
                    <div className="flex justify-between font-label text-label-sm">
                      <span>
                        {cat} ({catProducts.length} SKUs)
                      </span>
                      <span className="font-mono tabular-nums">{catStock} units on hand</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#EFE8DC] overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#8B4726] to-[#C3A362]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>;
  })}
          </div>
        </div>

        <div className="xl:col-span-5 glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
          <h2 className="font-title text-title-lg text-light-on-surface">Low-Stock Threshold Alerts</h2>
          <div className="flex flex-col gap-3">
            {lowStockProducts.length === 0 ? <div className="glass-subtle rounded-xl p-4 text-center font-body text-body-md text-light-on-surface-variant">
                No low-stock alerts right now.
              </div> : lowStockProducts.map((prod) => <div key={prod.id} className="glass-subtle rounded-xl p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-light-on-surface truncate">{prod.name}</p>
                    <span
    className={`font-mono text-mono-sm tabular-nums ${prod.stock <= 4 ? "text-error" : "text-light-on-surface-variant"}`}
  >
                      Total Stock: {prod.stock} units
                    </span>
                  </div>
                  <GlassButton
    type="button"
    size="xs"
    variant="outline"
    onClick={() => navigate("admin-products")}
  >
                    Adjust SKU &rarr;
                  </GlassButton>
                </div>)}
          </div>
        </div>
      </section>

      {
    /* Recent Orders */
  }
      <section className="glass-card rounded-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-title text-title-lg text-light-on-surface">Recent Orders</h2>
          <GlassButton
    type="button"
    size="xs"
    variant="ghost"
    onClick={() => navigate("admin-orders")}
  >
            Open Fulfillment &amp; Payment Log &rarr;
          </GlassButton>
        </div>

        {
    /* Mobile Stacked Cards */
  }
        <div className="md:hidden p-4 flex flex-col gap-3">
          {orders.length === 0 ? <div className="glass-subtle rounded-xl p-5 text-center font-body text-body-md text-light-on-surface-variant">
              No orders available yet.
            </div> : orders.slice(0, 6).map((order) => <div key={order.id} className="glass-subtle rounded-xl p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-md text-light-primary tabular-nums">{order.id}</span>
                  <span className="rounded-full px-3 py-0.5 font-label text-xs bg-light-primary-container text-light-on-primary-container">
                    {order.status}
                  </span>
                </div>
                <p className="font-title text-title-md text-light-on-surface">{order.customerName}</p>
                <p className="font-body text-body-md text-light-on-surface-variant">{order.productName}</p>
                <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant/60 font-mono text-mono-sm">
                  <span className="text-light-on-surface-variant">
                    {order.paymentMethod} · {order.paymentStatus}
                  </span>
                  <span className="font-semibold text-light-on-surface tabular-nums">{formatINR(order.amount)}</span>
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
                <th className="py-3 px-6">Order ID</th>
                <th className="py-3 px-6">Customer</th>
                <th className="py-3 px-6">Product &amp; Variant</th>
                <th className="py-3 px-6">Payment</th>
                <th className="py-3 px-6">Amount</th>
                <th className="py-3 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="font-body text-body-md divide-y divide-light-outline-variant/60">
              {orders.length === 0 ? <tr>
                  <td colSpan={6} className="py-8 px-6 text-center text-light-on-surface-variant">
                    No orders available yet.
                  </td>
                </tr> : orders.slice(0, 6).map((order) => <tr key={order.id} className="hover:bg-white/50 transition-colors">
                    <td className="py-3.5 px-6 font-mono text-mono-md tabular-nums">{order.id}</td>
                    <td className="py-3.5 px-6">{order.customerName}</td>
                    <td className="py-3.5 px-6">{order.productName}</td>
                    <td className="py-3.5 px-6 font-mono text-mono-sm">
                      {order.paymentMethod} · {order.paymentStatus}
                    </td>
                    <td className="py-3.5 px-6 font-mono text-mono-md tabular-nums">{formatINR(order.amount)}</td>
                    <td className="py-3.5 px-6">
                      <span className="rounded-full px-3 py-1 font-label text-label-sm bg-light-primary-container text-light-on-primary-container whitespace-nowrap">
                        {order.status}
                      </span>
                    </td>
                  </tr>)}
            </tbody>
          </table>
        </div>
      </section>
    </AdminLayout>;
};
export {
  AdminDashboardPage
};
