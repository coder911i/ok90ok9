import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test, { after, before } from "node:test";
import express from "express";
import { StoreDatabase } from "../db.js";
import { createApiV1Router } from "../routes/apiV1.js";
import { TURSO_SYNC_TABLES } from "../services/tursoSync.js";
import { getJwtSigningSecret, signToken } from "../utils/auth.js";
import { roundShiprocketFareUpTo10 } from "../utils/shipping.js";
import { buildWorkbookXlsxBytes, neutralizeSpreadsheetCell, parseProductSpreadsheetBuffer } from "../../src/utils/excel.js";
let tmpDir;
let store;
let server;
let baseUrl;
let adminToken;
const TEST_ADDRESS = {
  id: "addr-prd-1",
  label: "Home",
  recipientName: "Raghav Sharma",
  phone: "9876543210",
  street: "14 Civil Lines",
  city: "Muzaffarnagar",
  state: "Uttar Pradesh",
  stateCode: "09",
  pincode: "251001",
  country: "India",
  isDefault: true
};
before(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "als-prd-audit-"));
  store = new StoreDatabase(path.join(tmpDir, "audit.db"));
  const app = express();
  app.use(express.json({ limit: "2mb" }));
  app.use("/api/v1", createApiV1Router(store));
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      if (addr && typeof addr === "object") {
        baseUrl = `http://127.0.0.1:${addr.port}/api/v1`;
      }
      resolve();
    });
  });
  const bootRes = await fetch(`${baseUrl}/auth/admin/bootstrap`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "owner-prd@astrologicalsolutions.in",
      passcode: "AuditPass#2026",
      role: "Owner"
    })
  });
  const bootData = await bootRes.json();
  assert.equal(bootData.success, true);
  adminToken = bootData.data.token;
});
after(async () => {
  await new Promise((resolve) => server.close(() => resolve()));
  store.db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});
test("1. Authoritative server pricing ignores tampered unitPrice=1 and rejects negative/fractional qty", async () => {
  const products = store.getProducts();
  const target = products.find((p) => p.id === "prod-5mukhi");
  const variant = target.variants[0];
  const badQtyRes = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customerName: "Tamper Check",
      customerPhone: "9876500011",
      customerEmail: "tamper@example.com",
      address: TEST_ADDRESS,
      items: [
        {
          productId: target.id,
          sku: variant.sku,
          name: target.name,
          variantLabel: variant.label,
          quantity: -2,
          unitPrice: 1,
          unitMrp: 1,
          imageKey: target.imageKey
        }
      ],
      paymentMethod: "COD"
    })
  });
  assert.equal(badQtyRes.status, 400);
  const tamperedPriceRes = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      idempotencyKey: "idem-price-check-001",
      customerName: "Tamper Check",
      customerPhone: "9876500011",
      customerEmail: "tamper@example.com",
      address: TEST_ADDRESS,
      items: [
        {
          productId: target.id,
          sku: variant.sku,
          name: target.name,
          variantLabel: variant.label,
          quantity: 1,
          unitPrice: 1,
          unitMrp: 1,
          customSizeCharge: 0,
          imageKey: target.imageKey
        }
      ],
      paymentMethod: "COD"
    })
  });
  assert.equal(tamperedPriceRes.status, 201);
  const body = await tamperedPriceRes.json();
  assert.equal(body.data.items[0].unitPrice, variant.price);
  assert.equal(body.data.subtotal, variant.price);
});
test("2. Duplicate idempotencyKey returns existing order without double stock deduction & overselling is blocked", async () => {
  const products = store.getProducts();
  const target = products.find((p) => p.id === "prod-1mukhi");
  const variant = target.variants[0];
  const initialStock = variant.stock;
  const payload = {
    idempotencyKey: "idem-duplicate-check-999",
    customerName: "Raghav Sharma",
    customerPhone: "9876543210",
    customerEmail: "raghav@example.com",
    address: TEST_ADDRESS,
    items: [
      {
        productId: target.id,
        sku: variant.sku,
        name: target.name,
        variantLabel: variant.label,
        quantity: 1,
        unitPrice: variant.price,
        unitMrp: variant.mrp,
        imageKey: target.imageKey
      }
    ],
    paymentMethod: "UPI"
  };
  const first = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  assert.equal(first.status, 201);
  const firstJson = await first.json();
  assert.equal(firstJson.duplicate, false);
  const second = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  assert.equal(second.status, 200);
  const secondJson = await second.json();
  assert.equal(secondJson.duplicate, true);
  assert.equal(secondJson.data.id, firstJson.data.id);
  const afterProduct = store.getProductById(target.id);
  const afterVariant = afterProduct.variants.find((v) => v.sku === variant.sku);
  assert.equal(afterVariant.stock, initialStock - 1);
  const overRes = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload,
      idempotencyKey: "idem-oversell-check",
      items: [{ ...payload.items[0], quantity: initialStock + 5 }]
    })
  });
  assert.equal(overRes.status, 400);
});
test("3. Spoofed applyFirstSignInDiscount=true without Google OAuth JWT gives 0 first-sign-in discount", async () => {
  const target = store.getProducts().find((p) => p.id === "prod-5mukhi");
  const variant = target.variants[1];
  const otpToken = signToken(
    {
      sub: "cust-otp-1",
      name: "OTP User",
      role: "CUSTOMER",
      email: "otpuser@example.com",
      phone: "9876501122",
      authProvider: "Mobile OTP"
    },
    getJwtSigningSecret(store)
  );
  const res = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${otpToken}`
    },
    body: JSON.stringify({
      idempotencyKey: "idem-spoof-google-disc",
      customerName: "OTP User",
      customerPhone: "9876501122",
      customerEmail: "otpuser@example.com",
      address: TEST_ADDRESS,
      items: [
        {
          productId: target.id,
          sku: variant.sku,
          name: target.name,
          variantLabel: variant.label,
          quantity: 1,
          unitPrice: variant.price,
          unitMrp: variant.mrp,
          imageKey: target.imageKey
        }
      ],
      applyFirstSignInDiscount: true,
      paymentMethod: "UPI"
    })
  });
  assert.equal(res.status, 201);
  const body = await res.json();
  assert.equal(body.data.firstSignInDiscount, 0);
});
test("4. Customer /cancel blocked after Shipped (409) & customer /return blocked before Delivered (409)", async () => {
  const target = store.getProducts().find((p) => p.id === "prod-5mukhi");
  const variant = target.variants[1];
  const custToken = signToken(
    {
      sub: "cust-policy-1",
      name: "Policy Buyer",
      role: "CUSTOMER",
      email: "policy@example.com",
      phone: "9876512345",
      authProvider: "Google OAuth"
    },
    getJwtSigningSecret(store)
  );
  const createRes = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${custToken}`
    },
    body: JSON.stringify({
      idempotencyKey: "idem-policy-check",
      customerName: "Policy Buyer",
      customerPhone: "9876512345",
      customerEmail: "policy@example.com",
      address: TEST_ADDRESS,
      items: [
        {
          productId: target.id,
          sku: variant.sku,
          name: target.name,
          variantLabel: variant.label,
          quantity: 1,
          unitPrice: variant.price,
          unitMrp: variant.mrp,
          imageKey: target.imageKey
        }
      ],
      applyFirstSignInDiscount: true,
      paymentMethod: "UPI"
    })
  });
  assert.equal(createRes.status, 201);
  const createdJson = await createRes.json();
  assert.ok(createdJson.data.firstSignInDiscount > 0, "Google OAuth customer receives 5% discount");
  const orderId = createdJson.data.id;
  const earlyReturn = await fetch(`${baseUrl}/orders/${encodeURIComponent(orderId)}/return`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${custToken}` },
    body: JSON.stringify({ type: "Return", reason: "Changed mind" })
  });
  assert.equal(earlyReturn.status, 409);
  const shipRes = await fetch(`${baseUrl}/orders/${encodeURIComponent(orderId)}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ status: "Shipped" })
  });
  assert.equal(shipRes.status, 200);
  const lateCancel = await fetch(`${baseUrl}/orders/${encodeURIComponent(orderId)}/cancel`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${custToken}` },
    body: JSON.stringify({ reason: "Late cancel" })
  });
  assert.equal(lateCancel.status, 409);
});
test("5. Atomic payment webhook reconciliation restores stock on failure and deducts/confirms on paid retry", () => {
  const prod = store.getProducts().find((p) => p.id === "prod-5mukhi");
  const variant = prod.variants[0];
  const baseStock = variant.stock;
  const prevNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  let orderId = "";
  try {
    const created = store.createOrderTransactional({
      idempotencyKey: "idem-reconcile-test",
      customerName: "Webhook Buyer",
      customerPhone: "9876540001",
      customerEmail: "webhook@example.com",
      address: TEST_ADDRESS,
      items: [
        {
          lineId: "line-reconcile-1",
          productId: prod.id,
          sku: variant.sku,
          variantLabel: variant.label,
          quantity: 1,
          unitPrice: variant.price,
          unitMrp: variant.mrp,
          energizeRequested: false,
          imageKey: prod.imageKey
        }
      ],
      originalShippingFare: 80,
      applyFirstSignInDiscount: false,
      paymentMethod: "UPI",
      courierName: "Delhivery"
    });
    orderId = created.order.id;
    assert.equal(created.order.paymentStatus, "Pending Payment");
  } finally {
    process.env.NODE_ENV = prevNodeEnv;
  }
  const afterHold = store.getProductById(prod.id).variants.find((v) => v.sku === variant.sku).stock;
  assert.equal(afterHold, baseStock - 1);
  const failedOrder = store.reconcileOrderPaymentTransactional(orderId, false, "PAYU-FAIL-001", "PayU");
  assert.equal(failedOrder?.paymentStatus, "Failed");
  const afterFailStock = store.getProductById(prod.id).variants.find((v) => v.sku === variant.sku).stock;
  assert.equal(afterFailStock, baseStock);
  const paidOrder = store.reconcileOrderPaymentTransactional(orderId, true, "PAYU-PAID-002", "PayU");
  assert.equal(paidOrder?.paymentStatus, "Paid");
  assert.equal(paidOrder?.status, "Order Confirmed");
  const afterPaidStock = store.getProductById(prod.id).variants.find((v) => v.sku === variant.sku).stock;
  assert.equal(afterPaidStock, baseStock - 1);
});
test("6. Admin passcode login rejects mismatched email even when ADMIN_PASSCODE env matches", async () => {
  const prevPass = process.env.ADMIN_PASSCODE;
  const prevEmail = process.env.ADMIN_EMAIL;
  process.env.ADMIN_PASSCODE = "StrongOwner#2026";
  process.env.ADMIN_EMAIL = "official@astrologicalsolutions.in";
  try {
    const wrongEmailRes = await fetch(`${baseUrl}/auth/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "attacker@example.com",
        password: "StrongOwner#2026"
      })
    });
    assert.equal(wrongEmailRes.status, 401);
    const validEmailRes = await fetch(`${baseUrl}/auth/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "official@astrologicalsolutions.in",
        password: "StrongOwner#2026"
      })
    });
    assert.equal(validEmailRes.status, 200);
  } finally {
    process.env.ADMIN_PASSCODE = prevPass;
    process.env.ADMIN_EMAIL = prevEmail;
  }
});
test("7. Consultations enforce blocked dates, per-slot maxCapacity & customer self-service reschedule/feedback", async () => {
  store.setKv("blocked_dates", ["2026-12-31"]);
  store.setKv("consultation_slots", [{ id: "slot-1", timeLabel: "10:00 AM", maxCapacity: 1 }]);
  const blockedRes = await fetch(`${baseUrl}/consultations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service: "Astrology",
      date: "2026-12-31",
      slotLabel: "10:00 AM",
      mode: "Video Call",
      customerName: "Aarav",
      customerPhone: "9811112233",
      customerEmail: "aarav@example.com",
      birthDate: "1994-05-12",
      birthTime: "08:30",
      birthPlace: "Delhi"
    })
  });
  assert.equal(blockedRes.status, 409);
  const okRes = await fetch(`${baseUrl}/consultations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service: "Astrology",
      date: "2027-01-15",
      slotLabel: "10:00 AM",
      mode: "Video Call",
      customerName: "Aarav",
      customerPhone: "9811112233",
      customerEmail: "aarav@example.com",
      birthDate: "1994-05-12",
      birthTime: "08:30",
      birthPlace: "Delhi"
    })
  });
  assert.equal(okRes.status, 201);
  const booked = await okRes.json();
  const fullSlotRes = await fetch(`${baseUrl}/consultations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service: "Numerology",
      date: "2027-01-15",
      slotLabel: "10:00 AM",
      mode: "Voice Call",
      customerName: "Second Caller",
      customerPhone: "9822223344",
      customerEmail: "second@example.com"
    })
  });
  assert.equal(fullSlotRes.status, 409);
  const custToken = signToken(
    {
      sub: "cust-con-1",
      name: "Aarav",
      role: "CUSTOMER",
      email: "aarav@example.com",
      phone: "9811112233",
      authProvider: "Google OAuth"
    },
    getJwtSigningSecret(store)
  );
  const selfReschedule = await fetch(`${baseUrl}/consultations/${encodeURIComponent(booked.data.id)}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${custToken}` },
    body: JSON.stringify({
      status: "Rescheduled",
      date: "2027-01-16",
      feedbackRating: 5,
      feedbackComment: "Clear reading"
    })
  });
  assert.equal(selfReschedule.status, 200);
  const updatedJson = await selfReschedule.json();
  assert.equal(updatedJson.data.status, "Rescheduled");
  assert.equal(updatedJson.data.date, "2027-01-16");
  assert.equal(updatedJson.data.feedbackRating, 5);
});
test("8. Public POST /newsletter/unsubscribe transitions Active subscriber to Unsubscribed", async () => {
  const subRes = await fetch(`${baseUrl}/newsletter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "reader@example.com", topics: ["Offers"], consentAccepted: true })
  });
  assert.equal(subRes.status, 201);
  const unsubRes = await fetch(`${baseUrl}/newsletter/unsubscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "reader@example.com" })
  });
  assert.equal(unsubRes.status, 200);
  const unsubJson = await unsubRes.json();
  assert.equal(unsubJson.data.status, "Unsubscribed");
});
test("9. TURSO_SYNC_TABLES includes analytics_events alongside core store tables", () => {
  assert.ok(TURSO_SYNC_TABLES.includes("analytics_events"));
  assert.ok(TURSO_SYNC_TABLES.includes("payment_logs"));
});
test("10. Zero-dependency OOXML workbook round-trip (.xlsx + .csv) neutralizes formulas", async () => {
  const bytes = buildWorkbookXlsxBytes([
    {
      name: "Products",
      rows: [
        {
          SKU: "ALS-TEST-01",
          Name: "=CMD|calc!A0 5 Mukhi Rudraksh",
          Category: "Rudraksh",
          Price: 2100,
          MRP: 2800,
          Stock: 12
        }
      ]
    }
  ]);
  const parsedXlsx = await parseProductSpreadsheetBuffer("products.xlsx", bytes.buffer);
  assert.equal(parsedXlsx.errors.length, 0);
  assert.equal(parsedXlsx.rows.length, 1);
  assert.equal(parsedXlsx.rows[0].sku, "ALS-TEST-01");
  assert.ok(parsedXlsx.rows[0].name.startsWith("'="), "Leading formula neutralized with single quote");
  assert.equal(parsedXlsx.rows[0].price, 2100);
  const csvData = new TextEncoder().encode("SKU,Name,Category,Price,MRP,Stock\nALS-CSV-1,8mm Bracelet,Bracelets,1500,2000,7\n");
  const parsedCsv = await parseProductSpreadsheetBuffer("products.csv", csvData.buffer);
  assert.equal(parsedCsv.errors.length, 0);
  assert.equal(parsedCsv.rows.length, 1);
  assert.equal(parsedCsv.rows[0].stock, 7);
});
test("11. Complete PRD acceptance flow: 5 Mukhi 8mm, UP vs DL GST split, ₹10 rounding, PayU hash integrity, cancel stock restore & CSV guard", async () => {
  assert.equal(roundShiprocketFareUpTo10(75), 80);
  assert.equal(roundShiprocketFareUpTo10(92), 100);
  assert.equal(roundShiprocketFareUpTo10(101), 110);
  assert.equal(roundShiprocketFareUpTo10(120), 120);
  assert.equal(neutralizeSpreadsheetCell("=SUM(A1:A2)"), "'=SUM(A1:A2)");
  assert.equal(neutralizeSpreadsheetCell("+cmd|calc"), "'+cmd|calc");
  assert.equal(neutralizeSpreadsheetCell(" -2+3"), "' -2+3");
  assert.equal(neutralizeSpreadsheetCell("@HYPERLINK"), "'@HYPERLINK");
  assert.equal(neutralizeSpreadsheetCell("Nepal 5 Mukhi"), "Nepal 5 Mukhi");
  const prod = store.getProductById("prod-5mukhi");
  assert.ok(prod, "prod-5mukhi seeded");
  const variant8mm = prod.variants.find((v) => v.sku === "ALS-RUD-05-8MM");
  assert.ok(variant8mm, "ALS-RUD-05-8MM variant exists");
  const stockBefore = variant8mm.stock;
  const idemKey = `e2e-up-${Date.now()}`;
  const upRes = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      idempotencyKey: idemKey,
      customerName: "Ananya Verma",
      customerPhone: "9876500112",
      customerEmail: "ananya@example.in",
      address: {
        ...TEST_ADDRESS,
        stateCode: "UP",
        state: "Uttar Pradesh",
        pincode: "251001"
      },
      items: [
        {
          productId: prod.id,
          variantId: variant8mm.id,
          sku: variant8mm.sku,
          name: prod.name,
          variantLabel: variant8mm.label,
          beadSizeMm: 8,
          mukhi: 5,
          quantity: 2,
          unitPrice: variant8mm.price,
          unitMrp: variant8mm.mrp,
          imageKey: prod.imageKey
        }
      ],
      paymentMethod: "UPI"
    })
  });
  assert.equal(upRes.status, 201);
  const upJson = await upRes.json();
  assert.ok(upJson.data.cgstAmount > 0, "UP 2-letter code applies CGST");
  assert.ok(upJson.data.sgstAmount > 0, "UP 2-letter code applies SGST");
  assert.equal(upJson.data.igstAmount, 0, "UP intra-state sets IGST to 0");
  assert.equal(upJson.data.cgstAmount + upJson.data.sgstAmount, upJson.data.gstAmount);
  assert.equal(upJson.data.items[0]?.sku, "ALS-RUD-05-8MM");
  assert.equal(upJson.data.items[0]?.quantity, 2);
  const stockAfterOrder = store.getProductById("prod-5mukhi").variants.find((v) => v.sku === "ALS-RUD-05-8MM").stock;
  assert.equal(stockAfterOrder, stockBefore - 2);
  const prevKey = process.env.PAYU_MERCHANT_KEY;
  const prevSalt = process.env.PAYU_MERCHANT_SALT;
  const prevMode = process.env.PAYU_MODE;
  process.env.PAYU_MERCHANT_KEY = "gtKFFx";
  process.env.PAYU_MERCHANT_SALT = "eCwWELxi";
  process.env.PAYU_MODE = "test";
  try {
    const initRes = await fetch(`${baseUrl}/payments/payu/initiate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-order-key": idemKey
      },
      body: JSON.stringify({
        orderId: upJson.data.id,
        amount: 1,
        // Attempt client-side tamper
        productinfo: "Nepal 5 Mukhi",
        firstname: "Ananya Verma",
        email: "ananya@example.in",
        phone: "9876500112"
      })
    });
    assert.equal(initRes.status, 200);
    const initJson = await initRes.json();
    assert.equal(initJson.configured, true);
    assert.equal(initJson.params.amount, Number(upJson.data.amount).toFixed(2), "Authoritative order total overrides tampered amount");
    const expectedSeq = `gtKFFx|${upJson.data.id}|${initJson.params.amount}|${initJson.params.productinfo}|${initJson.params.firstname}|${initJson.params.email}|||||||||||eCwWELxi`;
    const expectedHash = crypto.createHash("sha512").update(expectedSeq).digest("hex");
    assert.equal(initJson.params.hash, expectedHash);
  } finally {
    process.env.PAYU_MERCHANT_KEY = prevKey;
    process.env.PAYU_MERCHANT_SALT = prevSalt;
    process.env.PAYU_MODE = prevMode;
  }
  const cancelRes = await fetch(`${baseUrl}/orders/${encodeURIComponent(upJson.data.id)}/cancel`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-order-key": idemKey
    },
    body: JSON.stringify({ reason: "Acceptance test cleanup" })
  });
  assert.equal(cancelRes.status, 200);
  const stockAfterCancel = store.getProductById("prod-5mukhi").variants.find((v) => v.sku === "ALS-RUD-05-8MM").stock;
  assert.equal(stockAfterCancel, stockBefore);
  const dlRes = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      idempotencyKey: `e2e-dl-${Date.now()}`,
      customerName: "Kabir Mehta",
      customerPhone: "9811100223",
      customerEmail: "kabir@example.in",
      address: {
        ...TEST_ADDRESS,
        stateCode: "DL",
        state: "Delhi",
        city: "New Delhi",
        pincode: "110001"
      },
      items: [
        {
          productId: prod.id,
          variantId: variant8mm.id,
          sku: variant8mm.sku,
          name: prod.name,
          variantLabel: variant8mm.label,
          quantity: 1,
          unitPrice: variant8mm.price,
          unitMrp: variant8mm.mrp,
          imageKey: prod.imageKey
        }
      ],
      paymentMethod: "COD"
    })
  });
  assert.equal(dlRes.status, 201);
  const dlJson = await dlRes.json();
  assert.equal(dlJson.data.cgstAmount, 0);
  assert.equal(dlJson.data.sgstAmount, 0);
  assert.ok(dlJson.data.igstAmount > 0, "Delhi inter-state order applies IGST");
});
