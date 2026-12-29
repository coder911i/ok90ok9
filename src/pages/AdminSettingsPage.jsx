import { useEffect, useState } from "react";
import { AdminLayout } from "../components/AdminLayout";
import { GlassButton } from "../components/ui/GlassButton";
import { GlassInput, GlassSelect } from "../components/ui/GlassInput";
import { useStore } from "../context/StoreContext";
import { sanitizeGa4MeasurementId, trackAnalyticsEvent } from "../services/analytics";
const AdminSettingsPage = () => {
  const {
    adminRole,
    settings,
    updateSettings,
    auditLog,
    lastBackupAt,
    backupSchedule,
    setBackupSchedule,
    exportBackupJson,
    restoreBackupJson,
    resetDemoData,
    integrationsStatus,
    navigate
  } = useStore();
  const [draft, setDraft] = useState(settings);
  const [savedNotice, setSavedNotice] = useState(null);
  const [ga4Error, setGa4Error] = useState(null);
  const [restoreJsonText, setRestoreJsonText] = useState("");
  const [auditQuery, setAuditQuery] = useState("");
  useEffect(() => {
    setDraft(settings);
  }, [settings]);
  if (adminRole === "Support Staff") {
    return <AdminLayout
      title="Access Restricted — Owner Only"
      subtitle="Role-based access control (PRD Section 02 & 14)"
    >
        <section className="glass-card-elevated rounded-2xl border border-error/40 p-6 sm:p-8 max-w-xl flex flex-col gap-4">
          <h2 className="font-headline text-headline-md text-error">Website Settings &amp; Backups Restricted</h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Support / Operations Staff accounts can process orders, tickets, and consultation bookings, and do not have
            access to statutory GST configuration, notification credentials, or JSON database backups.
          </p>
          <GlassButton
      type="button"
      variant="primary"
      onClick={() => navigate("admin-dashboard")}
      className="self-start"
    >
            Return to Dashboard
          </GlassButton>
        </section>
      </AdminLayout>;
  }
  const handleSave = () => {
    const rawGa4 = (draft.ga4MeasurementId || "").trim().toUpperCase();
    if (rawGa4 && !sanitizeGa4MeasurementId(rawGa4)) {
      setGa4Error("Enter a valid GA4 Measurement ID like G-XXXXXXXXXX, or leave it blank.");
      return;
    }
    setGa4Error(null);
    const normalized = {
      ...draft,
      ga4MeasurementId: rawGa4
    };
    setDraft(normalized);
    updateSettings(normalized);
    setSavedNotice("Settings, GA4 Tag configuration, GSTIN & notification templates saved.");
    setTimeout(() => setSavedNotice(null), 4e3);
  };
  const handleDownloadBackup = async () => {
    const json = await exportBackupJson();
    if (!json || json === "{}") {
      setSavedNotice("Sign in as Business Owner to export server backup JSON.");
      return;
    }
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `astro-logical-backup-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSavedNotice("Full SQLite store backup JSON exported.");
  };
  const handleRestore = async () => {
    if (!restoreJsonText.trim()) return;
    const ok = await restoreBackupJson(restoreJsonText);
    setSavedNotice(ok ? "Server backup JSON restored successfully." : "Invalid backup JSON payload or permission denied.");
    if (ok) setRestoreJsonText("");
  };
  return <AdminLayout
    title="Website Settings, Notification Templates & Backups"
    subtitle="General GST/legal config, Email/WhatsApp message templates, JSON backup/restore & security audit trail"
    headerActions={<GlassButton type="button" size="sm" variant="primary" onClick={handleSave}>
          Save Settings
        </GlassButton>}
  >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 flex flex-col gap-6">
          <section className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
            <h2 className="font-title text-title-lg text-light-on-surface">Business, GST &amp; Fulfillment Config</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <GlassInput
    label="Legal Business Name (GST Invoices)"
    type="text"
    value={draft.businessLegalName}
    onChange={(e) => setDraft({ ...draft, businessLegalName: e.target.value })}
  />
              <GlassInput
    label="GSTIN (leave blank until verified)"
    type="text"
    value={draft.gstin}
    onChange={(e) => setDraft({ ...draft, gstin: e.target.value.toUpperCase() })}
    placeholder="Optional · omitted from invoices if blank"
    className="font-mono text-mono-sm"
  />
              <GlassInput
    label="Default GST %"
    type="number"
    value={draft.defaultGstPercent}
    onChange={(e) => setDraft({ ...draft, defaultGstPercent: Number(e.target.value) || 3 })}
    className="font-mono text-mono-sm tabular-nums"
  />
              <GlassInput
    label="India Shipping SLA"
    type="text"
    value={draft.shippingSla}
    onChange={(e) => setDraft({ ...draft, shippingSla: e.target.value })}
  />
              <GlassInput
    label="Support Email"
    type="email"
    value={draft.supportEmail}
    onChange={(e) => setDraft({ ...draft, supportEmail: e.target.value })}
  />
              <GlassInput
    label="Support Phone"
    type="tel"
    value={draft.supportPhone}
    onChange={(e) => setDraft({ ...draft, supportPhone: e.target.value })}
    className="font-mono text-mono-sm tabular-nums"
  />
            </div>
            <GlassInput
    label="Studio Dispatch & Office Address"
    type="text"
    value={draft.dispatchAddress}
    onChange={(e) => setDraft({ ...draft, dispatchAddress: e.target.value })}
  />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-light-outline-variant/60">
              <GlassInput
    label="Google Business Profile Name"
    type="text"
    value={draft.googleBusinessPlaceName || ""}
    onChange={(e) => setDraft({ ...draft, googleBusinessPlaceName: e.target.value })}
    placeholder="e.g. AstroLogical Solutions"
  />
              <GlassInput
    label="Google Business Direct Review URL"
    type="url"
    value={draft.googleBusinessReviewUrl || ""}
    onChange={(e) => setDraft({ ...draft, googleBusinessReviewUrl: e.target.value })}
    placeholder="https://g.page/r/.../review"
    className="font-mono text-mono-sm"
  />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2 text-[11px] font-mono">
              <span className={integrationsStatus.payuConfigured ? "text-success" : "text-light-on-surface-variant"}>
                PayU: {integrationsStatus.payuConfigured ? "Configured" : "Pending env"}
              </span>
              <span className={integrationsStatus.shiprocketConfigured ? "text-success" : "text-light-on-surface-variant"}>
                Shiprocket: {integrationsStatus.shiprocketConfigured ? "Configured" : "Pending env"}
              </span>
              <span className={integrationsStatus.googleOAuthConfigured ? "text-success" : "text-light-on-surface-variant"}>
                Google Auth: {integrationsStatus.googleOAuthConfigured ? "Active" : "Pending"}
              </span>
              <span className={sanitizeGa4MeasurementId(draft.ga4MeasurementId) || integrationsStatus.ga4Configured ? "text-success" : "text-light-on-surface-variant"}>
                GA4 Tag: {sanitizeGa4MeasurementId(draft.ga4MeasurementId) || integrationsStatus.ga4Configured ? "Installed" : "Needs G-ID"}
              </span>
              <span className={draft.googleBusinessReviewUrl || integrationsStatus.googleBusinessReviewConfigured ? "text-success" : "text-light-on-surface-variant"}>
                Google Link: {draft.googleBusinessReviewUrl || integrationsStatus.googleBusinessReviewConfigured ? "Active" : "Not set"}
              </span>
            </div>
          </section>

          <section className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-title text-title-lg text-light-on-surface">
                  Google Analytics 4 (GA4) &amp; Funnel Telemetry
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Installs Google Tag (`gtag.js`) across the storefront and merges real-time funnel events into the Admin Portal.
                </p>
              </div>
              <span
    className={`rounded-full px-3 py-1 font-mono text-[11px] border ${draft.ga4Enabled !== false && sanitizeGa4MeasurementId(draft.ga4MeasurementId) ? "bg-success/15 border-success/30 text-success" : "bg-light-primary-container/60 border-light-outline-variant text-light-on-surface-variant"}`}
  >
                {draft.ga4Enabled !== false && sanitizeGa4MeasurementId(draft.ga4MeasurementId) ? `GA4 Live · ${sanitizeGa4MeasurementId(draft.ga4MeasurementId)}` : "First-Party Funnel Active"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <GlassInput
    label="GA4 Measurement ID"
    type="text"
    value={draft.ga4MeasurementId || ""}
    onChange={(e) => {
      setGa4Error(null);
      setDraft({ ...draft, ga4MeasurementId: e.target.value.toUpperCase() });
    }}
    placeholder="G-XXXXXXXXXX"
    className="font-mono text-mono-sm uppercase"
  />
              <GlassInput
    label="GA4 Web Stream Name"
    type="text"
    value={draft.ga4StreamName || ""}
    onChange={(e) => setDraft({ ...draft, ga4StreamName: e.target.value })}
    placeholder="AstroLogical Solutions Web"
  />
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <label className="inline-flex items-center gap-2.5 font-label text-label-md text-light-on-surface cursor-pointer">
                <input
    type="checkbox"
    checked={draft.ga4Enabled !== false}
    onChange={(e) => setDraft({ ...draft, ga4Enabled: e.target.checked })}
    className="h-4 w-4 accent-[#008F9E]"
  />
                Enable GA4 Tag (`gtag.js`) on Storefront
              </label>
              <label className="inline-flex items-center gap-2.5 font-label text-label-md text-light-on-surface cursor-pointer">
                <input
    type="checkbox"
    checked={draft.ga4EnhancedEcommerce !== false}
    onChange={(e) => setDraft({ ...draft, ga4EnhancedEcommerce: e.target.checked })}
    className="h-4 w-4 accent-[#008F9E]"
  />
                Track Enhanced E-Commerce &amp; Google Sign-In Events
              </label>
            </div>

            {ga4Error && <p className="font-body text-body-sm text-error">{ga4Error}</p>}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <GlassButton type="button" size="sm" variant="primary" onClick={handleSave}>
                Save &amp; Apply GA4 Tag
              </GlassButton>
              <GlassButton
    type="button"
    size="sm"
    variant="outline"
    onClick={() => {
      trackAnalyticsEvent("ga4_test_ping", {
        measurement_id: sanitizeGa4MeasurementId(draft.ga4MeasurementId) || "first_party",
        source: "admin_settings"
      });
      setSavedNotice("Test GA4 telemetry event dispatched and logged in Admin Analytics.");
      setTimeout(() => setSavedNotice(null), 4e3);
    }}
  >
                Send Test GA4 Ping
              </GlassButton>
              <GlassButton
    type="button"
    size="sm"
    variant="secondary"
    onClick={() => navigate("admin-dashboard")}
  >
                View GA4 Funnel in Dashboard &rarr;
              </GlassButton>
            </div>
          </section>

          <section className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
            <h2 className="font-title text-title-lg text-light-on-surface">
              Customer Notification Templates (Email &amp; WhatsApp)
            </h2>
            <GlassInput
    label="Order Confirmation Message (Email / WhatsApp)"
    type="text"
    value={draft.notificationTemplates.orderConfirmSms}
    onChange={(e) => setDraft({
      ...draft,
      notificationTemplates: { ...draft.notificationTemplates, orderConfirmSms: e.target.value }
    })}
    className="font-mono text-mono-sm"
  />
            <GlassInput
    label="WhatsApp Shipped & Tracking Alert"
    type="text"
    value={draft.notificationTemplates.whatsappDispatch}
    onChange={(e) => setDraft({
      ...draft,
      notificationTemplates: { ...draft.notificationTemplates, whatsappDispatch: e.target.value }
    })}
    className="font-mono text-mono-sm"
  />
            <GlassInput
    label="Consultation Booking Reminder"
    type="text"
    value={draft.notificationTemplates.consultationReminder}
    onChange={(e) => setDraft({
      ...draft,
      notificationTemplates: { ...draft.notificationTemplates, consultationReminder: e.target.value }
    })}
    className="font-mono text-mono-sm"
  />
            {savedNotice && <p className="font-mono text-mono-sm text-success">{savedNotice}</p>}
          </section>

          <section className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-title text-title-lg text-light-on-surface">
                  Security, Backup &amp; Restore Procedure
                </h2>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  Last backup recorded: {lastBackupAt} · Schedule: {backupSchedule}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <GlassSelect
    value={backupSchedule}
    onChange={(e) => setBackupSchedule(e.target.value)}
    aria-label="Automated Backup Frequency"
  >
                  <option value="Manual">Manual Only</option>
                  <option value="Daily 02:00 IST">Daily 02:00 IST</option>
                  <option value="Weekly Sunday">Weekly Sunday</option>
                </GlassSelect>
                <GlassButton type="button" size="sm" variant="primary" onClick={() => void handleDownloadBackup()}>
                  Download Backup JSON
                </GlassButton>
                <GlassButton type="button" size="sm" variant="secondary" onClick={resetDemoData}>
                  Reset Studio Seed
                </GlassButton>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
              <GlassInput
    type="text"
    value={restoreJsonText}
    onChange={(e) => setRestoreJsonText(e.target.value)}
    placeholder="Paste exported JSON backup string to restore..."
    className="font-mono text-mono-sm"
    containerClassName="flex-1"
  />
              <label className="inline-flex items-center justify-center rounded-full btn-glass-secondary px-3.5 py-2 font-label text-xs cursor-pointer">
                <span>Load .json File</span>
                <input
    type="file"
    accept=".json,application/json"
    className="hidden"
    onChange={(e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      file.text().then((content) => setRestoreJsonText(content));
    }}
  />
              </label>
              <GlassButton type="button" size="sm" variant="outline" onClick={() => void handleRestore()}>
                Restore JSON
              </GlassButton>
            </div>
          </section>
        </div>

        <section className="xl:col-span-5 glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface">Security &amp; Operations Audit Trail</h2>
            <div className="w-full sm:w-56">
              <GlassInput
    type="search"
    leadingIcon="search"
    value={auditQuery}
    onChange={(e) => setAuditQuery(e.target.value)}
    placeholder="Filter actor or action..."
    className="rounded-full"
  />
            </div>
          </div>
          <div className="flex flex-col gap-3 font-body text-body-md max-h-[600px] overflow-y-auto">
            {auditLog.filter((entry) => {
    const q = auditQuery.trim().toLowerCase();
    return !q || entry.action.toLowerCase().includes(q) || entry.timestamp.toLowerCase().includes(q);
  }).map((entry) => <div key={entry.id} className="glass-subtle rounded-xl p-3.5 flex flex-col gap-1">
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums">{entry.timestamp}</span>
                  <span className="text-light-on-surface-variant">{entry.action}</span>
                </div>)}
          </div>
        </section>
      </div>
    </AdminLayout>;
};
export {
  AdminSettingsPage
};
