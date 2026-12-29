import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import express from 'express';
import { StoreDatabase } from '../db.ts';
import { createApiV1Router } from '../routes/apiV1.ts';
import { buildOrderInvoicePdf } from '../utils/invoicePdf.ts';
import { evaluateCoupon } from '../utils/pricing.ts';
import { roundShiprocketFareUpTo10 } from '../utils/shipping.ts';
import { INITIAL_COUPONS, INITIAL_ORDERS, INITIAL_PRODUCTS, INITIAL_SETTINGS } from '../../src/data/seedData.ts';

let tmpDir: string;
let store: StoreDatabase;
let server: ReturnType<express.Express['listen']>;
let baseUrl: string;
let adminToken: string;

before(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'als-test-'));
  store = new StoreDatabase(path.join(tmpDir, 'test.db'));

  const app = express();
  app.use(express.json({ limit: '2mb' }));
  app.use('/api/v1', createApiV1Router(store));

  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://127.0.0.1:${addr.port}/api/v1`;
      }
      resolve();
    });
  });

  // Bootstrap admin account & obtain bearer token for staff-protected test calls
  const bootRes = await fetch(`${baseUrl}/auth/admin/bootstrap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'owner-test@astrologicalsolutions.in',
      passcode: 'TestStudioPass#2026',
      role: 'Owner',
    }),
  });
  const bootJson = (await bootRes.json()) as { success: boolean; data?: { token: string } };
  assert.equal(bootJson.success, true);
  adminToken = bootJson.data!.token;
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
  store?.db?.close();
  if (tmpDir) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('roundShiprocketFareUpTo10 rounds every fare upward to nearest ₹10', () => {
  assert.equal(roundShiprocketFareUpTo10(0), 0);
  assert.equal(roundShiprocketFareUpTo10(-15), 0);
  assert.equal(roundShiprocketFareUpTo10(75), 80);
  assert.equal(roundShiprocketFareUpTo10(92), 100);
  assert.equal(roundShiprocketFareUpTo10(95), 100);
  assert.equal(roundShiprocketFareUpTo10(101), 110);
  assert.equal(roundShiprocketFareUpTo10(120), 120);
  assert.equal(roundShiprocketFareUpTo10(120.01), 130);
});

test('evaluateCoupon enforces percentage, fixed, free_shipping, expiry, minOrderValue, and first_order', () => {
  const sampleProduct = INITIAL_PRODUCTS[0];
  const cartItems = [
    {
      lineId: 'l1',
      productId: sampleProduct.id,
      sku: sampleProduct.sku,
      variantLabel: 'Standard',
      quantity: 1,
      unitPrice: 2500,
      unitMrp: 3000,
      energizeRequested: true,
      imageKey: sampleProduct.imageKey,
    },
  ];
  const coupons = [
    ...INITIAL_COUPONS,
    {
      code: 'FLAT400',
      description: 'Fixed ₹400 off',
      type: 'fixed' as const,
      discountPercent: 0,
      fixedAmount: 400,
      minOrderValue: 1000,
      usageLimit: 50,
      expiresAt: '2029-12-31',
      redemptions: 0,
      active: true,
    },
    {
      code: 'FREESHIP',
      description: 'Free shipping test',
      type: 'free_shipping' as const,
      discountPercent: 0,
      minOrderValue: 500,
      usageLimit: 50,
      expiresAt: '2029-12-31',
      redemptions: 0,
      active: true,
    },
    {
      code: 'EXPIRED10',
      description: 'Expired coupon',
      type: 'percentage' as const,
      discountPercent: 10,
      minOrderValue: 100,
      usageLimit: 50,
      expiresAt: '2020-01-01',
      redemptions: 0,
      active: true,
    },
    {
      code: 'WELCOME1ST',
      description: 'First order only',
      type: 'first_order' as const,
      discountPercent: 15,
      minOrderValue: 500,
      usageLimit: 50,
      expiresAt: '2029-12-31',
      redemptions: 0,
      active: true,
    },
  ];

  // Percentage coupon
  const pct = evaluateCoupon(coupons, 'COSMOS10', cartItems, INITIAL_PRODUCTS, 2500, true);
  assert.equal(pct.valid, true);
  assert.equal(pct.discount, 250);

  // Min order enforcement
  const belowMin = evaluateCoupon(coupons, 'COSMOS10', cartItems, INITIAL_PRODUCTS, 500, true);
  assert.equal(belowMin.valid, false);

  // Fixed coupon
  const fixed = evaluateCoupon(coupons, 'FLAT400', cartItems, INITIAL_PRODUCTS, 2500, false);
  assert.equal(fixed.valid, true);
  assert.equal(fixed.discount, 400);

  // Free shipping
  const freeShip = evaluateCoupon(coupons, 'FREESHIP', cartItems, INITIAL_PRODUCTS, 600, false);
  assert.equal(freeShip.valid, true);
  assert.equal(freeShip.freeShipping, true);

  // Expired
  const expired = evaluateCoupon(coupons, 'EXPIRED10', cartItems, INITIAL_PRODUCTS, 2500, true);
  assert.equal(expired.valid, false);

  // First order rule
  const firstFail = evaluateCoupon(coupons, 'WELCOME1ST', cartItems, INITIAL_PRODUCTS, 2500, false);
  assert.equal(firstFail.valid, false);
  const firstOk = evaluateCoupon(coupons, 'WELCOME1ST', cartItems, INITIAL_PRODUCTS, 2500, true);
  assert.equal(firstOk.valid, true);
  assert.equal(firstOk.discount, 375);
});

test('POST /orders enforces idempotencyKey and stock transitions across cancel & retry-payment', async () => {
  const targetProd = store.getProducts().find((p) => p.variants.length > 0 && p.variants[0].stock >= 4)!;
  const targetVar = targetProd.variants[0];
  const initialStock = targetVar.stock;
  const idemKey = `idem-${Date.now()}`;

  const orderBody = {
    idempotencyKey: idemKey,
    customerName: 'Aarav Sharma',
    customerPhone: '+91 98111 22334',
    customerEmail: 'aarav@example.com',
    address: {
      id: 'addr-t1',
      label: 'Home',
      street: '12 Civil Lines',
      city: 'Muzaffarnagar',
      state: 'Uttar Pradesh',
      stateCode: '09',
      pincode: '251001',
      isDefault: true,
    },
    items: [
      {
        lineId: `line-${targetProd.id}`,
        productId: targetProd.id,
        variantId: targetVar.id,
        sku: targetVar.sku,
        variantLabel: targetVar.label,
        quantity: 2,
        unitPrice: targetVar.price,
        unitMrp: targetVar.mrp,
        energizeRequested: true,
        imageKey: targetProd.imageKey,
      },
    ],
    paymentMethod: 'UPI',
  };

  // First creation deducts 2 units
  const firstResp = await fetch(`${baseUrl}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderBody),
  });
  assert.equal(firstResp.status, 201);
  const firstJson = (await firstResp.json()) as { success: boolean; duplicate?: boolean; data: { id: string } };
  assert.equal(firstJson.success, true);

  const afterFirst = store.getProductById(targetProd.id)!;
  assert.equal(afterFirst.variants.find((v) => v.id === targetVar.id)!.stock, initialStock - 2);

  // Duplicate retry returns same order ID and does NOT deduct stock again
  const dupResp = await fetch(`${baseUrl}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderBody),
  });
  assert.equal(dupResp.status, 200);
  const dupJson = (await dupResp.json()) as { success: boolean; duplicate?: boolean; data: { id: string } };
  assert.equal(dupJson.duplicate, true);
  assert.equal(dupJson.data.id, firstJson.data.id);

  const afterDup = store.getProductById(targetProd.id)!;
  assert.equal(afterDup.variants.find((v) => v.id === targetVar.id)!.stock, initialStock - 2);

  // Cancel without auth/order-key is blocked with 403
  const unauthCancel = await fetch(`${baseUrl}/orders/${encodeURIComponent(firstJson.data.id)}/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason: 'Unauthorized attempt' }),
  });
  assert.equal(unauthCancel.status, 403);

  // Cancel with matching x-order-key restores 2 units
  const cancelResp = await fetch(`${baseUrl}/orders/${encodeURIComponent(firstJson.data.id)}/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-order-key': idemKey },
    body: JSON.stringify({ reason: 'Changed mind' }),
  });
  assert.equal(cancelResp.status, 200);
  const afterCancel = store.getProductById(targetProd.id)!;
  assert.equal(afterCancel.variants.find((v) => v.id === targetVar.id)!.stock, initialStock);

  // Simulated failed payment does NOT deduct stock until retry-payment succeeds
  const failKey = `${idemKey}-fail`;
  const failResp = await fetch(`${baseUrl}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...orderBody,
      idempotencyKey: failKey,
      simulatePaymentFailure: true,
    }),
  });
  assert.equal(failResp.status, 201);
  const failJson = (await failResp.json()) as { data: { id: string; paymentStatus: string } };
  assert.equal(failJson.data.paymentStatus, 'Failed');
  assert.equal(store.getProductById(targetProd.id)!.variants.find((v) => v.id === targetVar.id)!.stock, initialStock);

  const retryResp = await fetch(`${baseUrl}/orders/${encodeURIComponent(failJson.data.id)}/retry-payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-order-key': failKey },
    body: JSON.stringify({ method: 'Card' }),
  });
  assert.equal(retryResp.status, 200);
  const retryJson = (await retryResp.json()) as { data: { paymentStatus: string } };
  assert.equal(retryJson.data.paymentStatus, 'Paid');
  assert.equal(store.getProductById(targetProd.id)!.variants.find((v) => v.id === targetVar.id)!.stock, initialStock - 2);
});

test('Product on Demand quote acceptance creates a linked production Order', async () => {
  const createRes = await fetch(`${baseUrl}/product-on-demand`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerName: 'Meera Iyer',
      phone: '+91 98222 33445',
      email: 'meera@example.com',
      productTitle: 'Custom 14 Mukhi Gold Cap Pendant',
      category: 'Rudraksh',
      desiredMaterial: '22K Gold + Nepal Bead',
      sizeSpec: '18mm',
      quantity: 1,
      budgetRange: '₹45,000 – ₹60,000',
      description: 'Need lab X-ray + silver/gold clasp.',
    }),
  });
  assert.equal(createRes.status, 201);
  const created = (await createRes.json()) as { data: { id: string } };

  const quoteRes = await fetch(`${baseUrl}/product-on-demand/${encodeURIComponent(created.data.id)}/quote`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      price: 52000,
      timeline: '10-12 Days',
      status: 'Quoted',
      notes: 'IGL certificate included',
    }),
  });
  assert.equal(quoteRes.status, 200);

  const acceptRes = await fetch(`${baseUrl}/product-on-demand/${encodeURIComponent(created.data.id)}/decision`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      decision: 'accepted',
      paymentMethod: 'UPI',
      address: {
        id: 'addr-meera',
        label: 'Home',
        street: '45 Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        stateCode: '29',
        pincode: '560001',
        isDefault: true,
      },
    }),
  });
  assert.equal(acceptRes.status, 200);
  const acceptJson = (await acceptRes.json()) as {
    data: { pod: { status: string; linkedOrderId?: string }; order: { id: string; amount: number; linkedPodId: string } };
  };
  assert.equal(acceptJson.data.pod.status, 'Approved & In Production');
  assert.ok(acceptJson.data.pod.linkedOrderId);
  assert.equal(acceptJson.data.order.id, acceptJson.data.pod.linkedOrderId);
  assert.equal(acceptJson.data.order.linkedPodId, created.data.id);
  assert.equal(acceptJson.data.order.amount, 52000);
});

test('Admin-controlled promotional popup toggles availability and schedule gates', async () => {
  // Default is disabled
  const initialGet = await fetch(`${baseUrl}/promotional-popup`);
  const initialJson = (await initialGet.json()) as { data: { enabled: boolean } };
  assert.equal(initialJson.data.enabled, false);

  // Admin enables popup within active date window
  const enableRes = await fetch(`${baseUrl}/promotional-popup`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      enabled: true,
      couponCode: 'VEDA10',
      title: 'Navaratri Studio Gift',
      description: 'Use VEDA10 at checkout.',
      discountText: '10% OFF',
      bannerImageKey: 'heroNavagraha',
      ctaLabel: 'Shop Now',
      ctaRoute: 'shop',
      startsAt: '2020-01-01',
      endsAt: '2099-12-31',
      frequency: 'once_per_session',
    }),
  });
  assert.equal(enableRes.status, 200);

  const visibleGet = await fetch(`${baseUrl}/promotional-popup`);
  const visibleJson = (await visibleGet.json()) as { data: { enabled: boolean; couponCode: string } };
  assert.equal(visibleJson.data.enabled, true);
  assert.equal(visibleJson.data.couponCode, 'VEDA10');

  // Expired window is automatically hidden on public endpoint
  await fetch(`${baseUrl}/promotional-popup`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      enabled: true,
      couponCode: 'VEDA10',
      title: 'Expired Promo',
      description: 'Expired.',
      discountText: '10% OFF',
      bannerImageKey: 'heroNavagraha',
      ctaLabel: 'Shop Now',
      ctaRoute: 'shop',
      startsAt: '2020-01-01',
      endsAt: '2021-01-01',
      frequency: 'once_per_session',
    }),
  });

  const expiredGet = await fetch(`${baseUrl}/promotional-popup`);
  const expiredJson = (await expiredGet.json()) as { data: { enabled: boolean } };
  assert.equal(expiredJson.data.enabled, false);
});

test('buildOrderInvoicePdf and /orders/:id/invoice generate real PDF and omit empty GSTIN', async () => {
  const sampleOrder = INITIAL_ORDERS[0];
  const blankGstinPdf = await buildOrderInvoicePdf(sampleOrder, { ...INITIAL_SETTINGS, gstin: '' });
  assert.equal(blankGstinPdf.subarray(0, 5).toString('utf8'), '%PDF-');
  assert.equal(blankGstinPdf.includes('GSTIN:'), false);

  const withGstinPdf = await buildOrderInvoicePdf(sampleOrder, {
    ...INITIAL_SETTINGS,
    gstin: '09AABCU9603R1ZM',
  });
  assert.equal(withGstinPdf.subarray(0, 5).toString('utf8'), '%PDF-');
  assert.ok(withGstinPdf.byteLength > 1000);

  // Unauthorized invoice download is blocked
  const unauthRes = await fetch(`${baseUrl}/orders/${encodeURIComponent(sampleOrder.id)}/invoice`);
  assert.equal(unauthRes.status, 403);

  const httpRes = await fetch(`${baseUrl}/orders/${encodeURIComponent(sampleOrder.id)}/invoice`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(httpRes.status, 200);
  assert.match(httpRes.headers.get('content-type') || '', /application\/pdf/);
  const buf = Buffer.from(await httpRes.arrayBuffer());
  assert.equal(buf.subarray(0, 5).toString('utf8'), '%PDF-');
});

test('Public /bootstrap omits PII and admin-only sales collections', async () => {
  const res = await fetch(`${baseUrl}/bootstrap`);
  assert.equal(res.status, 200);
  const json = (await res.json()) as { success: boolean; data: Record<string, unknown> };
  assert.equal(json.success, true);
  assert.deepEqual(json.data.customers, []);
  assert.deepEqual(json.data.orders, []);
  assert.deepEqual(json.data.inHouseSales ?? [], []);
  assert.deepEqual(json.data.outsourcedSales ?? [], []);
});

test('In-house Sales, Sales Partners, Outsourced Sales duplicate guard (409), and Payout settlement', async () => {
  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${adminToken}`,
  };

  // Unauthenticated access blocked
  const unauth = await fetch(`${baseUrl}/admin/sales/in-house`);
  assert.equal(unauth.status, 401);

  // Create & delete in-house sale
  const ihRes = await fetch(`${baseUrl}/admin/sales/in-house`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      customerName: 'Rohan Mehta',
      salesChannel: 'Walk-in Studio',
      items: [{ sku: 'ALS-WALK-1', name: 'Natural Tulsi Mala', quantity: 2, unitPrice: 500 }],
      discountAmount: 100,
      taxPercent: 3,
      paymentMethod: 'UPI',
      paymentStatus: 'Paid',
      deductInventory: false,
    }),
  });
  assert.equal(ihRes.status, 201);
  const ihJson = (await ihRes.json()) as { data: { id: string; totalAmount: number; subtotal: number } };
  assert.equal(ihJson.data.subtotal, 1000);
  assert.equal(ihJson.data.totalAmount, 900);

  const delIh = await fetch(`${baseUrl}/admin/sales/in-house/${encodeURIComponent(ihJson.data.id)}`, {
    method: 'DELETE',
    headers: authHeaders,
  });
  assert.equal(delIh.status, 200);

  // Create partner
  const ptrRes = await fetch(`${baseUrl}/admin/sales/partners`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      name: 'Kashi Reseller',
      partnerType: 'Outsourced Seller',
      commissionType: 'percentage',
      commissionRate: 12,
    }),
  });
  assert.equal(ptrRes.status, 201);
  const ptrJson = (await ptrRes.json()) as { data: { id: string } };

  // Record outsourced sale with automatic commission calc
  const outRes = await fetch(`${baseUrl}/admin/sales/outsourced`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      partnerId: ptrJson.data.id,
      orderRef: 'EXT-9001',
      itemSummary: 'Shree Yantra Brass 3-inch',
      grossAmount: 2000,
    }),
  });
  assert.equal(outRes.status, 201);
  const outJson = (await outRes.json()) as { data: { id: string; commissionAmount: number; settlementStatus: string } };
  assert.equal(outJson.data.commissionAmount, 240);
  assert.equal(outJson.data.settlementStatus, 'Unsettled');

  // Duplicate order reference for same partner returns 409
  const dupRes = await fetch(`${baseUrl}/admin/sales/outsourced`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      partnerId: ptrJson.data.id,
      orderRef: 'ext-9001',
      itemSummary: 'Duplicate Ref Test',
      grossAmount: 2000,
    }),
  });
  assert.equal(dupRes.status, 409);

  // Payout marks linked sale as Settled transactionally
  const payRes = await fetch(`${baseUrl}/admin/sales/payouts`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      partnerId: ptrJson.data.id,
      referenceNo: 'UTR-PAY-001',
      amount: 240,
      method: 'UPI',
      saleIds: [outJson.data.id],
    }),
  });
  assert.equal(payRes.status, 201);

  const listOut = await fetch(`${baseUrl}/admin/sales/outsourced`, { headers: authHeaders });
  const listOutJson = (await listOut.json()) as { data: { id: string; settlementStatus: string }[] };
  assert.equal(listOutJson.data.find((s) => s.id === outJson.data.id)?.settlementStatus, 'Settled');
});

test('Reviews enforce server-side verifiedPurchase, spam guard, Pending status, and reporting', async () => {
  const prod = store.getProducts()[0];
  const revRes = await fetch(`${baseUrl}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: prod.id,
      customerName: 'Ananya Verma',
      ratingValue: 5,
      comment: 'Genuine craftsmanship and clean packaging received.',
      verifiedPurchase: true, // client spoof attempt must be ignored server-side
    }),
  });
  assert.equal(revRes.status, 201);
  const revJson = (await revRes.json()) as {
    data: { id: string; status: string; verifiedPurchase: boolean };
  };
  assert.equal(revJson.data.status, 'Pending');
  assert.equal(revJson.data.verifiedPurchase, false);

  // Duplicate spam submission returns 409
  const dupRev = await fetch(`${baseUrl}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: prod.id,
      customerName: 'Ananya Verma',
      ratingValue: 5,
      comment: 'Genuine craftsmanship and clean packaging received.',
    }),
  });
  assert.equal(dupRev.status, 409);

  // Report review increments report array
  const rptRes = await fetch(`${baseUrl}/reviews/${encodeURIComponent(revJson.data.id)}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason: 'Looks promotional' }),
  });
  assert.equal(rptRes.status, 200);
  const rptJson = (await rptRes.json()) as { data: { reports: { reason: string }[] } };
  assert.equal(rptJson.data.reports.length, 1);
});

test('POST /products/:id/3d/generate returns honest unconfigured status when env endpoint is absent', async () => {
  const prod = store.getProducts()[0];
  const res = await fetch(`${baseUrl}/products/${encodeURIComponent(prod.id)}/3d/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ sourceImageUrl: 'https://example.com/item.jpg' }),
  });
  assert.equal(res.status, 200);
  const json = (await res.json()) as {
    success: boolean;
    configured: boolean;
    data: { model3d?: { status: string; provider?: string } };
  };
  assert.equal(json.success, true);
  assert.equal(json.configured, false);
  assert.equal(json.data.model3d?.status, 'failed');
  assert.equal(json.data.model3d?.provider, 'unconfigured');
});
