import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { StoreDatabase } from "../db.js";
import { createBackup, validateBackup, listBackups } from "../utils/sqliteBackup.js";
import { createApp } from "../../server.js";

test("physical SQLite backup: create, validate, list, tamper, restore via reopenFromBackup", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "als-backup-"));
  const dbPath = path.join(dir, "store.db");
  const store = new StoreDatabase(dbPath);
  const before = store.getProducts();
  assert.ok(before.length > 0, "expected seeded products");
  const backupDir = path.join(dir, "backups");
  const artifact = createBackup(store.db, backupDir);
  assert.ok(fs.existsSync(artifact.backupPath), "backup file exists");
  const validation = validateBackup(artifact.backupPath);
  assert.equal(validation.valid, true, "backup integrity ok");
  assert.ok(validation.tableCount >= 10, "backup has tables");
  assert.ok(validation.productsCount >= before.length, "backup has products");
  const target = before[0];
  store.upsertProduct({ ...target, name: "TAMPERED" });
  assert.equal(store.getProductById(target.id).name, "TAMPERED", "tampered live");
  const result = await store.reopenFromBackup(artifact.backupPath);
  assert.equal(result.restored, true, "restore reported");
  assert.equal(store.getProductById(target.id).name, target.name, "data reverted after restore");
  const listed = listBackups(backupDir);
  assert.ok(listed.some((b) => b.fileName === artifact.fileName), "backup listed");
  store.db.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

test("turso status/export report honest state when Turso not configured", async () => {
  const store = new StoreDatabase(":memory:");
  assert.equal(store.isTursoActive, false, "turso not active");
  const status = store.getTursoStatus();
  assert.equal(status.active, false);
  const result = await store.exportFullTursoSnapshot();
  assert.equal(result.ok, false, "export fails gracefully");
  assert.match(result.error, /not configured/i);
  store.db.close();
});

test("restore rejects invalid/corrupt backup file", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "als-bad-"));
  const bad = path.join(dir, "bad.db");
  fs.writeFileSync(bad, "not a sqlite file");
  const store = new StoreDatabase(":memory:");
  await assert.rejects(() => store.reopenFromBackup(bad), /not a database|invalid|integrity/i);
  store.db.close();
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch {}
});

async function bootHttpApp(label) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `als-http-${label}-`));
  const created = await createApp({
    dbPath: path.join(dir, "store.db"),
    attachVite: false,
    syncHostinger: false
  });
  const server = created.app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://127.0.0.1:${server.address().port}/api/v1`;
  return { dir, created, server, base };
}

async function closeHttpApp(app) {
  await new Promise((resolve) => app.server.close(resolve));
  try {
    app.created.store.db.close();
  } catch {}
  fs.rmSync(app.dir, { recursive: true, force: true });
}

test("HTTP e2e: owner backup upload -> restore reverts a live product change", async () => {
  const app = await bootHttpApp("e2e");
  try {
    const journalMode = app.created.store.db.prepare("PRAGMA journal_mode").get();
    assert.equal(String(journalMode.journal_mode).toLowerCase(), "wal", "WAL enabled");
    assert.equal(app.created.store.db.prepare("PRAGMA busy_timeout").get().timeout, 5000, "busy_timeout 5000");

    const bootstrapRes = await fetch(`${app.base}/auth/admin/bootstrap`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "e2e-owner@astrologicalsolutions.in",
        passcode: "E2ePass#2026",
        role: "Owner"
      })
    });
    assert.equal(bootstrapRes.status, 201, "bootstrap creates owner");
    const { token } = (await bootstrapRes.json()).data;
    const auth = { Authorization: `Bearer ${token}` };

    const againRes = await fetch(`${app.base}/auth/admin/bootstrap`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "e2e-owner@astrologicalsolutions.in",
        passcode: "E2ePass#2026",
        role: "Owner"
      })
    });
    assert.equal(againRes.status, 409, "bootstrap locked once admin row exists");

    const listRes = await fetch(`${app.base}/products`);
    const list = await listRes.json();
    const product = list.data.find((p) => p.publishStatus === "published" && p.isDemo !== true);
    assert.ok(product, "expected a public seeded product");
    assert.ok(product.id, "product has id");

    const beforeRes = await fetch(`${app.base}/products/${encodeURIComponent(product.id)}`);
    assert.equal(beforeRes.status, 200, "public product readable");
    const before = (await beforeRes.json()).data;
    assert.ok(before.name, "product has name");

    const downloadRes = await fetch(`${app.base}/admin/backup/download`, { headers: auth });
    assert.equal(downloadRes.status, 200, "owner can download physical backup");
    const backupBuf = Buffer.from(await downloadRes.arrayBuffer());
    assert.ok(backupBuf.byteLength > 0, "backup payload non-empty");

    const changedName = `${before.name} E2E CHANGED`;
    const putRes = await fetch(`${app.base}/products/${encodeURIComponent(product.id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...auth },
      body: JSON.stringify({ ...before, name: changedName })
    });
    assert.equal(putRes.status, 200, "admin can update product");
    const changed = await (await fetch(`${app.base}/products/${encodeURIComponent(product.id)}`)).json();
    assert.equal(changed.data.name, changedName, "product changed before restore");

    const uploadRes = await fetch(`${app.base}/admin/backup/upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...auth },
      body: JSON.stringify({
        fileName: "e2e-restore.db",
        dataUrl: `data:application/octet-stream;base64,${backupBuf.toString("base64")}`
      })
    });
    assert.equal(uploadRes.status, 200, "backup uploads for restore");

    const restoreRes = await fetch(`${app.base}/admin/backup/restore`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...auth },
      body: JSON.stringify({ fileName: "e2e-restore.db" })
    });
    assert.equal(restoreRes.status, 200, "backup restores hot");

    const restored = await (await fetch(`${app.base}/products/${encodeURIComponent(product.id)}`)).json();
    assert.equal(restored.success, true, "product readable after restore");
    assert.equal(restored.data.name, before.name, "product name reverted via HTTP restore");
  } finally {
    await closeHttpApp(app);
  }
});

test("production bootstrap requires ADMIN_BOOTSTRAP_SECRET (ignores ALLOW_OPEN_BOOTSTRAP) and locks with 409", async () => {
  const prevNodeEnv = process.env.NODE_ENV;
  const prevPass = process.env.ADMIN_PASSCODE;
  const prevOpen = process.env.ALLOW_OPEN_BOOTSTRAP;
  const prevJwt = process.env.JWT_SECRET;
  const prevBootSecret = process.env.ADMIN_BOOTSTRAP_SECRET;
  const bootstrapBody = {
    email: "guard@example.com",
    passcode: "GuardPass#2026",
    role: "Owner"
  };

  try {
    process.env.NODE_ENV = "production";
    process.env.JWT_SECRET = "TestProdJwtSecret_AtLeast32CharsLong_2026!";
    delete process.env.ADMIN_PASSCODE;
    delete process.env.ADMIN_BOOTSTRAP_SECRET;
    process.env.ALLOW_OPEN_BOOTSTRAP = "true";

    let app = await bootHttpApp("nopass");
    let res = await fetch(`${app.base}/auth/admin/bootstrap`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bootstrapBody)
    });
    assert.equal(res.status, 403, "production bootstrap blocked even if ALLOW_OPEN_BOOTSTRAP=true");
    await closeHttpApp(app);

    process.env.ADMIN_BOOTSTRAP_SECRET = "OneTimeSetupSecret_2026_Secure";
    delete process.env.ALLOW_OPEN_BOOTSTRAP;
    app = await bootHttpApp("bootsecret");
    res = await fetch(`${app.base}/auth/admin/bootstrap`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...bootstrapBody, setupSecret: "wrong-secret-value" })
    });
    assert.equal(res.status, 403, "wrong setup secret rejected");
    res = await fetch(`${app.base}/auth/admin/bootstrap`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...bootstrapBody, setupSecret: "OneTimeSetupSecret_2026_Secure" })
    });
    assert.equal(res.status, 201, "valid setup secret creates first admin");
    res = await fetch(`${app.base}/auth/admin/bootstrap`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...bootstrapBody, setupSecret: "OneTimeSetupSecret_2026_Secure" })
    });
    assert.equal(res.status, 409, "bootstrap locked once admin row exists");
    await closeHttpApp(app);

    delete process.env.ADMIN_BOOTSTRAP_SECRET;
    process.env.ADMIN_PASSCODE = "GuardPass#2026";
    app = await bootHttpApp("pass");
    res = await fetch(`${app.base}/auth/admin/bootstrap`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bootstrapBody)
    });
    assert.equal(res.status, 409, "bootstrap locked when ADMIN_PASSCODE is set");
    await closeHttpApp(app);

    process.env.NODE_ENV = "test";
    delete process.env.ADMIN_PASSCODE;
    app = await bootHttpApp("row");
    const first = await fetch(`${app.base}/auth/admin/bootstrap`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bootstrapBody)
    });
    assert.equal(first.status, 201, "test bootstrap creates first admin");
    res = await fetch(`${app.base}/auth/admin/bootstrap`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bootstrapBody)
    });
    assert.equal(res.status, 409, "bootstrap locked when an admin row exists");
    await closeHttpApp(app);
  } finally {
    process.env.NODE_ENV = prevNodeEnv;
    if (prevPass === undefined) delete process.env.ADMIN_PASSCODE;
    else process.env.ADMIN_PASSCODE = prevPass;
    if (prevOpen === undefined) delete process.env.ALLOW_OPEN_BOOTSTRAP;
    else process.env.ALLOW_OPEN_BOOTSTRAP = prevOpen;
    if (prevJwt === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = prevJwt;
    if (prevBootSecret === undefined) delete process.env.ADMIN_BOOTSTRAP_SECRET;
    else process.env.ADMIN_BOOTSTRAP_SECRET = prevBootSecret;
  }
});
