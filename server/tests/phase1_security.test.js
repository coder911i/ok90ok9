import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import test, { after, before } from "node:test";
import { createApp } from "../../server.js";
import { StoreDatabase } from "../db.js";
import { getJwtSigningSecret, signToken } from "../utils/auth.js";

const TEST_ADDRESS = {
  fullName: "Phase1 Buyer",
  phone: "9876543210",
  street: "12 Temple Road",
  city: "New Delhi",
  state: "Delhi",
  stateCode: "DL",
  pincode: "110001"
};

let tmpDir;
let prodServer;
let prodBaseUrl;
let prodStore;
let ownerToken;
let supportToken;
let customerAToken;
let customerBToken;

before(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "als-phase1-"));
  const { app, store } = await createApp({
    dbPath: path.join(tmpDir, "phase1.db"),
    attachVite: false
  });
  prodStore = store;
  prodServer = http.createServer(app);
  await new Promise((resolve) => prodServer.listen(0, "127.0.0.1", resolve));
  const addr = prodServer.address();
  prodBaseUrl = `http://127.0.0.1:${addr.port}`;
  const secret = getJwtSigningSecret(store);
  ownerToken = signToken({ sub: "adm-owner", role: "ADMIN", name: "Owner", email: "owner@test.in" }, secret);
  supportToken = signToken({ sub: "adm-support", role: "SUPPORT", name: "Support", email: "support@test.in" }, secret);
  customerAToken = signToken({ sub: "cust-a", role: "CUSTOMER", name: "Alice", email: "alice@test.in", phone: "9000000001" }, secret);
  customerBToken = signToken({ sub: "cust-b", role: "CUSTOMER", name: "Bob", email: "bob@test.in", phone: "9000000002" }, secret);
});

after(async () => {
  if (prodServer) {
    await new Promise((resolve) => prodServer.close(resolve));
  }
  prodStore?.db?.close();
  if (tmpDir) {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {}
  }
});

test("1. Private files, DB, backups, exports, server, .env, encoded and /@fs/ paths are blocked (403)", async () => {
  const blockedPaths = [
    "/data/store.db",
    "/data/store.db-wal",
    "/data/store.db-shm",
    "/data/backups/latest.db",
    "/exports/hostinger-backend.zip",
    "/exports/frontend.zip",
    "/server/db.js",
    "/server/routes/apiV1.js",
    "/.env",
    "/.env.example",
    "/%64ata/store.db",
    "/data%2fstore.db",
    "/data%2Fstore.db-wal",
    "/assets/..%2f..%2fdata/store.db",
    "/@fs/app/applet/data/store.db",
    "/@fs/app/applet/.env",
    "/docs/prd/AstroLogical_Solutions_Complete_PRD_e3ac4f49.pdf",
    "/assets/aistudio/AstroLogical_Solutions_Complete_PRD_e3ac4f49.pdf",
    "/dump.sql"
  ];
  for (const p of blockedPaths) {
    const req = new Promise((resolve, reject) => {
      const r = http.request(`${prodBaseUrl}${p}`, { method: "GET", path: p }, (res) => {
        res.resume();
        res.on("end", () => resolve({ status: res.statusCode, ct: res.headers["content-type"] || "" }));
      });
      r.on("error", reject);
      r.end();
    });
    const res = await req;
    assert.equal(res.status, 403, `Expected 403 for ${p}, got ${res.status}`);
    assert.match(res.ct, /text\/plain/i, `Expected text/plain for ${p}, got ${res.ct}`);
  }
});

test("2. Production startup refuses missing or weak JWT_SECRET", async () => {
  const prevEnv = process.env.NODE_ENV;
  const prevJwt = process.env.JWT_SECRET;
  try {
    process.env.NODE_ENV = "production";
    delete process.env.JWT_SECRET;
    await assert.rejects(
      () => createApp({ dbPath: ":memory:", attachVite: false }),
      /JWT_SECRET/i
    );
    process.env.JWT_SECRET = "too-short-secret";
    await assert.rejects(
      () => createApp({ dbPath: ":memory:", attachVite: false }),
      /JWT_SECRET/i
    );
  } finally {
    process.env.NODE_ENV = prevEnv;
    if (prevJwt === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = prevJwt;
  }
});

test("3. POST /auth/logout-all revokes existing JWTs on server while new login works", async () => {
  const secret = getJwtSigningSecret(prodStore);
  const oldToken = signToken(
    { sub: "cust-revoke-1", role: "CUSTOMER", name: "Revoke User", email: "revoke@test.in", phone: "9000009999" },
    secret
  );
  let res = await fetch(`${prodBaseUrl}/api/v1/auth/me`, {
    headers: { Authorization: `Bearer ${oldToken}` }
  });
  assert.equal(res.status, 200);

  res = await fetch(`${prodBaseUrl}/api/v1/auth/logout-all`, {
    method: "POST",
    headers: { Authorization: `Bearer ${oldToken}` }
  });
  assert.equal(res.status, 200);

  res = await fetch(`${prodBaseUrl}/api/v1/auth/me`, {
    headers: { Authorization: `Bearer ${oldToken}` }
  });
  assert.equal(res.status, 401, "revoked token must be rejected immediately");

  await new Promise((r) => setTimeout(r, 10));
  const freshToken = signToken(
    { sub: "cust-revoke-1", role: "CUSTOMER", name: "Revoke User", email: "revoke@test.in", phone: "9000009999" },
    secret
  );
  res = await fetch(`${prodBaseUrl}/api/v1/auth/me`, {
    headers: { Authorization: `Bearer ${freshToken}` }
  });
  assert.equal(res.status, 200, "fresh token issued after logout-all should succeed");
});

test("4. SUPPORT role can access orders/tickets/bookings only and gets 403 on restricted routes", async () => {
  const auth = { Authorization: `Bearer ${supportToken}`, "Content-Type": "application/json" };
  const forbidden = [
    ["POST", "/api/v1/products", { name: "X", sku: "X-1" }],
    ["PUT", "/api/v1/categories", []],
    ["POST", "/api/v1/coupons", { code: "NOPE" }],
    ["PUT", "/api/v1/settings", {}],
    ["PUT", "/api/v1/promotional-popup", {}],
    ["POST", "/api/v1/articles", { title: "X", slug: "x", status: "Draft" }],
    ["POST", "/api/v1/payments/refund", { orderId: "#NO", amount: 100 }],
    ["GET", "/api/v1/admin/backup"],
    ["GET", "/api/v1/admin/backup/list"],
    ["GET", "/api/v1/admin/turso/status"],
    ["GET", "/api/v1/admin/analytics"],
    ["GET", "/api/v1/inventory-ledger"],
    ["GET", "/api/v1/admin/sales/in-house"],
    ["POST", "/api/v1/admin/hostinger-sync"],
    ["PUT", "/api/v1/consultations/config", {}],
    ["POST", "/api/v1/media/upload", { filename: "x.png", dataUrl: "data:image/png;base64,iVBORw0KGgo=" }]
  ];
  for (const [method, url, body] of forbidden) {
    const res = await fetch(`${prodBaseUrl}${url}`, {
      method,
      headers: auth,
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    assert.equal(res.status, 403, `SUPPORT should get 403 on ${method} ${url}, got ${res.status}`);
  }

  const ordersRes = await fetch(`${prodBaseUrl}/api/v1/orders`, { headers: auth });
  assert.equal(ordersRes.status, 200, "SUPPORT can list orders");

  const bootRes = await fetch(`${prodBaseUrl}/api/v1/bootstrap`, { headers: auth });
  assert.equal(bootRes.status, 200);
  const boot = await bootRes.json();
  assert.equal(boot.data.refunds.length, 0, "SUPPORT bootstrap hides refunds");
  assert.equal(boot.data.paymentLog.length, 0, "SUPPORT bootstrap hides paymentLog");
  assert.equal(boot.data.customers.length, 0, "SUPPORT bootstrap hides customers");
});

test("5. Cross-customer IDOR blocked on order cancel, invoice, return, and consultation update", async () => {
  const prod = prodStore.getProducts().find((p) => p.variants?.length > 0) || prodStore.getProducts()[0];
  const variant = prod.variants?.[0];
  const created = prodStore.createOrderTransactional({
    idempotencyKey: "idor-order-a",
    customerName: "Alice",
    customerPhone: "9000000001",
    customerEmail: "alice@test.in",
    address: TEST_ADDRESS,
    items: [
      {
        productId: prod.id,
        sku: variant?.sku || prod.sku,
        name: prod.name,
        variantLabel: variant?.label || prod.subtitle,
        quantity: 1,
        unitPrice: variant?.price || prod.price,
        unitMrp: variant?.mrp || prod.mrp,
        imageKey: prod.imageKey
      }
    ],
    originalShippingFare: 80,
    applyFirstSignInDiscount: false,
    paymentMethod: "UPI",
    courierName: "Delhivery"
  });
  const orderId = created.order.id;

  const authB = { Authorization: `Bearer ${customerBToken}`, "Content-Type": "application/json" };
  assert.equal(
    (await fetch(`${prodBaseUrl}/api/v1/orders/${encodeURIComponent(orderId)}/invoice`, { headers: authB })).status,
    403
  );
  assert.equal(
    (await fetch(`${prodBaseUrl}/api/v1/orders/${encodeURIComponent(orderId)}/cancel`, { method: "POST", headers: authB, body: "{}" })).status,
    403
  );
  assert.equal(
    (await fetch(`${prodBaseUrl}/api/v1/orders/${encodeURIComponent(orderId)}/return`, { method: "POST", headers: authB, body: "{}" })).status,
    403
  );

  const bookRes = await fetch(`${prodBaseUrl}/api/v1/consultations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service: "Kundali Reading",
      date: "2027-02-10",
      slotLabel: "10:00 AM",
      customerName: "Alice",
      customerPhone: "9000000001",
      customerEmail: "alice@test.in"
    })
  });
  assert.equal(bookRes.status, 201);
  const bookingId = (await bookRes.json()).data.id;
  const idorBook = await fetch(`${prodBaseUrl}/api/v1/consultations/${encodeURIComponent(bookingId)}/status`, {
    method: "PUT",
    headers: authB,
    body: JSON.stringify({ status: "Cancelled" })
  });
  assert.equal(idorBook.status, 403);
});

test("6. Refunds enforce cap, idempotency, honest pending status, PayU cancel_refund_transaction, and single stock restore", async () => {
  const prevKey = process.env.PAYU_MERCHANT_KEY;
  const prevSalt = process.env.PAYU_MERCHANT_SALT;
  const prevMode = process.env.PAYU_MODE;
  const origFetch = globalThis.fetch;
  const ownerAuth = { Authorization: `Bearer ${ownerToken}`, "Content-Type": "application/json" };

  try {
    const prod = prodStore.getProducts().find((p) => p.variants?.length > 0 && p.variants[0].stock >= 5);
    const variant = prod.variants[0];
    const startStock = variant.stock;

    // Create a paid order with mihpayid
    const created = prodStore.createOrderTransactional({
      idempotencyKey: "refund-test-payu-1",
      customerName: "Refund Buyer",
      customerPhone: "9876500001",
      customerEmail: "refund@test.in",
      address: TEST_ADDRESS,
      items: [{ productId: prod.id, sku: variant.sku, name: prod.name, variantLabel: variant.label, quantity: 1, unitPrice: variant.price, unitMrp: variant.mrp, imageKey: prod.imageKey }],
      originalShippingFare: 80,
      applyFirstSignInDiscount: false,
      paymentMethod: "UPI",
      courierName: "Delhivery"
    });
    const ord = prodStore.getOrderById(created.order.id);
    prodStore.saveOrder({ ...ord, paymentStatus: "Paid", payuMihpayid: "MIH99887766" });

    // Over-refund rejected (409)
    process.env.PAYU_MERCHANT_KEY = "testkey12345";
    process.env.PAYU_MERCHANT_SALT = "testsalt67890";
    process.env.PAYU_MODE = "test";
    const overRes = await fetch(`${prodBaseUrl}/api/v1/payments/refund`, {
      method: "POST",
      headers: ownerAuth,
      body: JSON.stringify({ orderId: ord.id, amount: ord.amount + 50, type: "Full", idempotencyKey: "ref-over" })
    });
    assert.equal(overRes.status, 409, "over-refund must be blocked");

    // Mock PayU cancel_refund_transaction queued response (status: 1)
    let payuCalls = 0;
    let capturedForm = "";
    globalThis.fetch = async (url, init) => {
      if (String(url).includes("payu.in/merchant/postservice.php")) {
        payuCalls++;
        capturedForm = String(init?.body || "");
        return new Response(JSON.stringify({ status: 1, msg: "Refund Request Queued", request_id: "REQ-123" }), {
          status: 200,
          headers: { "Content-Type": "application/json" }
        });
      }
      return origFetch(url, init);
    };

    const partialAmt = Math.min(100, Math.floor(ord.amount / 2));
    const r1 = await origFetch(`${prodBaseUrl}/api/v1/payments/refund`, {
      method: "POST",
      headers: ownerAuth,
      body: JSON.stringify({ orderId: ord.id, amount: partialAmt, type: "Partial", idempotencyKey: "ref-idem-1" })
    });
    assert.equal(r1.status, 201);
    const j1 = await r1.json();
    assert.equal(j1.data.status, "Refund Pending", "queued PayU refund must NOT show Refunded");
    assert.equal(j1.data.gatewayConfirmed, false);
    assert.equal(payuCalls, 1);
    assert.match(capturedForm, /command=cancel_refund_transaction/);
    assert.match(capturedForm, /var1=MIH99887766/);
    const expectedHash = crypto.createHash("sha512").update(`testkey12345|cancel_refund_transaction|MIH99887766|testsalt67890`).digest("hex");
    assert.match(capturedForm, new RegExp(`hash=${expectedHash}`));

    // Duplicate idempotencyKey returns cached result without second PayU call
    const rDup = await origFetch(`${prodBaseUrl}/api/v1/payments/refund`, {
      method: "POST",
      headers: ownerAuth,
      body: JSON.stringify({ orderId: ord.id, amount: partialAmt, type: "Partial", idempotencyKey: "ref-idem-1" })
    });
    assert.equal(rDup.status, 200);
    assert.equal((await rDup.json()).duplicate, true);
    assert.equal(payuCalls, 1, "idempotent retry must not double-call PayU");

    // Failed PayU refund returns 502 and does not mark order refunded
    globalThis.fetch = async (url, init) => {
      if (String(url).includes("payu.in/merchant/postservice.php")) {
        return new Response(JSON.stringify({ status: 0, msg: "Insufficient merchant balance" }), {
          status: 200,
          headers: { "Content-Type": "application/json" }
        });
      }
      return origFetch(url, init);
    };
    const rFail = await origFetch(`${prodBaseUrl}/api/v1/payments/refund`, {
      method: "POST",
      headers: ownerAuth,
      body: JSON.stringify({ orderId: ord.id, amount: 10, type: "Partial", idempotencyKey: "ref-fail-1" })
    });
    assert.equal(rFail.status, 502);

    // COD order refund records Manual Refund Pending
    const codOrder = prodStore.createOrderTransactional({
      idempotencyKey: "refund-test-cod-1",
      customerName: "COD Buyer",
      customerPhone: "9876500002",
      customerEmail: "cod@test.in",
      address: TEST_ADDRESS,
      items: [{ productId: prod.id, sku: variant.sku, name: prod.name, variantLabel: variant.label, quantity: 1, unitPrice: variant.price, unitMrp: variant.mrp, imageKey: prod.imageKey }],
      originalShippingFare: 80,
      applyFirstSignInDiscount: false,
      paymentMethod: "COD",
      courierName: "Delhivery"
    }).order;
    const rCod = await origFetch(`${prodBaseUrl}/api/v1/payments/refund`, {
      method: "POST",
      headers: ownerAuth,
      body: JSON.stringify({ orderId: codOrder.id, amount: codOrder.amount, type: "Full", idempotencyKey: "ref-cod-1" })
    });
    assert.equal(rCod.status, 201);
    assert.equal((await rCod.json()).data.status, "Manual Refund Pending");

    // Stock restored once on Returned status (even if updated twice)
    const afterOrdersStock = prodStore.getProductById(prod.id).variants.find((v) => v.sku === variant.sku).stock;
    assert.equal(afterOrdersStock, startStock - 2);
    await origFetch(`${prodBaseUrl}/api/v1/orders/${encodeURIComponent(ord.id)}/status`, {
      method: "PUT",
      headers: ownerAuth,
      body: JSON.stringify({ status: "Returned" })
    });
    const afterFirstReturn = prodStore.getProductById(prod.id).variants.find((v) => v.sku === variant.sku).stock;
    assert.equal(afterFirstReturn, startStock - 1);
    await origFetch(`${prodBaseUrl}/api/v1/orders/${encodeURIComponent(ord.id)}/status`, {
      method: "PUT",
      headers: ownerAuth,
      body: JSON.stringify({ status: "Returned" })
    });
    const afterSecondReturn = prodStore.getProductById(prod.id).variants.find((v) => v.sku === variant.sku).stock;
    assert.equal(afterSecondReturn, startStock - 1, "stock must never be double-restored");
  } finally {
    globalThis.fetch = origFetch;
    if (prevKey === undefined) delete process.env.PAYU_MERCHANT_KEY;
    else process.env.PAYU_MERCHANT_KEY = prevKey;
    if (prevSalt === undefined) delete process.env.PAYU_MERCHANT_SALT;
    else process.env.PAYU_MERCHANT_SALT = prevSalt;
    if (prevMode === undefined) delete process.env.PAYU_MODE;
    else process.env.PAYU_MODE = prevMode;
  }
});

test("7. POST /orders enforces COD zone availability and codMaxOrderValue server-side", async () => {
  const prod = prodStore.getProducts().find((p) => p.variants?.length > 0 && p.variants[0].stock >= 2);
  const variant = prod.variants[0];

  // Remote PIN 781001 disallows COD
  const remoteRes = await fetch(`${prodBaseUrl}/api/v1/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customerName: "Remote Buyer",
      customerPhone: "9876500010",
      customerEmail: "remote@test.in",
      address: { ...TEST_ADDRESS, pincode: "781001", city: "Guwahati", state: "Assam", stateCode: "AS" },
      items: [{ productId: prod.id, sku: variant.sku, name: prod.name, quantity: 1 }],
      paymentMethod: "COD"
    })
  });
  assert.equal(remoteRes.status, 400, "COD must be rejected for remote zone");

  // Order above codMaxOrderValue rejected for COD
  const rules = prodStore.getKv("shipping_rules", {});
  const oldMax = rules.codMaxOrderValue;
  prodStore.setKv("shipping_rules", { ...rules, codMaxOrderValue: Math.max(1, variant.price - 10) });
  try {
    const capRes = await fetch(`${prodBaseUrl}/api/v1/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "High COD Buyer",
        customerPhone: "9876500011",
        customerEmail: "highcod@test.in",
        address: TEST_ADDRESS,
        items: [{ productId: prod.id, sku: variant.sku, name: prod.name, quantity: 1 }],
        paymentMethod: "COD"
      })
    });
    assert.equal(capRes.status, 400, "COD exceeding codMaxOrderValue must be rejected");
  } finally {
    prodStore.setKv("shipping_rules", { ...rules, codMaxOrderValue: oldMax });
  }
});

test("8. Consultation reschedule enforces blockedDates and slot maxCapacity", async () => {
  const slots = [{ id: "s1", timeLabel: "04:00 PM", maxCapacity: 1 }];
  prodStore.setKv("consultation_slots", slots);
  prodStore.setKv("blocked_dates", ["2027-03-01"]);

  const b1 = (await (await fetch(`${prodBaseUrl}/api/v1/consultations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ service: "Vastu", date: "2027-03-05", slotLabel: "04:00 PM", customerName: "A", customerPhone: "9000000001", customerEmail: "alice@test.in" })
  })).json()).data;

  const b2 = (await (await fetch(`${prodBaseUrl}/api/v1/consultations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ service: "Vastu", date: "2027-03-06", slotLabel: "04:00 PM", customerName: "B", customerPhone: "9000000002", customerEmail: "bob@test.in" })
  })).json()).data;

  // Reschedule b2 onto blocked date -> 409
  const blockedRes = await fetch(`${prodBaseUrl}/api/v1/consultations/${encodeURIComponent(b2.id)}/status`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${customerBToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ status: "Rescheduled", date: "2027-03-01", slotLabel: "04:00 PM" })
  });
  assert.equal(blockedRes.status, 409, "reschedule onto blocked date must fail");

  // Reschedule b2 onto already-full slot -> 409
  const fullRes = await fetch(`${prodBaseUrl}/api/v1/consultations/${encodeURIComponent(b2.id)}/status`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${customerBToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ status: "Rescheduled", date: "2027-03-05", slotLabel: "04:00 PM" })
  });
  assert.equal(fullRes.status, 409, "reschedule onto full slot must fail");

  // Staff reschedule onto full slot also blocked (409)
  const staffFullRes = await fetch(`${prodBaseUrl}/api/v1/consultations/${encodeURIComponent(b2.id)}/status`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${ownerToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ status: "Rescheduled", date: "2027-03-05", slotLabel: "04:00 PM" })
  });
  assert.equal(staffFullRes.status, 409, "staff reschedule onto full slot must fail");
  assert.ok(b1.id);
});

test("9. Fresh production DB with ALLOW_DEMO_SEED=false contains zero demo transactions and zero coupon redemptions", () => {
  const prevEnv = process.env.NODE_ENV;
  const prevSeed = process.env.ALLOW_DEMO_SEED;
  let fresh;
  try {
    process.env.NODE_ENV = "production";
    process.env.ALLOW_DEMO_SEED = "false";
    fresh = new StoreDatabase(":memory:");
    for (const table of ["orders", "customers", "payment_logs", "refunds", "pod_requests", "reviews"]) {
      const cnt = fresh.db.prepare(`SELECT COUNT(*) AS cnt FROM ${table}`).get().cnt;
      assert.equal(cnt, 0, `Fresh prod DB table ${table} should have 0 rows, got ${cnt}`);
    }
    const coupons = fresh.db.prepare("SELECT data_json FROM coupons").all().map((r) => JSON.parse(r.data_json));
    assert.ok(coupons.every((c) => Number(c.redemptions || 0) === 0), "All coupon redemption counts must be 0");
  } finally {
    fresh?.db?.close();
    process.env.NODE_ENV = prevEnv;
    if (prevSeed === undefined) delete process.env.ALLOW_DEMO_SEED;
    else process.env.ALLOW_DEMO_SEED = prevSeed;
  }
});
