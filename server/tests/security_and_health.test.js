import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test, { after, before } from "node:test";
import { createApp } from "../../server.js";
import { createRateLimiter } from "../utils/rateLimit.js";
import { isSafePublicHttpUrl } from "../utils/urlGuard.js";
let tmpDir;
let store;
let server;
let origin;
let baseUrl;
let adminToken;
before(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "als-sec-test-"));
  const created = await createApp({
    dbPath: path.join(tmpDir, "sec.db"),
    attachVite: false,
    syncHostinger: false
  });
  store = created.store;
  await new Promise((resolve) => {
    server = created.app.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      if (addr && typeof addr === "object") {
        origin = `http://127.0.0.1:${addr.port}`;
        baseUrl = `${origin}/api/v1`;
      }
      resolve();
    });
  });
  const bootRes = await fetch(`${baseUrl}/auth/admin/bootstrap`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "sec-owner@astrologicalsolutions.in",
      passcode: "SecurePass#2026",
      role: "Owner"
    })
  });
  const bootJson = await bootRes.json();
  assert.equal(bootJson.success, true);
  adminToken = bootJson.data.token;
});
after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(() => resolve()));
  }
  store?.db?.close();
  if (tmpDir) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
test("Health and Readiness endpoints report healthy SQLite DB, migration version, and writable uploads", async () => {
  const healthRes = await fetch(`${baseUrl}/health`);
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.success, true);
  assert.equal(health.status, "ok");
  assert.equal(health.schemaVersion, "2026.12.21-001");
  const readyRes = await fetch(`${baseUrl}/ready`);
  assert.equal(readyRes.status, 200);
  const ready = await readyRes.json();
  assert.equal(ready.ready, true);
  assert.equal(ready.checks.database, true);
  assert.equal(ready.checks.uploadsWritable, true);
  assert.ok(ready.checks.tableCount >= 22);
  const integrity = store.db.prepare("PRAGMA integrity_check").get();
  assert.equal(integrity.integrity_check, "ok");
});
test("HTTP security headers are present and X-Powered-By & X-Frame-Options are omitted", async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.equal(res.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  assert.ok(res.headers.get("permissions-policy"));
  assert.equal(res.headers.get("x-powered-by"), null);
  assert.equal(res.headers.get("x-frame-options"), null);
});
test("Admin 2FA locks out challenge after 5 failed attempts (429)", async () => {
  const loginRes = await fetch(`${baseUrl}/auth/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "sec-owner@astrologicalsolutions.in",
      password: "SecurePass#2026"
    })
  });
  assert.equal(loginRes.status, 200);
  const loginJson = await loginRes.json();
  const challengeId = loginJson.data.challengeId;
  for (let i = 0; i < 5; i++) {
    const badRes = await fetch(`${baseUrl}/auth/admin/verify-2fa`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ challengeId, code: "000000" })
    });
    assert.equal(badRes.status, 401);
  }
  const lockedRes = await fetch(`${baseUrl}/auth/admin/verify-2fa`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ challengeId, code: "000000" })
  });
  assert.equal(lockedRes.status, 429);
});
test("POST /kundali/pdf validates required payload and streams valid binary PDF", async () => {
  const badRes = await fetch(`${baseUrl}/kundali/pdf`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Incomplete" })
  });
  assert.equal(badRes.status, 400);
  const okRes = await fetch(`${baseUrl}/kundali/pdf`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Seeker",
      gender: "Female",
      dob: "1995-05-10",
      tob: "06:15",
      place: "New Delhi",
      lat: 28.6139,
      lon: 77.209,
      ayanamsa: 23.79,
      lagnaIndex: 1,
      lagnaName: "Vrishabha (Taurus)",
      lagnaDeg: 14.2,
      moonName: "Kanya (Virgo)",
      sunName: "Mesha (Aries)",
      nakshatra: "Hasta",
      pada: 1,
      mulank: 1,
      bhagyank: 4,
      planets: [
        { code: "Su", name: "Surya (Sun)", rashi: "Mesha (Aries)", degreeInRashi: 25.4, house: 12, nakshatra: "Bharani", pada: 4 },
        { code: "Mo", name: "Chandra (Moon)", rashi: "Kanya (Virgo)", degreeInRashi: 12.1, house: 5, nakshatra: "Hasta", pada: 1 }
      ]
    })
  });
  assert.equal(okRes.status, 200);
  assert.match(okRes.headers.get("content-type") || "", /application\/pdf/);
  const buf = Buffer.from(await okRes.arrayBuffer());
  assert.equal(buf.subarray(0, 5).toString("utf8"), "%PDF-");
  assert.ok(buf.byteLength > 1e3);
});
test("Media upload requires staff auth and rejects spoofed magic bytes", async () => {
  const unauth = await fetch(`${baseUrl}/media/upload`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename: "x.png", dataUrl: "data:image/png;base64,aGVsbG8=" })
  });
  assert.equal(unauth.status, 401);
  const spoofed = await fetch(`${baseUrl}/media/upload`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({ filename: "fake.png", dataUrl: "data:image/png;base64,aGVsbG8=" })
  });
  assert.equal(spoofed.status, 400);
});
test("Payment initiate endpoints report honest unconfigured state without keys", async () => {
  const payu = await fetch(`${baseUrl}/payments/payu/initiate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId: "NOPE", amount: 1 })
  });
  assert.equal(payu.status, 200);
  const payuJson = await payu.json();
  assert.equal(payuJson.configured, false);
});
test("isSafePublicHttpUrl rejects loopback, private, metadata, and non-HTTP schemes", () => {
  assert.equal(isSafePublicHttpUrl("https://api.example.com/v1/generate"), true);
  assert.equal(isSafePublicHttpUrl("http://localhost:3000/secret"), false);
  assert.equal(isSafePublicHttpUrl("http://127.0.0.1/admin"), false);
  assert.equal(isSafePublicHttpUrl("http://169.254.169.254/latest/meta-data/"), false);
  assert.equal(isSafePublicHttpUrl("http://192.168.1.10/router"), false);
  assert.equal(isSafePublicHttpUrl("http://10.0.0.5/internal"), false);
  assert.equal(isSafePublicHttpUrl("javascript:alert(1)"), false);
  assert.equal(isSafePublicHttpUrl("data:text/html,<h1>x</h1>"), false);
});
test("createRateLimiter enforces max threshold and sets Retry-After header", () => {
  const limiter = createRateLimiter({ windowMs: 6e4, max: 2, keyPrefix: "unit" });
  let status = 200;
  let nextCount = 0;
  const headers = {};
  const fakeReq = { ip: "10.1.2.3" };
  const fakeRes = {
    setHeader(k, v) {
      headers[k] = v;
    },
    status(code) {
      status = code;
      return {
        json() {
          return void 0;
        }
      };
    }
  };
  limiter(fakeReq, fakeRes, () => {
    nextCount += 1;
  });
  limiter(fakeReq, fakeRes, () => {
    nextCount += 1;
  });
  limiter(fakeReq, fakeRes, () => {
    nextCount += 1;
  });
  assert.equal(nextCount, 2);
  assert.equal(status, 429);
  assert.ok(Number(headers["Retry-After"]) >= 1);
});
test("Uploads proxy rejects path traversal attempts", async () => {
  const res = await fetch(`${origin}/uploads/..%2fpackage.json`);
  assert.ok(res.status === 400 || res.status === 403 || res.status === 404);
});
test("Public /coupons hides inactive coupons and /products/:id hides draft products", async () => {
  const saveCoupon = await fetch(`${baseUrl}/coupons`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      code: "HIDDEN_INTERNAL",
      description: "Internal only",
      type: "percentage",
      discountPercent: 50,
      minOrderValue: 100,
      usageLimit: 10,
      expiresAt: "2099-12-31",
      redemptions: 0,
      active: false
    })
  });
  assert.equal(saveCoupon.status, 201);
  const pubCoupons = await fetch(`${baseUrl}/coupons`);
  const pubCouponsJson = await pubCoupons.json();
  assert.equal(pubCouponsJson.data.some((c) => c.code === "HIDDEN_INTERNAL"), false);
  const draftProd = store.upsertProduct({
    ...store.getProducts()[0],
    id: "prod-draft-sec-test",
    sku: "ALS-DRAFT-SEC",
    name: "Hidden Draft Item",
    publishStatus: "draft",
    isDemo: false
  });
  const pubProd = await fetch(`${baseUrl}/products/${encodeURIComponent(draftProd.id)}`);
  assert.equal(pubProd.status, 404);
  const staffProd = await fetch(`${baseUrl}/products/${encodeURIComponent(draftProd.id)}`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(staffProd.status, 200);
});
test("Production mode blocks devOtp, dev2faCode, and unverified Google sign-in", async () => {
  const prevEnv = process.env.NODE_ENV;
  const prevJwt = process.env.JWT_SECRET;
  process.env.NODE_ENV = "production";
  process.env.JWT_SECRET = "TestProdJwtSecret_AtLeast32CharsLong_2026!";
  try {
    const otpRes = await fetch(`${baseUrl}/auth/otp/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: "+91 99999 88888" })
    });
    assert.equal(otpRes.status, 503);
    const otpJson = await otpRes.json();
    assert.equal(otpJson.data?.devOtp, void 0);
    const googleRes = await fetch(`${baseUrl}/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "spoof@example.com", name: "Spoofer" })
    });
    assert.ok([400, 401, 503].includes(googleRes.status));
    const forgedGoogleRes = await fetch(`${baseUrl}/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: "forged.jwt.token", email: "spoof@example.com", name: "Spoofer" })
    });
    assert.ok([401, 503].includes(forgedGoogleRes.status));
    const admRes = await fetch(`${baseUrl}/auth/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "sec-owner@astrologicalsolutions.in", password: "SecurePass#2026" })
    });
    assert.equal(admRes.status, 503);
    const admJson = await admRes.json();
    assert.equal(admJson.data?.dev2faCode, void 0);
  } finally {
    process.env.NODE_ENV = prevEnv;
    if (prevJwt === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = prevJwt;
  }
});
test("POST /api/v1/gemini-chat rejects empty or invalid message arrays", async () => {
  const bad = await fetch(`${baseUrl}/gemini-chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: [] })
  });
  assert.equal(bad.status, 400);
});
test("GA4 telemetry records allowed events, rejects unsafe event names/G-IDs, and merges into admin analytics", async () => {
  const badEvt = await fetch(`${baseUrl}/analytics/event`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ eventName: "arbitrary_untrusted_event", pagePath: "/shop" })
  });
  assert.equal(badEvt.status, 400);
  const okEvt = await fetch(`${baseUrl}/analytics/event`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ eventName: "page_view", pagePath: "/shop", sessionId: "sess-test-1234", value: 0 })
  });
  assert.equal(okEvt.status, 202);
  const badSettings = await fetch(`${baseUrl}/settings`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ studioSettings: { ga4MeasurementId: "<script>alert(1)<\/script>" } })
  });
  assert.equal(badSettings.status, 400);
  const analyticsRes = await fetch(`${baseUrl}/admin/analytics?range=30d`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(analyticsRes.status, 200);
  const analyticsJson = await analyticsRes.json();
  assert.ok(analyticsJson.data.ga4);
  assert.ok(analyticsJson.data.ga4.pageViews >= 1);
});
