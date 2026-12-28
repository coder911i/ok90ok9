import { createClient } from "@libsql/client/http";
import { isRealEnvValue } from "../utils/env.js";
const TURSO_SYNC_TABLES = [
  "kv_collections",
  "products",
  "inventory_ledger",
  "orders",
  "payment_logs",
  "refunds",
  "coupons",
  "customers",
  "reviews",
  "consultations",
  "pod_requests",
  "support_tickets",
  "contact_submissions",
  "newsletter_subscribers",
  "articles",
  "audit_logs",
  "otp_challenges",
  "admin_accounts",
  "in_house_sales",
  "sales_partners",
  "outsourced_sales",
  "partner_payouts",
  "analytics_events",
  "kundali_leads",
  "schema_migrations"
];
const SYNC_META_DDL = `
CREATE TABLE IF NOT EXISTS _turso_sync_meta (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);
INSERT OR IGNORE INTO _turso_sync_meta (id, version, updated_at)
VALUES (1, 1, '1970-01-01T00:00:00.000Z');
`;
const MUTATION_SQL_RE = /^\s*(INSERT|UPDATE|DELETE|REPLACE)\b/i;
function getTursoConfig() {
  const rawUrl = process.env.TURSO_DATABASE_URL?.trim();
  if (!isRealEnvValue(rawUrl)) return null;
  let parsed;
  try {
    const normalized = rawUrl.replace(/^libsql:\/\//i, "https://");
    parsed = new URL(normalized);
  } catch {
    throw new Error("TURSO_DATABASE_URL is not a valid URL.");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("TURSO_DATABASE_URL must use libsql://, https://, or http://.");
  }
  const rawToken = process.env.TURSO_AUTH_TOKEN?.trim();
  const authToken = isRealEnvValue(rawToken) ? rawToken : void 0;
  const rawRole = String(process.env.TURSO_ROLE || "backup").trim().toLowerCase();
  const role = rawRole === "primary" ? "primary" : "backup";
  return {
    url: parsed.toString().replace(/\/$/, ""),
    authToken,
    hostLabel: parsed.host,
    role
  };
}
function toLibsqlValue(value) {
  if (value === void 0 || value === null) return null;
  if (typeof value === "string" || typeof value === "number" || typeof value === "bigint") {
    return value;
  }
  if (typeof value === "boolean") return value ? 1 : 0;
  if (value instanceof Uint8Array) return value;
  if (Buffer.isBuffer(value)) return new Uint8Array(value);
  return String(value);
}
function toSqliteValue(value) {
  if (value === void 0 || value === null) return null;
  if (typeof value === "string" || typeof value === "number" || typeof value === "bigint") {
    return value;
  }
  if (typeof value === "boolean") return value ? 1 : 0;
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) {
    return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  }
  return String(value);
}
class TursoSyncAdapter {
  constructor(config, customClient) {
    this.lastSyncedVersion = 0;
    this.lastCheckMs = 0;
    this.inTransaction = false;
    this.txBuffer = [];
    this.pendingQueue = [];
    this.flushInFlight = null;
    this.pullInFlight = null;
    this.suppressCapture = false;
    this.hostLabel = config.hostLabel;
    this.role = config.role || "primary";
    this.lastBackupAt = null;
    this.client = customClient || createClient({
      url: config.url,
      authToken: config.authToken
    });
  }
  get hasPendingWrites() {
    return this.pendingQueue.length > 0;
  }
  get pendingCount() {
    return this.pendingQueue.length;
  }
  get version() {
    return this.lastSyncedVersion;
  }
  setSuppressCapture(flag) {
    this.suppressCapture = flag;
  }
  isCapturing() {
    return !this.suppressCapture;
  }
  handleTransactionControl(sql) {
    if (this.suppressCapture) return;
    const upper = sql.trim().toUpperCase();
    if (upper.startsWith("BEGIN")) {
      this.inTransaction = true;
      this.txBuffer = [];
      return;
    }
    if (upper.startsWith("COMMIT") || upper.startsWith("END")) {
      if (this.txBuffer.length > 0) {
        this.pendingQueue.push(...this.txBuffer);
        this.txBuffer = [];
      }
      this.inTransaction = false;
      return;
    }
    if (upper.startsWith("ROLLBACK")) {
      this.txBuffer = [];
      this.inTransaction = false;
    }
  }
  recordStatement(sql, rawArgs) {
    if (this.suppressCapture) return;
    if (!MUTATION_SQL_RE.test(sql)) return;
    if (sql.includes("_turso_sync_meta")) return;
    let safeSql = sql;
    const upper = sql.trim().toUpperCase();
    if (upper.startsWith("INSERT")) {
      safeSql = sql.replace(/^\s*INSERT\s+INTO/i, "INSERT OR REPLACE INTO");
    }
    const stmt = {
      sql: safeSql,
      args: rawArgs.map(toLibsqlValue)
    };
    if (this.inTransaction) {
      this.txBuffer.push(stmt);
    } else {
      this.pendingQueue.push(stmt);
    }
  }
  async ensureRemoteSchema(schemaSql) {
    await this.client.executeMultiple(SYNC_META_DDL);
    await this.client.executeMultiple(schemaSql);
  }
  async fetchRemoteVersion() {
    const rs = await this.client.execute("SELECT version FROM _turso_sync_meta WHERE id = 1");
    const raw = rs.rows[0]?.version;
    const num = Number(raw ?? 1);
    return Number.isFinite(num) && num >= 1 ? num : 1;
  }
  async hydrateLocal(localDb) {
    const remoteVersion = await this.fetchRemoteVersion();
    const tableSnapshots = [];
    for (const table of TURSO_SYNC_TABLES) {
      const rs = await this.client.execute(`SELECT * FROM ${table}`);
      if (rs.rows.length === 0) {
        tableSnapshots.push({ table, columns: rs.columns, rows: [] });
        continue;
      }
      const rows = rs.rows.map((row) => rs.columns.map((_, idx) => toSqliteValue(row[idx])));
      tableSnapshots.push({ table, columns: rs.columns, rows });
    }
    const prevSuppress = this.suppressCapture;
    this.suppressCapture = true;
    try {
      localDb.exec("PRAGMA foreign_keys = OFF;");
      localDb.exec("BEGIN IMMEDIATE");
      try {
        let hydratedTables = 0;
        for (const snap of tableSnapshots) {
          localDb.exec(`DELETE FROM ${snap.table}`);
          if (snap.rows.length === 0 || snap.columns.length === 0) continue;
          const colList = snap.columns.map((c) => `"${c.replace(/"/g, '""')}"`).join(", ");
          const placeholders = snap.columns.map(() => "?").join(", ");
          const insertStmt = localDb.prepare(`INSERT OR REPLACE INTO ${snap.table} (${colList}) VALUES (${placeholders})`);
          for (const rowVals of snap.rows) {
            insertStmt.run(...rowVals);
          }
          hydratedTables += 1;
        }
        localDb.exec("COMMIT");
        this.lastSyncedVersion = remoteVersion;
        this.lastCheckMs = Date.now();
        return { hydratedTables, remoteVersion };
      } catch (err) {
        try {
          localDb.exec("ROLLBACK");
        } catch {
        }
        throw err;
      } finally {
        localDb.exec("PRAGMA foreign_keys = ON;");
      }
    } finally {
      this.suppressCapture = prevSuppress;
    }
  }
  async backupSnapshotToRemote(localDb) {
    const statements = [];
    for (const table of TURSO_SYNC_TABLES) {
      const rows = localDb.prepare(`SELECT * FROM ${table}`).all();
      statements.push({ sql: `DELETE FROM ${table}`, args: [] });
      if (rows.length === 0) continue;
      const cols = Object.keys(rows[0]);
      const colList = cols.map((c) => `"${c.replace(/"/g, '""')}"`).join(", ");
      const placeholders = cols.map(() => "?").join(", ");
      const insertSql = `INSERT OR REPLACE INTO ${table} (${colList}) VALUES (${placeholders})`;
      for (const row of rows) {
        statements.push({
          sql: insertSql,
          args: cols.map((c) => toLibsqlValue(row[c]))
        });
      }
    }
    const nowIso = new Date().toISOString();
    statements.push({
      sql: "UPDATE _turso_sync_meta SET version = version + 1, updated_at = ? WHERE id = 1",
      args: [nowIso]
    });
    const chunkSize = 150;
    for (let i = 0; i < statements.length; i += chunkSize) {
      await this.client.batch(statements.slice(i, i + chunkSize), "write");
    }
    this.lastBackupAt = nowIso;
    this.lastCheckMs = Date.now();
    return { tablesBackedUp: TURSO_SYNC_TABLES.length, statementsSent: statements.length, backedUpAt: nowIso };
  }
  async pullIfRemoteNewer(localDb, minIntervalMs = 1500) {
    if (this.role === "backup") return false;
    if (this.pendingQueue.length > 0 || this.inTransaction) return false;
    if (Date.now() - this.lastCheckMs < minIntervalMs) return false;
    if (this.pullInFlight) return this.pullInFlight;
    this.pullInFlight = (async () => {
      try {
        const remoteVersion = await this.fetchRemoteVersion();
        this.lastCheckMs = Date.now();
        if (remoteVersion > this.lastSyncedVersion) {
          await this.hydrateLocal(localDb);
          return true;
        }
        return false;
      } finally {
        this.pullInFlight = null;
      }
    })();
    return this.pullInFlight;
  }
  async flush() {
    if (this.pendingQueue.length === 0) return;
    if (this.flushInFlight) {
      await this.flushInFlight;
      if (this.pendingQueue.length === 0) return;
    }
    const batchToSend = this.pendingQueue.splice(0, this.pendingQueue.length);
    const statements = [
      ...batchToSend,
      {
        sql: "UPDATE _turso_sync_meta SET version = version + 1, updated_at = ? WHERE id = 1",
        args: [(/* @__PURE__ */ new Date()).toISOString()]
      }
    ];
    this.flushInFlight = (async () => {
      try {
        const results = await this.client.batch(statements, "write");
        void results;
        const remoteVersion = await this.fetchRemoteVersion();
        this.lastSyncedVersion = Math.max(this.lastSyncedVersion + 1, remoteVersion);
        this.lastCheckMs = Date.now();
      } catch (err) {
        this.pendingQueue.unshift(...batchToSend);
        throw err;
      } finally {
        this.flushInFlight = null;
      }
    })();
    return this.flushInFlight;
  }
  close() {
    try {
      this.client.close();
    } catch {
    }
  }
}
export {
  TURSO_SYNC_TABLES,
  TursoSyncAdapter,
  getTursoConfig
};
