import assert from "node:assert/strict";
import test from "node:test";
import { StoreDatabase } from "../db.js";
import { getTursoConfig, TURSO_SYNC_TABLES, TursoSyncAdapter } from "../services/tursoSync.js";
function createFakeLibsqlClient(initial) {
  let version = initial?.version ?? 1;
  const batched = [];
  const ddlCalls = [];
  const emptyRs = (columns = []) => ({
    columns,
    columnTypes: [],
    rows: [],
    rowsAffected: 0,
    lastInsertRowid: void 0,
    toJSON: () => ({})
  });
  const client = {
    executeMultiple: async (sql) => {
      ddlCalls.push(sql);
    },
    execute: async (stmt) => {
      const sql = typeof stmt === "string" ? stmt : stmt.sql;
      if (sql.includes("_turso_sync_meta")) {
        return {
          columns: ["version"],
          columnTypes: ["INTEGER"],
          rows: [{ version, 0: version, length: 1 }],
          rowsAffected: 0,
          lastInsertRowid: void 0,
          toJSON: () => ({})
        };
      }
      if (sql.includes("FROM products") && initial?.products && initial.products.length > 0) {
        const columns = Object.keys(initial.products[0]);
        const rows = initial.products.map((p) => {
          const obj = { length: columns.length };
          columns.forEach((c, idx) => {
            obj[c] = p[c];
            obj[idx] = p[c];
          });
          return obj;
        });
        return {
          columns,
          columnTypes: [],
          rows,
          rowsAffected: 0,
          lastInsertRowid: void 0,
          toJSON: () => ({})
        };
      }
      return emptyRs();
    },
    batch: async (stmts) => {
      batched.push(stmts);
      version += 1;
      return stmts.map(() => emptyRs());
    },
    close: () => {
    }
  };
  return { client, batched, ddlCalls, getVersion: () => version };
}
test("getTursoConfig normalizes libsql:// to https:// and rejects invalid schemes", () => {
  const prevUrl = process.env.TURSO_DATABASE_URL;
  const prevTok = process.env.TURSO_AUTH_TOKEN;
  try {
    delete process.env.TURSO_DATABASE_URL;
    delete process.env.TURSO_AUTH_TOKEN;
    assert.equal(getTursoConfig(), null);
    process.env.TURSO_DATABASE_URL = "libsql://astro-prod-user.turso.io";
    process.env.TURSO_AUTH_TOKEN = "test-token-value";
    const cfg = getTursoConfig();
    assert.ok(cfg);
    assert.equal(cfg.url, "https://astro-prod-user.turso.io");
    assert.equal(cfg.hostLabel, "astro-prod-user.turso.io");
    assert.equal(cfg.authToken, "test-token-value");
    process.env.TURSO_DATABASE_URL = "ftp://invalid.example.com";
    assert.throws(() => getTursoConfig(), /libsql:\/\/, https:\/\/, or http:\/\//);
    process.env.TURSO_DATABASE_URL = "<set-turso-url>";
    assert.equal(getTursoConfig(), null);
  } finally {
    if (prevUrl === void 0) delete process.env.TURSO_DATABASE_URL;
    else process.env.TURSO_DATABASE_URL = prevUrl;
    if (prevTok === void 0) delete process.env.TURSO_AUTH_TOKEN;
    else process.env.TURSO_AUTH_TOKEN = prevTok;
  }
});
test("TursoSyncAdapter hydrates remote data, tracks transactions safely, and flushes atomic batches", async () => {
  const sampleProduct = {
    id: "prod-turso-1",
    sku: "SKU-T1",
    name: "5 Mukhi Nepal Rudraksha",
    category: "Rudraksha",
    price: 999,
    mrp: 1299,
    stock: 10,
    publishStatus: "Live"
  };
  const fake = createFakeLibsqlClient({
    version: 4,
    products: [
      {
        id: sampleProduct.id,
        sku: sampleProduct.sku,
        category: sampleProduct.category,
        publish_status: "Live",
        price: 999,
        stock: 10,
        data_json: JSON.stringify(sampleProduct),
        updated_at: "2026-12-23T00:00:00.000Z"
      }
    ]
  });
  const store = new StoreDatabase(":memory:", { deferSeed: true });
  const adapter = new TursoSyncAdapter(
    { url: "https://astro-test.turso.io", hostLabel: "astro-test.turso.io" },
    fake.client
  );
  try {
    const enabled = await store.initTursoFromEnv(adapter);
    assert.equal(enabled, true);
    assert.equal(store.isTursoActive, true);
    assert.equal(store.databaseDriver, "turso-libsql");
    assert.equal(store.persistenceMode, "turso-cloud");
    assert.equal(store.tursoHostLabel, "astro-test.turso.io");
    assert.ok(fake.ddlCalls.length >= 2);
    assert.ok(TURSO_SYNC_TABLES.includes("orders"));
    assert.ok(TURSO_SYNC_TABLES.includes("products"));
    assert.ok(TURSO_SYNC_TABLES.includes("kundali_leads"));
    const loaded = store.db.prepare("SELECT id, stock FROM products WHERE id = ?").get("prod-turso-1");
    assert.equal(loaded?.id, "prod-turso-1");
    assert.equal(loaded?.stock, 10);
    const batchesBefore = fake.batched.length;
    store.db.exec("BEGIN IMMEDIATE");
    store.db.prepare("UPDATE products SET stock = ? WHERE id = ?").run(99, "prod-turso-1");
    store.db.exec("ROLLBACK");
    await store.flushToTurso();
    assert.equal(fake.batched.length, batchesBefore);
    store.db.exec("BEGIN IMMEDIATE");
    store.db.prepare("UPDATE products SET stock = ? WHERE id = ?").run(8, "prod-turso-1");
    store.db.exec("COMMIT");
    await store.flushToTurso();
    assert.equal(fake.batched.length, batchesBefore + 1);
    const sent = fake.batched[fake.batched.length - 1];
    assert.equal(sent.length, 2);
    assert.match(String(sent[0].sql), /UPDATE products SET stock/);
    assert.match(String(sent[1].sql), /UPDATE _turso_sync_meta SET version = version \+ 1/);
  } finally {
    store.closeTurso();
    store.db.close();
  }
});

test("TursoSyncAdapter in backup mode keeps SQLite primary, skips hydrateLocal, and backs up all tables", async () => {
  const fake = createFakeLibsqlClient({
    version: 99,
    products: [
      {
        id: "stale-remote-prod",
        sku: "OLD-1",
        category: "Rudraksh",
        publish_status: "published",
        price: 100,
        stock: 1,
        data_json: JSON.stringify({ id: "stale-remote-prod", name: "Stale Remote" }),
        updated_at: "2020-01-01T00:00:00.000Z"
      }
    ]
  });
  const store = new StoreDatabase(":memory:");
  const adapter = new TursoSyncAdapter(
    { url: "https://astro-backup.turso.io", hostLabel: "astro-backup.turso.io", role: "backup" },
    fake.client
  );
  try {
    const enabled = await store.initTursoFromEnv(adapter);
    assert.equal(enabled, true);
    assert.equal(store.tursoRole, "backup");
    assert.equal(store.persistenceMode, "sqlite-primary+turso-backup");
    assert.equal(store.db.prepare("SELECT id FROM products WHERE id = ?").get("stale-remote-prod"), undefined);
    const pulled = await store.pullFromTursoIfNeeded(0);
    assert.equal(pulled, false);
    assert.ok(fake.batched.length >= 1);
    const flatSql = fake.batched.flat().map((s) => String(s.sql)).join("\n");
    assert.match(flatSql, /DELETE FROM kundali_leads/);
    assert.match(flatSql, /UPDATE _turso_sync_meta SET version = version \+ 1/);
  } finally {
    store.closeTurso();
    store.db.close();
  }
});

