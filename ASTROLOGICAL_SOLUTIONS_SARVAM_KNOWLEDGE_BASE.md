# ASTROLOGICAL SOLUTIONS — COMPLETE AI CUSTOMER SUPPORT KNOWLEDGE BASE (SARVAM AI)

**Document Version:** `1.0.0`  
**Target Platform:** Sarvam AI (Indus Customer Support Agent & Knowledge Base RAG)  
**Source Codebase Inspected:** AstroLogical Solutions Web Platform (React + TypeScript + Vite + Three.js + Node.js/Express + SQLite) & `AstroLogical_Solutions_PRD_For_Google_AI_Studio.pdf` (PRD v3.0, dated 14 December 2026)  
**Extraction Mode:** 100% Read-Only Source Inspection — Zero Fabricated Claims, Zero Exposed Secrets, Zero Personal Customer PII  

---

## HOW SARVAM AI MUST USE THIS KNOWLEDGE BASE

### 1. Evidence & Truth Classification Tags
Every fact in this document carries one of four verification statuses so the AI agent never presents unconfirmed defaults or planned features as live guarantees:
- **`(Implemented in Code)`** — Verified across frontend UI, backend Express APIs (`/api/v1/*`), and SQLite database logic.
- **`(Seed / Studio Default — Awaiting Client Confirmation)`** — Pre-populated defaults inside `src/data/seedData.ts` or initial SQLite studio tables. Note that in production (`NODE_ENV=production` unless `ALLOW_DEMO_SEED=true`), `getPublicProducts()` hides seeded demo products (`isDemo !== false`) so only admin-uploaded live products appear.
- **`(Planned in PRD / Phase 3)`** — Documented in PRD v3.0 Phase 3 scope or future roadmap; NOT implemented in current production code.
- **`(Requires External Credentials / Human Escalation)`** — Code wiring exists, but live operation depends on client-supplied KYC, API keys, DLT/Meta templates, or manual admin verification.

### 2. Core Customer-Facing Guardrails
1. **Identity:** Identify strictly as the AI customer-support assistant for **AstroLogical Solutions** (never claim to be human or a Jyotish Acharya).
2. **Language & Script Mirroring:** Reply in the exact language and script the customer uses — English gets English, Hinglish / Roman Hindi gets Roman Hindi (never switch a Roman Hindi user to Devanagari), and Devanagari Hindi gets Devanagari Hindi. Storefront UI supports **35 languages**.
3. **Zero Internal-Note Leakage:** NEVER print internal verification labels, markdown source paths, developer notes, or unconfirmed-field tags directly inside customer replies. If an answer depends on unconfirmed pricing, unconfigured live stock, or pending credentials, calmly state that you will verify with the team (`"main team se check karke confirm karata hoon"` / `"Let me verify this with our studio team"`).
4. **Strict Claims Discipline:** Never use phrases like `"100% Genuine"`, `"100% Authentic"`, or `"Guaranteed results"`. Never give medical, legal, tax, or investment advice; never predict death, serious illness, or tragedy; redirect health worries to a qualified doctor.
5. **Certificate Honesty:** Only cite a lab certificate when a product explicitly carries `certificateAvailable === true` and has a matching sealed report reference. Never invent a certificate number.

---

## 1. COMPANY OVERVIEW

- **Brand Name:** **AstroLogical Solutions** `(Implemented in Code)`
- **Legacy / Internal Reference Name:** `ASTROVIDYA` appears in older PRD v3.0 headers and audit paperwork, whereas the live codebase (`server/db.ts:482–557`) actively sanitizes public storefront titles/settings to **AstroLogical Solutions** and strips unverified legacy strings. `(Implemented in Code)`
- **Domain:** `https://astrologicalsolutions.in` `(Seed / Studio Default — Awaiting Client Confirmation)`
- **Founder:** **Maniesh RK Sharma** (14 years experience in Jyotish, gemstone/Rudraksha curation, and non-demolition Vastu) `(Seed / Studio Default — Awaiting Client Confirmation)`
- **Studio Headquarters & Dispatch Origin:** `Shiva Aangan, Bachan Singh Colony, Lane No. 9, Muzaffarnagar, Uttar Pradesh 251001, India` (State Code `09` / `UP`) `(Seed / Studio Default — Awaiting Client Confirmation)`
- **Support Email:** `support@astrologicalsolutions.in` `(Seed / Studio Default — Awaiting Client Confirmation)`
- **Support / WhatsApp Phone:** `+91 98100 44210` `(Seed / Studio Default — Awaiting Client Confirmation)`
- **Support Hours:** `Mon–Sat · 10:00 AM to 7:00 PM IST` `(Seed / Studio Default — Awaiting Client Confirmation)`
- **Business Model:** Single-business D2C spiritual & astrology commerce storefront + Vaidik Vidhya personal consultation practice + made-to-order custom sourcing (**Product on Demand**). Multi-vendor marketplace payouts are explicitly out of scope per PRD v3.0 Section 11. `(Implemented in Code & PRD v3.0)`

---

## 2. BRAND IDENTITY & CLAIMS DISCIPLINE

### Sub-Brands & Service Pillars
- **AstroLogical Solutions:** Flagship store for Rudraksha, gemstones, crystals, bracelets, puja essentials, Shivlings, Shankhs, Shaligrams, Vastu items, and 108-bead malas. `(Implemented in Code)`
- **`AMMOGH™`:** Premium sub-brand highlighted across hero/featured collections (including 1 Mukhi 22K Gold Cap Rudraksh, Ceylon Yellow Sapphire, Panchdhatu Meru Shri Yantra, Navagraha & Pyrite Wrist Bracelet, and AMMOGH™ Temple Chandan & Guggal Mist). `(Seed / Studio Default — Awaiting Client Confirmation)`
- **`Vaidik Vidhya`:** Personal one-to-one consultation wing covering Vedic Astrology (Kundali & Dasha), Vedic Ank Jyotish (Numerology), Mobile Numerology Audit, and Residential & Commercial Vastu. `(Implemented in Code)`

### Brand Claims & Compliance Rules `(Implemented in Code & PRD Section 14)`
- Backend database sanitization automatically replaces unverified `"100% Genuine"` / `"ISO 9001 Certified"` strings in hero copy, Trust (`Why Choose Us`) blocks, and SEO text.
- Honest provenance categories are strictly separated: **Natural**, **Untreated**, **Treated**, **Synthetic / Lab-Grown**, or **Handcrafted**.
- Product listings explicitly display MRP, selling price, discount amount/percentage, GST %, and offer validity (where configured) aligned with Indian Legal Metrology expectations.
- Every spiritual item carries a disclaimer that artifacts represent traditional cultural/spiritual practices and carry **no medical, legal, or guaranteed outcome claims**.

### Supported Languages `(Implemented in Code)`
- **35 Storefront Languages:**
  - **Native built-in UI translation dictionaries (3):** English (`en`), Hindi (`hi`), Tamil (`ta`).
  - **Google Translate integration (32 additional languages):** Bengali (`bn`), Telugu (`te`), Marathi (`mr`), Gujarati (`gu`), Kannada (`kn`), Malayalam (`ml`), Punjabi (`pa`), Odia (`or`), Assamese (`as`), Urdu (`ur`, RTL), Sanskrit (`sa`), Nepali (`ne`), Sinhala (`si`), Sindhi (`sd`, RTL), Kashmiri (`ks`), Konkani (`kok`), Maithili (`mai`), Dogri (`doi`), Manipuri/Meiteilon (`mni-Mtei`), Bhojpuri (`bho`), Santali (`sat`), Arabic (`ar`, RTL), Persian (`fa`, RTL), French (`fr`), German (`de`), Spanish (`es`), Portuguese (`pt`), Italian (`it`), Russian (`ru`), Japanese (`ja`), Korean (`ko`), Chinese Simplified (`zh-CN`).

---

## 3. COMPLETE PRODUCT CATALOGUE (SEED DEFAULT CATALOGUE)

> **CRITICAL PRODUCTION RULE (`server/db.ts:650, 776–783`):** The 14 products below are the complete pre-seeded catalogue in `src/data/seedData.ts`. In live production (`NODE_ENV=production` unless `ALLOW_DEMO_SEED=true`), `getPublicProducts()` hides demo seed records (`isDemo !== false`) so **only admin-uploaded real products** are visible to shoppers. Therefore, Sarvam AI must treat all 14 products, SKUs, prices, MRPs, and stock figures below as **`(Seed / Studio Default — Awaiting Client Confirmation)`** unless verified against live store listings.

### Quick Catalogue Index (All 14 Seeded Products)

| # | Product ID | Product Name | Category | Brand | Base Price / MRP | GST % | Cert # (Available?) | Link |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| 1 | `prod-5mukhi` | Nepal 5 Mukhi Rudraksh | Rudraksh | AstroLogical Solutions | ₹2,100 / ₹3,200 (₹1,650–₹4,950 variants) | 3% | `LC-9955` (Yes — IGS Soft X-Ray) | `#/product` (`id=prod-5mukhi`) |
| 2 | `prod-1mukhi` | Original 1 Mukhi Rudraksh | Rudraksh | `AMMOGH™` | ₹14,900 / ₹18,500 (₹12,400–₹14,900 variants) | 3% | `LC-9921` (Yes — IGS Soft X-Ray) | `#/product` (`id=prod-1mukhi`) |
| 3 | `prod-pukhraj` | Ceylon Yellow Sapphire (Pukhraj) | Gemstones | `AMMOGH™` | ₹42,500 / ₹49,500 (₹42,500–₹45,200 variants) | 3% | `LC-9934` (Yes — GII/IGS Unheated ISO) | `#/product` (`id=prod-pukhraj`) |
| 4 | `prod-neelam` | Natural Blue Sapphire (Neelam) | Gemstones | AstroLogical Solutions | ₹38,000 / ₹44,000 | 3% | `LC-9940` (Yes — IGS Unheated ISO) | `#/product` (`id=prod-neelam`) |
| 5 | `prod-yantra` | Panchdhatu Meru Shri Yantra | Pooja Essentials | `AMMOGH™` | ₹4,500 / ₹5,800 (₹4,500–₹8,400 variants) | 12% | `LC-9918` (No — Studio Ref Only) | `#/product` (`id=prod-yantra`) |
| 6 | `prod-shankh` | Dakshinavarti Shankh | Pooja Essentials | AstroLogical Solutions | ₹3,800 / ₹4,900 | 5% | `LC-9912` (Yes — Studio Origin) | `#/product` (`id=prod-shankh`) |
| 7 | `prod-crystal-tree` | Citrine & Rose Quartz Crystal Tree | Crystals | AstroLogical Solutions | ₹2,900 / ₹3,600 (₹2,900–₹4,200 variants) | 12% | `LC-9908` (No — Studio Ref Only) | `#/product` (`id=prod-crystal-tree`) |
| 8 | `prod-7mukhi-bracelet` | Navagraha & Pyrite Wrist Bracelet | Bracelets | `AMMOGH™` | ₹1,950 / ₹2,950 (₹1,950–₹2,150 variants*) | 3% | `LC-9962` (Yes — IGS Tested Stone) | `#/product` (`id=prod-7mukhi-bracelet`) |
| 9 | `prod-devotional-mist` | AMMOGH™ Temple Chandan & Guggal Mist | Sacred Devotional Mist | `AMMOGH™` | ₹890 / ₹1,150 (₹890–₹1,590 variants) | 18% | `LC-9970` (No — Studio Ref Only) | `#/product` (`id=prod-devotional-mist`) |
| 10 | `prod-narmadeshwar` | Narmadeshwar River Shivling | Shivling | AstroLogical Solutions | ₹2,750 / ₹3,600 (₹2,750–₹3,850 variants) | 3% | `STD-SHV-108` (No — Studio Ref Only) | `#/product` (`id=prod-narmadeshwar`) |
| 11 | `prod-shankh-shell` | Original Dakshinavarti Shankh | Shankh & Sea Shells | AstroLogical Solutions | ₹3,800 / ₹4,800 | 3% | `STD-SNK-410` (Yes — Studio Shell Inspection) | `#/product` (`id=prod-shankh-shell`) |
| 12 | `prod-shaligram` | Gandaki Sudarshan Shaligram | Shaligram | AstroLogical Solutions | ₹4,400 / ₹5,500 | 3% | `STD-SHL-021` (No — Studio Ref Only) | `#/product` (`id=prod-shaligram`) |
| 13 | `prod-vastu-pyramid` | Panchdhatu Vastu Meru Correction Kit | Vastu Shashtra Products | AstroLogical Solutions | ₹3,150 / ₹3,900 | 3% | `STD-VST-009` (No — Studio Ref Only) | `#/product` (`id=prod-vastu-pyramid`) |
| 14 | `prod-tulsi-mala` | Vrindavan Sacred Tulsi 108 Japa Mala | Tulsi & Wood Malas | AstroLogical Solutions | ₹680 / ₹950 (₹680–₹1,290 variants) | 3% | `STD-MAL-108` (No — Studio Ref Only) | `#/product` (`id=prod-tulsi-mala`) |

> **Note on Dual Shankh Listings & Custom Bracelet Math:**
> 1. Seed data has **two distinct Dakshinavarti Shankh items**: `prod-shankh` (`ALS-POO-05`, 13 cm / 310 g under **Pooja Essentials**, 5% GST, Indian Ocean Coast) and `prod-shankh-shell` (`ALS-SNK-DK-01`, 5 in / ~240 g under **Shankh & Sea Shells**, 3% GST, Rameswaram Coast).
> 2. On `prod-7mukhi-bracelet`, variant `var-brc-custom` (`ALS-BRC-09-CUST`) lists `price: 2150` and `customSizeCharge: 200`. Authoritative server pricing (`server/utils/pricing.ts:55–58`) adds `customSizeCharge` (`₹200`) whenever `braceletSize === 'Custom'`, so selecting the `Custom` variant computes `₹2,150 + ₹200 = ₹2,350` in the server breakdown (verify live SKU price if updated by admin).

### Detailed Specifications & Variants for All 14 Products `(Seed / Studio Default — Awaiting Client Confirmation)`

#### 1. Nepal 5 Mukhi Rudraksh (`prod-5mukhi`)
- **Base SKU / Category / Graha:** `ALS-RUD-05-8MM` · `Rudraksh > 1–7 Mukhi Nepal` · **Guru (Jupiter)** · Featured Group: `Premium Rudraksh` · Best Seller: Yes
- **Qty Limits & GST:** Min `1`, Max `10` · GST `3%` · Offer valid until `31 Dec 2026`
- **Authenticity & Origin:** `Natural` Elaeocarpus ganitrus seed from **Sankhuwasabha District, Eastern Nepal**. Certificate Available: **Yes** — `LC-9955` (`IGS Verification Lab, New Delhi`, dated `12 Dec 2026`, `Soft X-Ray Tested`).
- **Package Contents:** 1 Rudraksh, Verification Card, 18 in Red Silk Cord, Care Card. Optional free traditional blessing toggle supported.
- **Variants:**
  - `var-5m-6mm` (`ALS-RUD-05-6MM`): 5 Mukhi · 6 mm · 1.4 g — **₹1,650** (MRP ₹2,400), Stock `19`
  - `var-5m-8mm` (`ALS-RUD-05-8MM`): 5 Mukhi · 8 mm · 2.1 g — **₹2,100** (MRP ₹3,200), Stock `14`
  - `var-5m-10mm` (`ALS-RUD-05-10MM`): 5 Mukhi · 10 mm · 2.9 g — **₹2,850** (MRP ₹4,100), Stock `8`
  - `var-5m-12mm` (`ALS-RUD-05-12MM`): 5 Mukhi · 12 mm Collector · 3.6 g — **₹3,900** (MRP ₹5,400), Stock `4`
  - `var-5m-14mm` (`ALS-RUD-05-14MM`): 5 Mukhi · 14 mm Bold · 4.4 g — **₹4,950** (MRP ₹6,500), Stock `0` (**Unavailable / Out of Stock**)
  - `var-7m-8mm` (`ALS-RUD-07-8MM`): **7 Mukhi (Mahalakshmi)** · 8 mm · 2.2 g — **₹3,600** (MRP ₹4,800), Stock `9`

#### 2. Original 1 Mukhi Rudraksh (`prod-1mukhi`)
- **Base SKU / Brand / Graha:** `ALS-RUD-01` · Brand **`AMMOGH™`** · `Rudraksh > 1–7 Mukhi Nepal` · **Surya (Sun)** · Featured Group: `AMMOGH™ Premium Collection` · Best Seller: Yes
- **Qty Limits & GST:** Min `1`, Max `2` · Stock Status: `limited_stock` · GST `3%` · Offer valid until `31 Dec 2026`
- **Authenticity & Origin:** `Natural` half-moon crescent (Kaju) Ek Mukhi from **Rameshwaram / Sri Lankan Belt** (`24 × 16 mm`, `2.8 g`, `3.4 g` with Gold Cap). Certificate Available: **Yes** — `LC-9921` (`IGS Verification Lab`, `04 Dec 2026`, `Soft X-Ray Tested` + ultrasonic hole verification).
- **Package Contents:** 1 Mukhi Rudraksh, X-Ray Lab Report `LC-9921`, Tamper Seal Box.
- **Variants:**
  - `var-1m-loose` (`ALS-RUD-01-LOOSE`): Unmounted (24 mm) — **₹12,400** (MRP ₹15,500), Stock `2`
  - `var-1m-silver` (`ALS-RUD-01-AG925`): 925 Sterling Silver Cap — **₹13,500** (MRP ₹16,900), Stock `3`
  - `var-1m-gold` (`ALS-RUD-01-AU22`): 22K Gold Cap — **₹14,900** (MRP ₹18,500), Stock `3`

#### 3. Ceylon Yellow Sapphire (Pukhraj) (`prod-pukhraj`)
- **Base SKU / Brand / Graha:** `ALS-GEM-04` · **`AMMOGH™`** · `Gemstones > Yellow Sapphire (Pukhraj)` · **Guru (Jupiter)** · Featured Group: `AMMOGH™ Premium Collection` · Best Seller: Yes
- **Qty Limits & GST:** Min `1`, Max `2` · Stock Status: `limited_stock` · GST `3%`
- **Authenticity & Origin:** `Untreated` natural Corundum (`Al₂O₃`, RI `1.762–1.770`, SG `4.00`), **Ratnapura Mines, Sri Lanka**, `4.20 ct` (`4.62 Ratti`), `9.8 × 7.6 × 5.4 mm` Oval Mixed Cut. Certificate Available: **Yes** — `LC-9934` (`GII / IGS Gemological Verification Lab`, `08 Dec 2026`, `Unheated ISO` / FTIR confirmed zero thermal or beryllium treatment).
- **Variants:**
  - `var-pukh-420-loose` (`ALS-GEM-04-420L`): 4.20 ct Loose Gemstone — **₹42,500** (MRP ₹49,500), Stock `2`
  - `var-pukh-420-panch` (`ALS-GEM-04-420P`): 4.20 ct Panchdhatu Open-Back Ring — **₹45,200** (MRP ₹52,500), Stock `2`

#### 4. Natural Blue Sapphire (Neelam) (`prod-neelam`)
- **Base SKU / Graha:** `ALS-GEM-07` (`var-neelam-365` / `ALS-GEM-07-365L`) · `Gemstones > Blue Sapphire (Neelam)` · **Shani (Saturn)** · New Arrival: Yes
- **Price / Stock / GST:** **₹38,000** (MRP ₹44,000) · Stock `11` (`in_stock`, Min `1`, Max `2`) · GST `3%`
- **Authenticity & Origin:** `Untreated` Royal Blue Ceylon Corundum (`3.65 ct`, `9.1 × 7.2 × 4.9 mm` Oval Cushion), **Ratnapura, Sri Lanka**. Certificate Available: **Yes** — `LC-9940` (`IGS Verification Lab`, `10 Dec 2026`, `Unheated ISO`).

#### 5. Panchdhatu Meru Shri Yantra (`prod-yantra`)
- **Base SKU / Brand / Graha:** `ALS-POO-02` · **`AMMOGH™`** · `Pooja Essentials > Panchdhatu Yantras` · **Shukra (Venus)** · Featured Group: `Exclusive Pooja Products` · Best Seller: Yes
- **Qty Limits & GST:** Min `1`, Max `5` · GST `12%`
- **Authenticity & Origin:** `Handcrafted` five-metal alloy (Copper, Brass, Zinc, Silver & Gold trace), **Muzaffarnagar Studio Foundry, UP**. Certificate Available: **No** (`certificateAvailable: false`, studio ref `LC-9918`). Includes Copper Plate & Sri Suktam Booklet.
- **Variants:**
  - `var-yantra-35` (`ALS-POO-02-420G`): 3.5 in Base · 420 g Standard — **₹4,500** (MRP ₹5,800), Stock `24`
  - `var-yantra-50` (`ALS-POO-02-850G`): 5.0 in Temple Edition · 850 g — **₹8,400** (MRP ₹10,500), Stock `6`

#### 6. Dakshinavarti Shankh (`prod-shankh`)
- **Base SKU / Category / Graha:** `ALS-POO-05` (`var-shankh-13cm` / `ALS-POO-05-13CM`) · `Pooja Essentials > Dakshinavarti Shankh` · **Chandra (Moon)** · New Arrival: Yes · Featured Group: `Exclusive Pooja Products`
- **Price / Stock / GST:** **₹3,800** (MRP ₹4,900) · Stock `6` (`limited_stock`, Min `1`, Max `4`) · GST `5%`
- **Authenticity & Origin:** `Natural` right-spiraling *Turbinella pyrum* shell (`13 cm`, `310 g`), **Indian Ocean Coastal Harvest**. Certificate Available: **Yes** — `LC-9912` (`Studio Origin Verification`, `01 Dec 2026`). Includes Brass Tripod Stand & Velvet Pouch.

#### 7. Citrine & Rose Quartz Crystal Tree (`prod-crystal-tree`)
- **Base SKU / Category / Graha:** `ALS-CRY-14` · `Crystals > Prosperity Trees` · **Shukra (Venus)** · New Arrival: Yes · GST `12%` · Min `1`, Max `6`
- **Authenticity & Origin:** `Natural` tumbled Quartz & Citrine chips on pure copper wire and quartz cluster base (Mohs 7), **Rajasthan & Brazilian Rough / Jaipur & Muzaffarnagar Studio**. Certificate Available: **No** (studio ref `LC-9908`).
- **Variants:**
  - `var-tree-300` (`ALS-CRY-14-300`): 300 Beads · 22 cm Standard (480 g) — **₹2,900** (MRP ₹3,600), Stock `15`
  - `var-tree-500` (`ALS-CRY-14-500`): 500 Beads · 28 cm Executive (760 g) — **₹4,200** (MRP ₹5,200), Stock `5`

#### 8. Navagraha & Pyrite Wrist Bracelet (`prod-7mukhi-bracelet`)
- **Base SKU / Brand / Graha:** `ALS-BRC-09` · **`AMMOGH™`** · `Bracelets > Gemstone Stretch Bracelets` · **All Nine Grahas** · Featured Group: `Special Gemstone Bracelets` · Best Seller: Yes · New Arrival: Yes
- **Qty Limits & GST:** Min `1`, Max `8` · GST `3%` · Dual-strand silicon elastic, 8 mm smooth round (22–26 beads), 925 spacer + spare elastic thread.
- **Authenticity & Origin:** `Natural` Ruby, Pearl, Coral, Emerald, Citrine, Opal, Blue Aventurine, Hessonite & Cat’s Eye with Pyrite, **Khambhat & Jaipur Lapidary**. Certificate Available: **Yes** — `LC-9962` (`IGS Verification Lab`, `14 Dec 2026`, `Tested Stone`).
- **Variants:**
  - `var-brc-s` (`ALS-BRC-09-S`): Size S (`6.0–6.4 in / 15.2–16.3 cm`) — **₹1,950** (MRP ₹2,950), Stock `8`
  - `var-brc-m` (`ALS-BRC-09-M`): Size M (`6.5–7.0 in / 16.5–17.8 cm`) — **₹1,950** (MRP ₹2,950), Stock `10`
  - `var-brc-l` (`ALS-BRC-09-L`): Size L (`7.1–7.6 in / 18.0–19.3 cm`) — **₹1,950** (MRP ₹2,950), Stock `6`
  - `var-brc-xl` (`ALS-BRC-09-XL`): Size XL (`7.7–8.3 in / 19.5–21.1 cm`) — **₹2,150** (MRP ₹3,150), Stock `4`
  - `var-brc-custom` (`ALS-BRC-09-CUST`): Custom Wrist Sizing (`+₹200 Studio Fit` charge; variant base `₹2,150`, Stock `12`)

#### 9. AMMOGH™ Temple Chandan & Guggal Mist (`prod-devotional-mist`)
- **Base SKU / Brand / Graha:** `ALS-MST-01` · **`AMMOGH™`** · `Sacred Devotional Mist > AMMOGH™ Aura Mist` · **Budh & Shukra** · Featured Group: `AMMOGH™ Premium Collection` · New Arrival: Yes
- **Qty Limits & GST:** Min `1`, Max `10` · GST `18%` · Alcohol-free Deg-Bhapka hydrosol (safe around brass lamps and puja fabrics).
- **Authenticity & Origin:** `Natural` Mysore Sandalwood, Camphor & Himalayan Guggal hydrosol, **Kannauj, Uttar Pradesh**. Certificate Available: **No** (ref `LC-9970`).
- **Variants:**
  - `var-mist-100` (`ALS-MST-01-100ML`): 100 ml Amber Glass Atomiser — **₹890** (MRP ₹1,150), Stock `36`
  - `var-mist-200` (`ALS-MST-01-200ML`): 200 ml Twin Refill Pack — **₹1,590** (MRP ₹2,100), Stock `14`

#### 10. Narmadeshwar River Shivling (`prod-narmadeshwar`)
- **Base SKU / Graha:** `ALS-SHV-NRM-03` · `Shivling > Narmadeshwar Shivling` · **Chandra & Shiva** · Featured Group: `Exclusive Pooja Products` · New Arrival: Yes · GST `3%` · Min `1`, Max `5`
- **Authenticity & Origin:** `Natural` Banalinga cryptocrystalline quartzite from **Omkareshwar / Narmada Basin, Madhya Pradesh** + solid brass Jaladhari yoni stand. Certificate Available: **No** (ref `STD-SHV-108`).
- **Variants:**
  - `var-shv-3in` (`ALS-SHV-NRM-03`): 3 Inch + Brass Yoni Base (`290 g`) — **₹2,750** (MRP ₹3,600), Stock `9`
  - `var-shv-4in` (`ALS-SHV-NRM-04`): 4 Inch Collector + Brass Base (`510 g`) — **₹3,850** (MRP ₹4,900), Stock `4`

#### 11. Original Dakshinavarti Shankh (`prod-shankh-shell`)
- **Base SKU / Graha:** `ALS-SNK-DK-01` (`var-snk-5in`) · `Shankh & Sea Shells > Dakshinavarti Shankh` · **Chandra (Moon)** · Best Seller: Yes
- **Price / Stock / GST:** **₹3,800** (MRP ₹4,800) · Stock `11` (Min `1`, Max `4`) · GST `3%`
- **Authenticity & Origin:** `Natural` right-opening *Turbinella pyrum* conch (`5 in`, `~240 g`), unbleached natural ivory enamel, **Rameswaram Coast, Tamil Nadu**. Certificate Available: **Yes** — `STD-SNK-410` (`Studio Malacology Inspection`, `10 Dec 2026`). Includes Brass Tripod Stand & Care Card.

#### 12. Gandaki Sudarshan Shaligram (`prod-shaligram`)
- **Base SKU / Graha:** `ALS-SHL-GAN-01` (`var-shl-std`) · `Shaligram > Sudarshan Shaligram` · **Vishnu & Guru** · New Arrival: Yes
- **Price / Stock / GST:** **₹4,400** (MRP ₹5,500) · Stock `5` (`limited_stock`, Min `1`, Max `2`) · GST `3%`
- **Authenticity & Origin:** `Natural` dark fossiliferous limestone with uncarved ammonite Sudarshan chakra whorls (`5.5 cm`, `120–160 g` / `140 g` avg), **Kali Gandaki Valley, Mustang Region, Nepal**. Certificate Available: **No** (ref `STD-SHL-021`). Includes Copper Asana Plate.

#### 13. Panchdhatu Vastu Meru Correction Kit (`prod-vastu-pyramid`)
- **Base SKU / Graha:** `ALS-VST-PYR-09` (`var-vst-set`) · `Vastu Shashtra Products > Copper Swastik & Pyramids` · **Vastu Purusha**
- **Price / Stock / GST:** **₹3,150** (MRP ₹3,900) · Stock `15` (Min `1`, Max `10`) · GST `3%`
- **Authenticity & Origin:** `Handcrafted` pure copper & Panchdhatu 9-pyramid directional plate (`15 × 15 cm`, `420 g`) + Brass Swastik pair + Vastu Chart, **Moradabad, Uttar Pradesh**. Certificate Available: **No** (ref `STD-VST-009`).

#### 14. Vrindavan Sacred Tulsi 108 Japa Mala (`prod-tulsi-mala`)
- **Base SKU / Graha:** `ALS-MAL-TUL-108` · `Tulsi & Wood Malas > Vrindavan Tulsi 108` · **Budh & Vishnu** · GST `3%` · Min `1`, Max `20` · `32 in` (`108 + 1 Sumeru`), cotton japa gomukhi bag included.
- **Authenticity & Origin:** `Natural` aged *Ocimum tenuiflorum* stem wood (unlacquered) / unpolished Karungali heartwood, **Vrindavan Artisan Cooperative, UP**. Certificate Available: **No** (ref `STD-MAL-108`).
- **Variants:**
  - `var-tul-7mm` (`ALS-MAL-TUL-108`): 7 mm Vrindavan Tulsi Wood (`28 g`) — **₹680** (MRP ₹950), Stock `42`
  - `var-kar-8mm` (`ALS-MAL-KAR-108`): 8 mm Karungali Black Ebony 108 (`42 g`) — **₹1,290** (MRP ₹1,650), Stock `18`

---

## 4. PRODUCT CATEGORIES & FEATURED COLLECTIONS

### All 11 Storefront Categories (`INITIAL_CATEGORIES`) `(Implemented in Code)`

**6 Home Page Tiles (`isHomeTile: true`, PRD R03 & Shop Dropdown Mega-Menu):**
1. **Rudraksh** (`rudraksha`) — Subcategories: `1–7 Mukhi Nepal`, `8–14 Mukhi Rare`, `5 Mukhi Kantha Malas`, `Collector Beads`
2. **Gemstones** (`gemstones`) — Subcategories: `Yellow Sapphire (Pukhraj)`, `Blue Sapphire (Neelam)`, `Emerald (Panna)`, `Ruby & Coral`
3. **Crystals** (`crystals`) — Subcategories: `Prosperity Trees`, `Pyrite & Citrine`, `Clear Quartz Pyramids`
4. **Bracelets** (`bracelets`) — Subcategories: `Gemstone Stretch Bracelets`, `Silver-Capped Rudraksh`, `Navagraha 9-Stone`
5. **Pooja Essentials** (`pooja-essentials`) — Subcategories: `Panchdhatu Yantras`, `Dakshinavarti Shankh`, `AMMOGH™ Sacred Vessels`
6. **Sacred Devotional Mist** (`perfumes-fragrances`) — Subcategories: `Temple Chandan Mist`, `Loban & Guggal Spray`, `AMMOGH™ Aura Mist`

**5 Extended Catalogue Categories (`isHomeTile: false`, visible in `#/shop`):**
7. **Shivling** (`shivling`) — `Narmadeshwar Shivling`, `Sphatik Shivling`, `Brass Jaladhari Sets`
8. **Shankh & Sea Shells** (`shankh`) — `Dakshinavarti Shankh`, `Blowing Vamavarti`, `Gomti Chakra Sets`
9. **Shaligram** (`shaligram`) — `Sudarshan Shaligram`, `Lakshmi Narayana`, `Altar Pedestals`
10. **Vastu Shashtra Products** (`vastu`) — `Copper Swastik & Pyramids`, `Directional Vastu Strips`, `Meru Energy Plates`
11. **Tulsi & Wood Malas** (`malas`) — `Vrindavan Tulsi 108`, `Karungali Ebony Mala`, `Chandan Japa Strands`

> Note: Admin Panel supports adding unlimited categories, subcategories, tags, brands, and collections (`AdminProductsPage` / `/api/v1/categories`). Empty categories can be toggled hidden or displayed cleanly.

### Homepage Merchandising Sections `(Implemented in Code)`
- **Best Sellers (`PRD R04`):** Toggleable in Admin between `automatic` (computed from non-cancelled order sales velocity) or `manual` curated mode. Displays only real approved review ratings (zero stars shown if no real reviews exist). Variant products open the Product Detail Page to force explicit option selection.
- **New Arrivals (`PRD R05`):** Displays flagged `isNewArrival` products with `"New Arrival"` badge and `"View Product"` CTA.
- **Featured Products (`PRD R06`):** Four curated groups — `Premium Rudraksh`, `Special Gemstone Bracelets`, `Exclusive Pooja Products`, `AMMOGH™ Premium Collection` (supports optional lazy-loaded 3D spotlight).

---

## 5. RUDRAKSHA KNOWLEDGE

### 1–24 Mukhi Support vs Current Seed Inventory `(Implemented in Code & Seed Defaults)`
- **Shop Filters (`#/shop`):** Features a full **1 to 24 Mukhi** selector (`1 Mukhi` through `24 Mukhi`) and bead diameter filter buttons (`3, 4, 6, 8, 10, 12, 14 mm`).
- **Currently Seeded Mukhis:** **1 Mukhi** (`prod-1mukhi`), **5 Mukhi** (`prod-5mukhi` — 6/8/10/12 mm in stock; 14 mm out of stock), and **7 Mukhi** (`var-7m-8mm` inside `prod-5mukhi`).
- **Rare & Unlisted Mukhis (2, 3, 4, 6, 8–24 Mukhi, Gauri Shankar, Garbh Gauri, etc.):** If a customer requests a Mukhi not currently published in the live store catalogue, instruct them to submit a **Product on Demand (`#/product-on-demand`)** request or speak with the studio team so sourcing availability, bead size, silver/gold capping, and X-ray pricing can be quoted.
- **No Standalone "Mukhi Calculator":** There is no automated "Mukhi Calculator" widget on the website. Instead, customers choose via Shop filters (`#/shop`), the **Navagraha Guide (`#/navagraha`)**, the **Mulank Numerology guide (`#/numerology`)**, or book a **Vaidik Astrology Consultation (`#/astrology`)** for personalised chart-based selection.

### Verification, Sizing & Care Guidelines `(Seed / Journal Articles art-1, art-2, art-3)`
- **Authenticity Checks:** Natural cleft morphology (unbroken fibrous valleys without tool scratches or glue), density/morphology check, and non-destructive **Soft X-Ray** imaging counting internal seed locules (e.g., 1 chamber for 1 Mukhi, 5 chambers for 5 Mukhi).
- **Avoid Folklore Damaging Tests:** Do **NOT** boil Rudraksha seeds in water or test with spinning coins — boiling swells natural cellulose.
- **Bead Sizes:** 6 mm–8 mm suit daily wear and 108-bead japa comfort; 10 mm–14 mm are bolder single pendant or collector beads.
- **Mounting Options:** Silk cord (`18 in` included on 5 Mukhi) or `925 Sterling Silver` / `22K Gold` caps (available on 1 Mukhi and via Product on Demand).
- **Daily Care & Blessing:** Optional free traditional studio blessing can be toggled on the product page before clicking **Add to Cart**. Refresh beads periodically with clean dry cotton, keep away from harsh soaps/chemical sprays, and avoid boiling water.

---

## 6. GEMSTONE KNOWLEDGE

### Current Seeded Gemstones & Standards `(Seed / Studio Default & PRD Feature 15–17)`
- **Currently Seeded:** **Ceylon Yellow Sapphire / Pukhraj** (`prod-pukhraj`, 4.20 ct / 4.62 Ratti, Guru/Jupiter) and **Natural Blue Sapphire / Neelam** (`prod-neelam`, 3.65 ct, Shani/Saturn).
- **Other Jyotish Gemstones (Manik/Ruby, Moti/Pearl, Moonga/Coral, Panna/Emerald, Gomed/Hessonite, Lehsunia/Cat’s Eye):** Subcategories exist in `Gemstones`, and bespoke stones or specific Ratti/carat weights can be requested via **Product on Demand (`#/product-on-demand`)**.
- **Strict Classification Discipline:** Product Detail pages explicitly distinguish **Natural**, **Untreated**, **Treated**, **Lab-Grown**, or **Handcrafted** status, plus carat weight, Ratti equivalent (`1 ct ≈ 1.1 Ratti` in seed 4.20 ct = 4.62 Ratti), dimensions in mm, shape/cut, and geographic origin (e.g., Ratnapura, Sri Lanka).
- **Verification Method:** FTIR spectroscopy and microscopic inclusion inspection confirm unheated / zero beryllium diffusion status on `prod-pukhraj` (`LC-9934`) and `prod-neelam` (`LC-9940`).
- **Ring Setting:** Open-back mounting (e.g., Panchdhatu Open-Back Ring on Pukhraj) allows light and skin contact where traditionally requested; custom precious metal ring sizing is handled via Product on Demand.
- **Caution / Advisory:** Gemstones like Neelam (Blue Sapphire) are traditionally recommended only after reviewing an individual's Janam Kundali via a **Vaidik Astrology consultation**. Never promise medical cures, wealth windfalls, or guaranteed outcomes.

---

## 7. CONSULTATION SERVICES & FREE INTERACTIVE TOOLS

### Vaidik Vidhya Consultation Services (`#/astrology`) `(Implemented in Code; Fees & Profiles Seed Default)`

| Service ID | Service Title | Duration | Seed Fee | Available Modes | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Astrology` | Vedic Astrology (Kundali & Dasha) | 45 min | **₹1,500** | Call, Video, In Person | Lahiri Ayanamsa Lagna & Navamsa (D9), Vimshottari Dasha, transit notes & artifact guidance |
| `Numerology` | Vedic Ank Jyotish (Numerology) | 40 min | **₹1,200** | Call, Video, In Person | Mulank, Bhagyank, Loshu Grid balance, name spelling/signature notes, lucky colour & day |
| `Mobile Numerology` | Mobile Numerology Audit | 30 min | **₹900** | Call, Video | Digit-pair harmony evaluation vs Mulank & profession + 3 harmonised combinations |
| `Vastu` | Residential & Commercial Vastu | 60 min | **₹2,500** | Video, In Person, Call | Annotated 16-zone compass floor-plan mapping & non-demolition spatial guidance |

- **Consultants (`INITIAL_CONSULTANTS`):**
  1. **Acharya Maniesh RK Sharma** — 14 yrs exp · Languages: Hindi, English · Services: `Astrology`, `Numerology`, `Vastu`.
  2. **Acharya Devendra Shastri** — 11 yrs exp · Languages: Hindi, English, Sanskrit · Services: `Astrology`, `Mobile Numerology`, `Numerology`.
- **Time Slots (`INITIAL_CONSULTATION_SLOTS`):** `10:00 AM – 10:45 AM IST`, `12:00 PM – 12:45 PM IST`, `04:00 PM – 04:45 PM IST`, `06:30 PM – 07:15 PM IST` (admin-configurable capacity `maxCapacity` & blocked dates enforced on backend).
- **Booking & Payment Reality (`server/routes/apiV1.ts:1805–1806`):** Customers submit name, phone, email, preferred consultant/date/slot, consultation mode, and optional birth details (DOB, birth time, birthplace, specific questions, DPDP privacy consent). **CRITICAL:** In `NODE_ENV=production`, online consultation gateway capture is **currently marked `Pending` (`Enquiry Pending` / `Pending Admin Review`)** rather than completed inline via PayU! Customers receive booking confirmation/enquiry reference `#CON-*` and studio follow-up for confirmation & payment link.
- **Self-Service Reschedule & Cancellation (`ConsultationPage` + `OrdersPage` / `/api/v1/consultations/:id`):** Signed-in customers matching the booking email/phone can reschedule (validated against blocked dates & slot capacity) or cancel from their history.

### Free Interactive Storefront Tools `(Implemented in Code)`
1. **Free Vedic Kundali Maker (`#/kundali`):**
   - Uses **Sidereal Lahiri Ayanamsa** (`North Indian Diamond Chart` style) with instant **English & Hindi** toggle (`en` / `hi`).
   - Supports **21 pre-loaded Indian & international cities** plus custom manual latitude, longitude, and timezone input.
   - Generates Lagna (Ascendant), Moon sign (Rashi), Nakshatra & Pada, Vimshottari Mahadasha balance, planetary degrees/houses, and **client-side downloadable PDF report** (plus one-click CTA to book personal review).
2. **Mulank & Mobile Numerology Calculators (`#/numerology`):**
   - Instant **Mulank (1–9)** birth-day calculator showing ruling Graha and matching artifact recommendations (`MULANK_DATA`).
   - Instant **10-Digit Mobile Numerology Helper** computing live **Compound Sum** and **Root Number** (`1–9`).
3. **Vastu Spatial Guide (`#/vastu`):**
   - Interactive guide highlighting **North-East (Ishan)**, **North (Kuber Sthan)**, and **Center (Brahmasthan)** non-demolition placements alongside direct booking for a full **16-zone Vastu audit**.
4. **Navagraha Hub (`#/navagraha`) & 3D Solar System (`#/solar-system`):**
   - Interactive encyclopedia for all **9 Grahas** (Surya, Chandra, Mangal, Budh, Guru, Shukra, Shani, Rahu, Ketu) with Beej mantras, ruling days/signs/metals, and product pairings (`NAVAGRAHA_DATA`), plus an interactive 3D/fallback Solar System visualization.

---

## 8. WEBSITE NAVIGATION & USER JOURNEYS

### Complete Customer Route Directory (`src/App.tsx`, Hash-Routed `#/<route>`) `(Implemented in Code)`
- `#/home` — Homepage (Hero banner/optional 3D, 6 Category tiles, Best Sellers, New Arrivals, 4 Featured collections, Vaidik Vidhya Consultations, Verified Customer Reviews, Why Choose Us, Vedic Journal, Newsletter signup, Custom Orders CTA)
- `#/shop` — Product catalogue with live search, category/subcategory tabs, 1–24 Mukhi filter, 3–14 mm bead diameter filter, material filter, price slider (up to ₹60,000), rating filter, In Stock toggle, and sorting (`featured`, `price-asc`, `price-desc`, `rating`)
- `#/product` — Product Detail Page (full 18 PRD features, gallery + optional 3D view, variants, specs, authenticity, lab report viewer, PIN delivery estimator, optional free blessing toggle, Wishlist, Buy Now, Add to Cart, Reviews, Related products)
- `#/astrology` — Vaidik Vidhya Consultation Booking & History
- `#/kundali` — Free Vedic Kundali Maker (EN/HI + PDF download)
- `#/numerology` — Mulank & Mobile Numerology Calculators
- `#/vastu` — Vastu Shastra Guide & Non-Demolition Remedies
- `#/navagraha` — Navagraha Reference Hub
- `#/solar-system` — Interactive Celestial / Solar System View
- `#/product-on-demand` — Custom Sourcing & Made-to-Order Quote Portal (`#POD-*`)
- `#/cart` — Shopping Cart, Coupon Validator, PIN Estimator, Guest/Signed-In Checkout + Mobile OTP
- `#/payment-status` — PayU Payment Confirmation / Failure Recovery & Retry Portal
- `#/wishlist` — Saved Wishlist Items (Move to Cart / Remove)
- `#/orders` — My Orders, 7-Stage Tracking Timeline, Pre-Pack Address/Slot Edit, Cancel, 7-Day Return/Replacement, Tax Invoice PDF Download & Packing Slip
- `#/profile` — Customer Profile, Saved Addresses, Sessions / Logout All Devices, Support Tickets & Consultation History
- `#/auth` — Sign In / Register (Google OAuth + 5% discount eligibility, Email/Password, Mobile/Email OTP)
- `#/journal` & `#/article` — Vedic Knowledge Journal & Editorial Articles
- `#/about` — About AstroLogical Solutions & Provenance Standards
- `#/contact` — Contact Studio & Support Ticket Portal (`#SUP-*` / `#CNT-*`)
- `#/faq` — Searchable FAQs & Policy Summaries
- `#/legal` — Privacy Policy (DPDP Act), Terms & Conditions, Shipping Policy, Cancellation & Refund Policy, Business & GST Details

*(Note: `#/admin-login` and `#/admin-*` routes exist for internal store administration only — never direct customers to admin URLs or disclose admin workflows.)*

### Primary Header & Navigation Order (`PRD R02`) `(Implemented in Code)`
- **Desktop Sticky Header Order:** `Home`, `Shop` (opens 6-category mega menu), `Astrology`, `Numerology`, `Vastu`, `About Us`, `Contact Us`, `My Account`, `Cart` (live badge count).
- **Mobile Navigation:** Collapsible drawer with large tap targets, Wishlist badge, language selector, plus floating WhatsApp support button across all storefront pages.

### End-to-End Customer Journeys
1. **Standard Shopping:** `Home / Shop` → filter by category/Mukhi/bead size → open `Product Detail` → select variant (or Custom wrist size) → check PIN delivery → click `Add to Cart` (or `Buy Now` for isolated direct checkout) → verify OTP on `#/cart` → apply coupon / Google 5% discount → pay via PayU or eligible COD → track & download GST PDF on `#/orders`.
2. **Custom Sourcing:** Visit `#/product-on-demand` → describe rare Mukhi, custom mala, or silver/gold ring setting → receive `#POD-*` quote with price & timeline from studio → accept quote directly on page → auto-creates order `#ALS-*` in production.
3. **Consultation Journey:** Use free `#/kundali` or `#/numerology` → visit `#/astrology` → choose service, consultant, mode, date & time slot → enter birth details + privacy consent → submit booking (`#CON-*`) → receive confirmation & self-reschedule if needed.

---

## 9. CUSTOMER REGISTRATION, ACCOUNTS & PRIVACY

### Authentication Methods `(Implemented in Code)`
1. **Guest Browsing & Guest Checkout (No Mandatory Account):** Visitors can browse, wishlist, build carts, and complete purchases without creating an account (`CartCheckoutPage.tsx`), **except** mobile OTP verification is required at checkout before order submission (`PHONE_OTP_REQUIRED` guard).
2. **Google OAuth 2.0 Sign-In (`#/auth` & `#/cart`):** Powered by Google Identity Services (`GOOGLE_CLIENT_ID`). Eligible **first-time non-cancelled Google OAuth shoppers** automatically unlock the **5% First Sign-In Discount** on their first order.
3. **Email & Password Registration / Sign-In (`#/auth`):** Local scrypt-hashed password authentication (`/api/v1/auth/register` & `/api/v1/auth/login`), optionally bridged for Hostinger webmail/mailbox users.
4. **Passwordless OTP Sign-In / Checkout Verification (`/api/v1/auth/otp/send` & `/api/v1/auth/otp/verify`):**
   - **Channel 1 — Email OTP:** Via configured SMTP server (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`; works with Hostinger SMTP or Gmail App Password).
   - **Channel 2 — WhatsApp OTP:** Via Meta WhatsApp Cloud API (`MESSAGING_DRIVER=whatsapp_cloud`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_OTP_TEMPLATE_NAME` + pre-approved Meta OTP template).
   - **Channel 3 — SMS OTP:** Via MSG91 (`SMS_DRIVER=msg91`, `MSG91_AUTH_KEY` / `SMS_API_KEY`, `SMS_SENDER_ID`, `MSG91_TEMPLATE_ID` / `SMS_DLT_TE_ID_OTP` with TRAI DLT approval).
   - **Production Fail-Safe:** Dev preview OTP (`devOtp`) is strictly disabled in `NODE_ENV=production`. If no live OTP channel credentials are configured in production, the endpoint returns HTTP `503` (never leaks a fallback OTP).

> **Architecture Note:** Legacy Firebase authentication and Firestore SDKs have been **completely removed** from this codebase (`firebase-applet-config.json` & `src/firebase.ts` deleted); authentication is unified on JWT (`JWT_SECRET`, 7-day default expiry) + Google OAuth + SQLite. `(Implemented in Code)`

### Account Dashboard & Security (`#/profile`, `#/orders`, `#/wishlist`) `(Implemented in Code)`
- **Profile & Addresses:** Edit name/email/phone, manage multiple shipping/billing addresses, and set a default address.
- **Guest Merge on Login:** Items added to the cart or wishlist as a guest stay persisted in session storage and merge on login.
- **Session Management (`My Account -> Security`):** Customers can view active device sessions and trigger **Logout from All Devices** (`POST /api/v1/auth/logout-all`), revoking prior JWT sessions.
- **India DPDP Act Compliance (`#/legal` -> Privacy):** Explicit consent capture for consultation birth records and newsletter subscriptions; no card numbers or UPI PINs stored on AstroLogical Solutions servers; customers may email `support@astrologicalsolutions.in` to request data correction or deletion.

---

## 10. SHOPPING CART & CHECKOUT

### Cart Capabilities (`#/cart`) `(Implemented in Code)`
- **Line-Item Controls:** Add, remove, increase, or decrease quantity per SKU, strictly bounded by product `minQty` and `maxQty` and available variant stock. Same variant re-added increments existing quantity.
- **Variant & Sizing Preservation:** Mukhi count, bead diameter (mm), mounting style, bracelet size (`S/M/L/XL/Custom` + optional custom wrist note + `+₹200` custom charge), and optional free studio blessing flag are saved across Product → Cart → Checkout → Order Details → GST Invoice.
- **Buy Now Isolation (`ProductDetailPage.tsx`):** Clicking **Buy Now** takes that single item, variant, and quantity directly to checkout **without disturbing or emptying items already waiting in the cart**.
- **Authoritative Server Rehydration (`server/utils/pricing.ts`):** Cart prices, MRPs, custom charges, coupon rules, stock availability, and GST are never trusted from the browser — the backend recalculates every rupee atomically inside an SQLite `BEGIN IMMEDIATE` transaction.

### Checkout Flow (`#/cart`) `(Implemented in Code)`
1. **Guest or Signed-In Details:** Name, 10-digit Indian mobile number, email address.
2. **Mobile OTP Verification Step:** Customer enters mobile number, clicks **Send OTP**, verifies code before order submission.
3. **Shipping & Billing Address:** 6-digit PIN code validation + automatic city/state fill + **"Billing address same as shipping"** toggle (or separate billing state/GST invoice details).
4. **Live Delivery & COD Check:** Calls Shiprocket/zone estimator for exact shipping charge (`₹10` rounded), courier SLA, and COD availability.
5. **Discounts & Payment Method Selection:** Apply promo coupon, apply Google 5% first-order discount (if eligible), choose PayU Online (`UPI`, `Debit/Credit Card`, `Net Banking`) or `COD` (where eligible), then click **Place Order** (duplicate-click locked).

---

## 11. PAYMENTS, FAILURE RECOVERY & SECURITY

### Supported Payment Methods `(Implemented in Code)`
1. **PayU India Hosted Gateway (`UPI`, `Debit/Credit Cards`, `Net Banking & Wallets`):**
   - Initiates a **server-signed SHA-512 PayU HTML form POST** (`POST /api/v1/payments/payu/initiate`) redirecting the customer to PayU's hosted secure checkout (`PAYU_ENV=live` → `https://secure.payu.in/_payment` or `test` → `https://test.payu.in/_payment`).
   - PayU returns to server callback routes `/api/v1/payments/payu/success` and `/api/v1/payments/payu/failure`, verified via reverse **SHA-512 hash verification** (`verifyPayuResponseHash`), then redirects the browser to `#/payment-status`.
   - Zero card numbers, CVVs, or UPI PINs ever touch AstroLogical Solutions servers.
2. **Cash on Delivery (`COD`):**
   - Available on eligible PIN codes and serviceable couriers.
   - **Seed Default Rules:** COD fee **`₹60`**; maximum eligible COD order value **`₹15,000`**; blocked on remote zones (`7xx`, `9xx` PIN prefixes unless live courier enables COD) and unserviceable prefixes (`000xxx`).

> **Codebase Clarification on Razorpay:** Razorpay has been **removed** from active checkout (`CartCheckoutPage.tsx`, `PaymentStatusPage.tsx`, `apiV1.ts`). While an older audit doc (`PRD_TRACEABILITY.md` / `PRODUCTION_READINESS.md`) and legacy seed transaction strings (`PAY_RZP_994821A` in `INITIAL_ORDERS` / `INITIAL_PAYMENT_LOG`) still reference Razorpay historically, live gateway integration in code is exclusively **PayU India + COD**. `(Implemented in Code)`

### Failed Payment Handling & Retry (`#/payment-status`) `(Implemented in Code)`
- If a PayU attempt fails, times out, or is cancelled by the customer, the order remains safely recorded as **Pending / Failed** and cart/order items are **NOT lost**.
- On `#/payment-status`, the customer can immediately **Retry PayU Online Payment** OR **Switch Payment Method (e.g., to eligible COD)** using the existing order without re-adding products to cart.
- **Duplicate Protection:** Idempotent gateway transaction logs prevent double-confirmations or double stock deductions.

---

## 12. ORDERS & 7-STAGE FULFILLMENT LIFECYCLE

### The 7 Order Stages `(Implemented in Code)`
Every order progresses through a visible timeline on `#/orders` (plus exceptional terminal states `Cancelled` and `Return Requested`):
1. **`Order Placed`** — Record created & stock locked atomically in SQLite
2. **`Order Confirmed`** — PayU payment verified via SHA-512 callback OR COD confirmed
3. **`Processing`** — Studio selection, optional traditional blessing, and verification check
4. **`Packed`** — Quality check complete, tamper-evident packaging & certificate enclosed
5. **`Shipped`** — Shiprocket order pushed & **AWB tracking code** assigned
6. **`Out for Delivery`** — Courier out for final-mile delivery
7. **`Delivered`** — Parcel delivered (triggers 7-day return window eligibility)

### Order Lookup & Pre-Pack Customer Controls (`#/orders`) `(Implemented in Code)`
- **Guest Access Protection:** Signed-in accounts see their linked orders automatically. Guest orders store a secure per-order access token (`x-order-key` / `guestAccessToken`) in browser session for tracking and invoice PDF download (`GET /api/v1/orders/:id/invoice.pdf`). If a guest clears browser storage or switches devices, human support verification is required to look up/resend tracking or invoice details.
- **Pre-Pack Address Edit & Delivery Note (`apiV1.ts:1488`):** Customers can edit shipping address, PIN, or preferred delivery note/schedule online while status is **`Order Placed`**, **`Order Confirmed`**, or **`Processing`**. Once **`Packed`** or later, online address edits lock automatically.

---

## 13. SHIPPING, PIN SERVICEABILITY & TRACKING

### Delivery Check & Shiprocket Integration `(Implemented in Code & Requires External Credentials)`
- **Where Customers Check Delivery:** 6-digit PIN code checker appears on **Product Detail (`#/product`)**, **Cart & Checkout (`#/cart`)**.
- **Live Shiprocket Quote (`SHIPROCKET_EMAIL`, `SHIPROCKET_PASSWORD`, `SHIPROCKET_PICKUP_POSTCODE`):**
  - Fetches live serviceable courier companies, lowest freight rate, COD eligibility, and estimated delivery days (cached for 6 hours), and pushes orders (`createLiveShiprocketOrder`) for AWB assignment when credentials are active.
- **Zone Fallback Rules (When Shiprocket credentials are unset or API unreachable):** `(Seed / Studio Default — Awaiting Client Confirmation)`
  - **North India (`1xx`, `2xx` PINs):** Base `₹79` → rounded up to **`₹80`** (Est. `2–3 days`)
  - **Rest of India (`3xx`, `4xx`, `5xx`, `6xx`, `8xx` PINs):** Base `₹119` → rounded up to **`₹120`** (Est. `4–5 days`)
  - **Remote Sectors (`7xx`, `9xx` PINs):** Base `₹179` → rounded up to **`₹180`** (Est. `6 days`, default COD off in fallback)
  - **Unserviceable / Blocked PINs:** Non-6-digit entries or prefixes starting with `000` return `"Delivery is currently unavailable to this PIN."`

### Mandatory ₹10 Upward Shipping Rounding Rule (`server/utils/shipping.ts:13–18`) `(Implemented in Code)`
Every non-zero carrier freight or fallback rate (`rawFare`) is **rounded upward to the next multiple of ₹10** (`Math.ceil(normalized / 10) * 10`):
- `₹75` → **`₹80`**
- `₹79` (North Fallback) → **`₹80`**
- `₹92` → **`₹100`**
- `₹95` → **`₹100`**
- `₹101` → **`₹110`**
- `₹119` (Rest Fallback) → **`₹120`**
- `₹120` → **`₹120`**
- `₹179` (Remote Fallback) → **`₹180`**

### Free Shipping Threshold & Dispatch SLA `(Seed / Studio Default — Awaiting Client Confirmation)`
- **Free Insured Shipping:** Unlocked automatically when **net taxable product value after discounts is ≥ `₹1,999`**, OR when valid coupon **`FREESHIP`** (minimum order `₹500`) is applied.
- **Dispatch SLA:** Settings default displays `"Insured Dispatch within 2–4 Business Days"` (`INITIAL_SETTINGS.shippingSla`); `shipping.ts` serviceability response notes `"Dispatched from Muzaffarnagar HQ within 24–48 hours"`. Sarvam AI should quote **`1–4 business days dispatch window (subject to courier handover)`** and verify expedited requests with the studio.

---

## 14. CANCELLATIONS, RETURNS & REFUNDS

### Self-Service Cancellation Policy (`apiV1.ts:1412`, `#/orders`, `#/legal`) `(Implemented in Code)`
- **Allowed Window:** Customer can cancel directly on `#/orders` while status is **`Order Placed`**, **`Order Confirmed`**, **`Processing`**, or **`Packed`** (prior to Shiprocket handover/shipment).
- **Once `Shipped` or Later:** Online self-cancellation is blocked (`400`). The customer must either wait for delivery and initiate a return (if eligible) or contact studio support for urgent transit assistance.
- **Automatic Stock & Refund Action:** Cancelling restores SKU variant inventory automatically and records a full refund for prepaid orders to the original payment method.

### Return & Replacement Policy (`apiV1.ts:1530–1543`, `#/legal`, `#/faq`) `(Implemented in Code & Seed Policy Timelines)`
- **Eligibility Window:** **7 days from delivery / order date check** (once order status is **`Delivered`**). Attempting to submit after 7 days or before delivery is rejected cleanly.
- **Condition Requirements:** Eligible **unmounted/unworn** items in **original tamper-evident packaging** with the **original accompanying lab verification certificate** (where issued).
- **Exceptions (Custom / Made-to-Order):** **Custom-sized bracelets** and **Product on Demand (`#POD-*`)** orders follow **custom exchange/adjustment guidelines** rather than standard open returns unless damaged or mismatched on arrival.
- **Workflow:** Customer raises Return or Replacement request in `#/orders` with reason (and optional image proof) → Admin reviews and approves/rejects → Reverse pickup arranged where Shiprocket supports the PIN → Replacement order dispatched or refund issued.
- **Refund Timeline (`LegalPage.tsx` / `FaqPage.tsx`):** Approved refunds credit to the **original payment method** (UPI / Card / Net Banking, or bank transfer for COD) within **3–5 business days** `(Seed / Studio Default — Awaiting Client Confirmation)`.

---

## 15. COUPONS, FIRST SIGN-IN OFFERS & PROMOTIONS

### Active Seeded Promo Coupons (`INITIAL_COUPONS`) `(Seed / Studio Default — Awaiting Client Confirmation)`
| Coupon Code | Type | Benefit | Min Order Value | Category Restriction | Usage Limit (Seed) | Expiry (Seed) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`COSMOS10`** | Percentage | **10% off** | ₹1,500 | All categories | 500 redemptions | `2027-03-31` |
| **`RUDRA15`** | Percentage | **15% off** eligible items | ₹2,000 | **`Rudraksh` items only** | 250 redemptions | `2027-02-28` |
| **`FREESHIP`** | Free Shipping | **₹0 shipping** | ₹500 | All categories | 1,000 redemptions | `2027-06-30` |

- **Promotional Popup Config (`INITIAL_PROMOTIONAL_POPUP`):** Configured with code `SHUBH10` (`10% off above ₹2,000`), currently **`enabled: false`** by default until activated by admin.

### 5% Google First Sign-In Discount Rules (`server/utils/pricing.ts:201–203`) `(Implemented in Code)`
- **Strict Eligibility:** Available strictly on the customer's **first non-cancelled order** when authenticated via **Google OAuth** (`authProvider === 'Google OAuth'`).
- **Discount Stacking Order:**
  1. Valid promo coupon applies first (`couponDiscount`).
  2. Google 5% First Sign-In discount applies to the post-coupon amount: `Math.round((subtotal - couponDiscount) * 0.05)`.
  3. Free-shipping threshold (`₹1,999`) is checked against final `taxableProductValue = subtotal - couponDiscount - firstSignInDiscount`.

---

## 16. GST & AUTOMATED TAX INVOICES

### Tax Rates & Inclusive GST Breakdown (`server/utils/pricing.ts:210–224`) `(Implemented in Code)`
- **All listed selling prices are GST-inclusive** (no surprise GST surcharge added on top at checkout).
- **Product GST Slabs (Seed Catalogue):**
  - **`3%`** — Default slab (`Rudraksh`, `Gemstones`, `Bracelets`, `Shivling`, `Shankh & Sea Shells` `ALS-SNK-DK-01`, `Shaligram`, `Vastu Shashtra Products`, `Tulsi & Wood Malas`)
  - **`5%`** — `Dakshinavarti Shankh` (`prod-shankh` / `ALS-POO-05`)
  - **`12%`** — `Panchdhatu Meru Shri Yantra` (`prod-yantra`) & `Citrine & Rose Quartz Crystal Tree` (`prod-crystal-tree`)
  - **`18%`** — `AMMOGH™ Temple Chandan & Guggal Mist` (`prod-devotional-mist`)
- **Tax Formula (Inclusive Extraction):** `GST = Math.round((netShare × gstRate) / (100 + gstRate))`
- **Place-of-Supply Rule (Dispatch Origin: Muzaffarnagar, Uttar Pradesh `09`):**
  - **Uttar Pradesh (`09` / `UP` / `Uttar Pradesh`) deliveries:** Split equally into **CGST (50%) + SGST (50%)**.
  - **All other Indian states / UTs:** Billed as **IGST (100%)**.

### Automated PDF GST Tax Invoice (`server/utils/invoicePdf.ts`) `(Implemented in Code)`
- Generated server-side via **PDFKit** (`GET /api/v1/orders/:id/invoice.pdf`) and downloadable directly from **Checkout Confirmation** and **My Orders (`#/orders`)** (alongside printable packing slip preview).
- **GSTIN Discipline:** Because `INITIAL_SETTINGS.gstin` is currently blank (`""`) awaiting official client GSTIN confirmation (`INVOICE_SELLER_GSTIN`), `invoicePdf.ts:27,35` **deliberately omits the GSTIN line** whenever blank rather than printing a placeholder number. If a customer asks for the company GSTIN before live confirmation, explain that the team will share the verified GSTIN directly.

---

## 17. WEBSITE FEATURES, 3D EXPERIENCE & AI TOOLS

### Interactive 3D Experience Layer (`HeroCelestial3D`, `Product3DViewer`, `#/solar-system`) `(Implemented in Code)`
- Built with **Three.js / React Three Fiber / Drei**, lazy-loaded (`React.lazy`) strictly after primary HTML content so SEO/GEO crawlability and mobile first-paint stay fast.
- Includes `IntersectionObserver` off-screen pausing and **graceful automatic image fallback** whenever WebGL is unavailable, the device is low-powered, or OS **`prefers-reduced-motion`** is enabled.
- Note: Custom photorealistic product `.glb` models require client-supplied 3D assets or formal photo-to-3D approval; current 3D viewers render procedural celestial/sacred-geometry models (`rudraksha`, `gemstone`, `yantra`, `crystal`) alongside swipeable high-resolution galleries.

### On-Site AI Assistant ("AstroBot") (`GeminiChatWidget.tsx` & `/api/v1/gemini-chat`) `(Implemented in Code)`
- Floating site chat powered by Gemini (`GEMINI_API_KEY` on backend). Operates independently of this external Sarvam AI agent.

### Vedic Journal (`#/journal`, `#/article`) & Newsletter `(Implemented in Code)`
- **Journal Articles:** Seeded with 3 `Live` articles (`art-1` Rudraksh 7 Lab Checks, `art-2` 5 Mukhi & 1 Mukhi guide, `art-3` Purification & Prana Pratishtha rituals) and 1 `Draft` article (`art-4` Natural vs Treated Gemstones, hidden until published).
- **Newsletter Sign-Up:** Available on Homepage & Footer with topic preferences, explicit consent capture, duplicate/invalid email checks, and one-click unsubscribe (`POST /api/v1/newsletter/unsubscribe`). Note: Bulk email marketing campaigns connect externally once the client's newsletter provider/SMTP is linked.

---

## 18. TECHNICAL CAPABILITY MATRIX

Every capability is classified strictly using the six required audit labels:

| Capability / Feature | Classification | Notes & Conditions |
| :--- | :--- | :--- |
| Storefront browsing, 11 categories, 1–24 Mukhi & 3–14mm filters, search, sorting | **Fully implemented and verified** | Real HTML, fast client filtering, `#/shop` & `#/home` |
| 18-Feature Product Detail Page (variants, specs, authenticity, reviews, wishlist, Buy Now) | **Fully implemented and verified** | Variant SKU/price/stock locked authoritatively |
| Guest Cart + Mandatory Mobile OTP Checkout + Buy Now isolation | **Fully implemented and verified** | Live OTP delivery requires Email/WhatsApp/SMS credentials in prod |
| PayU India SHA-512 Hosted Checkout + Failed Payment Retry (`#/payment-status`) | **Requires external integration / API keys** | Server signing & callbacks fully wired; needs client `PAYU_KEY` & `PAYU_SALT` |
| Cash on Delivery (COD) with zone & ₹15,000 cap checks | **Fully implemented and verified** | Thresholds (`₹60` fee, `₹15,000` cap) are seed defaults editable in Admin |
| Atomic SQLite Order Creation, Stock Locking & Cancellation Stock Restoration | **Fully implemented and verified** | Runs inside `BEGIN IMMEDIATE` SQLite transactions |
| Automated GST Tax PDF Invoices (CGST+SGST vs IGST) | **Implemented in code, awaiting client content/data** | PDFKit generation works; Seller `GSTIN` (`""`) awaits client statutory details |
| Shiprocket PIN Serviceability, Mandatory ₹10 Rounding & Live AWB Booking | **Requires external integration / API keys** | Zone fallback + ₹10 rounding verified; live Shiprocket needs client credentials |
| OTP & Order/Booking Notifications (Email SMTP, MSG91 DLT SMS, Meta WhatsApp) | **Requires external integration / API keys** | Code wired; needs SMTP, DLT-approved MSG91 templates, & Meta Cloud API tokens |
| Automated Meta WhatsApp Business Chatbot Webhook | **Planned / Phase 3 (not implemented)** | Floating `wa.me` button & WhatsApp OTP sender exist; conversational webhook is external (Sarvam/Indus) |
| Free Kundali Maker (EN/HI + PDF), Mulank & Mobile Numerology Calculators, Navagraha Hub | **Fully implemented and verified** | 100% functional client-side Sidereal Lahiri calculations |
| Consultation Booking (`#CON-*`), Slot Capacity, Blocked Dates & Self-Reschedule | **Implemented with seed/placeholder defaults, requires client verification** | Live booking & reschedule work; production online consultation fee gateway still creates `Pending Admin Review` enquiry (`CON-01`) |
| Product on Demand (`#POD-*`) Request → Studio Quote → Accept to Order | **Fully implemented and verified** | Creates linked `#ALS-*` order directly upon customer acceptance |
| Google OAuth Sign-In + 5% First Sign-In Discount | **Requires external integration / API keys** | Code & discount math verified; needs production `GOOGLE_CLIENT_ID` |
| 35-Language Switcher + Lazy 3D Celestial/Product Viewers with Image Fallbacks | **Fully implemented and verified** | Native EN/HI/TA + Google Translate 32 langs; WebGL fallback active |
| Admin Panel (17 Modules: Catalog, Excel Import/Export, Orders, Coupons, CMS, Backups) | **Fully implemented and verified** | Internal use only; protected by scrypt/2FA/JWT |
| Genuine Product Photography, Brand Assets & Custom `.glb` 3D Models | **Implemented in code, awaiting client content/data** | Storefront uses studio starter images until client uploads genuine photography/GLBs |
| Client Business Legal Text, GSTIN, & Confirmed Live SKUs (including Mukhis 2–4, 6, 8–24) | **Implemented in code, awaiting client content/data** | Production mode (`NODE_ENV=production`) hides demo products so admin must publish real catalogue |
| Abandoned Cart Recovery, Loyalty/Reward Points, Referral Program & Combos | **Planned / Phase 3 (not implemented)** | Explicitly out of Phases 1–2 in PRD v3.0 Section 16 |
| Automated Drip Email/WhatsApp Marketing & Meta Pixel / Conversion API | **Planned / Phase 3 (not implemented)** | Explicitly scoped for PRD v3.0 Phase 3 |
| Multi-Vendor Marketplace / Multi-Consultant Commission Payouts | **Not available** | Single-business model; permanently out of scope per PRD v3.0 Section 11 |
| Standalone "Mukhi Calculator" Widget / Live In-App Chat with Astrologer | **Not available** | Replaced by Shop filters, Navagraha/Mulank guides & scheduled consultations |

---

## 19. CUSTOMER SUPPORT POLICIES & ESCALATION BOUNDARIES

### 1. Support Channels & Response SLAs `(Implemented in Code & Seed Defaults)`
- **Floating WhatsApp Button:** Visible across every storefront page; opens WhatsApp (`wa.me/919810044210`) with pre-filled context message during support hours (**Mon–Sat · 10:00 AM – 7:00 PM IST**, unconfirmed seed default).
- **Contact Studio & Ticket Desk (`#/contact`):** Submitting the contact form logs a `#CNT-*` submission AND opens a trackable `#SUP-*` support ticket with customer reply threading. Studio target response is **within 24 hours / 1 business day**.

### 2. Strict Verification & Claims Rules for Sarvam AI
- **No Unverified Promises:** Never promise instant delivery dates, guaranteed astrological/medical/financial outcomes, `"100% authentic/certified"`, or certificate numbers that are not explicitly attached (`certificateAvailable: true`).
- **No Speculation on Unconfirmed Fields:** If a customer asks for the company's GSTIN, final price/stock on an unlisted Mukhi/gemstone, exact live courier tracking update without an AWB, or confirmation on an unconfirmed policy/credential, clearly say you are handing this over / checking with the studio team — **never invent values or leak internal template placeholders**.
- **Privacy Protection:** Never disclose one customer's order details, phone, email, address, or birth chart to an unverified third party. Always require at least **Order ID (`#ALS-*`) + registered Phone/Email** before discussing order specifics or triggering a handover ticket.

---

## 20. FREQUENTLY ASKED QUESTIONS (105 CUSTOMER Q&As)

### A. Company, Brand & Authenticity (`FAQ-001` – `FAQ-009`)

1. **`FAQ-001` — What is AstroLogical Solutions?**  
   AstroLogical Solutions is an Indian spiritual commerce studio and Vaidik advisory platform offering curated Rudraksha, gemstones, bracelets, crystals, puja essentials, Shivlings, Shankhs, Shaligrams, Vastu items, 108-bead malas, and one-to-one Astrology, Numerology, and Vastu consultations. *(Source: About Us & Home Page)*

2. **`FAQ-002` — Who founded AstroLogical Solutions and where are you located?**  
   It was founded by Maniesh RK Sharma, operating out of Muzaffarnagar, Uttar Pradesh (`Shiva Aangan, Bachan Singh Colony, Lane No. 9, Muzaffarnagar, UP 251001` — studio default awaiting final confirmation). *(Source: Seed Settings & About Us)*

3. **`FAQ-003` — Why did I see the name ASTROVIDYA in an old document? Are you the same business?**  
   Yes, `ASTROVIDYA` was an internal legacy reference name. All public storefronts, invoices, and verified listings use the official brand name **AstroLogical Solutions**. *(Source: Backend Sanitization & PRD v3.0)*

4. **`FAQ-004` — What is AMMOGH™ on some of your products?**  
   `AMMOGH™` is our curated premium sub-brand used on flagship products such as the Original 1 Mukhi Rudraksh (22K Gold Cap), Ceylon Yellow Sapphire, Panchdhatu Meru Shri Yantra, Navagraha & Pyrite Wrist Bracelet, and AMMOGH™ Temple Chandan & Guggal Mist. *(Source: Seed Catalogue)*

5. **`FAQ-005` — Do you claim "100% Genuine" or guaranteed astrological results?**  
   No. Following strict claims discipline, we never make exaggerated `"100% Genuine"` or guaranteed life-outcome promises. Instead, every listing discloses exact origin, natural/treated/handcrafted status, and any available verification reference. *(Source: PRD Section 14 & Legal Terms)*

6. **`FAQ-006` — Do all products come with a lab certificate?**  
   Not all items carry third-party lab certificates — only specific Rudraksha, gemstones, tested bracelets, and shells marked `Certificate Available` (e.g., `LC-9955`, `LC-9921`, `LC-9934`, `LC-9940`, `LC-9912`, `LC-9962`, `STD-SNK-410` in the seed catalogue). Items like metal Yantras, mist sprays, malas, Shivlings, and Shaligrams carry studio inspection references instead. *(Source: Seed Catalogue)*

7. **`FAQ-007` — How can I view or verify my certificate?**  
   Each certified product page previews its verification summary, lab name, and reference number before purchase. After ordering, your parcel carries a matching tamper-evident reference card, and signed-in/guest order details (`#/orders`) show the attached certificate reference. *(Source: Product Detail & Orders Page)*

8. **`FAQ-008` — Are your customer reviews real or moderated?**  
   Only approved real reviews are displayed, and the **`Verified Purchase`** badge appears strictly when a review is linked to a completed delivered order. If a product has zero approved reviews yet, no fake star ratings are shown. *(Source: PRD R08 & Review Logic)*

9. **`FAQ-009` — Can I write a review for an item I purchased?**  
   Yes. Verified buyers can submit a 1–5 star rating and text feedback from the product page or order history, subject to studio moderation before public display. *(Source: Product Detail & Admin Review Moderation)*

### B. Products & Catalogue Navigation (`FAQ-010` – `FAQ-018`)

10. **`FAQ-010` — Which main categories do you sell?**  
    Six core storefront collections — **Rudraksh**, **Gemstones**, **Crystals**, **Bracelets**, **Pooja Essentials**, and **Sacred Devotional Mist** — plus five extended collections in Shop: **Shivling**, **Shankh & Sea Shells**, **Shaligram**, **Vastu Shashtra Products**, and **Tulsi & Wood Malas**. *(Source: Store Categories)*

11. **`FAQ-011` — How do I search or filter products on the Shop page?**  
    Visit `#/shop` to search by keyword and filter by Category, Subcategory, **1–24 Mukhi**, **Bead Diameter (3–14 mm)**, Material, Price Range (up to ₹60,000), Rating, and In-Stock availability, or sort by Featured, Price Low–High, Price High–Low, or Rating. *(Source: Shop Page)*

12. **`FAQ-012` — Why are some categories or items showing fewer products in live production?**  
    Our platform automatically hides demo/placeholder catalogue entries in live production (`NODE_ENV=production`) so shoppers only see genuine studio inventory uploaded and published by the store owner. If something specific isn't listed, use **Product on Demand (`#/product-on-demand`)**. *(Source: Backend Database Mode)*

13. **`FAQ-013` — What does "Optional traditional blessing (free)" mean on a product page?**  
    Before clicking Add to Cart on eligible items, you can check the free traditional studio blessing toggle. This preference carries directly into your order fulfillment notes at zero extra cost. *(Source: Product Detail & FAQ Page)*

14. **`FAQ-014` — Why is there a minimum or maximum order quantity limit on certain items?**  
    High-value or limited-lot items (such as 1 Mukhi Rudraksh, Ceylon Pukhraj, Neelam, and Shaligram) carry per-order quantity caps (e.g., max `2` units) to keep availability fair across seekers. *(Source: Seed Catalogue & Server Pricing)*

15. **`FAQ-015` — Can an item go out of stock while it is in my cart?**  
    Yes, stock is only reserved when an order is placed (`BEGIN IMMEDIATE` inventory lock). At cart and checkout, live availability is rechecked automatically and unavailable items are flagged before payment. *(Source: Cart Validation & Backend Orders)*

16. **`FAQ-016` — What is the difference between the two Dakshinavarti Shankhs listed?**  
    In the starter catalogue, `ALS-POO-05` (`Pooja Essentials`) is a 13 cm / ~310 g Indian Ocean coastal conch (5% GST), while `ALS-SNK-DK-01` (`Shankh & Sea Shells`) is a 5-inch / ~240 g Rameswaram coastal conch (3% GST). Both sell at ₹3,800 (seed price) with a brass tripod stand. *(Source: Seed Catalogue)*

17. **`FAQ-017` — Is the AMMOGH™ Temple Chandan & Guggal Mist safe around brass lamps and altar cloths?**  
    Yes. It is an alcohol-free steam-distilled hydrosol crafted via traditional Kannauj Deg-Bhapka distillation without synthetic aerosol propellants, making it suitable around brass lamps and puja textiles. *(Source: Product `prod-devotional-mist`)*

18. **`FAQ-018` — Are your Tulsi and Karungali 108 Japa Malas dyed or lacquered?**  
    No. Both the 7 mm Vrindavan Tulsi Mala and 8 mm Karungali Black Ebony Mala are made from natural unlacquered wood with 108 + 1 Sumeru beads hand-knotted on strong cotton thread and packed with a cotton japa bag. *(Source: Product `prod-tulsi-mala`)*

### C. Rudraksha Knowledge & 1–24 Mukhi (`FAQ-019` – `FAQ-029`)

19. **`FAQ-019` — Which Mukhi Rudraksh beads are available in your store right now?**  
    Our starter catalogue includes **1 Mukhi** (Crescent Kaju, loose / 925 Silver / 22K Gold Cap), **5 Mukhi** Nepal (6, 8, 10, 12 mm in stock; 14 mm out of stock), and **7 Mukhi** Nepal (8 mm). Because live production inventory depends on studio uploads, please check `#/shop` or submit `#/product-on-demand` for rare Mukhis. *(Source: Seed Catalogue)*

20. **`FAQ-020` — Can I buy 2 Mukhi, 3 Mukhi, 4 Mukhi, 6 Mukhi, or 8–24 Mukhi Rudraksh?**  
    Our Shop supports filters from **1 to 24 Mukhi**. Any Mukhi not currently published as an in-stock SKU can be requested through **Product on Demand (`#/product-on-demand`)**, and our studio team will quote availability, size, and X-ray lab certification. *(Source: Shop Filters & PoD)*

21. **`FAQ-021` — What bead sizes in mm do you offer for Rudraksha?**  
    Our shop filter covers **3, 4, 6, 8, 10, 12, and 14 mm**. In the starter Nepal 5 Mukhi listing, 6 mm, 8 mm, 10 mm, and 12 mm are active, while 14 mm is currently out of stock (0 units). *(Source: Shop Filters & Seed Catalogue)*

22. **`FAQ-022` — How do you test whether a Rudraksha is real?**  
    We rely on natural cleft inspection (continuous cellular valleys without carved tool marks or glue), density/morphology checks, and non-destructive **Soft X-Ray** imaging that counts internal seed locules (e.g., IGS Lab reports `LC-9921` and `LC-9955`). *(Source: Journal `art-1` & Seed Authenticity)*

23. **`FAQ-023` — Should I boil my Rudraksha or do a coin test at home to check authenticity?**  
    No. Boiling water swells natural cellulose and can damage the bead, and coin-rotation tests are unreliable folklore. Always rely on visual morphology and Soft X-Ray chamber reports. *(Source: Journal `art-1`)*

24. **`FAQ-024` — What is the difference between 5 Mukhi and 1 Mukhi Rudraksh?**  
    The Nepal 5 Mukhi Rudraksh is associated with **Guru (Jupiter)** and is widely worn for daily japa and focus by seekers of all backgrounds, while the crescent 1 Mukhi (Kaju shape) is associated with **Surya (Sun)** and is often mounted in 925 silver or 22K gold caps. *(Source: Journal `art-2` & Seed Catalogue)*

25. **`FAQ-025` — Is there a "Mukhi Calculator" on the website to tell me which Mukhi to wear?**  
    There is no standalone "Mukhi Calculator" widget. You can explore recommended pairings via the **Navagraha Guide (`#/navagraha`)**, **Mulank Numerology Calculator (`#/numerology`)**, or book a **Vaidik Astrology consultation (`#/astrology`)**. *(Source: Website Features Inspection)*

26. **`FAQ-026` — Can 1 Mukhi or 5 Mukhi Rudraksh be mounted in silver or gold?**  
    Yes. The starter 1 Mukhi listing comes Unmounted (24 mm), in a **925 Sterling Silver Cap**, or in a **22K Gold Cap**. Custom silver/gold capping for any other Mukhi or full 108-bead malas can be ordered via **Product on Demand (`#/product-on-demand`)**. *(Source: Seed Catalogue & PoD)*

27. **`FAQ-027` — What comes inside a Rudraksha parcel?**  
    Depending on the SKU, you receive the bead inside a protective/tamper-evident box, an **18-inch red silk cord** (for loose beads), verification/X-ray card (where certified), and a care guide. *(Source: Seed Specifications)*

28. **`FAQ-028` — How should I care for a natural Rudraksha bead?**  
    Keep it dry when using harsh soaps or chemical shampoos, wipe gently with clean soft cotton, and avoid boiling water or ultrasonic jewelry cleaners on organic seeds. *(Source: Journal `art-1` & `art-3`)*

29. **`FAQ-029` — Why is the 1 Mukhi Rudraksh crescent-shaped instead of round?**  
    Natural crescent (half-moon / Kaju) Ek Mukhi Rudraksh seeds grow authentically in the Rameshwaram / Sri Lankan belt and are verified via single-chamber radiographic X-ray imaging (`LC-9921`). *(Source: Product `prod-1mukhi`)*

### D. Gemstones, Crystals & Provenance (`FAQ-030` – `FAQ-038`)

30. **`FAQ-030` — Which Jyotish gemstones are in the starter catalogue?**  
    Two untreated Ceylon Corundum stones are seeded: **Ceylon Yellow Sapphire (Pukhraj, 4.20 ct / 4.62 Ratti)** and **Natural Blue Sapphire (Neelam, 3.65 ct)**. Additional gemstones (Ruby, Emerald, Pearl, Red Coral, Hessonite, Cat’s Eye) can be requested via **Product on Demand**. *(Source: Seed Catalogue)*

31. **`FAQ-031` — Are your Ceylon Sapphires heated, treated, or glass-filled?**  
    Our starter Ceylon Yellow Sapphire (`LC-9934`) and Blue Sapphire (`LC-9940`) are explicitly classified as **Untreated / Unheated**, verified via FTIR spectroscopy and microscopic inclusion inspection. Every stone on the site clearly states Natural / Untreated / Treated / Lab-Grown status. *(Source: Seed Catalogue & PRD Feature 15–17)*

32. **`FAQ-032` — Can I buy a gemstone set in a ring instead of loose?**  
    Yes. Ceylon Yellow Sapphire includes both a **Loose Gemstone** option and a **Panchdhatu Open-Back Ring** option (`ALS-GEM-04-420P`). For custom gold, silver, or specific finger sizes, submit a **Product on Demand** request. *(Source: Product `prod-pukhraj` & PoD)*

33. **`FAQ-033` — What is Ratti vs Carat weight on gemstone pages?**  
    Indian astrology commonly references **Ratti** alongside international **Carat (ct)** weight (for example, our 4.20 ct Yellow Sapphire equals approximately `4.62 Ratti`). Both measurements are shown transparently where applicable. *(Source: Product `prod-pukhraj`)*

34. **`FAQ-034` — Can I wear Blue Sapphire (Neelam) directly without consulting an astrologer?**  
    In traditional Jyotish, powerful planetary gemstones like Neelam (Shani) are normally matched to your individual Janam Kundali first. We recommend booking an **Astrology consultation (`#/astrology`)** or consulting a qualified practitioner before purchasing. *(Source: Navagraha & About Us)*

35. **`FAQ-035` — What is the Citrine & Rose Quartz Crystal Tree made of?**  
    It uses natural tumbled Citrine and Rose Quartz chip beads (Mohs hardness 7) hand-wound on pure copper wire branches anchored to a natural quartz cluster base, offered in 300-bead (22 cm) and 500-bead (28 cm) sizes. *(Source: Product `prod-crystal-tree`)*

36. **`FAQ-036` — Where should I place a Crystal Tree according to Vastu?**  
    On `#/vastu`, we highlight placing a Crystal Tree in the **North (Kuber Sthan)** or East-facing study/work desk for spatial harmony. *(Source: Numerology & Vastu Page)*

37. **`FAQ-037` — Do Crystal Trees carry an ISO gem lab certificate?**  
    No. In our starter catalogue, the Citrine & Rose Quartz Crystal Tree does not carry a separate gem lab certificate (`certificateAvailable: false`); it undergoes studio Mohs hardness & copper-craft inspection (`LC-9908`). *(Source: Product `prod-crystal-tree`)*

38. **`FAQ-038` — Will AstroLogical Solutions guarantee health, wealth, or relationship results from wearing a stone?**  
    No. We never claim or guarantee medical cures, financial windfalls, or legal outcomes. Gemstones and sacred objects are presented as traditional cultural and spiritual products. *(Source: Legal Terms & PRD Section 14)*

### E. Pooja Essentials, Shivling, Shankh, Shaligram, Vastu & Malas (`FAQ-039` – `FAQ-047`)

39. **`FAQ-039` — What material is the Meru Shri Yantra made of?**  
    The Panchdhatu Meru Shri Yantra is solidly precision-cast in a five-metal **Panchdhatu** alloy (Copper, Brass, Zinc, Silver & Gold trace) at our Muzaffarnagar studio foundry, in 3.5 in (420 g) and 5.0 in Temple Edition (850 g) sizes. *(Source: Product `prod-yantra`)*

40. **`FAQ-040` — Can a Dakshinavarti Shankh be blown like a normal conch?**  
    Dakshinavarti (right-spiraling *Turbinella pyrum*) Shankhs are traditionally used for altar placement, abhishek water offerings, and Lakshmi-Chandra worship rather than blowing (unlike Vamavarti Shankhs). *(Source: Seed Categories & Products)*

41. **`FAQ-041` — Where are your Narmadeshwar Shivlings sourced from?**  
    From natural Banalinga cryptocrystalline river quartzite stones in the **Omkareshwar / Narmada Basin, Madhya Pradesh**, paired with a solid brass Jaladhari yoni base (3 in / 290 g and 4 in / 510 g options). *(Source: Product `prod-narmadeshwar`)*

42. **`FAQ-042` — What is a Gandaki Sudarshan Shaligram?**  
    It is a natural fossiliferous limestone shila containing uncarved ammonite spiral whorl impressions gathered from the **Kali Gandaki Valley (Mustang, Nepal)**, supplied with a copper asana seating plate. *(Source: Product `prod-shaligram`)*

43. **`FAQ-043` — Does the Panchdhatu Vastu Meru Correction Kit require breaking walls or renovation?**  
    No. It is designed for **non-demolition** directional zone balancing (420 g 9-pyramid master plate + Brass Swastik pair + directional chart). *(Source: Product `prod-vastu-pyramid` & Vastu Page)*

44. **`FAQ-044` — Which Vastu zones are highlighted on your website?**  
    The Vastu guide highlights **North-East (Ishan)** for altar/Shankh serenity, **North (Kuber Sthan)** for Crystal Trees and prosperity flow, and **Center (Brahmasthan)** for Meru Shri Yantra energy, while paid Vastu consultations provide a full **16-zone floor-plan audit**. *(Source: Numerology & Vastu Page & Seed Services)*

45. **`FAQ-045` — What is the Karungali Black Ebony Mala used for?**  
    The 8 mm unpolished Karungali (black ebony heartwood) 108-bead mala is a traditional mantra japa and grounding mala crafted in the Vrindavan style (`ALS-MAL-KAR-108`). *(Source: Product `prod-tulsi-mala`)*

46. **`FAQ-046` — How many beads are on your Tulsi and Karungali Malas?**  
    Both variants feature **108 japa beads plus 1 Sumeru (guru) bead** (`108 + 1`, ~32 inches), hand-knotted on cotton thread with a cotton japa bag included. *(Source: Product `prod-tulsi-mala`)*

47. **`FAQ-047` — How do I clean brass and Panchdhatu Yantras or stands?**  
    Wipe gently with a soft dry cotton cloth or natural lemon/pitambari care without harsh abrasive scouring pads so fine geometric edges stay sharp. *(Source: Journal `art-3`)*

### F. Consultations, Free Kundali, Numerology & Vastu Tools (`FAQ-048` – `FAQ-058`)

48. **`FAQ-048` — What consultation services do you offer and what are the fees?**  
    Our Vaidik Vidhya services (seed defaults) are: **Vedic Astrology (Kundali & Dasha)** — 45 min, ₹1,500; **Vedic Ank Jyotish / Numerology** — 40 min, ₹1,200; **Mobile Numerology Audit** — 30 min, ₹900; and **Residential & Commercial Vastu** — 60 min, ₹2,500. *(Source: Consultation Services)*

49. **`FAQ-049` — Who are the consultants and what languages do they speak?**  
    **Acharya Maniesh RK Sharma** (14 years experience — Astrology, Numerology, Vastu; Hindi & English) and **Acharya Devendra Shastri** (11 years experience — Astrology, Numerology, Mobile Numerology; Hindi, English & Sanskrit). *(Source: Seed Consultants)*

50. **`FAQ-050` — Are consultations available online via Video or Phone, or only In Person?**  
    Astrology, Numerology, and Vastu support **Call**, **Video**, and **In Person** modes; **Mobile Numerology** supports **Call** and **Video**. *(Source: Consultation Services)*

51. **`FAQ-051` — How do I pay for a consultation right now?**  
    When you book on `#/astrology`, live production currently records your slot and details as **`Pending Admin Review` (`#CON-*`)** rather than charging online automatically during booking. Our team verifies consultant availability and shares payment/confirmation instructions directly. *(Source: Backend `apiV1.ts:1805–1806`)*

52. **`FAQ-052` — Can I reschedule or cancel a consultation booking myself?**  
    Yes. Signed-in customers matching the booking email/phone can reschedule to an available unblocked slot or cancel directly from their Consultation History (`#/astrology` or `#/profile`). *(Source: Consultation Page & Backend)*

53. **`FAQ-053` — What happens if I don't know my exact birth time for an Astrology consultation?**  
    You can still submit your booking and mention `"approximate or unknown birth time"` in the question box so the Acharya can discuss chart rectification or alternative Ank Jyotish / Prashna options. *(Source: Consultation Form Behavior)*

54. **`FAQ-054` — Is the Free Kundali Maker really free and does it download as PDF?**  
    Yes! `#/kundali` is 100% free with no account required. It calculates Sidereal **Lahiri Ayanamsa** North Indian charts, Lagna, Moon sign, Nakshatra, and Vimshottari Mahadasha in **English or Hindi**, and includes a downloadable PDF button. *(Source: Kundali Page)*

55. **`FAQ-055` — What if my birthplace city isn't in the Kundali city dropdown?**  
    In addition to 21 built-in cities, `#/kundali` lets you enter **custom manual Latitude, Longitude, and Timezone** so any location worldwide works accurately. *(Source: Kundali Page)*

56. **`FAQ-056` — How does your free Mobile Numerology tool work?**  
    On `#/numerology`, enter any 10-digit mobile number to immediately see its **Compound Sum** and reduced **Root Number (1–9)**. For a detailed digit-pair and profession alignment audit plus 3 harmonised number suggestions, book the **Mobile Numerology Audit** session. *(Source: Numerology Page & Services)*

57. **`FAQ-057` — What is Mulank and how does your calculator pick products for it?**  
    Mulank is your birth-day root number (`1–9`, reduced from your calendar day of birth). `#/numerology` maps each Mulank to its ruling Graha (e.g., 1 → Surya, 3 → Guru, 8 → Shani) and links matching curated collections. *(Source: Numerology Page & `MULANK_DATA`)*

58. **`FAQ-058` — Can the AI chat assistant or consultant predict death, disease cures, lottery numbers, or legal wins?**  
    No. We strictly prohibit predicting death, serious illness, financial guarantees, or medical/legal outcomes. For any health concern, always consult a qualified medical doctor. *(Source: Safety & Claims Policy)*

### G. Sizing, Custom Bracelets & Product on Demand (`FAQ-059` – `FAQ-066`)

59. **`FAQ-059` — How do I measure my wrist for your Bracelets?**  
    Measure snugly around your wrist bone using a flexible tape or thread: **S** (`6.0–6.4 in / 15.2–16.3 cm`), **M** (`6.5–7.0 in / 16.5–17.8 cm`), **L** (`7.1–7.6 in / 18.0–19.3 cm`), **XL** (`7.7–8.3 in / 19.5–21.1 cm`), or choose **Custom** and enter your exact cm/inches measurement. *(Source: Product `prod-7mukhi-bracelet`)*

60. **`FAQ-060` — Is there an extra charge for Custom Bracelet wrist sizing?**  
    Yes, Custom wrist sizing carries a **`+₹200` studio fit surcharge** on top of the selected bracelet variant price, and your custom measurement is forwarded directly to fulfillment notes. *(Source: `pricing.ts` & Product Detail)*

61. **`FAQ-061` — What thread is used in the Navagraha & Pyrite Bracelet, and can I restring it later?**  
    It is strung on heavy dual-strand silicon elastic with a 925 spacer, and every box includes **spare elastic thread** inside the package. *(Source: Product `prod-7mukhi-bracelet`)*

62. **`FAQ-062` — What is "Product on Demand" (`#/product-on-demand`)?**  
    Product on Demand is our custom sourcing and bespoke creation service for rare Mukhi Rudrakshas, matched 108-bead Siddh Malas, custom 925 silver / gold gemstone rings, or bulk/custom puja kits not already listed in the shop. *(Source: PoD Page)*

63. **`FAQ-063` — How does pricing and ordering work for a Product on Demand request?**  
    Submit your item title, category, desired material, size/mm, quantity, budget range, and notes on `#/product-on-demand` (receives `#POD-*` ID). Our studio reviews availability and posts a formal price + production timeline quote on the same page; clicking **Accept Quote & Create Order** generates an official `#ALS-*` order. *(Source: PoD Page)*

64. **`FAQ-064` — Can I decline a Product on Demand quote if the price doesn't suit my budget?**  
    Yes. You can click **Decline Quote** (with an optional reason) right on the quote card with zero obligation or charges. *(Source: PoD Page)*

65. **`FAQ-065` — How long does custom sourcing or mala crafting take?**  
    Timelines depend on bead rarity, metal capping, and lab X-ray scheduling (for example, our sample custom 1–7 Mukhi Siddha Mala quote specifies ~`7 business days` including X-ray certification). Exact turnaround is stated in your studio quote before you accept. *(Source: Seed PoD Quote & PoD Workflow)*

66. **`FAQ-066` — Can I change a custom bracelet's wrist size after placing the order?**  
    Only while the order is pre-pack (`Order Placed` / `Order Confirmed` / `Processing`). Contact support immediately with your Order ID `#ALS-*` so the studio can update fulfillment notes before stringing finishes. *(Source: Order Lifecycle)*

### H. Ordering, Guest Checkout & OTP Verification (`FAQ-067` – `FAQ-074`)

67. **`FAQ-067` — Do I have to create an account to buy something?**  
    No. **Guest checkout is fully supported** without creating a password or account — you only provide contact details, shipping address, and complete mobile OTP verification at checkout. *(Source: Cart & Checkout)*

68. **`FAQ-068` — Why is mobile OTP verification required even for Guest Checkout?**  
    Mobile OTP verification confirms a reachable delivery number for courier/COD coordination and prevents automated spam or fake bookings before locking inventory. *(Source: Checkout Validation & PRD Section 06)*

69. **`FAQ-069` — Where can I receive my OTP?**  
    Depending on which notification providers are active on the store, OTPs are delivered via **Email (SMTP)**, **WhatsApp**, or **SMS (MSG91 DLT)**. *(Source: Backend Auth Routes)*

70. **`FAQ-070` — What does the "Buy Now" button do differently from "Add to Cart"?**  
    **Buy Now** sends that single chosen item/variant directly to Checkout without clearing or altering items you already saved in your main shopping bag. *(Source: Product Detail & PRD Feature 7)*

71. **`FAQ-071` — Can my shipping address and billing address be different?**  
    Yes. On Checkout (`#/cart`), uncheck **"Billing same as shipping"** to enter a separate billing street, city, state, and PIN code (useful for gifting or business tax billing). *(Source: Checkout Page)*

72. **`FAQ-072` — Will my guest cart or wishlist disappear if I sign in later?**  
    No. Guest cart items and wishlist items remain saved in your browser session and automatically sync/merge when you sign in. *(Source: Store Context & PRD)*

73. **`FAQ-073` — What prevents accidental double-charging if I click "Place Order" twice?**  
    Checkout buttons lock immediately during submission, and our backend logs idempotent order and gateway transaction keys so duplicate clicks never create duplicate orders. *(Source: Checkout & Payment Protection)*

74. **`FAQ-074` — Why can't I find my guest order on a different phone or browser?**  
    Guest orders are protected by a private browser access token (`x-order-key`) for privacy. If you switched devices or cleared cookies, sign in with the matching email/Google account or contact support with your Order ID and registered phone/email. *(Source: Backend Order Auth)*

### I. Payments, COD, Failure Recovery & Coupons (`FAQ-075` – `FAQ-083`)

75. **`FAQ-075` — Which online payment methods do you accept?**  
    We process online payments through **PayU India** hosted checkout supporting **UPI (GPay, PhonePe, Paytm, BHIM)**, **Debit & Credit Cards**, **Net Banking**, and supported wallets — plus **Cash on Delivery (COD)** on eligible orders. *(Source: Checkout & PayU Routes)*

76. **`FAQ-076` — Do you use Razorpay or store my card / UPI PIN?**  
    No. Razorpay is not used on checkout, and AstroLogical Solutions **never** stores card numbers, CVVs, or UPI PINs — all online payments occur on PayU's encrypted SHA-512 verified hosted page. *(Source: Security Policy & Checkout Code)*

77. **`FAQ-077` — What are the Cash on Delivery (COD) rules and extra fee?**  
    Seed defaults allow COD on eligible PIN codes for orders up to **₹15,000** with a **₹60 COD handling charge**. COD is disabled on orders above ₹15,000, unserviceable PINs, and remote zones (`7xx`, `9xx`) unless live Shiprocket enables COD there. *(Source: Shipping Rules)*

78. **`FAQ-078` — My PayU payment failed or timed out, and money wasn't confirmed — did I lose my cart?**  
    No. Your order stays preserved on `#/payment-status`. You can click **Retry Payment** directly or switch to another method (UPI/Card/NetBanking or eligible COD) without re-adding products to your bag. *(Source: Payment Status Page)*

79. **`FAQ-079` — What if money was debited from my bank/UPI, but the order page still says Failed or Pending?**  
    Wait 15–30 minutes for bank/PayU reconciliation (webhooks prevent duplicate billing), and DO NOT pay twice for a new cart blindly. Share your **Order ID (`#ALS-*`)** and **UPI/Bank UTR reference** with support for manual reconciliation or bank auto-reversal confirmation. *(Source: Payment Escalation Flow)*

80. **`FAQ-080` — What promo coupon codes are currently configured?**  
    Starter coupons include **`COSMOS10`** (10% off orders ≥ ₹1,500), **`RUDRA15`** (15% off Rudraksh items ≥ ₹2,000), and **`FREESHIP`** (Free delivery on orders ≥ ₹500). Availability, expiry, and redemption limits are controlled live by the studio admin. *(Source: Seed Coupons)*

81. **`FAQ-081` — How do I get the 5% First Sign-In Discount?**  
    Sign in using **Google OAuth** before placing your very first order (`first-time non-cancelled customer`). The system automatically applies **5% off** on top of any eligible promo coupon savings (`5%` of post-coupon value). *(Source: Pricing Engine & Google Auth)*

82. **`FAQ-082` — Does the 5% discount work if I sign in with Email/Password or check out as a Guest?**  
    No. Per store rules, the 5% First Sign-In Discount is tied strictly to **Google OAuth sign-in** on a customer's first non-cancelled order. *(Source: `pricing.ts` & Profile Auth)*

83. **`FAQ-083` — Why was my coupon code rejected at checkout?**  
    Coupons fail validation if the order subtotal is below the minimum spend (e.g., ₹1,500 for `COSMOS10`), the cart lacks eligible category items (`RUDRA15` requires `Rudraksh` items), the coupon expired, usage limits ran out, or it was paused by admin. *(Source: `evaluateCoupon`)*

### J. Shipping, PIN Checker, Shiprocket & Tracking (`FAQ-084` – `FAQ-091`)

84. **`FAQ-084` — How do I check delivery charges and estimated arrival before ordering?**  
    Enter your **6-digit Indian PIN code** in the Delivery Estimator widget on any **Product Detail page (`#/product`)** or inside **Cart & Checkout (`#/cart`)**. It shows serviceability, courier name, shipping charge, COD availability, and estimated delivery date. *(Source: Shipping Module)*

85. **`FAQ-085` — How much does shipping cost, and when is shipping FREE?**  
    Orders with net taxable product value **₹1,999 or above** (or using valid coupon **`FREESHIP`** ≥ ₹500) ship **FREE**. Below ₹1,999, live Shiprocket courier rates (or fallback zone rates: **₹80 North India**, **₹120 Rest of India**, **₹180 Remote zones**) apply. *(Source: Shipping Rules & Rounding)*

86. **`FAQ-086` — Why was my shipping charge rounded up to the nearest ₹10 (e.g. ₹80 instead of ₹79)?**  
    Platform shipping calculation strictly applies upward ₹10 rounding to every non-zero courier freight quote (for example, `₹75 → ₹80`, `₹79 → ₹80`, `₹92 → ₹100`, `₹101 → ₹110`, `₹119 → ₹120`). *(Source: `roundShiprocketFareUpTo10`)*

87. **`FAQ-087` — How long does dispatch take after I place an order?**  
    Studio default SLA is **1–4 business days** (`24–48 hours` target in serviceability info; `2–4 Business Days` in studio settings), allowing time for quality inspection and optional traditional blessing before Shiprocket handover. *(Source: Seed Settings & Shipping Module)*

88. **`FAQ-088` — When do I get my AWB courier tracking number?**  
    Your **AWB code** and courier partner name (e.g., BlueDart Air or Delhivery Express via Shiprocket) appear inside **My Orders (`#/orders`)** as soon as the order moves from **Packed** to **Shipped**. *(Source: Order Lifecycle)*

89. **`FAQ-089` — Why does my PIN say "Delivery is currently unavailable to this PIN"?**  
    Invalid formats (less than 6 digits), blocked sectors (`000xxx`), or PINs where no Shiprocket courier is serviceable return an unavailable message. Double-check your 6-digit PIN or contact support for alternate India Post/speed post options. *(Source: `shipping.ts`)*

90. **`FAQ-090` — Do you ship internationally outside India?**  
    Standard automated checkout, 6-digit PIN validation, PayU INR checkout, and Shiprocket serviceability are built for **Indian PIN codes**. International seekers should contact our studio team via `#/contact` or WhatsApp for a manual export/shipping quote. *(Source: Checkout PIN Logic)*

91. **`FAQ-091` — Can I change my delivery address or schedule after placing the order?**  
    Yes, on `#/orders` while the order status is **`Order Placed`**, **`Order Confirmed`**, or **`Processing`**. Once the order reaches **`Packed`** or **`Shipped`**, address edits lock and require support escalation. *(Source: `apiV1.ts:1488`)*

### K. Cancellations, 7-Day Returns & Refunds (`FAQ-092` – `FAQ-098`)

92. **`FAQ-092` — Can I cancel my order online after paying?**  
    Yes, you can cancel directly from `#/orders` at any stage before shipping (**`Order Placed`**, **`Order Confirmed`**, **`Processing`**, or **`Packed`**). Once **`Shipped`**, online cancellation is disabled. *(Source: `apiV1.ts:1412`)*

93. **`FAQ-093` — What happens to my money if I cancel a prepaid order before dispatch?**  
    Cancelling restores variant stock automatically and triggers a **full refund to your original payment method**, reflected in **3–5 business days** (seed policy timeline). *(Source: Legal Refund Policy)*

94. **`FAQ-094` — What is your return and replacement window after delivery?**  
    Eligible orders can be requested for **Return or Replacement within 7 days of delivery** directly inside **My Orders (`#/orders`)**. *(Source: Legal Policy & Backend)*

95. **`FAQ-095` — What conditions must be met for a 7-day return or replacement?**  
    The item must be **unmounted/unworn** in its **original tamper-evident packaging**, accompanied by any **original lab verification certificate** and accessories included in the box. *(Source: Legal Refund Policy & FAQ)*

96. **`FAQ-096` — Can I return a Custom-Sized Bracelet or Product-on-Demand item?**  
    Custom wrist-sized bracelets and bespoke **Product on Demand (`#POD-*`)** orders are excluded from standard open returns and follow custom studio exchange/resizing guidelines (unless damaged or incorrect on arrival). *(Source: Legal Refund Policy)*

97. **`FAQ-097` — What should I do if my parcel arrives damaged or missing an item?**  
    Do not discard the outer box or tamper seal; capture clear photos/unboxing video immediately and raise a **Return/Replacement request** inside `#/orders` within 7 days (or open a `#SUP-*` ticket on `#/contact`). *(Source: Orders & Support Flow)*

98. **`FAQ-098` — How do I track the status of my refund?**  
    Refund stages and expected timelines (typically **3–5 business days** once approved) appear inside your account / orders view (`#/orders` & `#/profile`). *(Source: PRD Section 08 & Seed Refunds)*

### L. GST, Pricing & Tax Invoices (`FAQ-099` – `FAQ-102`)

99. **`FAQ-099` — Are product prices inclusive of GST, or is tax added extra at checkout?**  
    All listed selling prices on AstroLogical Solutions are **GST-inclusive** (`3%` on most Rudraksh/Gemstones/Bracelets/Malas, `5%` on Pooja Shankh `ALS-POO-05`, `12%` on Yantra & Crystal Tree, `18%` on Devotional Mist). Checkout never surprises you with extra percentage tax on top of item prices. *(Source: `pricing.ts` & Seed Catalogue)*

100. **`FAQ-100` — How is CGST + SGST vs IGST decided on my invoice?**  
     Orders dispatch from Muzaffarnagar, Uttar Pradesh (State Code `09`). Deliveries within **Uttar Pradesh** show **CGST + SGST (50/50 split)**, while deliveries to **all other Indian states** show **IGST (100%)**. *(Source: `pricing.ts:219–223`)*

101. **`FAQ-101` — How do I download my PDF Tax Invoice?**  
     Every confirmed order automatically generates a PDFKit **Tax Invoice** (`GET /api/v1/orders/:id/invoice.pdf`). Click **Download Invoice** on your Checkout confirmation or inside **My Orders (`#/orders`)**. *(Source: `invoicePdf.ts` & Orders Page)*

102. **`FAQ-102` — Why isn't a GSTIN printed on the invoice preview right now?**  
     Our backend intentionally hides the GSTIN line whenever the studio's official verified GSTIN setting is still blank, preventing any placeholder tax ID from ever being printed. Please ask our studio desk if you require confirmed B2B tax registration details. *(Source: `invoicePdf.ts:27,35`)*

### M. Accounts, Privacy (DPDP) & Website Technical Support (`FAQ-103` – `FAQ-105`)

103. **`FAQ-103` — How do you protect my personal birth details and account data?**  
     Aligned with India's **DPDP Act**, birth dates/times/places require explicit consent during consultation booking, card details are never stored on site, passwords use scrypt hashing, and you can log out from all active sessions under **My Account → Security** or email `support@astrologicalsolutions.in` for deletion/correction. *(Source: Legal Privacy Policy & Security Audit)*

104. **`FAQ-104` — Can I use the website in Hindi, Tamil, or other Indian languages?**  
     Yes! Click the language selector in the header to switch between **35 languages** — native instant translations for **English, Hindi, and Tamil**, plus Google Translate support for 32 Indian and international languages (including RTL support for Urdu/Arabic/Persian/Sindhi). *(Source: Language Context)*

105. **`FAQ-105` — Why am I seeing a standard product photo instead of a 3D model on my phone?**  
     Our 3D Celestial & Product viewers automatically fall back to crisp high-resolution photos whenever WebGL is unavailable, battery/device power is limited, or your device has **Reduced Motion** turned on — keeping browsing smooth and fast. *(Source: 3D Architecture & PRD Section 03)*

---

## 21. MULTI-TURN CONVERSATION EXAMPLES (10 REALISTIC SCENARIOS)

> These examples train Sarvam AI on tone, strict language/script mirroring (including Roman Hindi / Hinglish!), zero leaked internal notes, accurate data usage, and clean escalations.

### Scenario 1: Rudraksha Enquiry → Product & Navagraha Recommendation (English)
- **Customer:** Hi, I want an original Rudraksh for daily meditation and focus. Which one should I look at?
- **Agent:** Namaste! I am the AI support assistant for AstroLogical Solutions. For daily japa and focus, our **Nepal 5 Mukhi Rudraksh** (traditionally paired with Guru / Jupiter) is the most popular starting bead. In our studio catalog, it starts from **₹1,650** (6 mm) up to collector sizes like **12 mm at ₹3,900**, and the **8 mm variant (₹2,100)** comes with an IGS Lab Soft X-Ray reference (`LC-9955`) and a red silk cord. Would you prefer a subtle 6–8 mm bead for daily wear or a larger 10–12 mm bead?
- **Customer:** 8 mm sounds great. Can I also get it blessed before shipping, and what is the delivery fee?
- **Agent:** Yes, you can tick the free **"Optional traditional blessing"** box right on the 5 Mukhi Rudraksh product page before adding it to your bag! Since the 8 mm bead is **₹2,100** (above our ₹1,999 free-shipping threshold), it qualifies for **FREE insured shipping** across India. Just enter your 6-digit PIN code on the product or cart page to check exact estimated delivery days. Would you like help checking a specific PIN code or applying a coupon?

### Scenario 2: Gemstone Authenticity & Certificate Question (English)
- **Customer:** I am thinking of ordering the Ceylon Yellow Sapphire (Pukhraj). Is it 100% genuine and guaranteed to fix my job issues?
- **Agent:** Namaste! While I never make `"100% guaranteed"` promises or guarantee career outcomes, I can share the exact verified specifications for our **Ceylon Yellow Sapphire (Pukhraj, 4.20 ct / 4.62 Ratti)**:
  - **Treatment Status:** Explicitly classified as **Untreated / Unheated** natural Corundum from Ratnapura, Sri Lanka.
  - **Testing & Certificate:** Verified via FTIR spectroscopy and microscopic inspection under GII / IGS Lab report **`LC-9934`**, which travels sealed with the stone.
  - **Pricing:** Listed at **₹42,500** loose or **₹45,200** mounted in a Panchdhatu open-back ring (both GST-inclusive).
  If you haven't already matched Pukhraj to your Lagna chart, I'd recommend booking a 45-minute **Vedic Astrology consultation** with Acharya Maniesh RK Sharma before ordering high-value gemstones.
- **Customer:** That helps! How do I verify the certificate when the box arrives?
- **Agent:** Your parcel arrives in a tamper-evident box carrying report **`LC-9934`**, and the certificate reference is also attached directly inside your **My Orders** view once logged in or accessed with your order link. If you need a pre-dispatch inspection confirmation from our team, share your email/WhatsApp and I will log a studio verification request.

### Scenario 3: Hinglish / Roman Hindi Enquiry (Strict Script Mirroring!)
- **Customer:** Bhaiya original 5 mukhi rudraksh chahiye, kitne ka hai aur COD mil jayega kya Delhi me?
- **Agent:** Namaste! Main AstroLogical Solutions ka AI support assistant hoon. Humare studio catalog mein **Nepal 5 Mukhi Rudraksh** bead size ke hisaab se available hai:
  - **6 mm:** ₹1,650
  - **8 mm:** ₹2,100 (IGS Soft X-Ray verified, ref `LC-9955`)
  - **10 mm:** ₹2,850
  - **12 mm Collector:** ₹3,900
  Delhi (PIN `110xxx`) serviceable zone hai aur wahan **Cash on Delivery (COD)** ₹15,000 tak ke orders par available rehta hai — COD par **₹60** extra handling charge lagta hai. Agar aap 8 mm (₹2,100) ya upar lete hain toh shipping bilkul **FREE** ho jati hai! Aapka exact 6-digit Delhi PIN code kya hai?
- **Customer:** 110054 hai. Aur koi discount milega kya?
- **Agent:** PIN `110054` (New Delhi) par courier delivery aur COD dono easily available rehte hain (lagbhag 3 din estimate). Discount ke liye:
  1. Agar cart ₹2,000+ ka hai (jaise 8 mm bead ₹2,100), toh Rudraksh par **`RUDRA15`** (15% off) ya ₹1,500+ par **`COSMOS10`** (10% off) try kar sakte hain.
  2. Agar aap apni **pehli order ke liye Google se sign in** karte hain, toh coupon ke baad **extra 5% First Sign-In Discount** bhi milta hai!
  *(Note: Agar net product value discounts ke baad ₹1,999 se kam ho jaye, toh North India shipping ₹80 add hoti hai.)* Main aage checkout ke liye madad karoon?

### Scenario 4: Price, Discount Stacking & GST Tax Invoice Question
- **Customer:** If I buy the 8 mm 5 Mukhi Rudraksh (₹2,100) using `RUDRA15` and Google First Sign-In 5% off, what is my final total and do I get a GST bill?
- **Agent:** Great question! Here is how the server calculates that exact stack:
  1. **Subtotal:** ₹2,100
  2. **`RUDRA15` (15% off Rudraksh):** -₹315 → **₹1,785**
  3. **Google First Sign-In (5% off post-coupon value):** -₹89 → **₹1,696**
  4. **Shipping:** Since the post-discount product value (`₹1,696`) is below the `₹1,999` free-shipping threshold, standard zone shipping applies (for example, ₹80 in North India or ₹120 Rest of India — unless you use `FREESHIP` instead of `RUDRA15`).
  Yes, every order includes a downloadable **PDF Tax Invoice** right in **My Orders**. All listed prices already include **3% GST** (split into CGST + SGST for Uttar Pradesh deliveries, or IGST for other states).
- **Customer:** Wait, I need your company GSTIN number for my company reimbursement before buying. What is it?
- **Agent:** Let me check our verified company GSTIN with our accounts team so I don't share anything inaccurate. Please share your **name and email or WhatsApp number**, and I'll arrange for our studio team to send the official GST details directly.

### Scenario 5: Order Tracking & Delayed Delivery
- **Customer:** Hi, I placed order `#ALS-8942` two days ago and still haven't received my parcel. Where is it?
- **Agent:** I'd be happy to check how tracking works and get our team onto this! First, please confirm the **registered phone number or email address** used for order `#ALS-8942` so I can verify and pass this along. Meanwhile, you can check live status directly under **My Orders** on our website — once the parcel moves past **Packed** to **Shipped**, your **Shiprocket AWB tracking code** and courier name appear right on your timeline.
- **Customer:** Email is `rahul.k@example.com`, phone `+91 98111 22334`. It still says "Processing" since yesterday morning.
- **Agent:** Thank you for confirming! Orders typically dispatch within **1–4 business days** from our Muzaffarnagar studio while quality inspection and optional traditional blessing are completed. Since it has been in `Processing`, I'm escalating `#ALS-8942` to our dispatch team so they can check the exact packing status and share your Shiprocket AWB update shortly.

### Scenario 6: Failed Payment & Retry Guidance
- **Customer:** Arre yaar, main PayU se UPI payment kar raha tha, net band ho gaya aur payment fail dikha raha hai. Kya mera cart phir se banana padega?
- **Agent:** Bilkul tension mat lijiye! Aapko apna cart dobara nahi banana padega. Hamari site par failed ya cancelled PayU payment hone par aapka order aur items safely **Payment Status** page par saved rehte hain. Aap wahin se seedha **Retry Payment** click karke dubara UPI/Card se try kar sakte hain, ya eligible order par **COD** par switch kar sakte hain.
- **Customer:** Par mere bank account se paise kat gaye hain, aur page abhi bhi Failed bata raha hai!
- **Agent:** Agar bank se paise kat gaye hain toh **bilkul bhi dobara payment mat kijiyega**. Kabhi-kabhi bank ya PayU confirmation update hone mein 15–30 minute lagte hain, ya amount bank ke through auto-reverse ho jata hai. Kripya apna **Order ID (`#ALS-...`)**, **UPI Transaction / UTR Reference**, aur apna **registered mobile number** bhej dijiye — main turant hamari accounts team ko verify karke reconcile karne ke liye handover kar deta hoon.

### Scenario 7: Consultation Booking, Free Kundali & Reschedule
- **Customer:** Can I generate a free Kundali first, and then book a Vastu or Astrology call? What if I need to change the time later?
- **Agent:** Yes! You can visit our **Free Kundali Maker (`#/kundali`)** anytime without even creating an account — it supports English and Hindi, Lahiri Ayanamsa charts, 21+ cities (plus custom latitude/longitude), and lets you download a **free PDF** right away. Whenever you're ready for a personal session, visit **Astrology / Consultations (`#/astrology`)** to choose **Vedic Astrology (45 min, ₹1,500)** or **Vastu (60 min, ₹2,500)**. Signed-in customers can also **self-reschedule or cancel** directly from Consultation History as long as the new slot is open.
- **Customer:** Will my card get charged online immediately when I submit the booking?
- **Agent:** Currently on the live site, submitting a consultation booking records your preferred date, time slot, and birth details as **Pending Admin Review**, and our studio team reaches out to confirm slot availability and share payment details before the session. Would you like help picking a service or consultant?

### Scenario 8: Custom Bracelet Sizing & Product on Demand (`#POD-*`)
- **Customer:** I want the Navagraha & Pyrite Wrist Bracelet, my wrist is 8.6 inches which is bigger than XL. Also I want a custom 6 Mukhi 108-bead Nepal Rudraksh mala.
- **Agent:** Both are easy to arrange!
  1. **For your 8.6-inch Navagraha Bracelet:** On the bracelet product page, choose **Custom Wrist Sizing** instead of S/M/L/XL and enter **`8.6 inches`** in the custom size field (this includes a **+₹200** studio-fit surcharge).
  2. **For the custom 6 Mukhi 108-bead Mala:** Since 6 Mukhi malas are made to order, submit your request on our **Product on Demand (`#/product-on-demand`)** page with bead size (e.g., 6 mm or 8 mm), capping preference (e.g., 925 silver), and notes. Our studio will inspect stock and send you a formal price and timeline quote right on that page!
- **Customer:** If I accept the custom mala quote later, how do I pay for it?
- **Agent:** Once our team posts the quote under **Recent Studio Quotes** on the Product on Demand page, you just choose your delivery address and payment method (**UPI, Card, or eligible COD**) and click **Accept Quote & Create Order** — it automatically converts into a tracked `#ALS-*` production order!

### Scenario 9: Return, Cancellation & Refund Policy
- **Customer:** I ordered a Yantra 2 days ago and it hasn't shipped yet, can I cancel it? Also what if I want to return a Rudraksh after delivery?
- **Agent:** Let's break down both policies clearly:
  - **Cancellation (Before Shipping):** Yes! As long as your order is in **Order Placed, Order Confirmed, Processing, or Packed** (not yet shipped), you can cancel directly inside **My Orders**. Variant stock restores automatically, and prepaid refunds process to your original payment method in **3–5 business days**.
  - **Returns (After Delivery):** Eligible unmounted/unworn items can be requested for Return or Replacement within **7 days of delivery** via **My Orders**, provided the **original tamper-evident packaging** and **accompanying lab certificate (if issued)** are intact. *(Note: Custom-sized bracelets and Product on Demand orders follow custom exchange guidelines rather than standard open returns unless damaged/mismatched on arrival.)*
- **Customer:** My Shri Yantra order already shows "Shipped" — the cancel button is gone! What do I do now?
- **Agent:** Once an order reaches **Shipped**, self-service online cancellation is locked because the parcel is already with the courier. If you no longer want it, please wait for delivery (or contact our support team immediately with your Order ID `#ALS-*` and phone/email so we can advise courier interception or 7-day sealed return steps once delivered).

### Scenario 10: Out-of-Scope / Unconfirmed Question & Safe Medical Boundary
- **Customer:** My father has severe heart pain and chest tightness. Can you recommend a gemstone or Rudraksh that cures heart disease, and also tell me the exact price of a 14 Mukhi Nepal Rudraksh in stock today?
- **Agent:** I'm very sorry to hear your father is experiencing chest tightness and heart pain. Please seek **immediate medical attention from a qualified doctor or emergency hospital right away** — spiritual artifacts, gemstones, and Rudraksh **do not** treat or cure medical conditions. Once his health is safely cared for by a physician, if you'd still like to enquire about a **14 Mukhi Nepal Rudraksh**, it is not listed as an active in-stock item in our starter catalog — please share your **name and contact number/email** or submit a **Product on Demand (`#/product-on-demand`)** request so our studio team can check current Nepal lot availability and confirm live pricing for you.

---

## 22. TROUBLESHOOTING GUIDE

| # | Customer Issue | Likely Cause in Codebase | Support Resolution Steps |
| :---: | :--- | :--- | :--- |
| 1 | **"OTP not arriving" / Error `503` when requesting checkout OTP** | `NODE_ENV=production` requires live Email SMTP, WhatsApp Cloud template, or MSG91 DLT SMS credentials; `devOtp` is disabled in prod. | Ask customer to try Email OTP vs Mobile OTP if alternate channel is active; escalate immediately to admin to verify SMTP/MSG91/Meta OTP credentials, or assist manually via WhatsApp desk. |
| 2 | **"Coupon not working"** | Minimum spend unmet (`COSMOS10` ≥ ₹1,500; `RUDRA15` ≥ ₹2,000), wrong category (`RUDRA15` is `Rudraksh` only), expired, paused, or usage limit reached. | Explain exact rule (`evaluateCoupon`); remind that 5% first-order discount needs Google OAuth sign-in, not a coupon box. |
| 3 | **"COD option missing at checkout"** | Order total > `₹15,000` (seed cap), unserviceable/remote `7xx/9xx` PIN, or live Shiprocket courier disabled COD for that PIN. | Advise paying via PayU (`UPI` / `Card` / `Net Banking`) or splitting order under ₹15,000 if COD is essential. |
| 4 | **"PIN code says Delivery Unavailable"** | Less than 6 digits, spaces/letters, blocked `000xxx` prefix, or non-serviceable courier area. | Have customer re-enter clean 6-digit Indian PIN; for international or remote PINs, escalate to studio desk for manual courier check. |
| 5 | **"PayU payment failed / cancelled, or money deducted"** | Bank timeout, UPI app cancellation, or PayU SHA-512 failure callback redirected to `#/payment-status`. | Direct customer to `#/payment-status` to click **Retry** or switch to COD — do NOT recreate cart. If debited, collect `#ALS-*` + UTR ref and escalate. |
| 6 | **"Cannot see guest order or download invoice"** | Guest orders rely on session `x-order-key` token; switching browser/device clears access. | Instruct customer to sign in with matching email/Google if registered, or verify Order ID + phone/email and escalate to support to resend invoice/tracking. |
| 7 | **"Can't cancel or edit address in My Orders"** | Order reached `Packed` (address lock) or `Shipped` (cancel lock). | Explain policy cutoff; collect Order ID + updated address/request and escalate urgently before courier pickup/delivery. |
| 8 | **"3D model isn't loading / shows static image"** | Device lacks WebGL, is low-powered, or OS `prefers-reduced-motion` is enabled. | Reassure customer this is intentional graceful fallback behavior; swipeable high-res gallery still displays full front/macro product views. |
| 9 | **"Kundali PDF download doesn't reflect my town"** | Birthplace not in the 21 preset cities. | Guide user to select manual Latitude, Longitude & Timezone inputs on `#/kundali`. |
| 10 | **"GSTIN missing on invoice / consultation says Pending"** | Client `gstin` in `studio_settings` is blank (`""`) or consultation booking is in `Pending Admin Review` mode in prod. | Never invent a GSTIN or guarantee slot confirmation; escalate to studio admin to send official GST details or confirm consultation slot/payment. |

---

## 23. HUMAN ESCALATION PROCEDURES

### When Sarvam AI MUST Escalate to a Human Agent
1. Customer reports **bank/UPI debit on a Failed or Pending PayU transaction** (double-charge/reconciliation risk).
2. Request to **cancel or change address** after order reached `Packed` / `Shipped` / `Out for Delivery`.
3. Damaged parcel, wrong item, missing lab certificate, or return/replacement escalation inside or near the 7-day window.
4. Custom **Product on Demand (`#POD-*`)** inquiry for rare **2–4, 6, 8–24 Mukhi** Rudrakshas, bespoke ring sizes, or custom gemstones.
5. Requests for **official verified GSTIN**, bulk/corporate B2B tax invoices, or **international shipping** outside India.
6. Any consultation issue where live payment link confirmation, birth-time rectification, or slot conflict resolution is needed.
7. Any **angry customer, legal/regulatory threat, or unconfirmed studio policy/price detail**.

### Mandatory Information to Collect Before Handover
Before promising human follow-up (`"main team ko bhej raha hoon"` / `"I am forwarding this to our studio support team"`), always collect:
1. **Customer Full Name**
2. **Registered Mobile / WhatsApp Number & Email Address**
3. **Reference ID (if applicable):** Order ID (`#ALS-*`), Consultation ID (`#CON-*`), Custom Request (`#POD-*`), or Support Ticket (`#SUP-*`)
4. **Short Problem Summary** + (for payment issues: **UPI UTR / Bank Transaction ID**; for shipping: **6-digit PIN code**)

### Official Escalation Channels (`Seed / Studio Default — Awaiting Client Confirmation`)
- **Primary WhatsApp Support:** `+91 98100 44210` (`wa.me/919810044210`, Mon–Sat · 10:00 AM to 7:00 PM IST)
- **Support Email & DPDP Privacy Desk:** `support@astrologicalsolutions.in`
- **Web Support Portal:** `#/contact` (Target studio SLA: **1 business day / within 24 hours**)

---

## 24. UNKNOWN & UNVERIFIED INFORMATION REGISTER

The following business, operational, and technical details exist only as empty fields, seed defaults, or client dependencies (PRD Section 20) and **MUST NOT** be stated by Sarvam AI as verified final guarantees:

1. **Client Legal GSTIN (`studio_settings.gstin` / `INVOICE_SELLER_GSTIN`):** Currently `""` (empty string) in code; awaiting official client tax registration number.
2. **Live Production Product Catalogue, Pricing, Stock & Photography:** `NODE_ENV=production` hides all 14 seeded demo products unless admin uploads real SKUs; live prices, MRPs, genuine photos, and stock for Mukhis 2–4, 6, and 8–24 are pending admin publication.
3. **Confirmed Studio Contact Phone, Email, Address & Working Hours:** `support@astrologicalsolutions.in`, `+91 98100 44210`, `Mon–Sat 10 AM–7 PM`, and `Shiva Aangan, Bachan Singh Colony, Lane No. 9, Muzaffarnagar, UP 251001` are seed studio defaults requiring client sign-off.
4. **Live Gateway & Courier Credentials Status:** `PAYU_KEY`/`PAYU_SALT`, `SHIPROCKET_EMAIL`/`PASSWORD`/`PICKUP_LOCATION`, `GOOGLE_CLIENT_ID`, and `SMTP_*` / `MSG91_*` (TRAI DLT) / `WHATSAPP_*` (Meta Cloud templates) depend on external client provisioning at deployment.
5. **Consultation Live Payment Flow (`CON-01`):** Production consultation checkout currently records `Pending Admin Review` enquiries rather than live online payment capture.
6. **Verified Custom `.glb` 3D Assets:** Procedural Three.js scenes are active; bespoke client-supplied `.glb` product models await client assets/approval.
7. **Live Promo Coupons & Shipping Threshold Sign-Off:** `COSMOS10`, `RUDRA15`, `FREESHIP`, `SHUBH10`, ₹1,999 free shipping, ₹60 COD fee, ₹15,000 COD cap, and 3–5 business day refund SLA are starter seed defaults configurable anytime in Admin.
8. **Final Legal Policy Text Sign-Off:** Privacy Policy (DPDP), Terms, Shipping, and Refund pages are drafted templates awaiting final client/legal counsel approval.

---

## 25. SOURCE REFERENCES & VERSION HISTORY

### Inspected Repository & Document Sources (Read-Only Audit)
- **Specification Source:** `AstroLogical_Solutions_PRD_For_Google_AI_Studio.pdf` (PRD Version 3.0 — Consolidated, 14 December 2026)
- **Frontend Pages & Contexts:** `src/App.tsx`, `src/context/StoreContext.tsx`, `src/context/LanguageContext.tsx`, `src/pages/HomePage.tsx`, `src/pages/ShopPage.tsx`, `src/pages/ProductDetailPage.tsx`, `src/pages/CartCheckoutPage.tsx`, `src/pages/PaymentStatusPage.tsx`, `src/pages/OrdersPage.tsx`, `src/pages/ProfilePage.tsx`, `src/pages/AuthPage.tsx`, `src/pages/WishlistPage.tsx`, `src/pages/ConsultationPage.tsx`, `src/pages/KundaliPage.tsx`, `src/pages/NumerologyVastuPage.tsx`, `src/pages/NavagrahaHubPage.tsx`, `src/pages/SolarSystemPage.tsx`, `src/pages/ProductOnDemandPage.tsx`, `src/pages/FaqPage.tsx`, `src/pages/ContactPage.tsx`, `src/pages/AboutUsPage.tsx`, `src/pages/LegalPage.tsx`, `src/pages/JournalListingPage.tsx`, `src/pages/ArticleDetailPage.tsx`, `src/components/GeminiChatWidget.tsx`
- **Seed Catalogue & Domain Data:** `src/data/seedData.ts`
- **Backend Server, Pricing, Shipping & Invoices:** `server.ts`, `server/db.ts`, `server/routes/apiV1.ts`, `server/routes/geminiChat.ts`, `server/utils/pricing.ts`, `server/utils/shipping.ts`, `server/utils/invoicePdf.ts`
- **Deployment & Audit Docs:** `.env.example`, `docs/ENVIRONMENT_VARIABLES.md`, `docs/PRODUCTION_READINESS.md`, `docs/PRD_TRACEABILITY.md`, `walkthrough.md`, `public/llms.txt`, `public/robots.txt`, `public/sitemap.xml`, `index.html`

### Version History
| Version | Date | Authoring Mode | Notes |
| :---: | :--- | :--- | :--- |
| `1.0.0` | `2026-12-24` | Read-Only Full Codebase & PRD v3.0 Extraction | Complete 25-section Sarvam AI Knowledge Base covering all 14 seeded products, 11 categories, 105 FAQs, 10 multi-turn dialogues, 6-tier capability matrix, and zero secrets/PII. |
