import { useEffect, useMemo, useRef, useState } from "react";
import { HoroscopeWheel3D } from "../components/HoroscopeWheel3D";
import { KundaliStickArtBg } from "../components/KundaliStickArtBg";
import { StorefrontLayout } from "../components/StorefrontLayout";
import { AstroDatePicker } from "../components/ui/AstroDatePicker";
import { GlassButton } from "../components/ui/GlassButton";
import { GlassInput, GlassSelect } from "../components/ui/GlassInput";
import { useStore } from "../context/StoreContext";
import { apiClient } from "../services/apiClient";
const WORLD_CITIES = [
  // India
  { name: "New Delhi", label: "New Delhi, India", lat: 28.6139, lon: 77.209 },
  { name: "Mumbai", label: "Mumbai, India", lat: 19.076, lon: 72.8777 },
  { name: "Bengaluru", label: "Bengaluru, India", lat: 12.9716, lon: 77.5946 },
  { name: "Hyderabad", label: "Hyderabad, India", lat: 17.385, lon: 78.4867 },
  { name: "Chennai", label: "Chennai, India", lat: 13.0827, lon: 80.2707 },
  { name: "Kolkata", label: "Kolkata, India", lat: 22.5726, lon: 88.3639 },
  { name: "Pune", label: "Pune, India", lat: 18.5204, lon: 73.8567 },
  { name: "Ahmedabad", label: "Ahmedabad, India", lat: 23.0225, lon: 72.5714 },
  { name: "Jaipur", label: "Jaipur, India", lat: 26.9124, lon: 75.7873 },
  { name: "Lucknow", label: "Lucknow, India", lat: 26.8467, lon: 80.9462 },
  { name: "Varanasi", label: "Varanasi, India", lat: 25.3176, lon: 82.9739 },
  { name: "Haridwar", label: "Haridwar, India", lat: 29.9457, lon: 78.1642 },
  { name: "Dehradun", label: "Dehradun, India", lat: 30.3165, lon: 78.0322 },
  { name: "Muzaffarnagar", label: "Muzaffarnagar, India", lat: 29.4727, lon: 77.7085 },
  { name: "Ujjain", label: "Ujjain, India", lat: 23.1765, lon: 75.7885 },
  { name: "Bhopal", label: "Bhopal, India", lat: 23.2599, lon: 77.4126 },
  { name: "Chandigarh", label: "Chandigarh, India", lat: 30.7333, lon: 76.7794 },
  { name: "Patna", label: "Patna, India", lat: 25.5941, lon: 85.1376 },
  { name: "Kochi", label: "Kochi, India", lat: 9.9312, lon: 76.2673 },
  // International / Worldwide
  { name: "Kathmandu", label: "Kathmandu, Nepal", lat: 27.7172, lon: 85.324 },
  { name: "Pokhara", label: "Pokhara, Nepal", lat: 28.2096, lon: 83.9856 },
  { name: "Colombo", label: "Colombo, Sri Lanka", lat: 6.9271, lon: 79.8612 },
  { name: "Dhaka", label: "Dhaka, Bangladesh", lat: 23.8103, lon: 90.4125 },
  { name: "Dubai", label: "Dubai, UAE", lat: 25.2048, lon: 55.2708 },
  { name: "Abu Dhabi", label: "Abu Dhabi, UAE", lat: 24.4539, lon: 54.3773 },
  { name: "London", label: "London, United Kingdom", lat: 51.5074, lon: -0.1278 },
  { name: "New York", label: "New York, USA", lat: 40.7128, lon: -74.006 },
  { name: "San Francisco", label: "San Francisco, USA", lat: 37.7749, lon: -122.4194 },
  { name: "Toronto", label: "Toronto, Canada", lat: 43.6532, lon: -79.3832 },
  { name: "Vancouver", label: "Vancouver, Canada", lat: 49.2827, lon: -123.1207 },
  { name: "Sydney", label: "Sydney, Australia", lat: -33.8688, lon: 151.2093 },
  { name: "Melbourne", label: "Melbourne, Australia", lat: -37.8136, lon: 144.9631 },
  { name: "Singapore", label: "Singapore", lat: 1.3521, lon: 103.8198 },
  { name: "Kuala Lumpur", label: "Kuala Lumpur, Malaysia", lat: 3.139, lon: 101.6869 },
  { name: "Bangkok", label: "Bangkok, Thailand", lat: 13.7563, lon: 100.5018 },
  { name: "Tokyo", label: "Tokyo, Japan", lat: 35.6762, lon: 139.6503 },
  { name: "Paris", label: "Paris, France", lat: 48.8566, lon: 2.3522 },
  { name: "Berlin", label: "Berlin, Germany", lat: 52.52, lon: 13.405 },
  { name: "Doha", label: "Doha, Qatar", lat: 25.2854, lon: 51.531 },
  { name: "Riyadh", label: "Riyadh, Saudi Arabia", lat: 24.7136, lon: 46.6753 },
  { name: "Muscat", label: "Muscat, Oman", lat: 23.5859, lon: 58.4059 }
];
const RASHIS = [
  { num: 1, en: "Mesha (Aries)", hi: "मेष", lord: "Mangal (Mars)" },
  { num: 2, en: "Vrishabha (Taurus)", hi: "वृषभ", lord: "Shukra (Venus)" },
  { num: 3, en: "Mithuna (Gemini)", hi: "मिथुन", lord: "Budha (Mercury)" },
  { num: 4, en: "Karka (Cancer)", hi: "कर्क", lord: "Chandra (Moon)" },
  { num: 5, en: "Simha (Leo)", hi: "सिंह", lord: "Surya (Sun)" },
  { num: 6, en: "Kanya (Virgo)", hi: "कन्या", lord: "Budha (Mercury)" },
  { num: 7, en: "Tula (Libra)", hi: "तुला", lord: "Shukra (Venus)" },
  { num: 8, en: "Vrishchika (Scorpio)", hi: "वृश्चिक", lord: "Mangal (Mars)" },
  { num: 9, en: "Dhanu (Sagittarius)", hi: "धनु", lord: "Brihaspati (Jupiter)" },
  { num: 10, en: "Makara (Capricorn)", hi: "मकर", lord: "Shani (Saturn)" },
  { num: 11, en: "Kumbha (Aquarius)", hi: "कुंभ", lord: "Shani (Saturn)" },
  { num: 12, en: "Meena (Pisces)", hi: "मीन", lord: "Brihaspati (Jupiter)" }
];
const NAKSHATRAS = [
  "Ashwini (अश्विनी)",
  "Bharani (भरणी)",
  "Krittika (कृत्तिका)",
  "Rohini (रोहिणी)",
  "Mrigashira (मृगशिरा)",
  "Ardra (आर्द्रा)",
  "Punarvasu (पुनर्वसु)",
  "Pushya (पुष्य)",
  "Ashlesha (आश्लेषा)",
  "Magha (मघा)",
  "Purva Phalguni (पूर्व फाल्गुनी)",
  "Uttara Phalguni (उत्तर फाल्गुनी)",
  "Hasta (हस्त)",
  "Chitra (चित्रा)",
  "Swati (स्वाती)",
  "Vishakha (विशाखा)",
  "Anuradha (अनुराधा)",
  "Jyeshtha (ज्येष्ठा)",
  "Mula (मूल)",
  "Purva Ashadha (पूर्वाषाढ़ा)",
  "Uttara Ashadha (उत्तराषाढ़ा)",
  "Shravana (श्रवण)",
  "Dhanishta (धनिष्ठा)",
  "Shatabhisha (शतभिषा)",
  "Purva Bhadrapada (पूर्व भाद्रपद)",
  "Uttara Bhadrapada (उत्तर भाद्रपद)",
  "Revati (रेवती)"
];
const DEG = Math.PI / 180;
const norm360 = (x) => (x % 360 + 360) % 360;
function toJulianDay(year, month, day, utcHours) {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + utcHours / 24 + b - 1524.5;
}
function digitalRoot(n) {
  let v = Math.abs(Math.trunc(n));
  while (v > 9) {
    v = String(v).split("").reduce((acc, d) => acc + Number(d), 0);
  }
  return v || 1;
}
function computeKundali(dob, tob, lat, lon) {
  const dParts = dob.split("-").map(Number);
  const tParts = tob.split(":").map(Number);
  if (dParts.length !== 3 || tParts.length < 2 || dParts.some(Number.isNaN) || tParts.some(Number.isNaN)) {
    return null;
  }
  const [year, month, day] = dParts;
  const [hour, minute] = tParts;
  const istHours = hour + minute / 60;
  const utcHours = istHours - 5.5;
  const jd = toJulianDay(year, month, day, utcHours);
  const d = jd - 2451545;
  const t = d / 36525;
  const ayanamsa = 23.85675 + t * 1.3969713 + 3086e-7 * t * t;
  const sunM = norm360(357.5291 + 0.98560028 * d);
  const sunL0 = norm360(280.46646 + 0.98564736 * d);
  const sunEq = (1.914602 - 4817e-6 * t) * Math.sin(sunM * DEG) + 0.019993 * Math.sin(2 * sunM * DEG) + 289e-6 * Math.sin(3 * sunM * DEG);
  const sunTrop = norm360(sunL0 + sunEq);
  const moonL = norm360(218.3164477 + 13.17639648 * d);
  const moonM = norm360(134.9633964 + 13.06499295 * d);
  const moonD = norm360(297.8501921 + 12.19074912 * d);
  const moonF = norm360(93.272095 + 13.22935024 * d);
  const moonTrop = norm360(
    moonL + 6.288774 * Math.sin(moonM * DEG) + 1.274027 * Math.sin((2 * moonD - moonM) * DEG) + 0.658314 * Math.sin(2 * moonD * DEG) + 0.213618 * Math.sin(2 * moonM * DEG) - 0.185116 * Math.sin(sunM * DEG) - 0.114332 * Math.sin(2 * moonF * DEG)
  );
  const rahuTrop = norm360(125.04452 - 0.05295376 * d);
  const ketuTrop = norm360(rahuTrop + 180);
  const helio = (L0, n, w0, e, r) => {
    const L = norm360(L0 + n * d);
    const M = norm360(L - w0);
    const lam = norm360(L + (2 * e * Math.sin(M * DEG) + 1.25 * e * e * Math.sin(2 * M * DEG)) / DEG);
    const rad = r * (1 - e * Math.cos(M * DEG));
    return { x: rad * Math.cos(lam * DEG), y: rad * Math.sin(lam * DEG) };
  };
  const earth = helio(100.46646, 0.98564736, 102.93735, 0.0167086, 1);
  const geoLon = (p) => norm360(Math.atan2(p.y - earth.y, p.x - earth.x) / DEG);
  const mercuryTrop = geoLon(helio(252.25084, 4.09233445, 77.45645, 0.2056307, 0.3871));
  const venusTrop = geoLon(helio(181.97973, 1.60213034, 131.5637, 6772e-6, 0.7233));
  const marsTrop = geoLon(helio(355.433, 0.52403295, 336.06023, 0.093405, 1.5237));
  const jupiterTrop = geoLon(helio(34.35152, 0.08309121, 14.33121, 0.048498, 5.2028));
  const saturnTrop = geoLon(helio(50.07744, 0.03345965, 93.05724, 0.055546, 9.5388));
  const gmst = norm360(280.46061837 + 360.98564736629 * d + 387933e-9 * t * t);
  const lst = norm360(gmst + lon);
  const eps = 23.439291 - 0.0130042 * t;
  const lstRad = lst * DEG;
  const epsRad = eps * DEG;
  const latRad = lat * DEG;
  const ascTrop = norm360(
    Math.atan2(Math.cos(lstRad), -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad))) / DEG
  );
  const lagnaSid = norm360(ascTrop - ayanamsa);
  const lagnaIndex = Math.floor(lagnaSid / 30);
  const toEntry = (code, hiCode, name, trop) => {
    const sid = norm360(trop - ayanamsa);
    const rashiIndex = Math.floor(sid / 30);
    const nakIdx = Math.floor(sid / (360 / 27)) % 27;
    const pada = Math.floor(sid % (360 / 27) / (360 / 108)) + 1;
    const house = (rashiIndex - lagnaIndex + 12) % 12 + 1;
    return {
      code,
      hiCode,
      name,
      lon: sid,
      rashiIndex,
      degreeInRashi: sid % 30,
      house,
      nakshatra: NAKSHATRAS[nakIdx],
      pada
    };
  };
  const planets = [
    toEntry("Su", "सू", "Surya (Sun)", sunTrop),
    toEntry("Mo", "चं", "Chandra (Moon)", moonTrop),
    toEntry("Ma", "मं", "Mangal (Mars)", marsTrop),
    toEntry("Me", "बु", "Budha (Mercury)", mercuryTrop),
    toEntry("Ju", "गु", "Brihaspati (Jupiter)", jupiterTrop),
    toEntry("Ve", "शु", "Shukra (Venus)", venusTrop),
    toEntry("Sa", "श", "Shani (Saturn)", saturnTrop),
    toEntry("Ra", "रा", "Rahu (North Node)", rahuTrop),
    toEntry("Ke", "के", "Ketu (South Node)", ketuTrop)
  ];
  const moon = planets[1];
  const sun = planets[0];
  const dateDigits = dob.replace(/\D/g, "").split("").reduce((s, ch) => s + Number(ch), 0);
  return {
    ayanamsa,
    lagnaIndex,
    lagnaDeg: lagnaSid % 30,
    moonIndex: moon.rashiIndex,
    sunIndex: sun.rashiIndex,
    nakshatra: moon.nakshatra,
    pada: moon.pada,
    mulank: digitalRoot(day),
    bhagyank: digitalRoot(dateDigits),
    planets
  };
}
const NORTH_INDIAN_HOUSE_ANCHORS = {
  1: { rx: 200, ry: 132, px: 200, py: 88 },
  2: { rx: 100, ry: 58, px: 100, py: 36 },
  3: { rx: 58, ry: 100, px: 34, py: 106 },
  4: { rx: 132, ry: 200, px: 88, py: 200 },
  5: { rx: 58, ry: 300, px: 34, py: 306 },
  6: { rx: 100, ry: 344, px: 100, py: 374 },
  7: { rx: 200, ry: 270, px: 200, py: 316 },
  8: { rx: 300, ry: 344, px: 300, py: 374 },
  9: { rx: 342, ry: 300, px: 364, py: 306 },
  10: { rx: 268, ry: 200, px: 312, py: 200 },
  11: { rx: 342, ry: 100, px: 364, py: 106 },
  12: { rx: 300, ry: 58, px: 300, py: 36 }
};
const NorthIndianChart = ({ result, scriptMode }) => {
  const houseMap = useMemo(() => {
    const map = {};
    for (let h = 1; h <= 12; h++) map[h] = [];
    for (const p of result.planets) {
      map[p.house].push(scriptMode === "hi" ? p.hiCode : p.code);
    }
    return map;
  }, [result, scriptMode]);
  return <svg
    viewBox="0 0 400 400"
    className="w-full max-w-[390px] mx-auto bg-[#FFFBF2] rounded-xl border-2 border-[#B38632] shadow-sm"
    role="img"
    aria-label="North Indian Lagna Kundali Chart"
  >
      <rect x="6" y="6" width="388" height="388" fill="#FFFBF2" stroke="#B38632" strokeWidth="2.5" />
      <line x1="6" y1="6" x2="394" y2="394" stroke="#B38632" strokeWidth="1.6" />
      <line x1="394" y1="6" x2="6" y2="394" stroke="#B38632" strokeWidth="1.6" />
      <polygon points="200,6 394,200 200,394 6,200" fill="none" stroke="#B38632" strokeWidth="2" />

      {Array.from({ length: 12 }, (_, idx) => {
    const house = idx + 1;
    const rashiNum = (result.lagnaIndex + idx) % 12 + 1;
    const anchor = NORTH_INDIAN_HOUSE_ANCHORS[house];
    const items = houseMap[house];
    return <g key={house}>
            <text
      x={anchor.rx}
      y={anchor.ry}
      textAnchor="middle"
      dominantBaseline="middle"
      fontSize="13"
      fontWeight="700"
      fill="#7A5612"
    >
              {rashiNum}
            </text>
            {house === 1 && <text
      x={anchor.px}
      y={anchor.py - 20}
      textAnchor="middle"
      fontSize="11"
      fontWeight="700"
      fill="#8B4726"
    >
                {scriptMode === "hi" ? "लग्न" : "ASC"}
              </text>}
            <text
      x={anchor.px}
      y={anchor.py + (items.length > 2 ? -6 : 2)}
      textAnchor="middle"
      fontSize="12.5"
      fontWeight="700"
      fill="#221C18"
    >
              {items.slice(0, 2).join(" ")}
            </text>
            {items.length > 2 && <text
      x={anchor.px}
      y={anchor.py + 12}
      textAnchor="middle"
      fontSize="12.5"
      fontWeight="700"
      fill="#221C18"
    >
                {items.slice(2, 4).join(" ")}
              </text>}
            {items.length > 4 && <text
      x={anchor.px}
      y={anchor.py + 28}
      textAnchor="middle"
      fontSize="11.5"
      fontWeight="700"
      fill="#221C18"
    >
                {items.slice(4).join(" ")}
              </text>}
          </g>;
  })}
    </svg>;
};
const findPresetCity = (query) => {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return null;
  return WORLD_CITIES.find(
    (c) => c.name.toLowerCase() === q || c.label.toLowerCase() === q
  ) || null;
};
const resolvePlaceCoordinates = async (query, signal) => {
  const q = String(query || "").trim();
  if (q.length < 2) return null;
  const preset = findPresetCity(q);
  if (preset) {
    return { lat: preset.lat, lon: preset.lon };
  }
  const tryOpenMeteo = async () => {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en&format=json`,
      { signal }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const hit = data?.results?.[0];
    if (hit && Number.isFinite(Number(hit.latitude)) && Number.isFinite(Number(hit.longitude))) {
      return { lat: Number(hit.latitude), lon: Number(hit.longitude) };
    }
    return null;
  };
  const tryNominatim = async () => {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`,
      { signal, headers: { Accept: "application/json" } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const hit = Array.isArray(data) ? data[0] : null;
    if (hit && Number.isFinite(Number(hit.lat)) && Number.isFinite(Number(hit.lon))) {
      return { lat: Number(hit.lat), lon: Number(hit.lon) };
    }
    return null;
  };
  try {
    if (q.includes(",")) {
      return (await tryNominatim()) || (await tryOpenMeteo());
    }
    return (await tryOpenMeteo()) || (await tryNominatim());
  } catch {
    return null;
  }
};
const KundaliPage = () => {
  const { bookConsultation, consultants, consultationSlots, navigate, profile } = useStore();
  const [name, setName] = useState(profile.fullName && profile.fullName !== "Guest" ? profile.fullName : "");
  const [gender, setGender] = useState("Male");
  const [dob, setDob] = useState("");
  const [tob, setTob] = useState("");
  const [cityName, setCityName] = useState("");
  const [customLat, setCustomLat] = useState("");
  const [customLon, setCustomLon] = useState("");
  const [formError, setFormError] = useState(null);
  const [scriptMode, setScriptMode] = useState("en");
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState(null);
  const [submittedChart, setSubmittedChart] = useState(null);
  const [bookPhone, setBookPhone] = useState(profile.phone || "");
  const [bookEmail, setBookEmail] = useState(profile.email || "");
  const [bookQuestion, setBookQuestion] = useState("");
  const [bookConsent, setBookConsent] = useState(true);
  const [bookingRef, setBookingRef] = useState(null);
  const [bookingError, setBookingError] = useState(null);
  const geocodeReqRef = useRef(0);
  const geocodeAbortRef = useRef(null);
  useEffect(() => {
    return () => {
      geocodeAbortRef.current?.abort();
    };
  }, []);
  const handleCityChange = (nextCity) => {
    setCityName(nextCity);
    const preset = findPresetCity(nextCity);
    if (preset) {
      geocodeAbortRef.current?.abort();
      setCustomLat(String(preset.lat));
      setCustomLon(String(preset.lon));
      return;
    }
    if (nextCity.trim().length < 2) {
      geocodeAbortRef.current?.abort();
      setCustomLat("");
      setCustomLon("");
      return;
    }
    setCustomLat("");
    setCustomLon("");
    const reqId = ++geocodeReqRef.current;
    geocodeAbortRef.current?.abort();
    const controller = new AbortController();
    geocodeAbortRef.current = controller;
    const timer = setTimeout(async () => {
      const coords = await resolvePlaceCoordinates(nextCity, controller.signal);
      if (coords && reqId === geocodeReqRef.current) {
        setCustomLat(coords.lat.toFixed(4));
        setCustomLon(coords.lon.toFixed(4));
      }
    }, 450);
    controller.signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
  };
  const handleGenerate = async (e) => {
    e.preventDefault();
    setFormError(null);
    if (!profile.isSignedIn) {
      window.dispatchEvent(new CustomEvent("als-open-auth-popup"));
      setFormError("Please sign in or register to generate your Janma Kundali.");
      return;
    }
    if (!dob || !tob) {
      setFormError("Please enter your date and time of birth.");
      return;
    }
    let latStr = customLat.trim();
    let lonStr = customLon.trim();
    let lat = Number(latStr);
    let lon = Number(lonStr);
    if ((!latStr || !lonStr || !Number.isFinite(lat) || !Number.isFinite(lon)) && cityName.trim()) {
      const resolved = await resolvePlaceCoordinates(cityName);
      if (resolved) {
        lat = resolved.lat;
        lon = resolved.lon;
        latStr = lat.toFixed(4);
        lonStr = lon.toFixed(4);
        setCustomLat(latStr);
        setCustomLon(lonStr);
      }
    }
    if (!latStr || !lonStr || !Number.isFinite(lat) || !Number.isFinite(lon)) {
      setFormError("Please enter a valid place of birth or latitude and longitude.");
      return;
    }
    const result = computeKundali(dob, tob, lat, lon);
    if (!result) {
      setFormError("Unable to compute chart for the provided birth details.");
      return;
    }
    const chartName = name.trim() || "Jatak";
    setSubmittedChart({
      name: chartName,
      gender,
      dob,
      tob,
      place: cityName || "Custom Coordinates",
      lat,
      lon,
      result
    });
    setBookingRef(null);
    setPdfError(null);
    void apiClient.recordKundaliLead({
      name: chartName,
      gender,
      dob,
      tob,
      place: cityName,
      lat,
      lon,
      ayanamsa: result.ayanamsa,
      lagnaIndex: result.lagnaIndex,
      lagnaName: RASHIS[result.lagnaIndex].en,
      lagnaDeg: result.lagnaDeg,
      moonName: RASHIS[result.moonIndex].en,
      sunName: RASHIS[result.sunIndex].en,
      nakshatra: result.nakshatra,
      pada: result.pada,
      mulank: result.mulank,
      bhagyank: result.bhagyank,
      phone: profile.phone || void 0,
      email: profile.email || void 0,
      planets: result.planets.map((p) => ({
        code: p.code,
        name: p.name,
        rashi: RASHIS[p.rashiIndex].en,
        degreeInRashi: p.degreeInRashi,
        house: p.house,
        nakshatra: p.nakshatra,
        pada: p.pada
      }))
    });
  };
  const handleDownloadPdf = async () => {
    if (!submittedChart) return;
    setPdfLoading(true);
    setPdfError(null);
    try {
      const res = await fetch("/api/v1/kundali/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: submittedChart.name || "Jatak",
          gender: submittedChart.gender,
          dob: submittedChart.dob,
          tob: submittedChart.tob,
          place: submittedChart.place,
          lat: submittedChart.lat,
          lon: submittedChart.lon,
          ayanamsa: submittedChart.result.ayanamsa,
          lagnaIndex: submittedChart.result.lagnaIndex,
          lagnaName: RASHIS[submittedChart.result.lagnaIndex].en,
          lagnaDeg: submittedChart.result.lagnaDeg,
          moonName: RASHIS[submittedChart.result.moonIndex].en,
          sunName: RASHIS[submittedChart.result.sunIndex].en,
          nakshatra: submittedChart.result.nakshatra,
          pada: submittedChart.result.pada,
          mulank: submittedChart.result.mulank,
          bhagyank: submittedChart.result.bhagyank,
          planets: submittedChart.result.planets.map((p) => ({
            code: p.code,
            name: p.name,
            rashi: RASHIS[p.rashiIndex].en,
            degreeInRashi: p.degreeInRashi,
            house: p.house,
            nakshatra: p.nakshatra,
            pada: p.pada
          }))
        })
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.message || "Could not generate Kundali PDF right now.");
      }
      const blob = await res.blob();
      const safeName = (submittedChart.name || "Jatak").replace(/[^a-zA-Z0-9_-]+/g, "_");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Kundali_${safeName}_${submittedChart.dob}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : "PDF export failed.");
    } finally {
      setPdfLoading(false);
    }
  };
  const handleBookReading = (e) => {
    e.preventDefault();
    setBookingError(null);
    if (!bookConsent) {
      setBookingError("Please accept the privacy consent checkbox.");
      return;
    }
    if (!bookPhone.trim() || !bookEmail.trim()) {
      setBookingError("Please enter both your phone number and email address.");
      return;
    }
    const primaryConsultant = consultants[0];
    const slot = consultationSlots[0]?.timeLabel || "10:00 AM – 10:45 AM IST";
    const nextDate = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
    const created = bookConsultation({
      service: "Astrology",
      consultantId: primaryConsultant?.id || "cons-maniesh",
      consultantName: primaryConsultant?.name || "Acharya Maniesh RK Sharma",
      date: nextDate,
      slotLabel: slot,
      mode: "Video",
      fee: 0,
      paymentMode: "Enquiry Only",
      paymentStatus: "Enquiry Pending",
      customerName: submittedChart?.name || name.trim() || "Kundali Seeker",
      customerPhone: bookPhone.trim(),
      customerEmail: bookEmail.trim(),
      birthDetails: {
        birthDate: submittedChart?.dob || dob,
        birthTime: submittedChart?.tob || tob,
        birthPlace: submittedChart?.place || cityName,
        question: bookQuestion.trim() || `Free Kundali follow-up (Lagna: ${submittedChart ? RASHIS[submittedChart.result.lagnaIndex].en : ""}, Moon: ${submittedChart ? RASHIS[submittedChart.result.moonIndex].en : ""})`,
        privacyConsent: true
      },
      isCustomRequest: true
    });
    setBookingRef(created.id);
  };
  return <StorefrontLayout>
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex flex-col gap-8">
        {
    /* Centered Header */
  }
        <section className="relative overflow-hidden rounded-2xl border-[1.5px] border-[#DFCEB0] bg-[#FDF9F0] shadow-[0_14px_36px_-18px_rgba(139,71,38,0.22)] px-6 sm:px-10 py-10 sm:py-12 text-center flex flex-col items-center gap-3">
          <KundaliStickArtBg />
          <div aria-hidden="true" className="pointer-events-none absolute inset-[4px] rounded-[13px] border border-[#C3A362]/28" />
          <div className="relative z-10 flex flex-col items-center gap-3 max-w-2xl">
            <span className="font-label text-[10.5px] sm:text-[11px] text-[#8B4726] uppercase tracking-[0.14em] font-semibold">
              Lahiri Ayanamsa (Chitrapaksha)
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface">
              Free Janma Kundali Maker
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-xl">
              Generate your Vedic Lagna chart (North Indian style), interactive 3D Horoscope Wheel, Moon sign, Nakshatra,
              Mulank, Bhagyank, and downloadable PDF summary instantly.
            </p>
          </div>
        </section>

        {
    /* Form + Live Chart Grid */
  }
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {
    /* Birth Details Form */
  }
          <form
    onSubmit={handleGenerate}
    className="lg:col-span-5 glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4 relative z-20"
  >
            <h2 className="font-headline text-headline-md text-light-on-surface">Enter Birth Details</h2>

            <GlassInput
    label="Full Name"
    type="text"
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder="Enter full name"
  />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <GlassSelect
    label="Gender"
    value={gender}
    onChange={(e) => setGender(e.target.value)}
  >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </GlassSelect>
              <AstroDatePicker
    label="Date of Birth"
    value={dob}
    onChange={setDob}
    required
  />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <GlassInput
    label="Time of Birth (IST 24-hr)"
    type="time"
    value={tob}
    onChange={(e) => setTob(e.target.value)}
    required
    className="tabular-nums"
  />
              <GlassInput
                label="Place of Birth"
                type="text"
                list="kundali-world-cities"
                placeholder="Enter any city, village, or place"
                value={cityName}
                onChange={(e) => handleCityChange(e.target.value)}
              />
              <datalist id="kundali-world-cities">
                {WORLD_CITIES.map((c) => (
                  <option key={c.name} value={c.label} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <GlassInput
    label="Latitude"
    type="number"
    step="0.0001"
    value={customLat}
    onChange={(e) => setCustomLat(e.target.value)}
    required
    className="tabular-nums"
  />
              <GlassInput
    label="Longitude"
    type="number"
    step="0.0001"
    value={customLon}
    onChange={(e) => setCustomLon(e.target.value)}
    required
    className="tabular-nums"
  />
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {formError && <p className="font-mono text-xs text-error text-center w-full">{formError}</p>}
              <GlassButton type="submit" variant="primary" size="lg" rounded="xl" fullWidth>
                Generate Kundali
              </GlassButton>
              {submittedChart && <GlassButton
    type="button"
    variant="gold"
    size="md"
    rounded="xl"
    fullWidth
    onClick={handleDownloadPdf}
    disabled={pdfLoading}
  >
                  {pdfLoading ? "Generating PDF..." : "Download Kundali PDF"}
                </GlassButton>}
              {pdfError && <p className="font-mono text-xs text-error text-center w-full">{pdfError}</p>}
            </div>
          </form>

          {
    /* Chart & Core Summary */
  }
          {!submittedChart && <div className="lg:col-span-7 glass-card rounded-2xl p-8 sm:p-10 flex flex-col items-center justify-center text-center gap-3 min-h-[340px]">
              <span className="material-symbols-outlined text-[36px] text-light-primary" aria-hidden="true">
                auto_awesome
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Your Vedic Birth Chart Awaits
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                Enter your date, time, and city of birth to generate your North Indian Lagna Kundali, Moon sign,
                Nakshatra, Mulank, planetary table, and interactive 3D horoscope wheel.
              </p>
            </div>}
          {submittedChart && <div className="lg:col-span-7 flex flex-col gap-5">
              <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant/60 pb-3">
                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">
                      Lagna Chart (North Indian)
                    </h2>
                    <p className="font-body text-xs text-light-on-surface-variant tabular-nums">
                      {submittedChart.name || "Jatak"} · {submittedChart.dob} · {submittedChart.tob} IST ·{" "}
                      {submittedChart.place} · Ayanamsa: {submittedChart.result.ayanamsa.toFixed(2)}°
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <GlassButton
    size="xs"
    variant={scriptMode === "en" ? "primary" : "secondary"}
    onClick={() => setScriptMode("en")}
  >
                      EN
                    </GlassButton>
                    <GlassButton
    size="xs"
    variant={scriptMode === "hi" ? "primary" : "secondary"}
    onClick={() => setScriptMode("hi")}
  >
                      हिन्दी
                    </GlassButton>
                    <GlassButton
    size="xs"
    variant="gold"
    onClick={handleDownloadPdf}
    disabled={pdfLoading}
  >
                      {pdfLoading ? "PDF..." : "Download PDF"}
                    </GlassButton>
                    <GlassButton size="xs" variant="outline" onClick={() => window.print()}>
                      Print
                    </GlassButton>
                  </div>
                </div>

                {
    /* Key Cards */
  }
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="glass-subtle rounded-xl p-3 text-center">
                    <span className="font-label text-[11px] text-light-on-surface-variant block">Lagna (Ascendant)</span>
                    <strong className="font-title text-sm text-light-primary">
                      {scriptMode === "hi" ? RASHIS[submittedChart.result.lagnaIndex].hi : RASHIS[submittedChart.result.lagnaIndex].en.split(" ")[0]}
                    </strong>
                    <span className="block text-[11px] text-light-on-surface-variant tabular-nums">
                      {submittedChart.result.lagnaDeg.toFixed(1)}°
                    </span>
                  </div>
                  <div className="glass-subtle rounded-xl p-3 text-center">
                    <span className="font-label text-[11px] text-light-on-surface-variant block">Moon Sign (Rashi)</span>
                    <strong className="font-title text-sm text-light-primary">
                      {scriptMode === "hi" ? RASHIS[submittedChart.result.moonIndex].hi : RASHIS[submittedChart.result.moonIndex].en.split(" ")[0]}
                    </strong>
                    <span className="block text-[11px] text-light-on-surface-variant">
                      {RASHIS[submittedChart.result.moonIndex].en.split(" ")[1]?.replace(/[()]/g, "") || ""}
                    </span>
                  </div>
                  <div className="glass-subtle rounded-xl p-3 text-center">
                    <span className="font-label text-[11px] text-light-on-surface-variant block">Nakshatra · Pada</span>
                    <strong className="font-title text-xs text-light-primary block truncate">
                      {submittedChart.result.nakshatra.split(" ")[0]}
                    </strong>
                    <span className="block text-[11px] text-light-on-surface-variant tabular-nums">
                      Pada {submittedChart.result.pada}
                    </span>
                  </div>
                  <div className="glass-subtle rounded-xl p-3 text-center">
                    <span className="font-label text-[11px] text-light-on-surface-variant block">Mulank / Bhagyank</span>
                    <strong className="font-title text-sm text-light-primary tabular-nums">
                      {submittedChart.result.mulank} / {submittedChart.result.bhagyank}
                    </strong>
                    <span className="block text-[11px] text-light-on-surface-variant">Numerology</span>
                  </div>
                </div>

                <NorthIndianChart result={submittedChart.result} scriptMode={scriptMode} />

                <p className="font-body text-[11px] text-light-on-surface-variant text-center">
                  Disclaimer: This free Kundali uses standard Lahiri (Chitrapaksha) Ayanamsa calculations for
                  preliminary guidance. For detailed Dasha, divisional charts (Varga), and remedies, consult our Acharya.
                </p>
              </div>
            </div>}
        </section>

        {
    /* Animated 3D Horoscope Wheel for the Generated Chart */
  }
        {submittedChart && <section className="rounded-2xl bg-gradient-to-b from-[#060a1e] via-[#09112b] to-[#040716] border border-white/15 p-6 sm:p-8 flex flex-col items-center gap-4 text-center shadow-xl">
            <div>
              <span className="font-label text-xs uppercase tracking-[0.14em] text-solar-gold font-semibold">
                Interactive 3D Zodiac Wheel
              </span>
              <h2 className="font-headline text-headline-md text-white mt-1">
                Your 3D Vedic Horoscope Wheel
              </h2>
              <p className="font-body text-xs sm:text-sm text-dark-on-surface-variant mt-1 max-w-xl">
                Hover to pause rotation and click any zodiac sign to inspect its ruling planet, element, and planetary
                placements from your chart.
              </p>
            </div>
            <HoroscopeWheel3D
    compact
    highlightLagnaIndex={submittedChart.result.lagnaIndex}
    highlightMoonIndex={submittedChart.result.moonIndex}
    planets={submittedChart.result.planets.map((p) => ({
      code: p.code,
      rashiIndex: p.rashiIndex
    }))}
  />
          </section>}

        {
    /* Planetary Positions Table */
  }
        {submittedChart && <section className="glass-card rounded-2xl p-5 sm:p-6 overflow-x-auto">
            <h2 className="font-headline text-headline-md text-light-on-surface mb-4">
              Planetary Positions (Sidereal Lahiri)
            </h2>
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant text-xs font-label uppercase text-light-on-surface-variant">
                  <th className="py-2.5 pr-4">Planet</th>
                  <th className="py-2.5 pr-4">Sign (Rashi)</th>
                  <th className="py-2.5 pr-4">Degree</th>
                  <th className="py-2.5 pr-4">House</th>
                  <th className="py-2.5 pr-4">Nakshatra</th>
                  <th className="py-2.5">Pada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/50 text-sm font-body tabular-nums">
                {submittedChart.result.planets.map((p) => {
    const sign = RASHIS[p.rashiIndex];
    return <tr key={p.code} className="hover:bg-white/60">
                      <td className="py-2.5 pr-4 font-semibold text-light-on-surface">
                        {p.code} · {p.name}
                      </td>
                      <td className="py-2.5 pr-4 text-light-on-surface-variant">
                        {sign.en}
                      </td>
                      <td className="py-2.5 pr-4">{p.degreeInRashi.toFixed(2)}°</td>
                      <td className="py-2.5 pr-4">{p.house}</td>
                      <td className="py-2.5 pr-4 text-light-on-surface-variant">{p.nakshatra.replace(/\s*\([^)]*\)/g, "")}</td>
                      <td className="py-2.5">{p.pada}</td>
                    </tr>;
  })}
              </tbody>
            </table>
          </section>}

        {
    /* Full Reading Request wired to backend POST /api/v1/consultations */
  }
        <section className="glass-card-elevated rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center gap-5">
          <div className="max-w-2xl">
            <span className="font-label text-xs text-light-primary uppercase tracking-[0.14em] font-semibold">
              Acharya Guidance · Full Consultation
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface mt-1">
              Book a Detailed Kundali Analysis
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant mt-1">
              Request personalized guidance on career, marriage, Mahadasha, or authentic Nepal Rudraksha recommendations.
            </p>
          </div>

          {bookingRef ? <div className="glass-subtle rounded-xl p-5 max-w-lg w-full text-center flex flex-col gap-3">
              <p className="font-title text-base text-success font-semibold">
                Thank you! Your consultation request is registered ({bookingRef})
              </p>
              <p className="font-body text-xs text-light-on-surface-variant">
                Our team will reach out shortly to confirm your consultation slot.
              </p>
              <div className="flex flex-wrap justify-center gap-2.5">
                <GlassButton size="sm" variant="primary" onClick={() => navigate("astrology")}>
                  View Consultation Slots
                </GlassButton>
                <GlassButton size="sm" variant="secondary" onClick={() => navigate("shop")}>
                  Shop All Products
                </GlassButton>
              </div>
            </div> : <form onSubmit={handleBookReading} className="w-full max-w-2xl flex flex-col gap-3 text-left">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <GlassInput
    label="Phone Number (WhatsApp / Call)"
    type="tel"
    value={bookPhone}
    onChange={(e) => setBookPhone(e.target.value)}
    placeholder="+91 98XXXXXXXX"
    required
  />
                <GlassInput
    label="Email Address"
    type="email"
    value={bookEmail}
    onChange={(e) => setBookEmail(e.target.value)}
    placeholder="Enter your email address"
    required
  />
              </div>
              <GlassInput
    label="Your Primary Question (Optional)"
    type="text"
    value={bookQuestion}
    onChange={(e) => setBookQuestion(e.target.value)}
    placeholder="e.g. Career, marriage, or Rudraksha / gemstone guidance"
  />
              <label className="inline-flex items-center gap-2 text-xs font-body text-light-on-surface-variant cursor-pointer">
                <input
    type="checkbox"
    checked={bookConsent}
    onChange={(e) => setBookConsent(e.target.checked)}
    className="rounded border-light-outline text-light-primary"
  />
                <span>I consent to sharing my birth details solely for this consultation request.</span>
              </label>
              {bookingError && <p className="font-mono text-xs text-error">{bookingError}</p>}
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <GlassButton type="submit" variant="gold" size="lg" rounded="xl">
                  Request Consultation
                </GlassButton>
                <GlassButton type="button" variant="secondary" size="lg" rounded="xl" onClick={() => navigate("shop")}>
                  Shop All Products
                </GlassButton>
              </div>
            </form>}
        </section>
      </main>
    </StorefrontLayout>;
};
export {
  KundaliPage
};
