import { useState } from "react";
import { AdminLayout } from "../components/AdminLayout";
import { SmartImage } from "../components/SmartImage";
import { GlassButton } from "../components/ui/GlassButton";
import { GlassInput, GlassSelect, GlassTextarea } from "../components/ui/GlassInput";
import { useStore } from "../context/StoreContext";
import { formatINR } from "../data/seedData";
import { downloadSafeCsv, exportWorkbookXlsx, parseProductSpreadsheet } from "../utils/excel";
const AdminProductsPage = () => {
  const {
    products,
    categories,
    inventoryLedger,
    refreshInventoryLedger,
    uploadStudioMedia,
    addProduct,
    updateProduct,
    duplicateProduct,
    deleteProduct,
    bulkImportProductsCsv,
    adjustStock,
    toggleCategoryVisibility,
    updateCategoryConfig,
    addCategoryConfig,
    updateProduct3DStatus
  } = useStore();
  const [tab, setTab] = useState("products");
  const [mediaUploading, setMediaUploading] = useState(false);
  const [mediaNotice, setMediaNotice] = useState(null);
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [showCsvPanel, setShowCsvPanel] = useState(false);
  const [csvText, setCsvText] = useState(
    "SKU,Name,Category,Price,MRP,Stock\nALS-NEW-01,Natural 6 Mukhi Rudraksh Bead,Rudraksh,1850,2400,12\nALS-NEW-02,Natural Clear Quartz Tower,Crystals,1400,1800,8"
  );
  const [csvFeedback, setCsvFeedback] = useState(null);
  const [filterCat, setFilterCat] = useState("All");
  const [showDemo, setShowDemo] = useState(false);
  const [search, setSearch] = useState("");
  const [custom3dUrl, setCustom3dUrl] = useState("");
  const [model3dBusy, setModel3dBusy] = useState(false);
  const [model3dFeedback, setModel3dFeedback] = useState(null);
  const [newTitle, setNewTitle] = useState("");
  const [newSku, setNewSku] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newMrp, setNewMrp] = useState("");
  const [newCategory, setNewCategory] = useState("Rudraksh");
  const [newNaturalStatus, setNewNaturalStatus] = useState("Natural");
  const [newCertAvail, setNewCertAvail] = useState(true);
  const [showAddCat, setShowAddCat] = useState(false);
  const [newCatLabel, setNewCatLabel] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newCatSubs, setNewCatSubs] = useState("");
  const [newCatHomeTile, setNewCatHomeTile] = useState(false);
  const [newCatImg, setNewCatImg] = useState("shriYantra");
  const [newCatImgUrl, setNewCatImgUrl] = useState("");
  const [editingProd, setEditingProd] = useState(null);
  const [editingCat, setEditingCat] = useState(null);
  const handleCreateSku = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newPrice) return;
    addProduct({
      name: newTitle,
      sku: newSku,
      price: Number(newPrice),
      mrp: newMrp ? Number(newMrp) : void 0,
      category: newCategory,
      naturalStatus: newNaturalStatus,
      certificateAvailable: newCertAvail
    });
    setNewTitle("");
    setNewSku("");
    setNewPrice("");
    setNewMrp("");
    setShowAddPanel(false);
  };
  const handleExportProductsCsv = () => {
    const rows = [
      ["ID", "SKU", "Name", "Category", "MRP", "Price", "Total Stock", "Status", "Certificate"],
      ...products.map((p) => [
        p.id,
        p.sku,
        p.name,
        p.category,
        String(p.mrp),
        String(p.price),
        String(p.stock),
        p.publishStatus,
        p.certificateAvailable ? p.certNumber : "Not Available"
      ])
    ];
    downloadSafeCsv(`astro-logical-catalogue-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`, rows);
  };
  const handleExportProductsXlsx = () => {
    exportWorkbookXlsx(`astro-logical-catalogue-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.xlsx`, [
      {
        name: "Products",
        rows: products.map((p) => ({
          ID: p.id,
          SKU: p.sku,
          Name: p.name,
          Category: p.category,
          MRP: p.mrp,
          Price: p.price,
          Stock: p.stock,
          Status: p.publishStatus,
          ImageURL: p.imageUrl || "",
          Model3DStatus: p.model3d?.status || "none",
          Model3DURL: p.model3d?.modelUrl || "",
          Certificate: p.certificateAvailable ? p.certNumber : "Not Available",
          Slug: p.slug || "",
          SEOTitle: p.seoTitle || "",
          SEODescription: p.seoDescription || "",
          DemoRecord: p.isDemo ? "Yes" : "No"
        }))
      },
      {
        name: "Categories",
        rows: categories.map((c) => ({
          ID: c.id,
          Label: c.label,
          Slug: c.slug,
          Order: c.order,
          Visible: c.visible ? "Yes" : "No",
          HomeTile: c.isHomeTile ? "Yes" : "No",
          Subcategories: c.subcategories.join(", "),
          ImageURL: c.imageUrl || ""
        }))
      }
    ]);
  };
  const legacyDemoCount = products.filter((p) => p.isDemo).length;
  const missingImageCount = products.filter((p) => !p.isDemo && !p.imageUrl).length;
  const filtered = products.filter((p) => {
    if (!showDemo && p.isDemo) return false;
    const matchesCat = filterCat === "All" ? true : filterCat === "Low Stock" ? p.stock <= 5 : filterCat === "Missing Image" ? !p.imageUrl : p.category === filterCat;
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.variants.some((v) => v.sku.toLowerCase().includes(q));
    return matchesCat && matchesSearch;
  });
  const handleOpenEditProduct = (prod) => {
    setEditingProd(prod);
    setCustom3dUrl(prod.model3d?.modelUrl || "");
    setModel3dFeedback(null);
    setMediaNotice(null);
  };
  const handleUpdate3D = async (payload, okMsg) => {
    if (!editingProd) return;
    setModel3dBusy(true);
    setModel3dFeedback(null);
    const res = await updateProduct3DStatus(editingProd.id, payload);
    setModel3dBusy(false);
    if (!res.ok) {
      setModel3dFeedback(res.message || "Unable to update 3D asset.");
      return;
    }
    setEditingProd((prev) => {
      if (!prev) return null;
      const merged = {
        status: payload.status ?? prev.model3d?.status ?? "none",
        provider: payload.provider ?? prev.model3d?.provider,
        modelUrl: payload.modelUrl !== void 0 ? payload.modelUrl : prev.model3d?.modelUrl,
        sourceImageUrl: payload.sourceImageUrl ?? prev.model3d?.sourceImageUrl ?? prev.imageUrl,
        notes: payload.notes ?? prev.model3d?.notes,
        generatedAt: prev.model3d?.generatedAt ?? (/* @__PURE__ */ new Date()).toISOString()
      };
      return { ...prev, model3d: merged };
    });
    setModel3dFeedback(okMsg);
  };
  const handleReorderCategory = (catId, dir) => {
    const sorted = [...categories].sort((a, b) => a.order - b.order);
    const idx = sorted.findIndex((c) => c.id === catId);
    const swapIdx = idx + dir;
    if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return;
    const current = sorted[idx];
    const target = sorted[swapIdx];
    updateCategoryConfig({ ...current, order: target.order });
    updateCategoryConfig({ ...target, order: current.order });
  };
  return <AdminLayout
    title="Products, Categories, Variants & Inventory"
    subtitle="Unlimited categories/subcategories, per-variant SKU stock, SEO, 3D models & Excel tools"
    headerActions={<>
          <GlassButton
      type="button"
      size="sm"
      variant="secondary"
      onClick={() => {
        setTab("products");
        setShowCsvPanel((v) => !v);
        setCsvFeedback(null);
      }}
    >
            Import Excel / CSV
          </GlassButton>
          <GlassButton type="button" size="sm" variant="outline" onClick={handleExportProductsXlsx}>
            Export Excel (.xlsx)
          </GlassButton>
          <GlassButton type="button" size="sm" variant="outline" onClick={handleExportProductsCsv}>
            Export CSV
          </GlassButton>
          <GlassButton
      type="button"
      size="sm"
      variant="primary"
      onClick={() => {
        setTab("products");
        setShowAddPanel((v) => !v);
      }}
    >
            + Add Product
          </GlassButton>
        </>}
  >
      {
    /* Module Switcher */
  }
      <div className="flex flex-wrap gap-2 border-b border-light-outline-variant/70 pb-3">
        {[
    { id: "products", label: `Product Catalogue (${products.length})` },
    { id: "inventory", label: "Variant & SKU Inventory Manager" },
    { id: "categories", label: `Categories & Subcategories (${categories.length})` }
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
    /* Bulk CSV Import Panel */
  }
      {showCsvPanel && <section className="glass-card-elevated rounded-2xl p-5 sm:p-6 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface">Bulk Import Products (Excel .xlsx / CSV)</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Upload an Excel (.xlsx/.xls) or CSV file with columns: SKU, Name, Category, Price, MRP, Stock, Description.
              </p>
            </div>
            <GlassButton type="button" size="xs" variant="ghost" onClick={() => setShowCsvPanel(false)}>
              Close
            </GlassButton>
          </div>
          <GlassTextarea
    rows={4}
    value={csvText}
    onChange={(e) => setCsvText(e.target.value)}
    className="font-mono text-mono-sm"
  />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
    type="file"
    accept=".xlsx,.xls,.csv,.txt"
    onChange={async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (/\.xlsx?$/i.test(file.name)) {
        const { rows, errors } = await parseProductSpreadsheet(file);
        rows.forEach((r) => {
          addProduct({
            name: r.name,
            sku: r.sku || `ALS-${Date.now().toString(36).toUpperCase()}`,
            price: r.price,
            mrp: r.mrp,
            category: r.category,
            description: r.description
          });
        });
        setCsvFeedback(
          `Imported ${rows.length} product(s) from ${file.name}.${errors.length ? ` Skipped ${errors.length} row(s): ${errors[0]}` : ""}`
        );
      } else {
        const content = await file.text();
        setCsvText(content);
      }
    }}
    className="font-body text-body-md"
  />
            <GlassButton
    type="button"
    size="sm"
    variant="primary"
    onClick={() => {
      const count = bulkImportProductsCsv(csvText);
      setCsvFeedback(count > 0 ? `Imported ${count} catalogue products.` : "No valid CSV rows detected.");
    }}
  >
              Run CSV Import
            </GlassButton>
          </div>
          {csvFeedback && <p className="font-mono text-mono-sm text-success">{csvFeedback}</p>}
        </section>}

      {
    /* Add Product Panel */
  }
      {showAddPanel && <form onSubmit={handleCreateSku} className="glass-card-elevated rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-light-on-surface">New Catalogue SKU</h2>
            <GlassButton type="button" size="xs" variant="ghost" onClick={() => setShowAddPanel(false)}>
              Close
            </GlassButton>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <GlassInput
    type="text"
    value={newTitle}
    onChange={(e) => setNewTitle(e.target.value)}
    placeholder="Product Title"
    required
    containerClassName="lg:col-span-2"
  />
            <GlassInput
    type="text"
    value={newSku}
    onChange={(e) => setNewSku(e.target.value)}
    placeholder="SKU (e.g. ALS-RUD-07)"
    className="font-mono text-mono-sm"
  />
            <GlassSelect
    value={newCategory}
    onChange={(e) => setNewCategory(e.target.value)}
  >
              {categories.map((c) => <option key={c.id} value={c.id}>
                  {c.label}
                </option>)}
            </GlassSelect>
            <GlassInput
    type="number"
    value={newMrp}
    onChange={(e) => setNewMrp(e.target.value)}
    placeholder="MRP INR"
    className="font-mono text-mono-sm"
  />
            <GlassInput
    type="number"
    value={newPrice}
    onChange={(e) => setNewPrice(e.target.value)}
    placeholder="Selling Price INR"
    required
    className="font-mono text-mono-sm"
  />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="w-48">
              <GlassSelect
    label="Authenticity Status"
    value={newNaturalStatus}
    onChange={(e) => setNewNaturalStatus(e.target.value)}
  >
                <option value="Natural">Natural</option>
                <option value="Untreated">Untreated</option>
                <option value="Lab-Grown">Lab-Grown</option>
                <option value="Treated">Treated</option>
                <option value="Handcrafted">Handcrafted</option>
              </GlassSelect>
            </div>
            <label className="inline-flex items-center gap-2 font-body text-body-md min-h-[42px] pt-5 cursor-pointer">
              <input
    type="checkbox"
    checked={newCertAvail}
    onChange={(e) => setNewCertAvail(e.target.checked)}
    className="w-4 h-4 accent-light-primary"
  />
              <span>Lab Certificate Issued</span>
            </label>
            <GlassButton type="submit" size="sm" variant="primary" className="sm:ml-auto">
              Save SKU
            </GlassButton>
          </div>
        </form>}

      {
    /* Tab 1: Products Table + Mobile Cards */
  }
      {tab === "products" && <section className="glass-card rounded-2xl overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-light-outline-variant/60 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {[
    "All",
    ...categories.map((c) => c.id),
    "Low Stock",
    "Missing Image"
  ].map((f) => <GlassButton
    key={f}
    type="button"
    size="xs"
    variant={filterCat === f ? "primary" : "secondary"}
    onClick={() => setFilterCat(f)}
  >
                  {f === "Missing Image" ? `Missing Image (${missingImageCount})` : f}
                </GlassButton>)}
              {legacyDemoCount > 0 && <GlassButton
    type="button"
    size="xs"
    variant={showDemo ? "danger" : "ghost"}
    onClick={() => setShowDemo((v) => !v)}
  >
                  {showDemo ? `Hide Legacy Demo (${legacyDemoCount})` : `Show Legacy Demo (${legacyDemoCount})`}
                </GlassButton>}
            </div>
            <div className="w-full lg:w-68">
              <GlassInput
    type="search"
    leadingIcon="search"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder="Search SKU or name..."
    className="rounded-full"
  />
            </div>
          </div>

          {
    /* Mobile Stacked Product Cards */
  }
          <div className="md:hidden p-4 flex flex-col gap-3">
            {filtered.map((prod) => <div key={prod.id} className="glass-subtle rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <SmartImage
    src={prod.imageUrl}
    imageKey={prod.imageKey}
    strictSrc={!prod.isDemo}
    alt={prod.name}
    className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white/70"
  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-light-primary">{prod.sku}</span>
                      <span
    className={`rounded-full px-2.5 py-0.5 font-label text-xs ${prod.publishStatus === "published" ? "bg-success/15 text-success" : "bg-white/70 border border-light-outline-variant/60"}`}
  >
                        {prod.publishStatus}
                      </span>
                    </div>
                    <p className="font-title text-title-md text-light-on-surface mt-0.5">{prod.name}</p>
                    <p className="font-mono text-xs text-light-on-surface-variant">
                      {prod.category} · {prod.variants.length} variants
                      {!prod.imageUrl ? " · Image missing" : ""}
                      {prod.isDemo ? " · Legacy demo" : ""}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-light-outline-variant/60 pt-2.5">
                  <div className="font-mono text-mono-sm tabular-nums flex items-baseline gap-2">
                    <span className="font-semibold text-light-on-surface">{formatINR(prod.price)}</span>
                    <span className="text-xs text-light-on-surface-variant line-through">{formatINR(prod.mrp)}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <GlassButton type="button" size="xs" variant="outline" onClick={() => handleOpenEditProduct(prod)}>
                      Edit
                    </GlassButton>
                    <GlassButton type="button" size="xs" variant="secondary" onClick={() => duplicateProduct(prod.id)}>
                      Copy
                    </GlassButton>
                    <GlassButton type="button" size="xs" variant="danger" onClick={() => deleteProduct(prod.id)}>
                      Delete
                    </GlassButton>
                  </div>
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
                  <th className="py-3 px-5">Product</th>
                  <th className="py-3 px-5">SKU / Variants</th>
                  <th className="py-3 px-5">Category</th>
                  <th className="py-3 px-5">MRP / Price</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5">Actions</th>
                </tr>
              </thead>
              <tbody className="font-body text-body-md divide-y divide-light-outline-variant/60">
                {filtered.map((prod) => <tr key={prod.id} className="hover:bg-white/50 transition-colors">
                    <td className="py-3 px-5 flex items-center gap-3">
                      <SmartImage
    src={prod.imageUrl}
    imageKey={prod.imageKey}
    strictSrc={!prod.isDemo}
    alt={prod.name}
    className="w-11 h-11 rounded-lg object-cover shrink-0 border border-white/70"
  />
                      <div>
                        <span className="font-title text-title-md block">{prod.name}</span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant">
                          {prod.authenticity.naturalStatus} ·{" "}
                          {prod.certificateAvailable ? `Cert #${prod.certNumber}` : "No Cert"}
                          {prod.model3d?.status === "approved" ? " · 3D Approved" : ""}
                          {!prod.imageUrl ? " · Image missing" : ""}
                          {prod.isDemo ? " · Legacy demo" : ""}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-5 font-mono text-mono-sm">
                      <div>{prod.sku}</div>
                      <div className="text-light-primary tabular-nums">{prod.variants.length} variants</div>
                    </td>
                    <td className="py-3 px-5">{prod.category}</td>
                    <td className="py-3 px-5 font-mono text-mono-sm tabular-nums">
                      <div className="font-semibold">{formatINR(prod.price)}</div>
                      <div className="text-light-on-surface-variant line-through">{formatINR(prod.mrp)}</div>
                    </td>
                    <td className="py-3 px-5">
                      <span
    className={`rounded-full px-2.5 py-0.5 font-label text-label-sm ${prod.publishStatus === "published" ? "bg-success/15 text-success" : "glass-subtle"}`}
  >
                        {prod.publishStatus}
                      </span>
                    </td>
                    <td className="py-3 px-5">
                      <div className="flex flex-wrap gap-2">
                        <GlassButton type="button" size="xs" variant="outline" onClick={() => handleOpenEditProduct(prod)}>
                          Edit
                        </GlassButton>
                        <GlassButton type="button" size="xs" variant="secondary" onClick={() => duplicateProduct(prod.id)}>
                          Duplicate
                        </GlassButton>
                        <GlassButton type="button" size="xs" variant="danger" onClick={() => deleteProduct(prod.id)}>
                          Delete
                        </GlassButton>
                      </div>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </section>}

      {
    /* Tab 2: Per-Variant & Bead Size / Bracelet Size Inventory Manager */
  }
      {tab === "inventory" && <section className="flex flex-col gap-4">
          {products.map((prod) => <div key={prod.id} className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant/60 pb-3">
                <div>
                  <h2 className="font-title text-title-lg text-light-on-surface">{prod.name}</h2>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    Base SKU: {prod.sku} · Combined Stock: {prod.stock} units
                  </span>
                </div>
                <span
    className={`rounded-full px-3 py-1 font-label text-label-sm ${prod.stock <= 4 ? "bg-error/10 text-error" : "bg-success/15 text-success"}`}
  >
                  {prod.stockStatus}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {prod.variants.map((v) => <div key={v.id} className="glass-subtle rounded-xl p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-title text-title-md truncate">{v.label}</p>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {v.sku} · {formatINR(v.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
    className={`font-mono text-mono-sm tabular-nums ${v.stock <= 3 ? "text-error font-semibold" : "text-success font-semibold"}`}
  >
                        {v.stock} qty
                      </span>
                      <GlassButton
    type="button"
    size="xs"
    rounded="lg"
    variant="secondary"
    onClick={() => adjustStock(prod.id, -1, v.id)}
    className="min-w-[36px] px-0 font-mono"
    aria-label={`Decrease stock for ${v.label}`}
  >
                        -
                      </GlassButton>
                      <GlassButton
    type="button"
    size="xs"
    rounded="lg"
    variant="secondary"
    onClick={() => adjustStock(prod.id, 1, v.id)}
    className="min-w-[36px] px-0 font-mono"
    aria-label={`Increase stock for ${v.label}`}
  >
                        +
                      </GlassButton>
                    </div>
                  </div>)}
              </div>
            </div>)}

          {
    /* Inventory Audit Ledger */
  }
          <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant/60 pb-3">
              <div>
                <h2 className="font-title text-title-lg text-light-on-surface">
                  Inventory Audit Ledger ({inventoryLedger.length})
                </h2>
                <p className="font-body text-xs text-light-on-surface-variant">
                  Every stock deduction, order cancellation restoration, and manual admin adjustment recorded in SQLite.
                </p>
              </div>
              <GlassButton type="button" size="xs" variant="outline" onClick={() => void refreshInventoryLedger()}>
                Refresh Ledger
              </GlassButton>
            </div>
            {inventoryLedger.length === 0 ? <p className="font-body text-body-md text-light-on-surface-variant">
                Adjust stock above or place an order to see ledger entries.
              </p> : <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
                {inventoryLedger.slice(0, 30).map((entry) => <div
    key={entry.id}
    className="glass-subtle rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-xs"
  >
                    <div className="min-w-0">
                      <span className="font-semibold text-light-on-surface">{entry.sku}</span> ·{" "}
                      <span className="text-light-on-surface-variant">{entry.reason}</span>
                    </div>
                    <div className="flex items-center gap-3 tabular-nums">
                      <span className={entry.delta >= 0 ? "text-success font-semibold" : "text-error font-semibold"}>
                        {entry.delta >= 0 ? `+${entry.delta}` : entry.delta}
                      </span>
                      <span className="text-light-on-surface-variant">
                        {entry.previousStock} &rarr; {entry.newStock}
                      </span>
                      <span className="text-light-primary">{entry.actor}</span>
                    </div>
                  </div>)}
              </div>}
          </div>
        </section>}

      {
    /* Tab 3: Category & Subcategory Management */
  }
      {tab === "categories" && <section className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface">
              Storefront &amp; Production Categories ({categories.length})
            </h2>
            <GlassButton type="button" size="sm" variant="primary" onClick={() => setShowAddCat((v) => !v)}>
              + New Category
            </GlassButton>
          </div>

          {showAddCat && <form
    onSubmit={(e) => {
      e.preventDefault();
      if (!newCatLabel.trim()) return;
      const slug = newCatLabel.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
      addCategoryConfig({
        id: newCatLabel.trim(),
        slug,
        label: newCatLabel.trim(),
        description: newCatDesc.trim() || "Vedic studio curated collection",
        subcategories: newCatSubs.split(",").map((s) => s.trim()).filter(Boolean),
        imageKey: newCatImg,
        imageUrl: newCatImgUrl.trim() || void 0,
        isHomeTile: newCatHomeTile,
        visible: true,
        order: categories.length + 1
      });
      setNewCatLabel("");
      setNewCatDesc("");
      setNewCatSubs("");
      setNewCatImgUrl("");
      setShowAddCat(false);
    }}
    className="glass-card-elevated rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-center"
  >
              <GlassInput
    type="text"
    required
    value={newCatLabel}
    onChange={(e) => setNewCatLabel(e.target.value)}
    placeholder="Category Name"
  />
              <GlassInput
    type="text"
    value={newCatDesc}
    onChange={(e) => setNewCatDesc(e.target.value)}
    placeholder="Short category description"
  />
              <GlassInput
    type="text"
    value={newCatSubs}
    onChange={(e) => setNewCatSubs(e.target.value)}
    placeholder="Subcategories (comma-separated)"
  />
              <GlassSelect value={newCatImg} onChange={(e) => setNewCatImg(e.target.value)}>
                <option value="shriYantra">Yantra / Brass Studio Image</option>
                <option value="rudraksha">Rudraksh Image</option>
                <option value="yellowSapphire">Gemstone Image</option>
                <option value="crystalTree">Crystal Image</option>
                <option value="tulsiMala">Mala / Bracelet Image</option>
                <option value="shankh">Shankh Image</option>
              </GlassSelect>
              <GlassInput
    type="text"
    value={newCatImgUrl}
    onChange={(e) => setNewCatImgUrl(e.target.value)}
    placeholder="Category Image URL (optional)"
  />
              <label className="inline-flex items-center gap-2 font-body text-body-md min-h-[42px] cursor-pointer">
                <input
    type="checkbox"
    checked={newCatHomeTile}
    onChange={(e) => setNewCatHomeTile(e.target.checked)}
    className="w-4 h-4 accent-light-primary"
  />
                <span>Feature as Homepage Tile</span>
              </label>
              <GlassButton type="submit" size="sm" variant="primary" className="justify-self-start">
                Create Category
              </GlassButton>
            </form>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[...categories].sort((a, b) => a.order - b.order).map((cat, idx, arr) => <article key={cat.id} className="glass-card rounded-2xl p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      Order #{cat.order} · /{cat.slug}
                      {cat.isHomeTile ? " · Home Tile" : ""}
                    </span>
                    <h3 className="font-title text-title-lg text-light-on-surface">{cat.label}</h3>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <GlassButton
    type="button"
    size="xs"
    variant="ghost"
    disabled={idx === 0}
    onClick={() => handleReorderCategory(cat.id, -1)}
    aria-label={`Move ${cat.label} up`}
  >
                      &uarr;
                    </GlassButton>
                    <GlassButton
    type="button"
    size="xs"
    variant="ghost"
    disabled={idx === arr.length - 1}
    onClick={() => handleReorderCategory(cat.id, 1)}
    aria-label={`Move ${cat.label} down`}
  >
                      &darr;
                    </GlassButton>
                    <GlassButton
    type="button"
    size="xs"
    variant={cat.visible ? "secondary" : "danger"}
    onClick={() => toggleCategoryVisibility(cat.id)}
  >
                      {cat.visible ? "Visible" : "Hidden"}
                    </GlassButton>
                    <GlassButton type="button" size="xs" variant="outline" onClick={() => setEditingCat(cat)}>
                      Edit
                    </GlassButton>
                  </div>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">{cat.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {cat.subcategories.map((sub) => <span key={sub} className="glass-subtle rounded-full px-2.5 py-0.5 font-mono text-mono-sm">
                      {sub}
                    </span>)}
                </div>
              </article>)}
          </div>
        </section>}

      {
    /* Edit Product Modal */
  }
      {editingProd && <div
    className="fixed inset-0 z-50 bg-space-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    role="dialog"
    aria-modal="true"
  >
          <div className="w-full max-w-2xl glass-modal rounded-2xl p-5 sm:p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-light-outline-variant/60 pb-3">
              <h2 className="font-headline text-headline-md">Edit Product — {editingProd.sku}</h2>
              <GlassButton type="button" size="xs" variant="ghost" onClick={() => setEditingProd(null)}>
                Close
              </GlassButton>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <GlassInput
    label="Product Name"
    type="text"
    value={editingProd.name}
    onChange={(e) => setEditingProd({ ...editingProd, name: e.target.value })}
  />
              <GlassSelect
    label="Publish Status"
    value={editingProd.publishStatus}
    onChange={(e) => setEditingProd({ ...editingProd, publishStatus: e.target.value })}
  >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="hidden">Hidden</option>
              </GlassSelect>
              <GlassInput
    label="MRP (INR)"
    type="number"
    value={editingProd.mrp}
    onChange={(e) => setEditingProd({ ...editingProd, mrp: Number(e.target.value) || 0 })}
    className="font-mono tabular-nums"
  />
              <GlassInput
    label="Selling Price (INR)"
    type="number"
    value={editingProd.price}
    onChange={(e) => setEditingProd({ ...editingProd, price: Number(e.target.value) || 0 })}
    className="font-mono tabular-nums"
  />
              <GlassSelect
    label="Authenticity Status"
    value={editingProd.authenticity.naturalStatus}
    onChange={(e) => setEditingProd({
      ...editingProd,
      authenticity: {
        ...editingProd.authenticity,
        naturalStatus: e.target.value
      }
    })}
  >
                <option value="Natural">Natural</option>
                <option value="Untreated">Untreated</option>
                <option value="Lab-Grown">Lab-Grown</option>
                <option value="Treated">Treated</option>
                <option value="Handcrafted">Handcrafted</option>
              </GlassSelect>
              <GlassInput
    label="Lab Certificate Number"
    type="text"
    value={editingProd.certNumber}
    onChange={(e) => setEditingProd({ ...editingProd, certNumber: e.target.value })}
    className="font-mono"
  />
            </div>
            <label className="inline-flex items-center gap-2 font-body text-body-md min-h-[38px] cursor-pointer">
              <input
    type="checkbox"
    checked={Boolean(editingProd.isNewArrival)}
    onChange={(e) => setEditingProd({ ...editingProd, isNewArrival: e.target.checked })}
    className="w-4 h-4 accent-light-primary"
  />
              <span>Mark as New Arrival on Homepage</span>
            </label>
            <GlassTextarea
    label="Origin & Testing Details (Only verifiable facts)"
    rows={2}
    value={editingProd.authenticity.testingInfo}
    onChange={(e) => setEditingProd({
      ...editingProd,
      authenticity: { ...editingProd.authenticity, testingInfo: e.target.value }
    })}
  />

            {
    /* Product Media Manager (Images + Alt Text + Primary + Reorder + Certificate Upload) */
  }
            <div className="border-t border-light-outline-variant/60 pt-3 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-title text-title-md">
                    Product Media Manager ({editingProd.gallery.length} assets)
                  </span>
                  <p className="font-body text-xs text-light-on-surface-variant">
                    Upload multiple product photos, reorder slides, edit alt text, set primary image, or attach lab certificate PDF.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-full btn-glass-secondary px-3 py-1.5 font-label text-xs cursor-pointer">
                    <span>{mediaUploading ? "Uploading..." : "+ Upload Images"}</span>
                    <input
    type="file"
    accept="image/*"
    multiple
    className="hidden"
    onChange={(e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      setMediaUploading(true);
      setMediaNotice(null);
      Promise.all(
        files.map(
          (file) => new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = async () => {
              if (typeof reader.result === "string") {
                const up = await uploadStudioMedia(file.name, reader.result);
                resolve({ label: file.name.replace(/\.[^.]+$/, ""), url: up.url });
              } else {
                resolve({ label: file.name });
              }
            };
            reader.readAsDataURL(file);
          })
        )
      ).then((uploaded) => {
        setMediaUploading(false);
        const valid = uploaded.filter((u) => Boolean(u.url));
        if (!valid.length) return;
        setEditingProd(
          (prev) => prev ? {
            ...prev,
            imageUrl: prev.imageUrl || valid[0].url,
            gallery: [
              ...prev.gallery,
              ...valid.map((v, i) => ({
                id: `media-${Date.now()}-${i}`,
                label: v.label || "Uploaded Image",
                imageKey: prev.imageKey,
                url: v.url,
                alt: `${prev.name} - ${v.label}`,
                caption: `${prev.name} studio photo`
              }))
            ]
          } : null
        );
        setMediaNotice(`Uploaded ${valid.length} image(s) to studio storage.`);
      });
    }}
  />
                  </label>
                  <label className="inline-flex items-center gap-1.5 rounded-full btn-glass-secondary px-3 py-1.5 font-label text-xs cursor-pointer">
                    <span>{editingProd.certificateUrl ? "Replace Cert File" : "+ Upload Cert (PDF/Img)"}</span>
                    <input
    type="file"
    accept="application/pdf,image/*"
    className="hidden"
    onChange={(e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        if (typeof reader.result === "string") {
          const up = await uploadStudioMedia(file.name, reader.result);
          if (up.ok && up.url) {
            setEditingProd(
              (prev) => prev ? { ...prev, certificateUrl: up.url, certificateAvailable: true } : null
            );
            setMediaNotice(`Attached certificate document: ${file.name}`);
          }
        }
      };
      reader.readAsDataURL(file);
    }}
  />
                  </label>
                </div>
              </div>
              {mediaNotice && <p className="font-mono text-xs text-success">{mediaNotice}</p>}
              {editingProd.certificateUrl && <p className="font-mono text-xs text-light-primary">
                  Certificate Asset URL: {editingProd.certificateUrl}
                </p>}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {editingProd.gallery.map((m, idx) => <div key={`${m.label}-${idx}`} className="glass-subtle rounded-xl p-2.5 flex items-center gap-2.5">
                    <SmartImage
    src={m.url}
    imageKey={m.imageKey}
    alt={m.alt || m.label}
    className="w-14 h-14 rounded-lg object-cover shrink-0 border border-white/70"
  />
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <input
    type="text"
    value={m.alt || m.label}
    onChange={(e) => {
      const next = [...editingProd.gallery];
      next[idx] = { ...m, alt: e.target.value, label: e.target.value };
      setEditingProd({ ...editingProd, gallery: next });
    }}
    placeholder="Image alt text"
    className="glass-input !min-h-[30px] px-2 text-xs"
  />
                      <div className="flex flex-wrap items-center gap-1">
                        <GlassButton
    type="button"
    size="xs"
    variant={idx === 0 ? "primary" : "secondary"}
    onClick={() => {
      const next = [...editingProd.gallery];
      const [picked] = next.splice(idx, 1);
      setEditingProd({
        ...editingProd,
        imageKey: picked.imageKey,
        imageUrl: picked.url,
        gallery: [{ ...picked, isPrimary: true }, ...next.map((x) => ({ ...x, isPrimary: false }))]
      });
    }}
  >
                          {idx === 0 ? "Primary" : "Set Primary"}
                        </GlassButton>
                        {idx > 0 && <GlassButton
    type="button"
    size="xs"
    variant="ghost"
    onClick={() => {
      const next = [...editingProd.gallery];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      setEditingProd({ ...editingProd, gallery: next });
    }}
    aria-label="Move image left"
  >
                            &larr;
                          </GlassButton>}
                        {idx < editingProd.gallery.length - 1 && <GlassButton
    type="button"
    size="xs"
    variant="ghost"
    onClick={() => {
      const next = [...editingProd.gallery];
      [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
      setEditingProd({ ...editingProd, gallery: next });
    }}
    aria-label="Move image right"
  >
                            &rarr;
                          </GlassButton>}
                        {editingProd.gallery.length > 1 && <GlassButton
    type="button"
    size="xs"
    variant="danger"
    onClick={() => setEditingProd({
      ...editingProd,
      gallery: editingProd.gallery.filter((_, i) => i !== idx)
    })}
  >
                            &times;
                          </GlassButton>}
                      </div>
                    </div>
                  </div>)}
              </div>
            </div>

            {
    /* Variant Option Editor */
  }
            <div className="border-t border-light-outline-variant/60 pt-3 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-title text-title-md">Variant Options ({editingProd.variants.length})</span>
                <GlassButton
    type="button"
    size="xs"
    variant="outline"
    onClick={() => setEditingProd({
      ...editingProd,
      variants: [
        ...editingProd.variants,
        {
          id: `var-${Date.now()}`,
          sku: `${editingProd.sku}-V${editingProd.variants.length + 1}`,
          label: "New Variant Option",
          mrp: editingProd.mrp,
          price: editingProd.price,
          stock: 5,
          imageKey: editingProd.imageKey,
          available: true
        }
      ]
    })}
  >
                  + Add Variant
                </GlassButton>
              </div>
              {editingProd.variants.map((v, idx) => <div
    key={v.id}
    className="glass-subtle rounded-xl p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
  >
                  <GlassInput
    type="text"
    value={v.label}
    onChange={(e) => {
      const next = [...editingProd.variants];
      next[idx] = { ...v, label: e.target.value };
      setEditingProd({ ...editingProd, variants: next });
    }}
    placeholder="Label"
    containerClassName="sm:col-span-4"
  />
                  <GlassInput
    type="text"
    value={v.sku}
    onChange={(e) => {
      const next = [...editingProd.variants];
      next[idx] = { ...v, sku: e.target.value };
      setEditingProd({ ...editingProd, variants: next });
    }}
    placeholder="SKU"
    className="font-mono text-mono-sm"
    containerClassName="sm:col-span-3"
  />
                  <GlassInput
    type="number"
    value={v.price}
    onChange={(e) => {
      const next = [...editingProd.variants];
      next[idx] = { ...v, price: Number(e.target.value) || 0 };
      setEditingProd({ ...editingProd, variants: next });
    }}
    placeholder="Price"
    className="font-mono text-mono-sm tabular-nums"
    containerClassName="sm:col-span-2"
  />
                  <GlassInput
    type="number"
    value={v.stock}
    onChange={(e) => {
      const stockVal = Math.max(0, Number(e.target.value) || 0);
      const next = [...editingProd.variants];
      next[idx] = { ...v, stock: stockVal, available: stockVal > 0 };
      setEditingProd({ ...editingProd, variants: next });
    }}
    placeholder="Stock"
    className="font-mono text-mono-sm tabular-nums"
    containerClassName="sm:col-span-2"
  />
                  <GlassButton
    type="button"
    size="xs"
    variant="danger"
    onClick={() => setEditingProd({
      ...editingProd,
      variants: editingProd.variants.filter((item) => item.id !== v.id)
    })}
    className="sm:col-span-1"
    aria-label={`Remove ${v.label}`}
  >
                    &times;
                  </GlassButton>
                </div>)}
            </div>

            {
    /* Product FAQs Editor */
  }
            <div className="border-t border-light-outline-variant/60 pt-3 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-title text-title-md">
                  Product Q&amp;A / Care FAQs ({editingProd.faqs?.length ?? 0})
                </span>
                <GlassButton
    type="button"
    size="xs"
    variant="outline"
    onClick={() => setEditingProd({
      ...editingProd,
      faqs: [
        ...editingProd.faqs ?? [],
        {
          id: `pfaq-${Date.now()}`,
          question: "Care & usage question",
          answer: "Factual studio guidance"
        }
      ]
    })}
  >
                  + Add Product FAQ
                </GlassButton>
              </div>
              {(editingProd.faqs ?? []).map((fq, idx) => <div key={fq.id} className="glass-subtle rounded-xl p-3 flex flex-col gap-2">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <GlassInput
    type="text"
    value={fq.question}
    onChange={(e) => {
      const next = [...editingProd.faqs ?? []];
      next[idx] = { ...fq, question: e.target.value };
      setEditingProd({ ...editingProd, faqs: next });
    }}
    containerClassName="flex-1"
  />
                    <GlassButton
    type="button"
    size="xs"
    variant="danger"
    onClick={() => setEditingProd({
      ...editingProd,
      faqs: (editingProd.faqs ?? []).filter((item) => item.id !== fq.id)
    })}
  >
                      Remove
                    </GlassButton>
                  </div>
                  <GlassInput
    type="text"
    value={fq.answer}
    onChange={(e) => {
      const next = [...editingProd.faqs ?? []];
      next[idx] = { ...fq, answer: e.target.value };
      setEditingProd({ ...editingProd, faqs: next });
    }}
  />
                </div>)}
            </div>

            {
    /* Required Customer Options (Admin-Configurable) */
  }
            <div className="border-t border-light-outline-variant/60 pt-3 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-title text-title-md">
                    Required Custom Options ({editingProd.customOptions?.length ?? 0})
                  </span>
                  <p className="font-body text-xs text-light-on-surface-variant">
                    Configure fields customers must select or enter before Add to Cart / Buy Now (e.g. Size, Metal, Engraving).
                  </p>
                </div>
                <GlassButton
    type="button"
    size="xs"
    variant="outline"
    onClick={() => {
      const nextOpt = {
        id: `opt-${Date.now()}`,
        name: "Preferred Size",
        type: "select",
        required: true,
        values: ["Small", "Medium", "Large"]
      };
      setEditingProd({
        ...editingProd,
        customOptions: [...editingProd.customOptions ?? [], nextOpt]
      });
    }}
  >
                  + Add Option
                </GlassButton>
              </div>
              {(editingProd.customOptions ?? []).map((opt, idx) => <div key={opt.id} className="glass-subtle rounded-xl p-3 flex flex-col gap-2">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <GlassInput
    type="text"
    value={opt.name}
    onChange={(e) => {
      const next = [...editingProd.customOptions ?? []];
      next[idx] = { ...opt, name: e.target.value };
      setEditingProd({ ...editingProd, customOptions: next });
    }}
    placeholder="Option name (e.g. Bead Size, Metal)"
    containerClassName="sm:col-span-5"
  />
                    <GlassSelect
    value={opt.type}
    onChange={(e) => {
      const next = [...editingProd.customOptions ?? []];
      next[idx] = { ...opt, type: e.target.value };
      setEditingProd({ ...editingProd, customOptions: next });
    }}
    containerClassName="sm:col-span-3"
  >
                      <option value="select">Dropdown Select</option>
                      <option value="size">Size Buttons</option>
                      <option value="color">Color Buttons</option>
                      <option value="text">Text Input</option>
                    </GlassSelect>
                    <label className="sm:col-span-3 inline-flex items-center gap-1.5 font-label text-xs cursor-pointer">
                      <input
    type="checkbox"
    checked={opt.required}
    onChange={(e) => {
      const next = [...editingProd.customOptions ?? []];
      next[idx] = { ...opt, required: e.target.checked };
      setEditingProd({ ...editingProd, customOptions: next });
    }}
    className="w-4 h-4 accent-light-primary"
  />
                      <span>Required</span>
                    </label>
                    <GlassButton
    type="button"
    size="xs"
    variant="danger"
    onClick={() => setEditingProd({
      ...editingProd,
      customOptions: (editingProd.customOptions ?? []).filter((x) => x.id !== opt.id)
    })}
    className="sm:col-span-1"
  >
                      &times;
                    </GlassButton>
                  </div>
                  {opt.type !== "text" && <GlassInput
    type="text"
    value={opt.values.join(", ")}
    onChange={(e) => {
      const next = [...editingProd.customOptions ?? []];
      next[idx] = {
        ...opt,
        values: e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
      };
      setEditingProd({ ...editingProd, customOptions: next });
    }}
    placeholder="Comma-separated choices (e.g. 6mm, 8mm, 10mm)"
  />}
                </div>)}
            </div>

            {
    /* 3D Asset Workflow Panel */
  }
            <div className="border-t border-light-outline-variant/60 pt-3 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-title text-title-md">
                    3D Model Asset ({editingProd.model3d?.status || "none"})
                  </span>
                  <p className="font-body text-xs text-light-on-surface-variant">
                    Attach an approved .glb/.gltf model URL manually for the storefront interactive 3D viewer.
                  </p>
                </div>
              </div>
              {editingProd.model3d?.notes && <p className="font-mono text-xs text-light-on-surface-variant glass-subtle rounded-lg px-3 py-2">
                  {editingProd.model3d.notes}
                </p>}
              <GlassInput
    label="Custom .glb / .gltf Model URL"
    type="text"
    value={custom3dUrl}
    onChange={(e) => setCustom3dUrl(e.target.value)}
    placeholder="https://cdn.example.com/model.glb or /uploads/artifact.glb"
    className="font-mono text-mono-sm"
  />
              <div className="flex flex-wrap gap-2">
                <GlassButton
    type="button"
    size="xs"
    variant="outline"
    disabled={model3dBusy || !custom3dUrl.trim()}
    onClick={() => void handleUpdate3D(
      { status: "draft", modelUrl: custom3dUrl.trim(), notes: "Uploaded/attached draft awaiting review." },
      "Saved 3D URL as Draft."
    )}
  >
                  Save as Draft
                </GlassButton>
                <GlassButton
    type="button"
    size="xs"
    variant="primary"
    disabled={model3dBusy || !(custom3dUrl.trim() || editingProd.model3d?.modelUrl)}
    onClick={() => void handleUpdate3D(
      {
        status: "approved",
        modelUrl: custom3dUrl.trim() || editingProd.model3d?.modelUrl,
        notes: "Approved and live in storefront Inspect Item viewer."
      },
      "3D model approved & published."
    )}
  >
                  Approve &amp; Publish
                </GlassButton>
                <GlassButton
    type="button"
    size="xs"
    variant="danger"
    disabled={model3dBusy}
    onClick={() => void handleUpdate3D(
      { status: "rejected", notes: "Rejected by admin review." },
      "3D asset marked Rejected."
    )}
  >
                  Reject
                </GlassButton>
                <GlassButton
    type="button"
    size="xs"
    variant="ghost"
    disabled={model3dBusy}
    onClick={() => {
      setCustom3dUrl("");
      void handleUpdate3D({ status: "none", modelUrl: "", notes: "Cleared by admin." }, "3D asset cleared.");
    }}
  >
                  Clear
                </GlassButton>
              </div>
              {model3dFeedback && <p className="font-mono text-xs text-light-primary">{model3dFeedback}</p>}
            </div>

            {
    /* Product SEO Fields */
  }
            <div className="border-t border-light-outline-variant/60 pt-3 flex flex-col gap-2.5">
              <span className="font-title text-title-md">SEO Metadata</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <GlassInput
    label="URL Slug"
    type="text"
    value={editingProd.slug ?? ""}
    onChange={(e) => setEditingProd({ ...editingProd, slug: e.target.value })}
    placeholder="natural-5-mukhi-rudraksha"
    className="font-mono text-mono-sm"
  />
                <GlassInput
    label="SEO Title"
    type="text"
    value={editingProd.seoTitle ?? ""}
    onChange={(e) => setEditingProd({ ...editingProd, seoTitle: e.target.value })}
    placeholder={editingProd.name}
  />
              </div>
              <GlassTextarea
    label="SEO Meta Description"
    rows={2}
    value={editingProd.seoDescription ?? ""}
    onChange={(e) => setEditingProd({ ...editingProd, seoDescription: e.target.value })}
    placeholder="Concise search summary (120–160 characters)"
  />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <GlassButton type="button" variant="secondary" onClick={() => setEditingProd(null)}>
                Cancel
              </GlassButton>
              <GlassButton
    type="button"
    variant="primary"
    onClick={() => {
      const totalStock = editingProd.variants.length > 0 ? editingProd.variants.reduce((s, v) => s + v.stock, 0) : editingProd.stock;
      updateProduct({
        ...editingProd,
        stock: totalStock,
        stockStatus: totalStock === 0 ? "out_of_stock" : totalStock <= 4 ? "limited_stock" : editingProd.stockStatus
      });
      setEditingProd(null);
    }}
  >
                Save Changes
              </GlassButton>
            </div>
          </div>
        </div>}

      {
    /* Edit Category Modal */
  }
      {editingCat && <div
    className="fixed inset-0 z-50 bg-space-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    role="dialog"
    aria-modal="true"
  >
          <div className="w-full max-w-lg glass-modal rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
            <h2 className="font-headline text-headline-md">Edit Category: {editingCat.label}</h2>
            <GlassInput
    label="Description"
    type="text"
    value={editingCat.description}
    onChange={(e) => setEditingCat({ ...editingCat, description: e.target.value })}
  />
            <GlassInput
    label="Subcategories (comma-separated)"
    type="text"
    value={editingCat.subcategories.join(", ")}
    onChange={(e) => setEditingCat({
      ...editingCat,
      subcategories: e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
    })}
  />
            <GlassInput
    label="Image URL (optional)"
    type="text"
    value={editingCat.imageUrl ?? ""}
    onChange={(e) => setEditingCat({ ...editingCat, imageUrl: e.target.value || void 0 })}
    placeholder="https://..."
    className="font-mono text-mono-sm"
  />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <GlassInput
    label="Sort Order"
    type="number"
    value={editingCat.order}
    onChange={(e) => setEditingCat({ ...editingCat, order: Number(e.target.value) || 1 })}
    className="font-mono text-mono-sm tabular-nums"
  />
              <GlassInput
    label="SEO Title"
    type="text"
    value={editingCat.seoTitle ?? ""}
    onChange={(e) => setEditingCat({ ...editingCat, seoTitle: e.target.value })}
  />
            </div>
            <GlassTextarea
    label="SEO Description"
    rows={2}
    value={editingCat.seoDescription ?? ""}
    onChange={(e) => setEditingCat({ ...editingCat, seoDescription: e.target.value })}
  />
            <div className="flex justify-end gap-2">
              <GlassButton type="button" variant="secondary" onClick={() => setEditingCat(null)}>
                Cancel
              </GlassButton>
              <GlassButton
    type="button"
    variant="primary"
    onClick={() => {
      updateCategoryConfig(editingCat);
      setEditingCat(null);
    }}
  >
                Save Category
              </GlassButton>
            </div>
          </div>
        </div>}
    </AdminLayout>;
};
export {
  AdminProductsPage
};
