import type { PinServiceabilityResult, ShippingRule } from '../../src/types/store.ts';
import { isRealEnvValue } from './env.ts';

/**
 * Mandatory Shiprocket shipping fare upward rounding to the nearest ₹10.
 * Examples:
 *  75 -> 80
 *  92 -> 100
 *  95 -> 100
 *  101 -> 110
 *  120 -> 120
 */
export function roundShiprocketFareUpTo10(rawFare: number): number {
  if (!Number.isFinite(rawFare) || rawFare <= 0) return 0;
  // Normalize floating-point artifacts to nearest paise before ceiling to ₹10
  const normalized = Math.round(rawFare * 100) / 100;
  return Math.ceil(normalized / 10) * 10;
}

const PIN_CATALOG: Record<string, { city: string; state: string; stateCode: string; days: number; cod: boolean }> = {
  '251001': { city: 'Muzaffarnagar', state: 'Uttar Pradesh', stateCode: '09', days: 2, cod: true },
  '110001': { city: 'New Delhi', state: 'Delhi', stateCode: '07', days: 3, cod: true },
  '201301': { city: 'Noida', state: 'Uttar Pradesh', stateCode: '09', days: 2, cod: true },
  '400001': { city: 'Mumbai', state: 'Maharashtra', stateCode: '27', days: 4, cod: true },
  '560001': { city: 'Bengaluru', state: 'Karnataka', stateCode: '29', days: 4, cod: true },
  '600001': { city: 'Chennai', state: 'Tamil Nadu', stateCode: '33', days: 5, cod: true },
  '700001': { city: 'Kolkata', state: 'West Bengal', stateCode: '19', days: 4, cod: true },
  '302001': { city: 'Jaipur', state: 'Rajasthan', stateCode: '08', days: 3, cod: true },
  '380001': { city: 'Ahmedabad', state: 'Gujarat', stateCode: '24', days: 4, cod: true },
  '500001': { city: 'Hyderabad', state: 'Telangana', stateCode: '36', days: 4, cod: true },
};

const STATE_BY_PREFIX: Record<string, { city?: string; state: string; stateCode: string; zone: 'north' | 'rest' | 'remote'; days: number }> = {
  '1': { state: 'Delhi / Haryana / Punjab', stateCode: '07', zone: 'north', days: 3 },
  '2': { state: 'Uttar Pradesh / Uttarakhand', stateCode: '09', zone: 'north', days: 3 },
  '3': { state: 'Rajasthan / Gujarat', stateCode: '08', zone: 'rest', days: 4 },
  '4': { state: 'Maharashtra / MP', stateCode: '27', zone: 'rest', days: 4 },
  '5': { state: 'Karnataka / Telangana / AP', stateCode: '29', zone: 'rest', days: 4 },
  '6': { state: 'Tamil Nadu / Kerala', stateCode: '33', zone: 'rest', days: 5 },
  '7': { state: 'West Bengal / Odisha / North-East', stateCode: '19', zone: 'remote', days: 6 },
  '8': { state: 'Bihar / Jharkhand', stateCode: '10', zone: 'rest', days: 4 },
  '9': { state: 'Special Postal / Remote Sector', stateCode: '01', zone: 'remote', days: 6 },
};

// Two-digit prefix resolution for major PIN regions so checkouts show the correct
// city/state instead of a generic "PIN xxxxx Region" label. Rates still come from
// the configured shipping rules or a live Shiprocket quote when credentials exist.
const PIN_PREFIX_ZONE: Record<string, { city: string; state: string; stateCode: string; zone: 'north' | 'rest' | 'remote'; days: number }> = {
  '11': { city: 'New Delhi', state: 'Delhi', stateCode: '07', zone: 'north', days: 3 },
  '12': { city: 'Gurugram', state: 'Haryana', stateCode: '03', zone: 'north', days: 3 },
  '13': { city: 'Chandigarh', state: 'Punjab & Haryana', stateCode: '03', zone: 'north', days: 3 },
  '14': { city: 'Ludhiana', state: 'Punjab', stateCode: '03', zone: 'north', days: 3 },
  '20': { city: 'Noida', state: 'Uttar Pradesh', stateCode: '09', zone: 'north', days: 2 },
  '22': { city: 'Lucknow', state: 'Uttar Pradesh', stateCode: '09', zone: 'north', days: 3 },
  '24': { city: 'Dehradun', state: 'Uttarakhand', stateCode: '10', zone: 'north', days: 3 },
  '25': { city: 'Muzaffarnagar', state: 'Uttar Pradesh', stateCode: '09', zone: 'north', days: 3 },
  '30': { city: 'Jaipur', state: 'Rajasthan', stateCode: '08', zone: 'rest', days: 3 },
  '38': { city: 'Ahmedabad', state: 'Gujarat', stateCode: '24', zone: 'rest', days: 4 },
  '40': { city: 'Mumbai', state: 'Maharashtra', stateCode: '27', zone: 'rest', days: 4 },
  '41': { city: 'Pune', state: 'Maharashtra', stateCode: '27', zone: 'rest', days: 4 },
  '44': { city: 'Nagpur', state: 'Maharashtra', stateCode: '27', zone: 'rest', days: 4 },
  '45': { city: 'Indore', state: 'Madhya Pradesh', stateCode: '23', zone: 'rest', days: 4 },
  '50': { city: 'Hyderabad', state: 'Telangana', stateCode: '36', zone: 'rest', days: 4 },
  '56': { city: 'Bengaluru', state: 'Karnataka', stateCode: '29', zone: 'rest', days: 4 },
  '60': { city: 'Chennai', state: 'Tamil Nadu', stateCode: '33', zone: 'rest', days: 5 },
  '68': { city: 'Kochi', state: 'Kerala', stateCode: '32', zone: 'rest', days: 5 },
  '70': { city: 'Kolkata', state: 'West Bengal', stateCode: '19', zone: 'remote', days: 4 },
  '75': { city: 'Bhubaneswar', state: 'Odisha', stateCode: '14', zone: 'remote', days: 5 },
  '78': { city: 'Guwahati', state: 'Assam', stateCode: '10', zone: 'remote', days: 6 },
  '80': { city: 'Patna', state: 'Bihar', stateCode: '10', zone: 'rest', days: 4 },
};

const BLOCKED_PIN_PREFIXES = ['000'];

let cachedShiprocketToken: { token: string; expiresAt: number } | null = null;
const rateCache = new Map<string, { fetchedAt: number; payload: { freight: number; courier: string; days: number; cod: boolean } }>();

export function hasShiprocketCredentials(): boolean {
  return Boolean(
    isRealEnvValue(process.env.SHIPROCKET_EMAIL) &&
      isRealEnvValue(process.env.SHIPROCKET_PASSWORD) &&
      isRealEnvValue(process.env.SHIPROCKET_PICKUP_POSTCODE)
  );
}

async function getShiprocketToken(): Promise<string | null> {
  const email = process.env.SHIPROCKET_EMAIL?.trim() || '';
  const password = process.env.SHIPROCKET_PASSWORD?.trim() || '';
  if (!isRealEnvValue(email) || !isRealEnvValue(password)) return null;
  if (cachedShiprocketToken && cachedShiprocketToken.expiresAt > Date.now()) {
    return cachedShiprocketToken.token;
  }
  const resp = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email,
      password,
    }),
    signal: AbortSignal.timeout(4000),
  });
  if (!resp.ok) return null;
  const data = (await resp.json()) as { token?: string };
  if (!data.token) return null;
  cachedShiprocketToken = { token: data.token, expiresAt: Date.now() + 8 * 60 * 60 * 1000 };
  return data.token;
}

async function fetchLiveShiprocketRate(
  pincode: string,
  cod: boolean
): Promise<{ freight: number; courier: string; days: number; cod: boolean } | null> {
  if (!hasShiprocketCredentials()) return null;
  const cacheKey = `${pincode}:${cod ? 1 : 0}`;
  const cached = rateCache.get(cacheKey);
  if (cached && Date.now() - cached.fetchedAt < 6 * 60 * 60 * 1000) {
    return cached.payload;
  }

  try {
    const token = await getShiprocketToken();
    if (!token) return null;
    const pickup = encodeURIComponent(process.env.SHIPROCKET_PICKUP_POSTCODE!.trim());
    const delivery = encodeURIComponent(pincode);
    const weight = encodeURIComponent(process.env.SHIPROCKET_DEFAULT_WEIGHT_KG || '0.5');
    const url = `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?pickup_postcode=${pickup}&delivery_postcode=${delivery}&weight=${weight}&cod=${cod ? 1 : 0}`;
    const resp = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(4000),
    });
    if (!resp.ok) return null;
    const json = (await resp.json()) as {
      data?: {
        available_courier_companies?: Array<{
          courier_name?: string;
          rate?: number;
          freight_charge?: number;
          estimated_delivery_days?: string | number;
          cod?: number;
        }>;
      };
    };
    const companies = json.data?.available_courier_companies || [];
    if (companies.length === 0) return null;
    const sorted = [...companies].sort(
      (a, b) => Number(a.rate ?? a.freight_charge ?? 9999) - Number(b.rate ?? b.freight_charge ?? 9999)
    );
    const best = sorted[0];
    const freight = Number(best.rate ?? best.freight_charge ?? 0);
    if (!Number.isFinite(freight) || freight <= 0) return null;
    const payload = {
      freight,
      courier: best.courier_name || 'Shiprocket Surface',
      days: Number(best.estimated_delivery_days || 4),
      cod: Number(best.cod ?? 1) === 1,
    };
    rateCache.set(cacheKey, { fetchedAt: Date.now(), payload });
    return payload;
  } catch {
    return null;
  }
}

export async function lookupPinServiceabilityServer(
  rawPin: string,
  rules: ShippingRule,
  orderValue: number = 0,
  codRequested: boolean = false
): Promise<PinServiceabilityResult> {
  const clean = String(rawPin || '').replace(/\D/g, '').slice(0, 6);
  if (clean.length !== 6 || BLOCKED_PIN_PREFIXES.some((p) => clean.startsWith(p))) {
    return {
      pincode: clean,
      serviceable: false,
      city: 'Unserviceable PIN',
      state: 'N/A',
      stateCode: '00',
      estimatedDays: 0,
      estimatedDateLabel: 'Not available',
      originalFare: 0,
      roundedFare: 0,
      shippingFee: 0,
      roundingSource: 'zone_rule',
      codAvailable: false,
      codFee: rules.codCharge,
      courierName: 'Unavailable',
      dispatchSla: 'Delivery is currently unavailable to this PIN.',
      message: 'Please enter a valid 6-digit Indian PIN code.',
    };
  }

  const catalog = PIN_CATALOG[clean];
  const zoneInfo =
    PIN_PREFIX_ZONE[clean.slice(0, 2)] ??
    STATE_BY_PREFIX[clean[0]] ?? {
      city: 'India',
      state: 'India',
      stateCode: '07',
      zone: 'rest' as const,
      days: 4,
    };
  const liveQuote = await fetchLiveShiprocketRate(clean, codRequested);

  const originalFare = liveQuote
    ? liveQuote.freight
    : zoneInfo.zone === 'north'
    ? rules.northZoneRate
    : zoneInfo.zone === 'remote'
    ? rules.remoteZoneRate
    : rules.restOfIndiaRate;

  const roundedFare = roundShiprocketFareUpTo10(originalFare);
  const qualifiesFreeShipping = orderValue >= rules.freeShippingThreshold && orderValue > 0;
  const effectiveShippingFee = qualifiesFreeShipping ? 0 : roundedFare;

  const days = liveQuote?.days || catalog?.days || zoneInfo.days;
  const eta = new Date(Date.now() + days * 86400000);
  const estimatedDateLabel = eta.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  const city = catalog?.city ?? zoneInfo.city ?? `PIN ${clean} Region`;
  const state = catalog?.state ?? zoneInfo.state;
  const stateCode = catalog?.stateCode ?? zoneInfo.stateCode;
  const codAllowedByValue = orderValue === 0 || orderValue <= rules.codMaxOrderValue;
  const codAvailable = (liveQuote ? liveQuote.cod : catalog?.cod ?? zoneInfo.zone !== 'remote') && codAllowedByValue;
  const courierName = liveQuote?.courier || (zoneInfo.zone === 'north' ? 'Delhivery Express (Shiprocket)' : 'BlueDart Air (Shiprocket)');

  return {
    pincode: clean,
    serviceable: true,
    city,
    state,
    stateCode,
    estimatedDays: days,
    estimatedDateLabel,
    originalFare,
    roundedFare,
    shippingFee: effectiveShippingFee,
    roundingSource: liveQuote ? 'shiprocket' : 'zone_rule',
    codAvailable,
    codFee: rules.codCharge,
    courierName,
    dispatchSla: 'Dispatched from Muzaffarnagar HQ within 24–48 hours',
    message: qualifiesFreeShipping
      ? `Free insured shipping unlocked to ${city}, ${state}. Est. delivery by ${estimatedDateLabel}.`
      : `Serviceable via ${courierName} to ${city}, ${state}. Shipping ₹${roundedFare} (rounded up to nearest ₹10). Est. by ${estimatedDateLabel}.`,
  };
}
