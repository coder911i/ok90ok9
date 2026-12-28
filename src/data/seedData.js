const IMAGE_MAP = {
  rudraksha: {
    src: "/src/assets/images/products/5-mukhi-rudraksh.webp",
    alt: "Nepal Rudraksha Bead",
    accent: "#D8B45B"
  },
  yellowSapphire: {
    src: "/src/assets/images/products/tiger-eye-bracelet.webp",
    alt: "Golden Chatoyant Crystal & Stone Collection",
    accent: "#FFD66B"
  },
  blueSapphire: {
    src: "/src/assets/images/products/lapis-lazauli-bracelet.webp",
    alt: "Royal Deep Blue Lapis & Astrological Stone",
    accent: "#3D8BFF"
  },
  shriYantra: {
    src: "/src/assets/images/brand/Sacred-Yantra.webp",
    alt: "Sacred Meru Shri Yantra Collection",
    accent: "#B25E00"
  },
  shankh: {
    src: "/src/assets/images/products/dakshinavarti-shankh.webp",
    alt: "Natural Dakshinavarti Shankh",
    accent: "#008F9E"
  },
  heroNavagraha: {
    src: "/src/assets/images/brand/orig/produstt.webp",
    alt: "Authentic AstroLogical Solutions Rudraksha Collection",
    accent: "#FFD66B"
  },
  heroSpiritual: {
    src: "/src/assets/images/brand/Sacred-Yantra.webp",
    alt: "AstroLogical Solutions Sacred Yantra & Puja Essentials",
    accent: "#B38632"
  },
  editorialGuidance: {
    src: "/src/assets/images/brand/Rudraksh-Guide-Mar-22-Web.webp",
    alt: "Rudraksha & Vedic Astrology Guidance",
    accent: "#006874"
  },
  pujaVastu: {
    src: "/src/assets/images/products/brass-shivling.webp",
    alt: "Brass Shivling & Pooja Essentials",
    accent: "#B25E00"
  },
  gemstonesCollection: {
    src: "/src/assets/images/products/green-eventurine-bracelet.webp",
    alt: "Natural Crystal & Astrological Beads",
    accent: "#006874"
  },
  tulsiMala: {
    src: "/src/assets/images/products/pure-tulsi-maala.webp",
    alt: "Sacred Vrindavan Tulsi Mala",
    accent: "#0D7A5F"
  },
  crystalTree: {
    src: "/src/assets/images/products/crystal-aventurine.webp",
    alt: "Natural Healing Crystal Beads",
    accent: "#00C9D8"
  },
  nepalRudrakshBanner: {
    src: "/src/assets/images/nepal_rudraksh_banner_1798458003557.jpg",
    alt: "Original Nepal Rudraksha 1 to 24 Mukhi natural seeds",
    accent: "#C3A362"
  },
  consultationBanner: {
    src: "/src/assets/images/vedic_consultation_banner_1798458003459.jpg",
    alt: "Vaidik Vidhya Astrology, Numerology and Vastu Consultation",
    accent: "#C3A362"
  },
  ghatsEditorial: {
    src: "/src/assets/images/brand/orig/about-back.webp",
    alt: "Sacred Varanasi Ghats & Spiritual Heritage",
    accent: "#8B4726"
  },
  brassShankhStand: {
    src: "/src/assets/images/products/brass-shankh-stand.webp",
    alt: "Handcrafted Brass Pooja Stand & Altar Essentials",
    accent: "#C3A362"
  }
};
const INITIAL_CATEGORIES = [
  {
    id: "Rudraksh",
    slug: "rudraksha",
    label: "Rudraksh",
    description: "Original 1 to 14 Mukhi Nepal beads, malas & bracelets with honest natural-origin verification.",
    subcategories: ["1–7 Mukhi Nepal", "Rudraksh Malas", "Rudraksh Bracelets"],
    imageKey: "rudraksha",
    imageUrl: "/src/assets/images/products/5-mukhi-rudraksh.webp",
    isHomeTile: true,
    visible: true,
    order: 1
  },
  {
    id: "Tulsi & Wood Malas",
    slug: "malas",
    label: "Tulsi & Wood Malas",
    description: "108-bead Vrindavan Tulsi, Black Tulsi, Karungali ebony, White & Red Chandan, and Haldi japa malas.",
    subcategories: ["Vrindavan Tulsi 108", "Karungali Ebony Mala", "Chandan & Haldi Strands"],
    imageKey: "tulsiMala",
    imageUrl: "/src/assets/images/products/pure-tulsi-maala.webp",
    isHomeTile: true,
    visible: true,
    order: 2
  },
  {
    id: "Bracelets",
    slug: "bracelets",
    label: "Bracelets",
    description: "Tulsi, Karungali, Pyrite, Tiger Eye, Aventurine, Lapis Lazuli & Rudraksh wrist bracelets.",
    subcategories: ["Crystal & Stone Bracelets", "Tulsi & Wood Bracelets", "Rudraksh Wrist Bracelets"],
    imageKey: "gemstonesCollection",
    imageUrl: "/src/assets/images/products/karungali-bracelets.webp",
    isHomeTile: true,
    visible: true,
    order: 3
  },
  {
    id: "Shankh & Sea Shells",
    slug: "shankh",
    label: "Shankh & Sea Shells",
    description: "Dakshinavarti Lakshmi Shankh, Vamavarti Blowing Shankh, Gauri, Padam, Moti Shankh, Kowri & stands.",
    subcategories: ["Dakshinavarti Shankh", "Blowing Vamavarti", "Kowries & Shankh Stands"],
    imageKey: "shankh",
    imageUrl: "/src/assets/images/products/dakshinavarti-shankh.webp",
    isHomeTile: true,
    visible: true,
    order: 4
  },
  {
    id: "Shivling",
    slug: "shivling",
    label: "Shivling",
    description: "Authentic Narmadeshwar River Shivling, Parad Shivlingam, Brass, Copper & Rose Quartz Shivlings.",
    subcategories: ["Narmadeshwar Shivling", "Parad Shivling", "Brass, Copper & Crystal"],
    imageKey: "pujaVastu",
    imageUrl: "/src/assets/images/products/narmadeshwer-shivling.webp",
    isHomeTile: true,
    visible: true,
    order: 5
  },
  {
    id: "Shaligram",
    slug: "shaligram",
    label: "Shaligram",
    description: "Natural Gandaki Shaligram Shila including Sudarshan, Laxmi Narayan, Laddu Gopal, Harihar & Vishnu Avatar.",
    subcategories: ["Sudarshan Shaligram", "Laxmi Narayan & Vishnu", "Laddu Gopal & Harihar"],
    imageKey: "rudraksha",
    imageUrl: "/src/assets/images/products/sudarshan-shaligram.webp",
    isHomeTile: true,
    visible: true,
    order: 6
  },
  {
    id: "Sacred Devotional Mist",
    slug: "perfumes-fragrances",
    label: "Sacred Devotional Mist",
    description: "Pure Chandan, Ayodhya, Vrindavan, Banaras, Bakhoor, Black Oud, Rose, Kesar & Hawan mists.",
    subcategories: ["Temple & Dham Mists", "Chandan & Herbal Sprays", "Flora & Oud Hydrosols"],
    imageKey: "heroNavagraha",
    imageUrl: "/src/assets/images/products/vrindavan-devotional-spray.webp",
    isHomeTile: true,
    visible: true,
    order: 7
  },
  {
    id: "Pooja Essentials",
    slug: "pooja-essentials",
    label: "Pooja Essentials",
    description: "Jyotirlinga Premium Dhoop Sticks, Hawan Kund cups, Meru Shri Yantra & Gomti Chakras.",
    subcategories: ["Jyotirlinga Dhoop Sticks", "Natural Hawan Kund", "Yantras & Gomti Chakra"],
    imageKey: "shriYantra",
    imageUrl: "/src/assets/images/products/badrinath-dhoop-sticks.webp",
    isHomeTile: true,
    visible: true,
    order: 8
  },
  {
    id: "Vastu Shashtra Products",
    slug: "vastu",
    label: "Vastu Shashtra Products",
    description: "Directional Vastu Yantras, Gomti Chakras, Kowries & non-demolition spatial balancing tools.",
    subcategories: ["Meru Energy Plates", "Gomti Chakra & Kowries", "Brass Stands"],
    imageKey: "shriYantra",
    imageUrl: "/src/assets/images/brand/Sacred-Yantra.webp",
    isHomeTile: false,
    visible: true,
    order: 9
  },
  {
    id: "Crystals",
    slug: "crystals",
    label: "Crystals",
    description: "Natural Green Aventurine, Rose Quartz, Tiger Eye, Lapis Lazuli & Pyrite prosperity crystals.",
    subcategories: ["Prosperity Crystals", "Rose Quartz Forms", "Natural Wrist Strands"],
    imageKey: "crystalTree",
    imageUrl: "/src/assets/images/products/rose-quartz-shivling.webp",
    isHomeTile: false,
    visible: true,
    order: 10
  },
  {
    id: "Gemstones",
    slug: "gemstones",
    label: "Gemstones",
    description: "Untreated Jyotish Ratna & natural planetary beads with honest origin disclosure.",
    subcategories: ["Yellow Sapphire (Pukhraj)", "Blue Sapphire (Neelam)", "Planetary Stone Strands"],
    imageKey: "yellowSapphire",
    imageUrl: "/src/assets/images/products/lapis-lazauli-bracelet.webp",
    isHomeTile: false,
    visible: true,
    order: 11
  }
];
const INITIAL_PRODUCTS = [
  {
    id: "prod-5mukhi",
    sku: "ALS-RUD-05-8MM",
    name: "Nepal 5 Mukhi Rudraksh",
    subtitle: "Natural Panchmukhi · Select 4–14 mm Bead Size & Mukhi",
    brand: "AstroLogical Solutions",
    category: "Rudraksh",
    subcategory: "1–7 Mukhi Nepal",
    graha: "Guru (Jupiter)",
    mrp: 3200,
    price: 2100,
    gstPercent: 3,
    offerValidUntil: "31 Dec 2026",
    stock: 28,
    stockStatus: "in_stock",
    publishStatus: "published",
    minQty: 1,
    maxQty: 10,
    isBestSeller: true,
    isNewArrival: false,
    featuredGroup: "Premium Rudraksh",
    tags: ["5 mukhi", "rudraksh", "8mm", "nepal", "guru", "japa"],
    relatedIds: ["prod-1mukhi", "prod-7mukhi-bracelet", "prod-yantra"],
    labStandard: "Soft X-Ray Tested",
    certNumber: "LC-9955",
    certificateAvailable: true,
    certificateLab: "IGS Verification Lab, New Delhi",
    certificateDate: "12 Dec 2026",
    certificateSummary: "Natural 5-chamber internal seed locules verified under non-destructive soft X-ray.",
    authenticity: {
      identification: "Natural Elaeocarpus ganitrus seed with verified five natural clefts",
      naturalStatus: "Natural",
      source: "Sankhuwasabha District, Eastern Nepal",
      testingInfo: "Batch-verified microscopy, density immersion, and optional individual X-ray imaging."
    },
    imageKey: "rudraksha",
    imageUrl: "/src/assets/images/products/5-mukhi-rudraksh.webp",
    gallery: [
      { label: "Main Bead", imageKey: "rudraksha", url: "/src/assets/images/products/5-mukhi-rudraksh.webp", caption: "Natural 5 Mukhi crown view with clear five lines" },
      { label: "Macro Clefts", imageKey: "heroNavagraha", caption: "Close-up natural fibrous valleys without glue" },
      { label: "8mm Scale", imageKey: "tulsiMala", caption: "Calibrated bead size reference in mm" },
      { label: "Studio Box", imageKey: "shriYantra", caption: "Tamper-evident studio packaging" }
    ],
    threeModelKind: "rudraksha",
    description: "• Origin: Natural Himalayan Elaeocarpus ganitrus seed from Sankhuwasabha, Eastern Nepal.\n• Variants: Calibrated Mukhi counts and bead diameters from 6 mm to 14 mm.\n• Authenticity: Batch-verified microscopy, density immersion, and Soft X-Ray testing.\n• Fulfilment: Each variant carries an independent SKU, stock count, and silk cord.",
    variants: [
      {
        id: "var-5m-6mm",
        sku: "ALS-RUD-05-6MM",
        label: "5 Mukhi · 6 mm Bead",
        mukhi: 5,
        beadSizeMm: 6,
        material: "Natural Nepal Bead",
        weight: "1.4 g",
        mrp: 2400,
        price: 1650,
        stock: 19,
        imageKey: "tulsiMala",
        available: true
      },
      {
        id: "var-5m-8mm",
        sku: "ALS-RUD-05-8MM",
        label: "5 Mukhi · 8 mm Bead",
        mukhi: 5,
        beadSizeMm: 8,
        material: "Natural Nepal Bead",
        weight: "2.1 g",
        mrp: 3200,
        price: 2100,
        stock: 14,
        imageKey: "rudraksha",
        available: true
      },
      {
        id: "var-5m-10mm",
        sku: "ALS-RUD-05-10MM",
        label: "5 Mukhi · 10 mm Bead",
        mukhi: 5,
        beadSizeMm: 10,
        material: "Natural Nepal Bead",
        weight: "2.9 g",
        mrp: 4100,
        price: 2850,
        stock: 8,
        imageKey: "rudraksha",
        available: true
      },
      {
        id: "var-5m-12mm",
        sku: "ALS-RUD-05-12MM",
        label: "5 Mukhi · 12 mm Collector",
        mukhi: 5,
        beadSizeMm: 12,
        material: "Natural Nepal Bead",
        weight: "3.6 g",
        mrp: 5400,
        price: 3900,
        stock: 4,
        imageKey: "heroNavagraha",
        available: true
      },
      {
        id: "var-5m-14mm",
        sku: "ALS-RUD-05-14MM",
        label: "5 Mukhi · 14 mm Bold",
        mukhi: 5,
        beadSizeMm: 14,
        material: "Natural Nepal Bead",
        weight: "4.4 g",
        mrp: 6500,
        price: 4950,
        stock: 0,
        imageKey: "rudraksha",
        available: false
      },
      {
        id: "var-7m-8mm",
        sku: "ALS-RUD-07-8MM",
        label: "7 Mukhi · 8 mm Bead",
        mukhi: 7,
        beadSizeMm: 8,
        material: "Natural Nepal Bead (Mahalakshmi)",
        weight: "2.2 g",
        mrp: 4800,
        price: 3600,
        stock: 9,
        imageKey: "heroNavagraha",
        available: true
      }
    ],
    specifications: {
      type: "Panchmukhi Nepal Rudraksh",
      size: "Calibrated 6–14 mm",
      length: "Single Loose Bead or 18 in Red Silk Cord",
      weight: "1.4 g – 4.4 g (Variant-wise)",
      colour: "Natural Deep Chestnut Brown",
      material: "Untreated Organic Elaeocarpus Seed",
      shape: "Round / Naturally Fluted",
      beadSize: "8 mm Standard (4–14 mm selectable)",
      beadCount: "1 Single Lab-Tested Bead",
      packageContents: "1 Rudraksh, Verification Card, Silk Cord, Care Card",
      origin: "Sankhuwasabha, Nepal",
      energized: "Optional traditional blessing (free)",
      customFields: [
        { label: "Surface Texture", value: "Sharp natural thorn protrusions (Kathedar)" },
        { label: "Mukhi Range", value: "5 Mukhi / 7 Mukhi verified" }
      ]
    }
  },
  {
    id: "prod-1mukhi",
    sku: "ALS-RUD-01",
    name: "Original 1 Mukhi Rudraksh",
    subtitle: "22K Gold Cap · X-Ray Verified Crescent Seed",
    brand: "AMMOGH™",
    category: "Rudraksh",
    subcategory: "1–7 Mukhi Nepal",
    graha: "Surya (Sun)",
    mrp: 18500,
    price: 14900,
    gstPercent: 3,
    offerValidUntil: "31 Dec 2026",
    stock: 3,
    stockStatus: "limited_stock",
    publishStatus: "published",
    minQty: 1,
    maxQty: 2,
    isBestSeller: true,
    isNewArrival: false,
    featuredGroup: "AMMOGH™ Premium Collection",
    tags: ["1 mukhi", "surya", "ammogh", "gold cap", "rudraksh"],
    relatedIds: ["prod-5mukhi", "prod-pukhraj", "prod-yantra"],
    labStandard: "Soft X-Ray Tested",
    certNumber: "LC-9921",
    certificateAvailable: true,
    certificateLab: "IGS Verification Lab",
    certificateDate: "04 Dec 2026",
    certificateSummary: "Single internal seed compartment confirmed via high-resolution radiographic plate.",
    authenticity: {
      identification: "Natural crescent-shaped Ek Mukhi (One-Faced) Elaeocarpus seed",
      naturalStatus: "Natural",
      source: "Rameshwaram / Sri Lankan Belt",
      testingInfo: "Individual X-ray image + ultrasonic hole verification included."
    },
    imageKey: "rudraksha",
    imageUrl: "/src/assets/images/brand/orig/u1.webp",
    gallery: [
      { label: "22K Gold Mounted", imageKey: "rudraksha", url: "/src/assets/images/brand/orig/u1.webp", caption: "Hallmarked 22K gold cap over single crescent seed" },
      { label: "Navagraha Pair", imageKey: "heroNavagraha", caption: "Shown alongside Surya altar kit" }
    ],
    threeModelKind: "rudraksha",
    description: "• Form: Natural crescent-shaped (Kaju) Ek Mukhi Rudraksh aligned with Surya.\n• Verification: Single internal seed compartment verified via soft X-ray imaging.\n• Mountings: Available loose, in 925 sterling silver cap, or 22K hallmarked gold cap.\n• Packaging: Supplied in a tamper-evident box with X-ray lab report LC-9921.",
    variants: [
      {
        id: "var-1m-loose",
        sku: "ALS-RUD-01-LOOSE",
        label: "1 Mukhi · Unmounted (24 mm)",
        mukhi: 1,
        beadSizeMm: 14,
        mounting: "Unmounted / Loose",
        mrp: 15500,
        price: 12400,
        stock: 2,
        imageKey: "rudraksha",
        available: true
      },
      {
        id: "var-1m-silver",
        sku: "ALS-RUD-01-AG925",
        label: "1 Mukhi · 925 Sterling Silver Cap",
        mukhi: 1,
        beadSizeMm: 14,
        mounting: "925 Sterling Silver",
        mrp: 16900,
        price: 13500,
        stock: 3,
        imageKey: "rudraksha",
        available: true
      },
      {
        id: "var-1m-gold",
        sku: "ALS-RUD-01-AU22",
        label: "1 Mukhi · 22K Gold Cap",
        mukhi: 1,
        beadSizeMm: 14,
        mounting: "22K Gold Cap",
        mrp: 18500,
        price: 14900,
        stock: 3,
        imageKey: "rudraksha",
        available: true
      }
    ],
    specifications: {
      type: "Crescent (Kaju) 1 Mukhi Rudraksh",
      size: "24 mm × 16 mm",
      weight: "2.8 g (with Gold Cap: 3.4 g)",
      colour: "Deep Mahogany Brown",
      material: "Natural Seed + Optional 22K Gold Cap",
      shape: "Half-Moon Crescent",
      beadSize: "14 mm equivalent depth",
      beadCount: "1 Single Sacred Bead",
      packageContents: "1 Mukhi Rudraksh, X-Ray Lab Report LC-9921, Tamper Seal Box",
      origin: "South India / Sri Lanka",
      energized: "Sunday Surya Muhurat Ritual"
    }
  },
  {
    id: "prod-pukhraj",
    sku: "ALS-GEM-04",
    name: "Ceylon Yellow Sapphire (Pukhraj)",
    subtitle: "4.20 ct · Untreated Natural Corundum · Certified",
    brand: "AMMOGH™",
    category: "Gemstones",
    subcategory: "Yellow Sapphire (Pukhraj)",
    graha: "Guru (Jupiter)",
    mrp: 49500,
    price: 42500,
    gstPercent: 3,
    offerValidUntil: "31 Dec 2026",
    stock: 2,
    stockStatus: "limited_stock",
    publishStatus: "published",
    minQty: 1,
    maxQty: 2,
    isBestSeller: true,
    isNewArrival: false,
    featuredGroup: "AMMOGH™ Premium Collection",
    tags: ["pukhraj", "yellow sapphire", "ceylon", "guru", "unheated"],
    relatedIds: ["prod-neelam", "prod-5mukhi", "prod-yantra"],
    labStandard: "Unheated ISO",
    certNumber: "LC-9934",
    certificateAvailable: true,
    certificateLab: "GII / IGS Gemological Verification Lab",
    certificateDate: "08 Dec 2026",
    certificateSummary: "Natural Corundum · Variety Yellow Sapphire · No Indication of Thermal Treatment.",
    authenticity: {
      identification: "Natural Corundum (Al₂O₃), RI 1.762–1.770, SG 4.00",
      naturalStatus: "Untreated",
      source: "Ratnapura Mines, Sri Lanka",
      testingInfo: "FTIR & Microscopic silk-inclusion examination confirms zero heat or beryllium diffusion."
    },
    imageKey: "yellowSapphire",
    imageUrl: "/src/assets/images/products/tiger-eye-bracelet.webp",
    gallery: [
      { label: "Table Crown", imageKey: "yellowSapphire", url: "/src/assets/images/products/tiger-eye-bracelet.webp", caption: "Canary golden hue in daylight illumination" },
      { label: "Assorted Vault", imageKey: "heroNavagraha", caption: "Seated in tamper-evident velvet presentation case" }
    ],
    threeModelKind: "gemstone",
    description: "• Variety: Natural, unheated, and untreated Ceylon Yellow Sapphire (Corundum).\n• Origin: Ethically sourced from Ratnapura mines, Sri Lanka (4.20 ct / 4.62 Ratti).\n• Lab Check: FTIR and microscopic inspection confirms zero heat or beryllium diffusion.\n• Presentation: Available loose or fitted in an open-back Panchdhatu ring.",
    variants: [
      {
        id: "var-pukh-420-loose",
        sku: "ALS-GEM-04-420L",
        label: "4.20 ct · Loose Gemstone",
        weight: "4.20 Carats (4.62 Ratti)",
        mounting: "Loose Gemstone",
        mrp: 49500,
        price: 42500,
        stock: 2,
        imageKey: "yellowSapphire",
        available: true
      },
      {
        id: "var-pukh-420-panch",
        sku: "ALS-GEM-04-420P",
        label: "4.20 ct · Panchdhatu Ring",
        weight: "4.20 Carats + Panchdhatu",
        mounting: "Panchdhatu Open-Back Ring",
        mrp: 52500,
        price: 45200,
        stock: 2,
        imageKey: "yellowSapphire",
        available: true
      }
    ],
    specifications: {
      type: "Natural Unheated Yellow Sapphire",
      size: "9.8 × 7.6 × 5.4 mm",
      weight: "4.20 Carats (4.62 Ratti)",
      colour: "Vivid Golden Canary Yellow",
      material: "Natural Untreated Corundum",
      shape: "Oval Mixed Cut",
      packageContents: "Sealed Gemstone, ISO Report LC-9934, Valuation & Invoice",
      origin: "Ratnapura, Sri Lanka",
      energized: "Thursday Guru Muhurat Consecration"
    }
  },
  {
    id: "prod-neelam",
    sku: "ALS-GEM-07",
    name: "Natural Blue Sapphire (Neelam)",
    subtitle: "3.65 ct · Untreated Royal Ceylon Corundum",
    brand: "AstroLogical Solutions",
    category: "Gemstones",
    subcategory: "Blue Sapphire (Neelam)",
    graha: "Shani (Saturn)",
    mrp: 44e3,
    price: 38e3,
    gstPercent: 3,
    stock: 11,
    stockStatus: "in_stock",
    publishStatus: "published",
    minQty: 1,
    maxQty: 2,
    isBestSeller: false,
    isNewArrival: true,
    tags: ["neelam", "blue sapphire", "shani", "saturn"],
    relatedIds: ["prod-pukhraj", "prod-7mukhi-bracelet"],
    labStandard: "Unheated ISO",
    certNumber: "LC-9940",
    certificateAvailable: true,
    certificateLab: "IGS Verification Lab",
    certificateDate: "10 Dec 2026",
    certificateSummary: "Natural Royal Blue Corundum · Zero thermal treatment detected.",
    authenticity: {
      identification: "Natural Blue Sapphire (Corundum)",
      naturalStatus: "Untreated",
      source: "Ratnapura, Sri Lanka",
      testingInfo: "Spectroscopic and microscopic rutile verification."
    },
    imageKey: "blueSapphire",
    imageUrl: "/src/assets/images/products/lapis-lazauli-bracelet.webp",
    gallery: [{ label: "Primary View", imageKey: "blueSapphire", url: "/src/assets/images/products/lapis-lazauli-bracelet.webp", caption: "Untreated Ceylon Royal Blue Neelam" }],
    threeModelKind: "gemstone",
    description: "• Variety: Untreated natural Ceylon Blue Sapphire (3.65 ct, velvety royal blue).\n• Origin: Ratnapura, Sri Lanka · Associated with Shani (Saturn).\n• Verification: Spectroscopic and microscopic inspection confirms zero thermal treatment.\n• Dispatch: Supplied sealed with ISO verification report LC-9940.",
    variants: [
      {
        id: "var-neelam-365",
        sku: "ALS-GEM-07-365L",
        label: "3.65 ct · Loose Untreated",
        weight: "3.65 Carats",
        mrp: 44e3,
        price: 38e3,
        stock: 11,
        imageKey: "blueSapphire",
        available: true
      }
    ],
    specifications: {
      type: "Natural Ceylon Blue Sapphire",
      size: "9.1 × 7.2 × 4.9 mm",
      weight: "3.65 Carats",
      colour: "Velvety Royal Blue",
      material: "Natural Untreated Corundum",
      shape: "Oval Cushion",
      packageContents: "Sealed Gemstone, ISO Lab Report LC-9940",
      origin: "Sri Lanka",
      energized: "Saturday Shani Mantra Ritual"
    }
  },
  {
    id: "prod-yantra",
    sku: "ALS-POO-02",
    name: "Panchdhatu Meru Shri Yantra",
    subtitle: "3D Solid Five-Metal Sacred Geometry · 420 g",
    brand: "AMMOGH™",
    category: "Pooja Essentials",
    subcategory: "Panchdhatu Yantras",
    graha: "Shukra (Venus)",
    mrp: 5800,
    price: 4500,
    gstPercent: 12,
    stock: 24,
    stockStatus: "in_stock",
    publishStatus: "published",
    minQty: 1,
    maxQty: 5,
    isBestSeller: true,
    isNewArrival: false,
    featuredGroup: "Exclusive Pooja Products",
    tags: ["yantra", "shri yantra", "pooja", "vastu", "panchdhatu"],
    relatedIds: ["prod-shankh", "prod-devotional-mist"],
    labStandard: "Studio Cast",
    certNumber: "LC-9918",
    certificateAvailable: false,
    authenticity: {
      identification: "Five-metal alloy (Copper, Brass, Zinc, Silver & Gold trace)",
      naturalStatus: "Handcrafted",
      source: "Muzaffarnagar Studio Foundry, Uttar Pradesh",
      testingInfo: "Weight & symmetrical 9-interlocking Avarana geometry inspection."
    },
    imageKey: "shriYantra",
    imageUrl: "/src/assets/images/brand/Sacred-Yantra.webp",
    gallery: [
      { label: "Meru Elevation", imageKey: "shriYantra", url: "/src/assets/images/brand/Sacred-Yantra.webp", caption: "Stepped 3D Kurma-Prishtha geometry" },
      { label: "Altar Set", imageKey: "heroNavagraha", caption: "Brahmasthan placement sizing reference" }
    ],
    threeModelKind: "yantra",
    description: "• Construction: Solid precision-cast 3D Meru Shri Yantra in five-metal Panchdhatu alloy.\n• Geometry: Stepped Kurma-Prishtha elevation with 9 interlocking Avaranas.\n• Editions: Available in 3.5 in (420 g) Standard and 5.0 in (850 g) Temple sizes.\n• Placement: Suited for home altar worship and Brahmasthan Vastu balance.",
    variants: [
      {
        id: "var-yantra-35",
        sku: "ALS-POO-02-420G",
        label: "3.5 in Base · 420 g Standard",
        weight: "420 g",
        mrp: 5800,
        price: 4500,
        stock: 24,
        imageKey: "shriYantra",
        available: true
      },
      {
        id: "var-yantra-50",
        sku: "ALS-POO-02-850G",
        label: "5.0 in Temple Edition · 850 g",
        weight: "850 g",
        mrp: 10500,
        price: 8400,
        stock: 6,
        imageKey: "shriYantra",
        available: true
      }
    ],
    specifications: {
      type: "3D Meru Shri Yantra",
      size: "3.5 × 3.5 × 2.8 in",
      weight: "420 g Solid Alloy",
      colour: "Antique Burnished Brass-Gold",
      material: "Panchdhatu Five-Metal Alloy",
      shape: "Stepped Square Bhupura + Bindu Apex",
      packageContents: "Meru Shri Yantra, Copper Plate, Sri Suktam Booklet",
      origin: "Muzaffarnagar, India",
      energized: "Consecrated with Sri Suktam"
    }
  },
  {
    id: "prod-shankh",
    sku: "ALS-POO-05",
    name: "Dakshinavarti Shankh",
    subtitle: "Natural Right-Spiraling Sacred Valampuri Shell",
    brand: "AstroLogical Solutions",
    category: "Pooja Essentials",
    subcategory: "Dakshinavarti Shankh",
    graha: "Chandra (Moon)",
    mrp: 4900,
    price: 3800,
    gstPercent: 5,
    stock: 6,
    stockStatus: "limited_stock",
    publishStatus: "published",
    minQty: 1,
    maxQty: 4,
    isBestSeller: false,
    isNewArrival: true,
    featuredGroup: "Exclusive Pooja Products",
    tags: ["shankh", "dakshinavarti", "pooja", "chandra", "vastu"],
    relatedIds: ["prod-yantra", "prod-devotional-mist"],
    labStandard: "Natural Shell",
    certNumber: "LC-9912",
    certificateAvailable: true,
    certificateLab: "Studio Origin Verification",
    certificateDate: "01 Dec 2026",
    certificateSummary: "Natural right-handed Turbinella pyrum spiral verified; zero resin infill.",
    authenticity: {
      identification: "Natural Turbinella pyrum right-whorling conch shell",
      naturalStatus: "Natural",
      source: "Indian Ocean Coastal Harvest",
      testingInfo: "Spiral chirality and calcium carbonate thickness check."
    },
    imageKey: "shankh",
    imageUrl: "/src/assets/images/products/dakshinavarti-shankh.webp",
    gallery: [{ label: "Aperture View", imageKey: "shankh", url: "/src/assets/images/products/dakshinavarti-shankh.webp", caption: "Clean right-opening spiral chamber" }],
    threeModelKind: "crystal",
    description: "• Type: Natural right-spiraling Dakshinavarti (Valampuri) Turbinella pyrum shell.\n• Dimensions: 13 cm altar size (~310 g) harvested from Indian Ocean coastal waters.\n• Verification: Inspected for natural chiral spiral and zero resin fill.\n• Included: Brass tripod stand, velvet pouch, and Ganga Jal cleansed finish.",
    variants: [
      {
        id: "var-shankh-13cm",
        sku: "ALS-POO-05-13CM",
        label: "13 cm Altar Size (310 g)",
        weight: "310 g",
        mrp: 4900,
        price: 3800,
        stock: 6,
        imageKey: "shankh",
        available: true
      }
    ],
    specifications: {
      type: "Dakshinavarti (Valampuri) Shankh",
      length: "13 cm",
      weight: "310 g",
      colour: "Ivory Porcelain Natural",
      material: "Natural Marine Calcium Shell",
      packageContents: "Shankh, Brass Tripod Stand, Velvet Pouch",
      origin: "Indian Ocean Coast",
      energized: "Ganga Jal Cleansed"
    }
  },
  {
    id: "prod-crystal-tree",
    sku: "ALS-CRY-14",
    name: "Citrine & Rose Quartz Crystal Tree",
    subtitle: "300 Natural Beads · Pure Copper Wire on Cluster Base",
    brand: "AstroLogical Solutions",
    category: "Crystals",
    subcategory: "Prosperity Trees",
    graha: "Shukra (Venus)",
    mrp: 3600,
    price: 2900,
    gstPercent: 12,
    stock: 15,
    stockStatus: "in_stock",
    publishStatus: "published",
    minQty: 1,
    maxQty: 6,
    isBestSeller: false,
    isNewArrival: true,
    tags: ["crystal", "citrine", "rose quartz", "vastu", "north"],
    relatedIds: ["prod-7mukhi-bracelet", "prod-yantra"],
    labStandard: "Natural Quartz",
    certNumber: "LC-9908",
    certificateAvailable: false,
    authenticity: {
      identification: "Natural tumbled Quartz & Citrine chip beads",
      naturalStatus: "Natural",
      source: "Rajasthan & Brazilian Rough",
      testingInfo: "Refractive & Mohs hardness 7 spot validation."
    },
    imageKey: "crystalTree",
    imageUrl: "/src/assets/images/products/crystal-aventurine.webp",
    gallery: [{ label: "Full Tree", imageKey: "crystalTree", url: "/src/assets/images/products/crystal-aventurine.webp", caption: "Hand-wound pure copper branches on quartz base" }],
    threeModelKind: "crystal",
    description: "• Craft: Hand-twisted pure copper wire branches with tumbled Citrine & Rose Quartz chips.\n• Base: Mounted on an organic natural quartz cluster base (Mohs hardness 7).\n• Options: Available in 300-bead (22 cm) Standard and 500-bead (28 cm) Executive editions.\n• Placement: Recommended for North (Kuber Sthan) study or work desk placement.",
    variants: [
      {
        id: "var-tree-300",
        sku: "ALS-CRY-14-300",
        label: "300 Beads · 22 cm Standard",
        weight: "480 g",
        mrp: 3600,
        price: 2900,
        stock: 15,
        imageKey: "crystalTree",
        available: true
      },
      {
        id: "var-tree-500",
        sku: "ALS-CRY-14-500",
        label: "500 Beads · 28 cm Executive",
        weight: "760 g",
        mrp: 5200,
        price: 4200,
        stock: 5,
        imageKey: "crystalTree",
        available: true
      }
    ],
    specifications: {
      type: "Gemstone Prosperity Tree",
      size: "22 cm Height × 14 cm Canopy",
      weight: "480 g",
      colour: "Warm Amber Citrine & Blush Rose",
      material: "Natural Quartz + Pure Copper Wire",
      beadCount: "300 Natural Chip Beads",
      packageContents: "Crystal Tree, Placement Direction Card",
      origin: "Jaipur & Muzaffarnagar Studio",
      energized: "Sound-Bowl Cleansed"
    }
  },
  {
    id: "prod-7mukhi-bracelet",
    sku: "ALS-BRC-09",
    name: "Navagraha & Pyrite Wrist Bracelet",
    subtitle: "Select S / M / L / XL or Custom Wrist Size · 8 mm Beads",
    brand: "AMMOGH™",
    category: "Bracelets",
    subcategory: "Gemstone Stretch Bracelets",
    graha: "All Nine Grahas",
    mrp: 2950,
    price: 1950,
    gstPercent: 3,
    stock: 22,
    stockStatus: "in_stock",
    publishStatus: "published",
    minQty: 1,
    maxQty: 8,
    isBestSeller: true,
    isNewArrival: true,
    featuredGroup: "Special Gemstone Bracelets",
    tags: ["bracelet", "navagraha", "pyrite", "custom size", "8mm"],
    relatedIds: ["prod-5mukhi", "prod-crystal-tree"],
    labStandard: "Tested Stone",
    certNumber: "LC-9962",
    certificateAvailable: true,
    certificateLab: "IGS Verification Lab",
    certificateDate: "14 Dec 2026",
    certificateSummary: "Natural multi-stone Navagraha beads + golden pyrite spacer verified.",
    authenticity: {
      identification: "Natural Ruby, Pearl, Coral, Emerald, Citrine, Opal, Blue Aventurine, Hessonite & Cat’s Eye with Pyrite",
      naturalStatus: "Natural",
      source: "Khambhat & Jaipur Lapidary",
      testingInfo: "Natural stone density & zero glass-bead optical check."
    },
    imageKey: "tulsiMala",
    imageUrl: "/src/assets/images/products/pyrite-bracelet.webp",
    gallery: [{ label: "Wrist Bracelet", imageKey: "tulsiMala", url: "/src/assets/images/products/pyrite-bracelet.webp", caption: "Dual-strand stretch thread with 8 mm beads" }],
    threeModelKind: "rudraksha",
    description: "• Composition: Hand-strung 8 mm natural Navagraha beads paired with Pyrite & 925 spacer.\n• Sizing: Available in S, M, L, XL, or Custom cm/inches fit (+₹200 studio sizing).\n• Strength: Strung on dual-strand silicon elastic with spare thread included.\n• Verification: Verified natural stone density with lab reference LC-9962.",
    variants: [
      {
        id: "var-brc-s",
        sku: "ALS-BRC-09-S",
        label: "Size S (6.0–6.4 in / 15.2–16.3 cm)",
        braceletSize: "S",
        beadSizeMm: 8,
        mrp: 2950,
        price: 1950,
        stock: 8,
        imageKey: "tulsiMala",
        available: true
      },
      {
        id: "var-brc-m",
        sku: "ALS-BRC-09-M",
        label: "Size M (6.5–7.0 in / 16.5–17.8 cm)",
        braceletSize: "M",
        beadSizeMm: 8,
        mrp: 2950,
        price: 1950,
        stock: 10,
        imageKey: "tulsiMala",
        available: true
      },
      {
        id: "var-brc-l",
        sku: "ALS-BRC-09-L",
        label: "Size L (7.1–7.6 in / 18.0–19.3 cm)",
        braceletSize: "L",
        beadSizeMm: 8,
        mrp: 2950,
        price: 1950,
        stock: 6,
        imageKey: "tulsiMala",
        available: true
      },
      {
        id: "var-brc-xl",
        sku: "ALS-BRC-09-XL",
        label: "Size XL (7.7–8.3 in / 19.5–21.1 cm)",
        braceletSize: "XL",
        beadSizeMm: 8,
        mrp: 3150,
        price: 2150,
        stock: 4,
        imageKey: "tulsiMala",
        available: true
      },
      {
        id: "var-brc-custom",
        sku: "ALS-BRC-09-CUST",
        label: "Custom Wrist Sizing (+₹200 Studio Fit)",
        braceletSize: "Custom",
        customSizeCharge: 200,
        beadSizeMm: 8,
        mrp: 3150,
        price: 2150,
        stock: 12,
        imageKey: "tulsiMala",
        available: true
      }
    ],
    specifications: {
      type: "Gemstone & Pyrite Wrist Bracelet",
      size: "S / M / L / XL / Custom",
      length: "15.2 cm – 21.1 cm circumference",
      weight: "28 g",
      material: "Natural Gemstone Beads + Dual Elastic Silicon Thread + 925 Spacer",
      beadSize: "8 mm Smooth Round",
      beadCount: "22–26 Beads (sized to wrist)",
      packageContents: "Bracelet, Spare Elastic Thread, Authenticity Card",
      origin: "Jaipur Studio Lapidary",
      energized: "Ready for Daily Wear"
    }
  },
  {
    id: "prod-devotional-mist",
    sku: "ALS-MST-01",
    name: "AMMOGH™ Temple Chandan & Guggal Mist",
    subtitle: "100 ml Distilled Hydrosol · Zero Synthetic Propellants",
    brand: "AMMOGH™",
    category: "Sacred Devotional Mist",
    subcategory: "AMMOGH™ Aura Mist",
    graha: "Budh & Shukra",
    mrp: 1150,
    price: 890,
    gstPercent: 18,
    stock: 36,
    stockStatus: "in_stock",
    publishStatus: "published",
    minQty: 1,
    maxQty: 10,
    isBestSeller: false,
    isNewArrival: true,
    featuredGroup: "AMMOGH™ Premium Collection",
    tags: ["mist", "spray", "ammogh", "chandan", "pooja"],
    relatedIds: ["prod-yantra", "prod-shankh"],
    labStandard: "Botanical Pure",
    certNumber: "LC-9970",
    certificateAvailable: false,
    authenticity: {
      identification: "Steam-distilled Mysore Sandalwood & Himalayan Guggal hydrosol",
      naturalStatus: "Natural",
      source: "Kannauj Traditional Deg-Bhapka Distillation",
      testingInfo: "IFRA-compliant botanical purity batch log; alcohol-free for altar spaces."
    },
    imageKey: "heroNavagraha",
    imageUrl: "/src/assets/images/products/chandan-devotional-mist.webp",
    gallery: [{ label: "Amber Apothecary Bottle", imageKey: "heroNavagraha", url: "/src/assets/images/products/chandan-devotional-mist.webp", caption: "100 ml fine atomiser mist" }],
    threeModelKind: "yantra",
    description: "• Botanicals: Steam-distilled Mysore Sandalwood, Camphor, and Himalayan Guggal hydrosol.\n• Process: Traditional Kannauj copper-still (Deg-Bhapka) distillation without aerosols.\n• Purity: Alcohol-free formula safe around brass altar lamps and puja fabrics.\n• Sizes: Available in 100 ml amber glass atomiser and 200 ml twin refill pack.",
    variants: [
      {
        id: "var-mist-100",
        sku: "ALS-MST-01-100ML",
        label: "100 ml Amber Glass Atomiser",
        weight: "100 ml",
        mrp: 1150,
        price: 890,
        stock: 36,
        imageKey: "heroNavagraha",
        available: true
      },
      {
        id: "var-mist-200",
        sku: "ALS-MST-01-200ML",
        label: "200 ml Twin Refill Pack",
        weight: "200 ml",
        mrp: 2100,
        price: 1590,
        stock: 14,
        imageKey: "heroNavagraha",
        available: true
      }
    ],
    specifications: {
      type: "Alcohol-Free Devotional Space Mist",
      size: "100 ml Fine Mist Bottle",
      weight: "215 g (filled glass)",
      colour: "Pale Botanical Amber",
      material: "Pure Copper-Still Hydrosol + Essential Oils",
      packageContents: "100 ml Bottle, Ritual Usage Card",
      origin: "Kannauj, Uttar Pradesh",
      energized: "Batch-blessed at Brahma Muhurat"
    },
    faqs: [
      {
        id: "pfaq-mist-1",
        question: "Is this mist safe to spray around brass lamps and altar fabrics?",
        answer: "Yes. It uses pure copper-still botanical hydrosols without synthetic aerosol propellants."
      }
    ]
  },
  {
    id: "prod-narmadeshwar",
    sku: "ALS-SHV-NRM-03",
    name: "Narmadeshwar River Shivling",
    subtitle: "Natural Banalinga Stone · Hand-Polished Altar Form",
    brand: "AstroLogical Solutions",
    category: "Shivling",
    subcategory: "Narmadeshwar Shivling",
    graha: "Chandra & Shiva",
    mrp: 3600,
    price: 2750,
    gstPercent: 3,
    stock: 9,
    stockStatus: "in_stock",
    publishStatus: "published",
    minQty: 1,
    maxQty: 5,
    isBestSeller: false,
    isNewArrival: true,
    featuredGroup: "Exclusive Pooja Products",
    tags: ["shivling", "narmadeshwar", "banalinga", "altar"],
    relatedIds: ["prod-yantra", "prod-5mukhi"],
    labStandard: "Natural River Quartzite",
    certNumber: "STD-SHV-108",
    certificateAvailable: false,
    authenticity: {
      identification: "Natural cryptocrystalline river stone gathered from Narmada riverbed",
      naturalStatus: "Natural",
      source: "Omkareshwar Region, Madhya Pradesh",
      testingInfo: "Studio dimensional check and crack inspection before cotton-wrapped packing."
    },
    imageKey: "shriYantra",
    imageUrl: "/src/assets/images/products/parad-shivling.webp",
    gallery: [{ label: "Altar Set", imageKey: "shriYantra", url: "/src/assets/images/products/parad-shivling.webp", caption: "Natural river-worn markings with brass yoni base" }],
    threeModelKind: "yantra",
    description: "• Stone: Natural Banalinga quartzite stone sourced from the Omkareshwar Narmada basin.\n• Base: Paired with a fitted solid brass jaladhari yoni stand for daily abhishek.\n• Inspection: Checked for symmetrical contours, natural markings, and crack-free finish.\n• Sizes: Select between 3 Inch (290 g) and 4 Inch Collector (510 g) editions.",
    variants: [
      {
        id: "var-shv-3in",
        sku: "ALS-SHV-NRM-03",
        label: "3 Inch + Brass Yoni Base",
        weight: "290 g",
        material: "Natural River Quartzite + Brass",
        mrp: 3600,
        price: 2750,
        stock: 9,
        imageKey: "shriYantra",
        available: true
      },
      {
        id: "var-shv-4in",
        sku: "ALS-SHV-NRM-04",
        label: "4 Inch Collector + Brass Base",
        weight: "510 g",
        material: "Natural River Quartzite + Brass",
        mrp: 4900,
        price: 3850,
        stock: 4,
        imageKey: "shriYantra",
        available: true
      }
    ],
    specifications: {
      type: "Home Altar Narmadeshwar Shivling",
      size: "3 to 4 Inches",
      weight: "290 g – 510 g",
      colour: "Warm Terracotta & Earthy Streaks",
      material: "Natural Narmada Quartzite + Solid Brass",
      packageContents: "Shivling, Brass Jaladhari Stand, Abhishek Guide",
      origin: "Narmada Basin, Madhya Pradesh",
      energized: "Prana Pratishtha Optional"
    }
  },
  {
    id: "prod-shankh-shell",
    sku: "ALS-SNK-DK-01",
    name: "Original Dakshinavarti Shankh",
    subtitle: "Right-Opening Natural Ocean Conch · Velvet Altar Stand",
    brand: "AstroLogical Solutions",
    category: "Shankh & Sea Shells",
    subcategory: "Dakshinavarti Shankh",
    graha: "Chandra (Moon)",
    mrp: 4800,
    price: 3800,
    gstPercent: 3,
    stock: 11,
    stockStatus: "in_stock",
    publishStatus: "published",
    minQty: 1,
    maxQty: 4,
    isBestSeller: true,
    tags: ["shankh", "dakshinavarti", "conch", "lakshmi"],
    relatedIds: ["prod-narmadeshwar", "prod-yantra"],
    labStandard: "Studio Shell Grade",
    certNumber: "STD-SNK-410",
    certificateAvailable: true,
    certificateLab: "Studio Malacology Inspection",
    certificateDate: "10 Dec 2026",
    certificateSummary: "Natural right-coiled spiral geometry verified free of resin fills.",
    authenticity: {
      identification: "Natural dextral Turbinella pyrum marine conch shell",
      naturalStatus: "Natural",
      source: "Rameswaram Coastal Harvest",
      testingInfo: "Internal spiral continuity and surface enamel verification."
    },
    imageKey: "shankh",
    imageUrl: "/src/assets/images/products/ganesh-shankh.webp",
    gallery: [{ label: "Front Aperture", imageKey: "shankh", url: "/src/assets/images/products/ganesh-shankh.webp", caption: "Right-opening Dakshinavarti spiral view" }],
    description: "• Authenticity: Right-opening dextral Turbinella pyrum conch harvested off Rameswaram.\n• Finish: Cleaned without chemical bleach to preserve natural ivory enamel lustre.\n• Specification: 5 inch altar size (~240 g) checked for continuous internal spiral.\n• Included: Solid brass tripod rest and care instructions.",
    variants: [
      {
        id: "var-snk-5in",
        sku: "ALS-SNK-DK-01",
        label: "5 Inch (Approx. 240 g)",
        weight: "240 g",
        material: "Natural Marine Conch",
        mrp: 4800,
        price: 3800,
        stock: 11,
        imageKey: "shankh",
        available: true
      }
    ],
    specifications: {
      type: "Dakshinavarti (Right-Opening)",
      size: "5 Inches",
      weight: "240 g approx.",
      colour: "Natural Ivory Cream",
      material: "Natural Sea Conch + Brass Stand",
      packageContents: "Shankh, Brass Stand, Care Card",
      origin: "Rameswaram Coast, Tamil Nadu"
    }
  },
  {
    id: "prod-shaligram",
    sku: "ALS-SHL-GAN-01",
    name: "Gandaki Sudarshan Shaligram",
    subtitle: "Natural River Ammonite Fossil · Sacred Home Altar",
    brand: "AstroLogical Solutions",
    category: "Shaligram",
    subcategory: "Sudarshan Shaligram",
    graha: "Vishnu & Guru",
    mrp: 5500,
    price: 4400,
    gstPercent: 3,
    stock: 5,
    stockStatus: "limited_stock",
    publishStatus: "published",
    minQty: 1,
    maxQty: 2,
    isNewArrival: true,
    tags: ["shaligram", "gandaki", "fossil", "vishnu"],
    relatedIds: ["prod-narmadeshwar", "prod-tulsi-mala"],
    labStandard: "Studio Visual Inspection",
    certNumber: "STD-SHL-021",
    certificateAvailable: false,
    authenticity: {
      identification: "Natural dark limestone fossil containing spiral ammonite impression",
      naturalStatus: "Natural",
      source: "Kali Gandaki Valley, Mustang Region, Nepal",
      testingInfo: "Studio visual check for uncarved natural chakra whorls."
    },
    imageKey: "rudraksha",
    imageUrl: "/src/assets/images/products/sudarshan-shaligram.webp",
    gallery: [{ label: "Chakra Whorl", imageKey: "rudraksha", url: "/src/assets/images/products/sudarshan-shaligram.webp", caption: "Natural ammonite whorl impression" }],
    description: "• Origin: Natural ammonite fossil limestone gathered from the Kali Gandaki valley, Nepal.\n• Features: Uncarved natural Sudarshan chakra whorl impressions verified visually.\n• Weight: Medium shila (120–160 g) suited for daily home altar worship.\n• Included: Copper asana seating plate for sacred placement.",
    variants: [
      {
        id: "var-shl-std",
        sku: "ALS-SHL-GAN-01",
        label: "Medium Shila (120–160 g)",
        weight: "140 g",
        material: "Natural Gandaki Stone",
        mrp: 5500,
        price: 4400,
        stock: 5,
        imageKey: "rudraksha",
        available: true
      }
    ],
    specifications: {
      type: "Natural Sudarshan Shaligram Shila",
      size: "5.5 cm diameter",
      weight: "140 g approx.",
      colour: "Deep Charcoal Slate",
      material: "Natural Fossiliferous Limestone",
      packageContents: "Shaligram Shila, Copper Asana Plate",
      origin: "Kali Gandaki Region, Nepal"
    }
  },
  {
    id: "prod-vastu-pyramid",
    sku: "ALS-VST-PYR-09",
    name: "Panchdhatu Vastu Meru Correction Kit",
    subtitle: "9-Pyramid Copper-Panchdhatu Directional Grid",
    brand: "AstroLogical Solutions",
    category: "Vastu Shashtra Products",
    subcategory: "Copper Swastik & Pyramids",
    graha: "Vastu Purusha",
    mrp: 3900,
    price: 3150,
    gstPercent: 3,
    stock: 15,
    stockStatus: "in_stock",
    publishStatus: "published",
    minQty: 1,
    maxQty: 10,
    tags: ["vastu", "pyramid", "copper", "correction"],
    relatedIds: ["prod-yantra", "prod-crystal-tree"],
    labStandard: "Studio Alloy Spec",
    certNumber: "STD-VST-009",
    certificateAvailable: false,
    authenticity: {
      identification: "Cast copper & five-metal alloy directional Vastu correction plates",
      naturalStatus: "Handcrafted",
      source: "Moradabad Metal Craft Studio, UP",
      testingInfo: "Measured alloy weight and geometric base angle calibration."
    },
    imageKey: "shriYantra",
    imageUrl: "/src/assets/images/brand/Sacred-Yantra.webp",
    gallery: [{ label: "9-Grid Array", imageKey: "shriYantra", url: "/src/assets/images/brand/Sacred-Yantra.webp", caption: "Non-demolition Vastu zone placement kit" }],
    threeModelKind: "yantra",
    description: "• Purpose: Non-demolition Vastu correction grid crafted in Moradabad, Uttar Pradesh.\n• Material: Heavy pure copper and five-metal Panchdhatu pyramidal energy plates.\n• Contents: 9-pyramid master plate (420 g), brass Swastik pair, and directional chart.\n• Application: Suited for North-East, South-East, and main entrance zone balancing.",
    variants: [
      {
        id: "var-vst-set",
        sku: "ALS-VST-PYR-09",
        label: "Complete 9-Plate Zone Set",
        weight: "420 g",
        material: "Pure Copper & Panchdhatu",
        mrp: 3900,
        price: 3150,
        stock: 15,
        imageKey: "crystalTree",
        available: true
      }
    ],
    specifications: {
      type: "Non-Demolition Vastu Correction Set",
      size: "15 × 15 cm Master Plate",
      weight: "420 g",
      colour: "Brushed Temple Copper",
      material: "Copper & Five-Metal Alloy",
      packageContents: "9-Pyramid Plate, Brass Swastik Pair, Vastu Chart",
      origin: "Moradabad, Uttar Pradesh"
    }
  },
  {
    id: "prod-tulsi-mala",
    sku: "ALS-MAL-TUL-108",
    name: "Vrindavan Sacred Tulsi 108 Japa Mala",
    subtitle: "Hand-Knotted 7 mm Natural Shyama Tulsi Wood Beads",
    brand: "AstroLogical Solutions",
    category: "Tulsi & Wood Malas",
    subcategory: "Vrindavan Tulsi 108",
    graha: "Budh & Vishnu",
    mrp: 950,
    price: 680,
    gstPercent: 3,
    stock: 42,
    stockStatus: "in_stock",
    publishStatus: "published",
    minQty: 1,
    maxQty: 20,
    tags: ["tulsi", "mala", "108", "japa", "wood"],
    relatedIds: ["prod-5mukhi", "prod-shaligram"],
    labStandard: "Botanical Hardwood",
    certNumber: "STD-MAL-108",
    certificateAvailable: false,
    authenticity: {
      identification: "Natural aged Ocimum tenuiflorum stem wood carved without lacquer dye",
      naturalStatus: "Natural",
      source: "Vrindavan Artisan Cooperative, UP",
      testingInfo: "Verified 108 + 1 Sumeru bead count and knot tension check."
    },
    imageKey: "tulsiMala",
    imageUrl: "/src/assets/images/products/tulsi-mala.webp",
    gallery: [{ label: "108 Japa Strand", imageKey: "tulsiMala", url: "/src/assets/images/products/tulsi-mala.webp", caption: "7 mm hand-knotted yellow cotton thread" }],
    description: "• Material: Aged Vrindavan Ocimum tenuiflorum stem wood or unpolished Karungali ebony.\n• Structure: Hand-knotted 108 beads plus 1 Sumeru guru bead on strong cotton thread.\n• Sizes: Available in 7 mm Vrindavan Tulsi (28 g) or 8 mm Karungali Ebony (42 g).\n• Included: Traditional cotton japa gomukhi bag for daily mantra practice.",
    variants: [
      {
        id: "var-tul-7mm",
        sku: "ALS-MAL-TUL-108",
        label: "7 mm · 108 + 1 Sumeru",
        beadSizeMm: 7,
        material: "Natural Vrindavan Tulsi Wood",
        weight: "28 g",
        mrp: 950,
        price: 680,
        stock: 42,
        imageKey: "tulsiMala",
        available: true
      },
      {
        id: "var-kar-8mm",
        sku: "ALS-MAL-KAR-108",
        label: "8 mm · Karungali Black Ebony 108",
        beadSizeMm: 8,
        material: "Unpolished Karungali Heartwood",
        weight: "42 g",
        mrp: 1650,
        price: 1290,
        stock: 18,
        imageKey: "tulsiMala",
        available: true
      }
    ],
    specifications: {
      type: "108-Bead Mantra Japa Mala",
      length: "32 Inches",
      beadSize: "7 mm / 8 mm",
      beadCount: "108 + 1 Sumeru",
      colour: "Natural Warm Cream / Dark Ebony",
      material: "Vrindavan Tulsi / Karungali Wood",
      packageContents: "108-Bead Mala, Japa Cotton Bag",
      origin: "Vrindavan, Uttar Pradesh"
    }
  },
  {
    "id": "prod-3-mukhi-rudraksh",
    "sku": "ALS-CAT-015",
    "name": "Original 3 Mukhi Rudraksh",
    "subtitle": "1–7 Mukhi Nepal · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Rudraksh",
    "subcategory": "1–7 Mukhi Nepal",
    "graha": "Mangal (Mars)",
    "mrp": 2200,
    "price": 1450,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 25,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": true,
    "isNewArrival": true,
    "tags": [
      "rudraksh",
      "1–7 mukhi nepal",
      "original",
      "3",
      "mukhi",
      "rudraksh"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1000",
    "certificateAvailable": true,
    "authenticity": {
      "identification": "Authentic Original 3 Mukhi Rudraksh curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/3-mukhi-rudraksh.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/3-mukhi-rudraksh.webp",
        "caption": "Original 3 Mukhi Rudraksh"
      }
    ],
    "description": "• Authenticity: Genuine Original 3 Mukhi Rudraksh curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Mangal (Mars).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-015-std",
        "sku": "ALS-CAT-015",
        "label": "Standard Verified Edition",
        "mrp": 2200,
        "price": 1450,
        "stock": 25,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "1–7 Mukhi Nepal",
      "category": "Rudraksh",
      "packageContents": "Original 3 Mukhi Rudraksh, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-4-mukhi",
    "sku": "ALS-CAT-016",
    "name": "Natural 4 Mukhi Rudraksh Bead",
    "subtitle": "1–7 Mukhi Nepal · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Rudraksh",
    "subcategory": "1–7 Mukhi Nepal",
    "graha": "Budh (Mercury)",
    "mrp": 1950,
    "price": 1290,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 26,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "rudraksh",
      "1–7 mukhi nepal",
      "natural",
      "4",
      "mukhi",
      "rudraksh"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1001",
    "certificateAvailable": true,
    "authenticity": {
      "identification": "Authentic Natural 4 Mukhi Rudraksh Bead curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/4-mukhi.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/4-mukhi.webp",
        "caption": "Natural 4 Mukhi Rudraksh Bead"
      }
    ],
    "description": "• Authenticity: Genuine Natural 4 Mukhi Rudraksh Bead curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Budh (Mercury).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-016-std",
        "sku": "ALS-CAT-016",
        "label": "Standard Verified Edition",
        "mrp": 1950,
        "price": 1290,
        "stock": 26,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "1–7 Mukhi Nepal",
      "category": "Rudraksh",
      "packageContents": "Natural 4 Mukhi Rudraksh Bead, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-5-mukhi",
    "sku": "ALS-CAT-017",
    "name": "Original 5 Mukhi Siddha Rudraksh",
    "subtitle": "1–7 Mukhi Nepal · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Rudraksh",
    "subcategory": "1–7 Mukhi Nepal",
    "graha": "Guru (Jupiter)",
    "mrp": 1800,
    "price": 1150,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 27,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "rudraksh",
      "1–7 mukhi nepal",
      "original",
      "5",
      "mukhi",
      "siddha"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1002",
    "certificateAvailable": true,
    "authenticity": {
      "identification": "Authentic Original 5 Mukhi Siddha Rudraksh curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/5-mukhi.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/5-mukhi.webp",
        "caption": "Original 5 Mukhi Siddha Rudraksh"
      }
    ],
    "description": "• Authenticity: Genuine Original 5 Mukhi Siddha Rudraksh curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Guru (Jupiter).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-017-std",
        "sku": "ALS-CAT-017",
        "label": "Standard Verified Edition",
        "mrp": 1800,
        "price": 1150,
        "stock": 27,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "1–7 Mukhi Nepal",
      "category": "Rudraksh",
      "packageContents": "Original 5 Mukhi Siddha Rudraksh, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-6-mukhi",
    "sku": "ALS-CAT-018",
    "name": "Natural 6 Mukhi Rudraksh Bead",
    "subtitle": "1–7 Mukhi Nepal · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Rudraksh",
    "subcategory": "1–7 Mukhi Nepal",
    "graha": "Shukra (Venus)",
    "mrp": 2600,
    "price": 1750,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 28,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "rudraksh",
      "1–7 mukhi nepal",
      "natural",
      "6",
      "mukhi",
      "rudraksh"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1003",
    "certificateAvailable": true,
    "authenticity": {
      "identification": "Authentic Natural 6 Mukhi Rudraksh Bead curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/6-mukhi.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/6-mukhi.webp",
        "caption": "Natural 6 Mukhi Rudraksh Bead"
      }
    ],
    "description": "• Authenticity: Genuine Natural 6 Mukhi Rudraksh Bead curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shukra (Venus).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-018-std",
        "sku": "ALS-CAT-018",
        "label": "Standard Verified Edition",
        "mrp": 2600,
        "price": 1750,
        "stock": 28,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "1–7 Mukhi Nepal",
      "category": "Rudraksh",
      "packageContents": "Natural 6 Mukhi Rudraksh Bead, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-7-mukhi",
    "sku": "ALS-CAT-019",
    "name": "Original 7 Mukhi Mahalakshmi Rudraksh",
    "subtitle": "1–7 Mukhi Nepal · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Rudraksh",
    "subcategory": "1–7 Mukhi Nepal",
    "graha": "Shani (Saturn)",
    "mrp": 3800,
    "price": 2650,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 29,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": true,
    "isNewArrival": false,
    "tags": [
      "rudraksh",
      "1–7 mukhi nepal",
      "original",
      "7",
      "mukhi",
      "mahalakshmi"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1004",
    "certificateAvailable": true,
    "authenticity": {
      "identification": "Authentic Original 7 Mukhi Mahalakshmi Rudraksh curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/7-mukhi.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/7-mukhi.webp",
        "caption": "Original 7 Mukhi Mahalakshmi Rudraksh"
      }
    ],
    "description": "• Authenticity: Genuine Original 7 Mukhi Mahalakshmi Rudraksh curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shani (Saturn).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-019-std",
        "sku": "ALS-CAT-019",
        "label": "Standard Verified Edition",
        "mrp": 3800,
        "price": 2650,
        "stock": 29,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "1–7 Mukhi Nepal",
      "category": "Rudraksh",
      "packageContents": "Original 7 Mukhi Mahalakshmi Rudraksh, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-4-mukhi-rudraksh-maala",
    "sku": "ALS-CAT-020",
    "name": "4 Mukhi Rudraksh Japa Maala (108 Beads)",
    "subtitle": "Rudraksh Malas · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Rudraksh",
    "subcategory": "Rudraksh Malas",
    "graha": "Budh (Mercury)",
    "mrp": 3400,
    "price": 2490,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 30,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": true,
    "tags": [
      "rudraksh",
      "rudraksh malas",
      "4",
      "mukhi",
      "rudraksh",
      "japa"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1005",
    "certificateAvailable": true,
    "authenticity": {
      "identification": "Authentic 4 Mukhi Rudraksh Japa Maala (108 Beads) curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/4-mukhi-rudraksh-maala.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/4-mukhi-rudraksh-maala.webp",
        "caption": "4 Mukhi Rudraksh Japa Maala (108 Beads)"
      }
    ],
    "description": "• Authenticity: Genuine 4 Mukhi Rudraksh Japa Maala (108 Beads) curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Budh (Mercury).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-020-std",
        "sku": "ALS-CAT-020",
        "label": "Standard Verified Edition",
        "mrp": 3400,
        "price": 2490,
        "stock": 30,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Rudraksh Malas",
      "category": "Rudraksh",
      "packageContents": "4 Mukhi Rudraksh Japa Maala (108 Beads), Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-5-mukhi-rudraksh-maala",
    "sku": "ALS-CAT-021",
    "name": "5 Mukhi Rudraksh Kantha Maala",
    "subtitle": "Rudraksh Malas · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Rudraksh",
    "subcategory": "Rudraksh Malas",
    "graha": "Guru (Jupiter)",
    "mrp": 2400,
    "price": 1650,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 31,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": true,
    "isNewArrival": false,
    "tags": [
      "rudraksh",
      "rudraksh malas",
      "5",
      "mukhi",
      "rudraksh",
      "kantha"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1006",
    "certificateAvailable": true,
    "authenticity": {
      "identification": "Authentic 5 Mukhi Rudraksh Kantha Maala curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/5-mukhi-rudraksh-maala.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/5-mukhi-rudraksh-maala.webp",
        "caption": "5 Mukhi Rudraksh Kantha Maala"
      }
    ],
    "description": "• Authenticity: Genuine 5 Mukhi Rudraksh Kantha Maala curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Guru (Jupiter).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-021-std",
        "sku": "ALS-CAT-021",
        "label": "Standard Verified Edition",
        "mrp": 2400,
        "price": 1650,
        "stock": 31,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Rudraksh Malas",
      "category": "Rudraksh",
      "packageContents": "5 Mukhi Rudraksh Kantha Maala, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-6-mukhi-rudraksh-maala",
    "sku": "ALS-CAT-022",
    "name": "6 Mukhi Rudraksh Sacred Maala",
    "subtitle": "Rudraksh Malas · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Rudraksh",
    "subcategory": "Rudraksh Malas",
    "graha": "Shukra (Venus)",
    "mrp": 4200,
    "price": 3150,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 32,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "rudraksh",
      "rudraksh malas",
      "6",
      "mukhi",
      "rudraksh",
      "sacred"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1007",
    "certificateAvailable": true,
    "authenticity": {
      "identification": "Authentic 6 Mukhi Rudraksh Sacred Maala curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/6-mukhi-rudraksh-maala.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/6-mukhi-rudraksh-maala.webp",
        "caption": "6 Mukhi Rudraksh Sacred Maala"
      }
    ],
    "description": "• Authenticity: Genuine 6 Mukhi Rudraksh Sacred Maala curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shukra (Venus).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-022-std",
        "sku": "ALS-CAT-022",
        "label": "Standard Verified Edition",
        "mrp": 4200,
        "price": 3150,
        "stock": 32,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Rudraksh Malas",
      "category": "Rudraksh",
      "packageContents": "6 Mukhi Rudraksh Sacred Maala, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-7-mukhi-rudraksh-maala",
    "sku": "ALS-CAT-023",
    "name": "7 Mukhi Rudraksh Devotional Maala",
    "subtitle": "Rudraksh Malas · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Rudraksh",
    "subcategory": "Rudraksh Malas",
    "graha": "Shani (Saturn)",
    "mrp": 5800,
    "price": 4450,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 33,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "rudraksh",
      "rudraksh malas",
      "7",
      "mukhi",
      "rudraksh",
      "devotional"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1008",
    "certificateAvailable": true,
    "authenticity": {
      "identification": "Authentic 7 Mukhi Rudraksh Devotional Maala curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/7-mukhi-rudraksh-maala.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/7-mukhi-rudraksh-maala.webp",
        "caption": "7 Mukhi Rudraksh Devotional Maala"
      }
    ],
    "description": "• Authenticity: Genuine 7 Mukhi Rudraksh Devotional Maala curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shani (Saturn).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-023-std",
        "sku": "ALS-CAT-023",
        "label": "Standard Verified Edition",
        "mrp": 5800,
        "price": 4450,
        "stock": 33,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Rudraksh Malas",
      "category": "Rudraksh",
      "packageContents": "7 Mukhi Rudraksh Devotional Maala, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-4-mukhi-rudraksh-bracelet",
    "sku": "ALS-CAT-024",
    "name": "4 Mukhi Rudraksh Wrist Bracelet",
    "subtitle": "Rudraksh Bracelets · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Rudraksh",
    "subcategory": "Rudraksh Bracelets",
    "graha": "Budh (Mercury)",
    "mrp": 1850,
    "price": 1290,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 34,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "rudraksh",
      "rudraksh bracelets",
      "4",
      "mukhi",
      "rudraksh",
      "wrist"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1009",
    "certificateAvailable": true,
    "authenticity": {
      "identification": "Authentic 4 Mukhi Rudraksh Wrist Bracelet curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/4-mukhi-rudraksh-bracelet.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/4-mukhi-rudraksh-bracelet.webp",
        "caption": "4 Mukhi Rudraksh Wrist Bracelet"
      }
    ],
    "description": "• Authenticity: Genuine 4 Mukhi Rudraksh Wrist Bracelet curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Budh (Mercury).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-024-std",
        "sku": "ALS-CAT-024",
        "label": "Standard Verified Edition",
        "mrp": 1850,
        "price": 1290,
        "stock": 34,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Rudraksh Bracelets",
      "category": "Rudraksh",
      "packageContents": "4 Mukhi Rudraksh Wrist Bracelet, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-5-mukhi-rudraksh-bracelet",
    "sku": "ALS-CAT-025",
    "name": "5 Mukhi Rudraksh Energy Bracelet",
    "subtitle": "Rudraksh Bracelets · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Rudraksh",
    "subcategory": "Rudraksh Bracelets",
    "graha": "Guru (Jupiter)",
    "mrp": 1450,
    "price": 950,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 35,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": true,
    "tags": [
      "rudraksh",
      "rudraksh bracelets",
      "5",
      "mukhi",
      "rudraksh",
      "energy"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1010",
    "certificateAvailable": true,
    "authenticity": {
      "identification": "Authentic 5 Mukhi Rudraksh Energy Bracelet curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/5-mukhi-rudraksh-bracelet.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/5-mukhi-rudraksh-bracelet.webp",
        "caption": "5 Mukhi Rudraksh Energy Bracelet"
      }
    ],
    "description": "• Authenticity: Genuine 5 Mukhi Rudraksh Energy Bracelet curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Guru (Jupiter).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-025-std",
        "sku": "ALS-CAT-025",
        "label": "Standard Verified Edition",
        "mrp": 1450,
        "price": 950,
        "stock": 35,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Rudraksh Bracelets",
      "category": "Rudraksh",
      "packageContents": "5 Mukhi Rudraksh Energy Bracelet, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-6-mukhi-rudraksha-bracelet",
    "sku": "ALS-CAT-026",
    "name": "6 Mukhi Rudraksh Charm Bracelet",
    "subtitle": "Rudraksh Bracelets · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Rudraksh",
    "subcategory": "Rudraksh Bracelets",
    "graha": "Shukra (Venus)",
    "mrp": 2100,
    "price": 1490,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 36,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "rudraksh",
      "rudraksh bracelets",
      "6",
      "mukhi",
      "rudraksh",
      "charm"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1011",
    "certificateAvailable": true,
    "authenticity": {
      "identification": "Authentic 6 Mukhi Rudraksh Charm Bracelet curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/6-mukhi-rudraksha-bracelet.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/6-mukhi-rudraksha-bracelet.webp",
        "caption": "6 Mukhi Rudraksh Charm Bracelet"
      }
    ],
    "description": "• Authenticity: Genuine 6 Mukhi Rudraksh Charm Bracelet curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shukra (Venus).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-026-std",
        "sku": "ALS-CAT-026",
        "label": "Standard Verified Edition",
        "mrp": 2100,
        "price": 1490,
        "stock": 36,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Rudraksh Bracelets",
      "category": "Rudraksh",
      "packageContents": "6 Mukhi Rudraksh Charm Bracelet, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-7-mukhi-rudraksha-bracelet",
    "sku": "ALS-CAT-027",
    "name": "7 Mukhi Rudraksh Prosperity Bracelet",
    "subtitle": "Rudraksh Bracelets · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Rudraksh",
    "subcategory": "Rudraksh Bracelets",
    "graha": "Shani (Saturn)",
    "mrp": 2800,
    "price": 1990,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 37,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "rudraksh",
      "rudraksh bracelets",
      "7",
      "mukhi",
      "rudraksh",
      "prosperity"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1012",
    "certificateAvailable": true,
    "authenticity": {
      "identification": "Authentic 7 Mukhi Rudraksh Prosperity Bracelet curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/7-mukhi-rudraksha-bracelet.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/7-mukhi-rudraksha-bracelet.webp",
        "caption": "7 Mukhi Rudraksh Prosperity Bracelet"
      }
    ],
    "description": "• Authenticity: Genuine 7 Mukhi Rudraksh Prosperity Bracelet curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shani (Saturn).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-027-std",
        "sku": "ALS-CAT-027",
        "label": "Standard Verified Edition",
        "mrp": 2800,
        "price": 1990,
        "stock": 37,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Rudraksh Bracelets",
      "category": "Rudraksh",
      "packageContents": "7 Mukhi Rudraksh Prosperity Bracelet, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-pure-tulsi-maala",
    "sku": "ALS-CAT-028",
    "name": "Pure Vrindavan Tulsi Maala",
    "subtitle": "Vrindavan Tulsi 108 · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Tulsi & Wood Malas",
    "subcategory": "Vrindavan Tulsi 108",
    "graha": "Vishnu & Budh",
    "mrp": 890,
    "price": 590,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 38,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": true,
    "isNewArrival": false,
    "tags": [
      "tulsi & wood malas",
      "vrindavan tulsi 108",
      "pure",
      "vrindavan",
      "tulsi",
      "maala"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1013",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Pure Vrindavan Tulsi Maala curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "tulsiMala",
    "imageUrl": "/src/assets/images/products/pure-tulsi-maala.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "tulsiMala",
        "url": "/src/assets/images/products/pure-tulsi-maala.webp",
        "caption": "Pure Vrindavan Tulsi Maala"
      }
    ],
    "description": "• Authenticity: Genuine Pure Vrindavan Tulsi Maala curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Vishnu & Budh.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-028-std",
        "sku": "ALS-CAT-028",
        "label": "Standard Verified Edition",
        "mrp": 890,
        "price": 590,
        "stock": 38,
        "imageKey": "tulsiMala",
        "available": true
      }
    ],
    "specifications": {
      "type": "Vrindavan Tulsi 108",
      "category": "Tulsi & Wood Malas",
      "packageContents": "Pure Vrindavan Tulsi Maala, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-black-tulsi-maala",
    "sku": "ALS-CAT-029",
    "name": "Shyama Black Tulsi 108 Maala",
    "subtitle": "Vrindavan Tulsi 108 · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Tulsi & Wood Malas",
    "subcategory": "Vrindavan Tulsi 108",
    "graha": "Vishnu & Budh",
    "mrp": 990,
    "price": 650,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 39,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "tulsi & wood malas",
      "vrindavan tulsi 108",
      "shyama",
      "black",
      "tulsi",
      "108"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1014",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Shyama Black Tulsi 108 Maala curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "tulsiMala",
    "imageUrl": "/src/assets/images/products/black-tulsi-maala.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "tulsiMala",
        "url": "/src/assets/images/products/black-tulsi-maala.webp",
        "caption": "Shyama Black Tulsi 108 Maala"
      }
    ],
    "description": "• Authenticity: Genuine Shyama Black Tulsi 108 Maala curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Vishnu & Budh.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-029-std",
        "sku": "ALS-CAT-029",
        "label": "Standard Verified Edition",
        "mrp": 990,
        "price": 650,
        "stock": 39,
        "imageKey": "tulsiMala",
        "available": true
      }
    ],
    "specifications": {
      "type": "Vrindavan Tulsi 108",
      "category": "Tulsi & Wood Malas",
      "packageContents": "Shyama Black Tulsi 108 Maala, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-karungali-maala",
    "sku": "ALS-CAT-030",
    "name": "Authentic Karungali Ebony Wood Maala",
    "subtitle": "Karungali Ebony Mala · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Tulsi & Wood Malas",
    "subcategory": "Karungali Ebony Mala",
    "graha": "Mangal & Shani",
    "mrp": 1850,
    "price": 1290,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 40,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": true,
    "isNewArrival": true,
    "tags": [
      "tulsi & wood malas",
      "karungali ebony mala",
      "authentic",
      "karungali",
      "ebony",
      "wood"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1015",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Authentic Karungali Ebony Wood Maala curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "tulsiMala",
    "imageUrl": "/src/assets/images/products/karungali-maala.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "tulsiMala",
        "url": "/src/assets/images/products/karungali-maala.webp",
        "caption": "Authentic Karungali Ebony Wood Maala"
      }
    ],
    "description": "• Authenticity: Genuine Authentic Karungali Ebony Wood Maala curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Mangal & Shani.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-030-std",
        "sku": "ALS-CAT-030",
        "label": "Standard Verified Edition",
        "mrp": 1850,
        "price": 1290,
        "stock": 40,
        "imageKey": "tulsiMala",
        "available": true
      }
    ],
    "specifications": {
      "type": "Karungali Ebony Mala",
      "category": "Tulsi & Wood Malas",
      "packageContents": "Authentic Karungali Ebony Wood Maala, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-pure-white-chandan-maala",
    "sku": "ALS-CAT-031",
    "name": "Pure White Chandan Japa Maala",
    "subtitle": "Chandan & Haldi Strands · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Tulsi & Wood Malas",
    "subcategory": "Chandan & Haldi Strands",
    "graha": "Chandra (Moon)",
    "mrp": 2100,
    "price": 1490,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 41,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "tulsi & wood malas",
      "chandan & haldi strands",
      "pure",
      "white",
      "chandan",
      "japa"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1016",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Pure White Chandan Japa Maala curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "tulsiMala",
    "imageUrl": "/src/assets/images/products/pure-white-chandan-maala.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "tulsiMala",
        "url": "/src/assets/images/products/pure-white-chandan-maala.webp",
        "caption": "Pure White Chandan Japa Maala"
      }
    ],
    "description": "• Authenticity: Genuine Pure White Chandan Japa Maala curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Chandra (Moon).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-031-std",
        "sku": "ALS-CAT-031",
        "label": "Standard Verified Edition",
        "mrp": 2100,
        "price": 1490,
        "stock": 41,
        "imageKey": "tulsiMala",
        "available": true
      }
    ],
    "specifications": {
      "type": "Chandan & Haldi Strands",
      "category": "Tulsi & Wood Malas",
      "packageContents": "Pure White Chandan Japa Maala, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-red-sandlewood-maala",
    "sku": "ALS-CAT-032",
    "name": "Red Sandalwood (Raktachandan) Maala",
    "subtitle": "Chandan & Haldi Strands · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Tulsi & Wood Malas",
    "subcategory": "Chandan & Haldi Strands",
    "graha": "Mangal & Surya",
    "mrp": 1650,
    "price": 1150,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 42,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "tulsi & wood malas",
      "chandan & haldi strands",
      "red",
      "sandalwood",
      "(raktachandan)",
      "maala"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1017",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Red Sandalwood (Raktachandan) Maala curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "tulsiMala",
    "imageUrl": "/src/assets/images/products/red-sandlewood-maala.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "tulsiMala",
        "url": "/src/assets/images/products/red-sandlewood-maala.webp",
        "caption": "Red Sandalwood (Raktachandan) Maala"
      }
    ],
    "description": "• Authenticity: Genuine Red Sandalwood (Raktachandan) Maala curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Mangal & Surya.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-032-std",
        "sku": "ALS-CAT-032",
        "label": "Standard Verified Edition",
        "mrp": 1650,
        "price": 1150,
        "stock": 42,
        "imageKey": "tulsiMala",
        "available": true
      }
    ],
    "specifications": {
      "type": "Chandan & Haldi Strands",
      "category": "Tulsi & Wood Malas",
      "packageContents": "Red Sandalwood (Raktachandan) Maala, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-haldi-maala",
    "sku": "ALS-CAT-033",
    "name": "Natural Peela Haldi Japa Maala",
    "subtitle": "Chandan & Haldi Strands · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Tulsi & Wood Malas",
    "subcategory": "Chandan & Haldi Strands",
    "graha": "Guru (Jupiter)",
    "mrp": 950,
    "price": 620,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 25,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "tulsi & wood malas",
      "chandan & haldi strands",
      "natural",
      "peela",
      "haldi",
      "japa"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1018",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Natural Peela Haldi Japa Maala curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "tulsiMala",
    "imageUrl": "/src/assets/images/products/haldi-maala.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "tulsiMala",
        "url": "/src/assets/images/products/haldi-maala.webp",
        "caption": "Natural Peela Haldi Japa Maala"
      }
    ],
    "description": "• Authenticity: Genuine Natural Peela Haldi Japa Maala curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Guru (Jupiter).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-033-std",
        "sku": "ALS-CAT-033",
        "label": "Standard Verified Edition",
        "mrp": 950,
        "price": 620,
        "stock": 25,
        "imageKey": "tulsiMala",
        "available": true
      }
    ],
    "specifications": {
      "type": "Chandan & Haldi Strands",
      "category": "Tulsi & Wood Malas",
      "packageContents": "Natural Peela Haldi Japa Maala, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-pure-tulsi-bracelet",
    "sku": "ALS-CAT-034",
    "name": "Pure Vrindavan Tulsi Stretch Bracelet",
    "subtitle": "Tulsi & Wood Bracelets · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Bracelets",
    "subcategory": "Tulsi & Wood Bracelets",
    "graha": "Vishnu & Budh",
    "mrp": 590,
    "price": 390,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 26,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": true,
    "isNewArrival": false,
    "tags": [
      "bracelets",
      "tulsi & wood bracelets",
      "pure",
      "vrindavan",
      "tulsi",
      "stretch"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1019",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Pure Vrindavan Tulsi Stretch Bracelet curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "gemstonesCollection",
    "imageUrl": "/src/assets/images/products/pure-tulsi-bracelet.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "gemstonesCollection",
        "url": "/src/assets/images/products/pure-tulsi-bracelet.webp",
        "caption": "Pure Vrindavan Tulsi Stretch Bracelet"
      }
    ],
    "description": "• Authenticity: Genuine Pure Vrindavan Tulsi Stretch Bracelet curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Vishnu & Budh.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-034-std",
        "sku": "ALS-CAT-034",
        "label": "Standard Verified Edition",
        "mrp": 590,
        "price": 390,
        "stock": 26,
        "imageKey": "gemstonesCollection",
        "available": true
      }
    ],
    "specifications": {
      "type": "Tulsi & Wood Bracelets",
      "category": "Bracelets",
      "packageContents": "Pure Vrindavan Tulsi Stretch Bracelet, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-black-tulsi-bracelet",
    "sku": "ALS-CAT-035",
    "name": "Black Shyama Tulsi Bracelet",
    "subtitle": "Tulsi & Wood Bracelets · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Bracelets",
    "subcategory": "Tulsi & Wood Bracelets",
    "graha": "Vishnu & Budh",
    "mrp": 650,
    "price": 420,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 27,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": true,
    "tags": [
      "bracelets",
      "tulsi & wood bracelets",
      "black",
      "shyama",
      "tulsi",
      "bracelet"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1020",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Black Shyama Tulsi Bracelet curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "gemstonesCollection",
    "imageUrl": "/src/assets/images/products/black-tulsi-bracelet.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "gemstonesCollection",
        "url": "/src/assets/images/products/black-tulsi-bracelet.webp",
        "caption": "Black Shyama Tulsi Bracelet"
      }
    ],
    "description": "• Authenticity: Genuine Black Shyama Tulsi Bracelet curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Vishnu & Budh.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-035-std",
        "sku": "ALS-CAT-035",
        "label": "Standard Verified Edition",
        "mrp": 650,
        "price": 420,
        "stock": 27,
        "imageKey": "gemstonesCollection",
        "available": true
      }
    ],
    "specifications": {
      "type": "Tulsi & Wood Bracelets",
      "category": "Bracelets",
      "packageContents": "Black Shyama Tulsi Bracelet, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-karungali-bracelets",
    "sku": "ALS-CAT-036",
    "name": "Original Karungali Ebony Bracelet (8 mm)",
    "subtitle": "Tulsi & Wood Bracelets · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Bracelets",
    "subcategory": "Tulsi & Wood Bracelets",
    "graha": "Mangal & Shani",
    "mrp": 1250,
    "price": 850,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 28,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": true,
    "isNewArrival": false,
    "tags": [
      "bracelets",
      "tulsi & wood bracelets",
      "original",
      "karungali",
      "ebony",
      "bracelet"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1021",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Original Karungali Ebony Bracelet (8 mm) curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "gemstonesCollection",
    "imageUrl": "/src/assets/images/products/karungali-bracelets.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "gemstonesCollection",
        "url": "/src/assets/images/products/karungali-bracelets.webp",
        "caption": "Original Karungali Ebony Bracelet (8 mm)"
      }
    ],
    "description": "• Authenticity: Genuine Original Karungali Ebony Bracelet (8 mm) curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Mangal & Shani.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-036-std",
        "sku": "ALS-CAT-036",
        "label": "Standard Verified Edition",
        "mrp": 1250,
        "price": 850,
        "stock": 28,
        "imageKey": "gemstonesCollection",
        "available": true
      }
    ],
    "specifications": {
      "type": "Tulsi & Wood Bracelets",
      "category": "Bracelets",
      "packageContents": "Original Karungali Ebony Bracelet (8 mm), Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-white-sandlewood-bracelet",
    "sku": "ALS-CAT-037",
    "name": "Pure White Sandalwood Wrist Bracelet",
    "subtitle": "Tulsi & Wood Bracelets · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Bracelets",
    "subcategory": "Tulsi & Wood Bracelets",
    "graha": "Chandra (Moon)",
    "mrp": 1150,
    "price": 790,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 29,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "bracelets",
      "tulsi & wood bracelets",
      "pure",
      "white",
      "sandalwood",
      "wrist"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1022",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Pure White Sandalwood Wrist Bracelet curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "gemstonesCollection",
    "imageUrl": "/src/assets/images/products/white-sandlewood-bracelet.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "gemstonesCollection",
        "url": "/src/assets/images/products/white-sandlewood-bracelet.webp",
        "caption": "Pure White Sandalwood Wrist Bracelet"
      }
    ],
    "description": "• Authenticity: Genuine Pure White Sandalwood Wrist Bracelet curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Chandra (Moon).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-037-std",
        "sku": "ALS-CAT-037",
        "label": "Standard Verified Edition",
        "mrp": 1150,
        "price": 790,
        "stock": 29,
        "imageKey": "gemstonesCollection",
        "available": true
      }
    ],
    "specifications": {
      "type": "Tulsi & Wood Bracelets",
      "category": "Bracelets",
      "packageContents": "Pure White Sandalwood Wrist Bracelet, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-red-sandlewood-bracelet",
    "sku": "ALS-CAT-038",
    "name": "Red Sandalwood Devotional Bracelet",
    "subtitle": "Tulsi & Wood Bracelets · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Bracelets",
    "subcategory": "Tulsi & Wood Bracelets",
    "graha": "Surya & Mangal",
    "mrp": 990,
    "price": 680,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 30,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "bracelets",
      "tulsi & wood bracelets",
      "red",
      "sandalwood",
      "devotional",
      "bracelet"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1023",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Red Sandalwood Devotional Bracelet curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "gemstonesCollection",
    "imageUrl": "/src/assets/images/products/red-sandlewood-bracelet.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "gemstonesCollection",
        "url": "/src/assets/images/products/red-sandlewood-bracelet.webp",
        "caption": "Red Sandalwood Devotional Bracelet"
      }
    ],
    "description": "• Authenticity: Genuine Red Sandalwood Devotional Bracelet curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Surya & Mangal.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-038-std",
        "sku": "ALS-CAT-038",
        "label": "Standard Verified Edition",
        "mrp": 990,
        "price": 680,
        "stock": 30,
        "imageKey": "gemstonesCollection",
        "available": true
      }
    ],
    "specifications": {
      "type": "Tulsi & Wood Bracelets",
      "category": "Bracelets",
      "packageContents": "Red Sandalwood Devotional Bracelet, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-haldi-bracelet",
    "sku": "ALS-CAT-039",
    "name": "Baglamukhi Haldi Turmeric Bracelet",
    "subtitle": "Tulsi & Wood Bracelets · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Bracelets",
    "subcategory": "Tulsi & Wood Bracelets",
    "graha": "Guru (Jupiter)",
    "mrp": 690,
    "price": 450,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 31,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "bracelets",
      "tulsi & wood bracelets",
      "baglamukhi",
      "haldi",
      "turmeric",
      "bracelet"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1024",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Baglamukhi Haldi Turmeric Bracelet curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "gemstonesCollection",
    "imageUrl": "/src/assets/images/products/haldi-bracelet.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "gemstonesCollection",
        "url": "/src/assets/images/products/haldi-bracelet.webp",
        "caption": "Baglamukhi Haldi Turmeric Bracelet"
      }
    ],
    "description": "• Authenticity: Genuine Baglamukhi Haldi Turmeric Bracelet curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Guru (Jupiter).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-039-std",
        "sku": "ALS-CAT-039",
        "label": "Standard Verified Edition",
        "mrp": 690,
        "price": 450,
        "stock": 31,
        "imageKey": "gemstonesCollection",
        "available": true
      }
    ],
    "specifications": {
      "type": "Tulsi & Wood Bracelets",
      "category": "Bracelets",
      "packageContents": "Baglamukhi Haldi Turmeric Bracelet, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-green-eventurine-bracelet",
    "sku": "ALS-CAT-040",
    "name": "Natural Green Aventurine Bracelet",
    "subtitle": "Crystal & Stone Bracelets · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Bracelets",
    "subcategory": "Crystal & Stone Bracelets",
    "graha": "Budh (Mercury)",
    "mrp": 1290,
    "price": 890,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 32,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": true,
    "tags": [
      "bracelets",
      "crystal & stone bracelets",
      "natural",
      "green",
      "aventurine",
      "bracelet"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1025",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Natural Green Aventurine Bracelet curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "gemstonesCollection",
    "imageUrl": "/src/assets/images/products/green-eventurine-bracelet.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "gemstonesCollection",
        "url": "/src/assets/images/products/green-eventurine-bracelet.webp",
        "caption": "Natural Green Aventurine Bracelet"
      }
    ],
    "description": "• Authenticity: Genuine Natural Green Aventurine Bracelet curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Budh (Mercury).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-040-std",
        "sku": "ALS-CAT-040",
        "label": "Standard Verified Edition",
        "mrp": 1290,
        "price": 890,
        "stock": 32,
        "imageKey": "gemstonesCollection",
        "available": true
      }
    ],
    "specifications": {
      "type": "Crystal & Stone Bracelets",
      "category": "Bracelets",
      "packageContents": "Natural Green Aventurine Bracelet, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-lapis-lazauli-bracelet",
    "sku": "ALS-CAT-041",
    "name": "Natural Lapis Lazuli Healing Bracelet",
    "subtitle": "Crystal & Stone Bracelets · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Bracelets",
    "subcategory": "Crystal & Stone Bracelets",
    "graha": "Shani (Saturn)",
    "mrp": 1590,
    "price": 1090,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 33,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "bracelets",
      "crystal & stone bracelets",
      "natural",
      "lapis",
      "lazuli",
      "healing"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1026",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Natural Lapis Lazuli Healing Bracelet curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "gemstonesCollection",
    "imageUrl": "/src/assets/images/products/lapis-lazauli-bracelet.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "gemstonesCollection",
        "url": "/src/assets/images/products/lapis-lazauli-bracelet.webp",
        "caption": "Natural Lapis Lazuli Healing Bracelet"
      }
    ],
    "description": "• Authenticity: Genuine Natural Lapis Lazuli Healing Bracelet curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shani (Saturn).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-041-std",
        "sku": "ALS-CAT-041",
        "label": "Standard Verified Edition",
        "mrp": 1590,
        "price": 1090,
        "stock": 33,
        "imageKey": "gemstonesCollection",
        "available": true
      }
    ],
    "specifications": {
      "type": "Crystal & Stone Bracelets",
      "category": "Bracelets",
      "packageContents": "Natural Lapis Lazuli Healing Bracelet, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-tiger-eye-bracelet",
    "sku": "ALS-CAT-042",
    "name": "Golden Tiger Eye Confidence Bracelet",
    "subtitle": "Crystal & Stone Bracelets · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Bracelets",
    "subcategory": "Crystal & Stone Bracelets",
    "graha": "Surya & Mangal",
    "mrp": 1350,
    "price": 920,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 34,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "bracelets",
      "crystal & stone bracelets",
      "golden",
      "tiger",
      "eye",
      "confidence"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1027",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Golden Tiger Eye Confidence Bracelet curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "gemstonesCollection",
    "imageUrl": "/src/assets/images/products/tiger-eye-bracelet.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "gemstonesCollection",
        "url": "/src/assets/images/products/tiger-eye-bracelet.webp",
        "caption": "Golden Tiger Eye Confidence Bracelet"
      }
    ],
    "description": "• Authenticity: Genuine Golden Tiger Eye Confidence Bracelet curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Surya & Mangal.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-042-std",
        "sku": "ALS-CAT-042",
        "label": "Standard Verified Edition",
        "mrp": 1350,
        "price": 920,
        "stock": 34,
        "imageKey": "gemstonesCollection",
        "available": true
      }
    ],
    "specifications": {
      "type": "Crystal & Stone Bracelets",
      "category": "Bracelets",
      "packageContents": "Golden Tiger Eye Confidence Bracelet, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-dakshinaverti-lakshmi-shankh",
    "sku": "ALS-CAT-043",
    "name": "Dakshinavarti Lakshmi Shankh (Standard)",
    "subtitle": "Dakshinavarti Shankh · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shankh & Sea Shells",
    "subcategory": "Dakshinavarti Shankh",
    "graha": "Chandra & Lakshmi",
    "mrp": 3600,
    "price": 2790,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 35,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": true,
    "isNewArrival": false,
    "tags": [
      "shankh & sea shells",
      "dakshinavarti shankh",
      "dakshinavarti",
      "lakshmi",
      "shankh",
      "(standard)"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1028",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Dakshinavarti Lakshmi Shankh (Standard) curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "shankh",
    "imageUrl": "/src/assets/images/products/dakshinaverti-lakshmi-shankh.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "shankh",
        "url": "/src/assets/images/products/dakshinaverti-lakshmi-shankh.webp",
        "caption": "Dakshinavarti Lakshmi Shankh (Standard)"
      }
    ],
    "description": "• Authenticity: Genuine Dakshinavarti Lakshmi Shankh (Standard) curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Chandra & Lakshmi.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-043-std",
        "sku": "ALS-CAT-043",
        "label": "Standard Verified Edition",
        "mrp": 3600,
        "price": 2790,
        "stock": 35,
        "imageKey": "shankh",
        "available": true
      }
    ],
    "specifications": {
      "type": "Dakshinavarti Shankh",
      "category": "Shankh & Sea Shells",
      "packageContents": "Dakshinavarti Lakshmi Shankh (Standard), Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-dakshinaverti-lakshmi-shankh-large",
    "sku": "ALS-CAT-044",
    "name": "Dakshinavarti Lakshmi Shankh (Large Altar)",
    "subtitle": "Dakshinavarti Shankh · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shankh & Sea Shells",
    "subcategory": "Dakshinavarti Shankh",
    "graha": "Chandra & Lakshmi",
    "mrp": 5400,
    "price": 4250,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 36,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "shankh & sea shells",
      "dakshinavarti shankh",
      "dakshinavarti",
      "lakshmi",
      "shankh",
      "(large"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1029",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Dakshinavarti Lakshmi Shankh (Large Altar) curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "shankh",
    "imageUrl": "/src/assets/images/products/dakshinaverti-lakshmi-shankh-large.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "shankh",
        "url": "/src/assets/images/products/dakshinaverti-lakshmi-shankh-large.webp",
        "caption": "Dakshinavarti Lakshmi Shankh (Large Altar)"
      }
    ],
    "description": "• Authenticity: Genuine Dakshinavarti Lakshmi Shankh (Large Altar) curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Chandra & Lakshmi.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-044-std",
        "sku": "ALS-CAT-044",
        "label": "Standard Verified Edition",
        "mrp": 5400,
        "price": 4250,
        "stock": 36,
        "imageKey": "shankh",
        "available": true
      }
    ],
    "specifications": {
      "type": "Dakshinavarti Shankh",
      "category": "Shankh & Sea Shells",
      "packageContents": "Dakshinavarti Lakshmi Shankh (Large Altar), Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-dakshinaverti-shankh-small-5-6-inches",
    "sku": "ALS-CAT-045",
    "name": "Dakshinavarti Shankh Small (5–6 Inches)",
    "subtitle": "Dakshinavarti Shankh · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shankh & Sea Shells",
    "subcategory": "Dakshinavarti Shankh",
    "graha": "Chandra (Moon)",
    "mrp": 2950,
    "price": 2150,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 37,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": true,
    "tags": [
      "shankh & sea shells",
      "dakshinavarti shankh",
      "dakshinavarti",
      "shankh",
      "small",
      "(5–6"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1030",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Dakshinavarti Shankh Small (5–6 Inches) curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "shankh",
    "imageUrl": "/src/assets/images/products/dakshinaverti-shankh-small-5-6-inches.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "shankh",
        "url": "/src/assets/images/products/dakshinaverti-shankh-small-5-6-inches.webp",
        "caption": "Dakshinavarti Shankh Small (5–6 Inches)"
      }
    ],
    "description": "• Authenticity: Genuine Dakshinavarti Shankh Small (5–6 Inches) curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Chandra (Moon).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-045-std",
        "sku": "ALS-CAT-045",
        "label": "Standard Verified Edition",
        "mrp": 2950,
        "price": 2150,
        "stock": 37,
        "imageKey": "shankh",
        "available": true
      }
    ],
    "specifications": {
      "type": "Dakshinavarti Shankh",
      "category": "Shankh & Sea Shells",
      "packageContents": "Dakshinavarti Shankh Small (5–6 Inches), Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-vamaverti-blowing-vishnu-shankh",
    "sku": "ALS-CAT-046",
    "name": "Vamavarti Blowing Vishnu Shankh",
    "subtitle": "Blowing Vamavarti · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shankh & Sea Shells",
    "subcategory": "Blowing Vamavarti",
    "graha": "Vishnu & Chandra",
    "mrp": 2600,
    "price": 1890,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 38,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": true,
    "isNewArrival": false,
    "tags": [
      "shankh & sea shells",
      "blowing vamavarti",
      "vamavarti",
      "blowing",
      "vishnu",
      "shankh"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1031",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Vamavarti Blowing Vishnu Shankh curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "shankh",
    "imageUrl": "/src/assets/images/products/vamaverti-blowing-vishnu-shankh.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "shankh",
        "url": "/src/assets/images/products/vamaverti-blowing-vishnu-shankh.webp",
        "caption": "Vamavarti Blowing Vishnu Shankh"
      }
    ],
    "description": "• Authenticity: Genuine Vamavarti Blowing Vishnu Shankh curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Vishnu & Chandra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-046-std",
        "sku": "ALS-CAT-046",
        "label": "Standard Verified Edition",
        "mrp": 2600,
        "price": 1890,
        "stock": 38,
        "imageKey": "shankh",
        "available": true
      }
    ],
    "specifications": {
      "type": "Blowing Vamavarti",
      "category": "Shankh & Sea Shells",
      "packageContents": "Vamavarti Blowing Vishnu Shankh, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-natural-gauri-shankh",
    "sku": "ALS-CAT-047",
    "name": "Natural Gauri Shankar Sacred Shankh",
    "subtitle": "Dakshinavarti Shankh · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shankh & Sea Shells",
    "subcategory": "Dakshinavarti Shankh",
    "graha": "Shiva & Parvati",
    "mrp": 3200,
    "price": 2390,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 39,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "shankh & sea shells",
      "dakshinavarti shankh",
      "natural",
      "gauri",
      "shankar",
      "sacred"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1032",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Natural Gauri Shankar Sacred Shankh curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "shankh",
    "imageUrl": "/src/assets/images/products/natural-gauri-shankh.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "shankh",
        "url": "/src/assets/images/products/natural-gauri-shankh.webp",
        "caption": "Natural Gauri Shankar Sacred Shankh"
      }
    ],
    "description": "• Authenticity: Genuine Natural Gauri Shankar Sacred Shankh curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shiva & Parvati.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-047-std",
        "sku": "ALS-CAT-047",
        "label": "Standard Verified Edition",
        "mrp": 3200,
        "price": 2390,
        "stock": 39,
        "imageKey": "shankh",
        "available": true
      }
    ],
    "specifications": {
      "type": "Dakshinavarti Shankh",
      "category": "Shankh & Sea Shells",
      "packageContents": "Natural Gauri Shankar Sacred Shankh, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-natural-padam-shankh",
    "sku": "ALS-CAT-048",
    "name": "Natural Padam Shankh Altar Specimen",
    "subtitle": "Dakshinavarti Shankh · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shankh & Sea Shells",
    "subcategory": "Dakshinavarti Shankh",
    "graha": "Vishnu & Lakshmi",
    "mrp": 3400,
    "price": 2590,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 40,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "shankh & sea shells",
      "dakshinavarti shankh",
      "natural",
      "padam",
      "shankh",
      "altar"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1033",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Natural Padam Shankh Altar Specimen curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "shankh",
    "imageUrl": "/src/assets/images/products/natural-padam-shankh.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "shankh",
        "url": "/src/assets/images/products/natural-padam-shankh.webp",
        "caption": "Natural Padam Shankh Altar Specimen"
      }
    ],
    "description": "• Authenticity: Genuine Natural Padam Shankh Altar Specimen curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Vishnu & Lakshmi.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-048-std",
        "sku": "ALS-CAT-048",
        "label": "Standard Verified Edition",
        "mrp": 3400,
        "price": 2590,
        "stock": 40,
        "imageKey": "shankh",
        "available": true
      }
    ],
    "specifications": {
      "type": "Dakshinavarti Shankh",
      "category": "Shankh & Sea Shells",
      "packageContents": "Natural Padam Shankh Altar Specimen, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-padam-shankh-small",
    "sku": "ALS-CAT-049",
    "name": "Padam Shankh Compact Altar Edition",
    "subtitle": "Dakshinavarti Shankh · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shankh & Sea Shells",
    "subcategory": "Dakshinavarti Shankh",
    "graha": "Lakshmi",
    "mrp": 2200,
    "price": 1650,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 41,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "shankh & sea shells",
      "dakshinavarti shankh",
      "padam",
      "shankh",
      "compact",
      "altar"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1034",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Padam Shankh Compact Altar Edition curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "shankh",
    "imageUrl": "/src/assets/images/products/padam-shankh-small.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "shankh",
        "url": "/src/assets/images/products/padam-shankh-small.webp",
        "caption": "Padam Shankh Compact Altar Edition"
      }
    ],
    "description": "• Authenticity: Genuine Padam Shankh Compact Altar Edition curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Lakshmi.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-049-std",
        "sku": "ALS-CAT-049",
        "label": "Standard Verified Edition",
        "mrp": 2200,
        "price": 1650,
        "stock": 41,
        "imageKey": "shankh",
        "available": true
      }
    ],
    "specifications": {
      "type": "Dakshinavarti Shankh",
      "category": "Shankh & Sea Shells",
      "packageContents": "Padam Shankh Compact Altar Edition, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-moti-shankh-small",
    "sku": "ALS-CAT-050",
    "name": "Pearl Moti Shankh (Small Ritual Size)",
    "subtitle": "Dakshinavarti Shankh · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shankh & Sea Shells",
    "subcategory": "Dakshinavarti Shankh",
    "graha": "Chandra (Moon)",
    "mrp": 2400,
    "price": 1790,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 42,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": true,
    "tags": [
      "shankh & sea shells",
      "dakshinavarti shankh",
      "pearl",
      "moti",
      "shankh",
      "(small"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1035",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Pearl Moti Shankh (Small Ritual Size) curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "shankh",
    "imageUrl": "/src/assets/images/products/moti-shankh-small.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "shankh",
        "url": "/src/assets/images/products/moti-shankh-small.webp",
        "caption": "Pearl Moti Shankh (Small Ritual Size)"
      }
    ],
    "description": "• Authenticity: Genuine Pearl Moti Shankh (Small Ritual Size) curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Chandra (Moon).\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-050-std",
        "sku": "ALS-CAT-050",
        "label": "Standard Verified Edition",
        "mrp": 2400,
        "price": 1790,
        "stock": 42,
        "imageKey": "shankh",
        "available": true
      }
    ],
    "specifications": {
      "type": "Dakshinavarti Shankh",
      "category": "Shankh & Sea Shells",
      "packageContents": "Pearl Moti Shankh (Small Ritual Size), Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-ganesh-shankh-small",
    "sku": "ALS-CAT-051",
    "name": "Natural Ganesh Shankh Small",
    "subtitle": "Dakshinavarti Shankh · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shankh & Sea Shells",
    "subcategory": "Dakshinavarti Shankh",
    "graha": "Ketu & Ganesha",
    "mrp": 2900,
    "price": 2190,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 25,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "shankh & sea shells",
      "dakshinavarti shankh",
      "natural",
      "ganesh",
      "shankh",
      "small"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1036",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Natural Ganesh Shankh Small curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "shankh",
    "imageUrl": "/src/assets/images/products/ganesh-shankh-small.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "shankh",
        "url": "/src/assets/images/products/ganesh-shankh-small.webp",
        "caption": "Natural Ganesh Shankh Small"
      }
    ],
    "description": "• Authenticity: Genuine Natural Ganesh Shankh Small curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Ketu & Ganesha.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-051-std",
        "sku": "ALS-CAT-051",
        "label": "Standard Verified Edition",
        "mrp": 2900,
        "price": 2190,
        "stock": 25,
        "imageKey": "shankh",
        "available": true
      }
    ],
    "specifications": {
      "type": "Dakshinavarti Shankh",
      "category": "Shankh & Sea Shells",
      "packageContents": "Natural Ganesh Shankh Small, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-brass-shankh-stand",
    "sku": "ALS-CAT-052",
    "name": "Heavy Solid Brass Shankh Altar Stand",
    "subtitle": "Kowries & Shankh Stands · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shankh & Sea Shells",
    "subcategory": "Kowries & Shankh Stands",
    "graha": "Pooja Altar",
    "mrp": 950,
    "price": 690,
    "gstPercent": 12,
    "offerValidUntil": "31 Dec 2026",
    "stock": 26,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "shankh & sea shells",
      "kowries & shankh stands",
      "heavy",
      "solid",
      "brass",
      "shankh"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1037",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Heavy Solid Brass Shankh Altar Stand curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "shankh",
    "imageUrl": "/src/assets/images/products/brass-shankh-stand.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "shankh",
        "url": "/src/assets/images/products/brass-shankh-stand.webp",
        "caption": "Heavy Solid Brass Shankh Altar Stand"
      }
    ],
    "description": "• Authenticity: Genuine Heavy Solid Brass Shankh Altar Stand curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Pooja Altar.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-052-std",
        "sku": "ALS-CAT-052",
        "label": "Standard Verified Edition",
        "mrp": 950,
        "price": 690,
        "stock": 26,
        "imageKey": "shankh",
        "available": true
      }
    ],
    "specifications": {
      "type": "Kowries & Shankh Stands",
      "category": "Shankh & Sea Shells",
      "packageContents": "Heavy Solid Brass Shankh Altar Stand, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-conch-shell-shankh-stand",
    "sku": "ALS-CAT-053",
    "name": "Handcrafted Ornamental Conch Shankh Stand",
    "subtitle": "Kowries & Shankh Stands · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shankh & Sea Shells",
    "subcategory": "Kowries & Shankh Stands",
    "graha": "Pooja Altar",
    "mrp": 1150,
    "price": 840,
    "gstPercent": 12,
    "offerValidUntil": "31 Dec 2026",
    "stock": 27,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "shankh & sea shells",
      "kowries & shankh stands",
      "handcrafted",
      "ornamental",
      "conch",
      "shankh"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1038",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Handcrafted Ornamental Conch Shankh Stand curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "shankh",
    "imageUrl": "/src/assets/images/products/conch-shell-shankh-stand.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "shankh",
        "url": "/src/assets/images/products/conch-shell-shankh-stand.webp",
        "caption": "Handcrafted Ornamental Conch Shankh Stand"
      }
    ],
    "description": "• Authenticity: Genuine Handcrafted Ornamental Conch Shankh Stand curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Pooja Altar.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-053-std",
        "sku": "ALS-CAT-053",
        "label": "Standard Verified Edition",
        "mrp": 1150,
        "price": 840,
        "stock": 27,
        "imageKey": "shankh",
        "available": true
      }
    ],
    "specifications": {
      "type": "Kowries & Shankh Stands",
      "category": "Shankh & Sea Shells",
      "packageContents": "Handcrafted Ornamental Conch Shankh Stand, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-black-raj-laxmi-kowries",
    "sku": "ALS-CAT-054",
    "name": "Black Raj Lakshmi Kowrie Set (11 Pieces)",
    "subtitle": "Kowries & Shankh Stands · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shankh & Sea Shells",
    "subcategory": "Kowries & Shankh Stands",
    "graha": "Lakshmi & Shani",
    "mrp": 750,
    "price": 490,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 28,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "shankh & sea shells",
      "kowries & shankh stands",
      "black",
      "raj",
      "lakshmi",
      "kowrie"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1039",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Black Raj Lakshmi Kowrie Set (11 Pieces) curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "shankh",
    "imageUrl": "/src/assets/images/products/black-raj-laxmi-kowries.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "shankh",
        "url": "/src/assets/images/products/black-raj-laxmi-kowries.webp",
        "caption": "Black Raj Lakshmi Kowrie Set (11 Pieces)"
      }
    ],
    "description": "• Authenticity: Genuine Black Raj Lakshmi Kowrie Set (11 Pieces) curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Lakshmi & Shani.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-054-std",
        "sku": "ALS-CAT-054",
        "label": "Standard Verified Edition",
        "mrp": 750,
        "price": 490,
        "stock": 28,
        "imageKey": "shankh",
        "available": true
      }
    ],
    "specifications": {
      "type": "Kowries & Shankh Stands",
      "category": "Shankh & Sea Shells",
      "packageContents": "Black Raj Lakshmi Kowrie Set (11 Pieces), Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-laxmi-kowri",
    "sku": "ALS-CAT-055",
    "name": "Yellow-Tinted Lakshmi Kowrie Shells (11 Pieces)",
    "subtitle": "Kowries & Shankh Stands · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shankh & Sea Shells",
    "subcategory": "Kowries & Shankh Stands",
    "graha": "Lakshmi & Guru",
    "mrp": 650,
    "price": 420,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 29,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": true,
    "tags": [
      "shankh & sea shells",
      "kowries & shankh stands",
      "yellow-tinted",
      "lakshmi",
      "kowrie",
      "shells"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1040",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Yellow-Tinted Lakshmi Kowrie Shells (11 Pieces) curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "shankh",
    "imageUrl": "/src/assets/images/products/laxmi-kowri.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "shankh",
        "url": "/src/assets/images/products/laxmi-kowri.webp",
        "caption": "Yellow-Tinted Lakshmi Kowrie Shells (11 Pieces)"
      }
    ],
    "description": "• Authenticity: Genuine Yellow-Tinted Lakshmi Kowrie Shells (11 Pieces) curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Lakshmi & Guru.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-055-std",
        "sku": "ALS-CAT-055",
        "label": "Standard Verified Edition",
        "mrp": 650,
        "price": 420,
        "stock": 29,
        "imageKey": "shankh",
        "available": true
      }
    ],
    "specifications": {
      "type": "Kowries & Shankh Stands",
      "category": "Shankh & Sea Shells",
      "packageContents": "Yellow-Tinted Lakshmi Kowrie Shells (11 Pieces), Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-white-kowri-small-size",
    "sku": "ALS-CAT-056",
    "name": "Pure White Lakshmi Kowrie Set (21 Pieces)",
    "subtitle": "Kowries & Shankh Stands · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shankh & Sea Shells",
    "subcategory": "Kowries & Shankh Stands",
    "graha": "Shukra & Chandra",
    "mrp": 590,
    "price": 380,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 30,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "shankh & sea shells",
      "kowries & shankh stands",
      "pure",
      "white",
      "lakshmi",
      "kowrie"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1041",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Pure White Lakshmi Kowrie Set (21 Pieces) curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "shankh",
    "imageUrl": "/src/assets/images/products/white-kowri-small-size.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "shankh",
        "url": "/src/assets/images/products/white-kowri-small-size.webp",
        "caption": "Pure White Lakshmi Kowrie Set (21 Pieces)"
      }
    ],
    "description": "• Authenticity: Genuine Pure White Lakshmi Kowrie Set (21 Pieces) curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shukra & Chandra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-056-std",
        "sku": "ALS-CAT-056",
        "label": "Standard Verified Edition",
        "mrp": 590,
        "price": 380,
        "stock": 30,
        "imageKey": "shankh",
        "available": true
      }
    ],
    "specifications": {
      "type": "Kowries & Shankh Stands",
      "category": "Shankh & Sea Shells",
      "packageContents": "Pure White Lakshmi Kowrie Set (21 Pieces), Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-narmadeshwer-shivling",
    "sku": "ALS-CAT-057",
    "name": "Natural Narmadeshwar Banalinga Shivling",
    "subtitle": "Narmadeshwar Shivling · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shivling",
    "subcategory": "Narmadeshwar Shivling",
    "graha": "Shiva & Chandra",
    "mrp": 2950,
    "price": 2190,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 31,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": true,
    "isNewArrival": false,
    "tags": [
      "shivling",
      "narmadeshwar shivling",
      "natural",
      "narmadeshwar",
      "banalinga",
      "shivling"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1042",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Natural Narmadeshwar Banalinga Shivling curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/narmadeshwer-shivling.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/narmadeshwer-shivling.webp",
        "caption": "Natural Narmadeshwar Banalinga Shivling"
      }
    ],
    "description": "• Authenticity: Genuine Natural Narmadeshwar Banalinga Shivling curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shiva & Chandra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-057-std",
        "sku": "ALS-CAT-057",
        "label": "Standard Verified Edition",
        "mrp": 2950,
        "price": 2190,
        "stock": 31,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Narmadeshwar Shivling",
      "category": "Shivling",
      "packageContents": "Natural Narmadeshwar Banalinga Shivling, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-parad-shivlingam",
    "sku": "ALS-CAT-058",
    "name": "Ashta-Sanskarit Parad Shivlingam",
    "subtitle": "Parad Shivling · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shivling",
    "subcategory": "Parad Shivling",
    "graha": "Shiva & Budh",
    "mrp": 3800,
    "price": 2890,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 32,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "shivling",
      "parad shivling",
      "ashta-sanskarit",
      "parad",
      "shivlingam"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1043",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Ashta-Sanskarit Parad Shivlingam curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/parad-shivlingam.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/parad-shivlingam.webp",
        "caption": "Ashta-Sanskarit Parad Shivlingam"
      }
    ],
    "description": "• Authenticity: Genuine Ashta-Sanskarit Parad Shivlingam curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shiva & Budh.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-058-std",
        "sku": "ALS-CAT-058",
        "label": "Standard Verified Edition",
        "mrp": 3800,
        "price": 2890,
        "stock": 32,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Parad Shivling",
      "category": "Shivling",
      "packageContents": "Ashta-Sanskarit Parad Shivlingam, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-brass-shivling",
    "sku": "ALS-CAT-059",
    "name": "Solid Brass Altar Shivling with Jaladhari",
    "subtitle": "Brass, Copper & Crystal · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shivling",
    "subcategory": "Brass, Copper & Crystal",
    "graha": "Surya & Shiva",
    "mrp": 2450,
    "price": 1850,
    "gstPercent": 12,
    "offerValidUntil": "31 Dec 2026",
    "stock": 33,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "shivling",
      "brass, copper & crystal",
      "solid",
      "brass",
      "altar",
      "shivling"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1044",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Solid Brass Altar Shivling with Jaladhari curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/brass-shivling.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/brass-shivling.webp",
        "caption": "Solid Brass Altar Shivling with Jaladhari"
      }
    ],
    "description": "• Authenticity: Genuine Solid Brass Altar Shivling with Jaladhari curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Surya & Shiva.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-059-std",
        "sku": "ALS-CAT-059",
        "label": "Standard Verified Edition",
        "mrp": 2450,
        "price": 1850,
        "stock": 33,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Brass, Copper & Crystal",
      "category": "Shivling",
      "packageContents": "Solid Brass Altar Shivling with Jaladhari, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-copper-shivling",
    "sku": "ALS-CAT-060",
    "name": "Pure Tamra Copper Puja Shivling",
    "subtitle": "Brass, Copper & Crystal · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shivling",
    "subcategory": "Brass, Copper & Crystal",
    "graha": "Surya & Mangal",
    "mrp": 2250,
    "price": 1690,
    "gstPercent": 12,
    "offerValidUntil": "31 Dec 2026",
    "stock": 34,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": true,
    "tags": [
      "shivling",
      "brass, copper & crystal",
      "pure",
      "tamra",
      "copper",
      "puja"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1045",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Pure Tamra Copper Puja Shivling curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/copper-shivling.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/copper-shivling.webp",
        "caption": "Pure Tamra Copper Puja Shivling"
      }
    ],
    "description": "• Authenticity: Genuine Pure Tamra Copper Puja Shivling curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Surya & Mangal.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-060-std",
        "sku": "ALS-CAT-060",
        "label": "Standard Verified Edition",
        "mrp": 2250,
        "price": 1690,
        "stock": 34,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Brass, Copper & Crystal",
      "category": "Shivling",
      "packageContents": "Pure Tamra Copper Puja Shivling, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-rose-quartz-shivling",
    "sku": "ALS-CAT-061",
    "name": "Natural Rose Quartz Crystal Shivling",
    "subtitle": "Brass, Copper & Crystal · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shivling",
    "subcategory": "Brass, Copper & Crystal",
    "graha": "Shukra & Chandra",
    "mrp": 3200,
    "price": 2490,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 35,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "shivling",
      "brass, copper & crystal",
      "natural",
      "rose",
      "quartz",
      "crystal"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1046",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Natural Rose Quartz Crystal Shivling curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/rose-quartz-shivling.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/rose-quartz-shivling.webp",
        "caption": "Natural Rose Quartz Crystal Shivling"
      }
    ],
    "description": "• Authenticity: Genuine Natural Rose Quartz Crystal Shivling curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shukra & Chandra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-061-std",
        "sku": "ALS-CAT-061",
        "label": "Standard Verified Edition",
        "mrp": 3200,
        "price": 2490,
        "stock": 35,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Brass, Copper & Crystal",
      "category": "Shivling",
      "packageContents": "Natural Rose Quartz Crystal Shivling, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-laxmi-narayan-shaligram-small-size",
    "sku": "ALS-CAT-062",
    "name": "Laxmi Narayan Gandaki Shaligram Shila",
    "subtitle": "Laxmi Narayan & Vishnu · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shaligram",
    "subcategory": "Laxmi Narayan & Vishnu",
    "graha": "Vishnu & Guru",
    "mrp": 4800,
    "price": 3690,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 36,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": true,
    "isNewArrival": false,
    "tags": [
      "shaligram",
      "laxmi narayan & vishnu",
      "laxmi",
      "narayan",
      "gandaki",
      "shaligram"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1047",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Laxmi Narayan Gandaki Shaligram Shila curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/laxmi-narayan-shaligram-small-size.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/laxmi-narayan-shaligram-small-size.webp",
        "caption": "Laxmi Narayan Gandaki Shaligram Shila"
      }
    ],
    "description": "• Authenticity: Genuine Laxmi Narayan Gandaki Shaligram Shila curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Vishnu & Guru.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-062-std",
        "sku": "ALS-CAT-062",
        "label": "Standard Verified Edition",
        "mrp": 4800,
        "price": 3690,
        "stock": 36,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Laxmi Narayan & Vishnu",
      "category": "Shaligram",
      "packageContents": "Laxmi Narayan Gandaki Shaligram Shila, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-laddu-gopal-shaligram-ji-small-size-2-3-inch",
    "sku": "ALS-CAT-063",
    "name": "Laddu Gopal Shaligram Ji (2–3 Inches)",
    "subtitle": "Laddu Gopal & Harihar · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shaligram",
    "subcategory": "Laddu Gopal & Harihar",
    "graha": "Vishnu & Chandra",
    "mrp": 4200,
    "price": 3190,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 37,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "shaligram",
      "laddu gopal & harihar",
      "laddu",
      "gopal",
      "shaligram",
      "ji"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1048",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Laddu Gopal Shaligram Ji (2–3 Inches) curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/laddu-gopal-shaligram-ji-small-size-2-3-inch.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/laddu-gopal-shaligram-ji-small-size-2-3-inch.webp",
        "caption": "Laddu Gopal Shaligram Ji (2–3 Inches)"
      }
    ],
    "description": "• Authenticity: Genuine Laddu Gopal Shaligram Ji (2–3 Inches) curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Vishnu & Chandra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-063-std",
        "sku": "ALS-CAT-063",
        "label": "Standard Verified Edition",
        "mrp": 4200,
        "price": 3190,
        "stock": 37,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Laddu Gopal & Harihar",
      "category": "Shaligram",
      "packageContents": "Laddu Gopal Shaligram Ji (2–3 Inches), Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-harihar-shaligram-small-2-3-inches",
    "sku": "ALS-CAT-064",
    "name": "Harihar Shaligram Shila (2–3 Inches)",
    "subtitle": "Laddu Gopal & Harihar · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shaligram",
    "subcategory": "Laddu Gopal & Harihar",
    "graha": "Vishnu & Shiva",
    "mrp": 4500,
    "price": 3450,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 38,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "shaligram",
      "laddu gopal & harihar",
      "harihar",
      "shaligram",
      "shila",
      "(2–3"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1049",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Harihar Shaligram Shila (2–3 Inches) curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/harihar-shaligram-small-2-3-inches.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/harihar-shaligram-small-2-3-inches.webp",
        "caption": "Harihar Shaligram Shila (2–3 Inches)"
      }
    ],
    "description": "• Authenticity: Genuine Harihar Shaligram Shila (2–3 Inches) curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Vishnu & Shiva.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-064-std",
        "sku": "ALS-CAT-064",
        "label": "Standard Verified Edition",
        "mrp": 4500,
        "price": 3450,
        "stock": 38,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Laddu Gopal & Harihar",
      "category": "Shaligram",
      "packageContents": "Harihar Shaligram Shila (2–3 Inches), Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-sudershan-shaligramsmall-2-3-inch",
    "sku": "ALS-CAT-065",
    "name": "Sudarshan Chakra Shaligram Small (2–3 Inch)",
    "subtitle": "Sudarshan Shaligram · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shaligram",
    "subcategory": "Sudarshan Shaligram",
    "graha": "Vishnu & Guru",
    "mrp": 3900,
    "price": 2990,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 39,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": true,
    "tags": [
      "shaligram",
      "sudarshan shaligram",
      "sudarshan",
      "chakra",
      "shaligram",
      "small"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1050",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Sudarshan Chakra Shaligram Small (2–3 Inch) curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/sudershan-shaligramsmall-2-3-inch.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/sudershan-shaligramsmall-2-3-inch.webp",
        "caption": "Sudarshan Chakra Shaligram Small (2–3 Inch)"
      }
    ],
    "description": "• Authenticity: Genuine Sudarshan Chakra Shaligram Small (2–3 Inch) curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Vishnu & Guru.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-065-std",
        "sku": "ALS-CAT-065",
        "label": "Standard Verified Edition",
        "mrp": 3900,
        "price": 2990,
        "stock": 39,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Sudarshan Shaligram",
      "category": "Shaligram",
      "packageContents": "Sudarshan Chakra Shaligram Small (2–3 Inch), Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-vishnu-avtar-shaligram-small-2-3-inches",
    "sku": "ALS-CAT-066",
    "name": "Vishnu Avatar Shaligram Shila (2–3 Inches)",
    "subtitle": "Laxmi Narayan & Vishnu · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Shaligram",
    "subcategory": "Laxmi Narayan & Vishnu",
    "graha": "Vishnu",
    "mrp": 4600,
    "price": 3550,
    "gstPercent": 3,
    "offerValidUntil": "31 Dec 2026",
    "stock": 40,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "shaligram",
      "laxmi narayan & vishnu",
      "vishnu",
      "avatar",
      "shaligram",
      "shila"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Origin Verified",
    "certNumber": "ALS-1051",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Vishnu Avatar Shaligram Shila (2–3 Inches) curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "rudraksha",
    "imageUrl": "/src/assets/images/products/vishnu-avtar-shaligram-small-2-3-inches.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "rudraksha",
        "url": "/src/assets/images/products/vishnu-avtar-shaligram-small-2-3-inches.webp",
        "caption": "Vishnu Avatar Shaligram Shila (2–3 Inches)"
      }
    ],
    "description": "• Authenticity: Genuine Vishnu Avatar Shaligram Shila (2–3 Inches) curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Vishnu.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-066-std",
        "sku": "ALS-CAT-066",
        "label": "Standard Verified Edition",
        "mrp": 4600,
        "price": 3550,
        "stock": 40,
        "imageKey": "rudraksha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Laxmi Narayan & Vishnu",
      "category": "Shaligram",
      "packageContents": "Vishnu Avatar Shaligram Shila (2–3 Inches), Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-amber-devotional-spray",
    "sku": "ALS-CAT-067",
    "name": "AMMOGH™ Sacred Amber Devotional Spray",
    "subtitle": "Flora & Oud Hydrosols · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Flora & Oud Hydrosols",
    "graha": "Surya & Guru",
    "mrp": 850,
    "price": 599,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 41,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "flora & oud hydrosols",
      "ammogh™",
      "sacred",
      "amber",
      "devotional"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1052",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Sacred Amber Devotional Spray curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/amber-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/amber-devotional-spray.webp",
        "caption": "AMMOGH™ Sacred Amber Devotional Spray"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Sacred Amber Devotional Spray curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Surya & Guru.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-067-std",
        "sku": "ALS-CAT-067",
        "label": "Standard Verified Edition",
        "mrp": 850,
        "price": 599,
        "stock": 41,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Flora & Oud Hydrosols",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Sacred Amber Devotional Spray, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-ayodhya-devotional-spray",
    "sku": "ALS-CAT-068",
    "name": "AMMOGH™ Ayodhya Dham Devotional Spray",
    "subtitle": "Temple & Dham Mists · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Temple & Dham Mists",
    "graha": "Surya & Vishnu",
    "mrp": 890,
    "price": 649,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 42,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": true,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "temple & dham mists",
      "ammogh™",
      "ayodhya",
      "dham",
      "devotional"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1053",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Ayodhya Dham Devotional Spray curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/ayodhya-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/ayodhya-devotional-spray.webp",
        "caption": "AMMOGH™ Ayodhya Dham Devotional Spray"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Ayodhya Dham Devotional Spray curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Surya & Vishnu.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-068-std",
        "sku": "ALS-CAT-068",
        "label": "Standard Verified Edition",
        "mrp": 890,
        "price": 649,
        "stock": 42,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Temple & Dham Mists",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Ayodhya Dham Devotional Spray, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-bakhoor-devotional-sprey",
    "sku": "ALS-CAT-069",
    "name": "AMMOGH™ Royal Bakhoor Devotional Spray",
    "subtitle": "Flora & Oud Hydrosols · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Flora & Oud Hydrosols",
    "graha": "Shukra",
    "mrp": 950,
    "price": 699,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 25,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "flora & oud hydrosols",
      "ammogh™",
      "royal",
      "bakhoor",
      "devotional"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1054",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Royal Bakhoor Devotional Spray curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/bakhoor-devotional-sprey.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/bakhoor-devotional-sprey.webp",
        "caption": "AMMOGH™ Royal Bakhoor Devotional Spray"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Royal Bakhoor Devotional Spray curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shukra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-069-std",
        "sku": "ALS-CAT-069",
        "label": "Standard Verified Edition",
        "mrp": 950,
        "price": 699,
        "stock": 25,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Flora & Oud Hydrosols",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Royal Bakhoor Devotional Spray, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-banaras-devotional-spray",
    "sku": "ALS-CAT-070",
    "name": "AMMOGH™ Kashi Banaras Devotional Spray",
    "subtitle": "Temple & Dham Mists · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Temple & Dham Mists",
    "graha": "Shiva & Chandra",
    "mrp": 890,
    "price": 649,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 26,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": true,
    "isNewArrival": true,
    "tags": [
      "sacred devotional mist",
      "temple & dham mists",
      "ammogh™",
      "kashi",
      "banaras",
      "devotional"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1055",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Kashi Banaras Devotional Spray curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/banaras-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/banaras-devotional-spray.webp",
        "caption": "AMMOGH™ Kashi Banaras Devotional Spray"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Kashi Banaras Devotional Spray curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shiva & Chandra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-070-std",
        "sku": "ALS-CAT-070",
        "label": "Standard Verified Edition",
        "mrp": 890,
        "price": 649,
        "stock": 26,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Temple & Dham Mists",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Kashi Banaras Devotional Spray, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-black-oud-devotional-sprey",
    "sku": "ALS-CAT-071",
    "name": "AMMOGH™ Black Oud Sanctuary Mist",
    "subtitle": "Flora & Oud Hydrosols · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Flora & Oud Hydrosols",
    "graha": "Shani & Rahu",
    "mrp": 1050,
    "price": 790,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 27,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "flora & oud hydrosols",
      "ammogh™",
      "black",
      "oud",
      "sanctuary"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1056",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Black Oud Sanctuary Mist curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/black-oud-devotional-sprey.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/black-oud-devotional-sprey.webp",
        "caption": "AMMOGH™ Black Oud Sanctuary Mist"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Black Oud Sanctuary Mist curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shani & Rahu.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-071-std",
        "sku": "ALS-CAT-071",
        "label": "Standard Verified Edition",
        "mrp": 1050,
        "price": 790,
        "stock": 27,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Flora & Oud Hydrosols",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Black Oud Sanctuary Mist, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-chameli-devotional-spray",
    "sku": "ALS-CAT-072",
    "name": "AMMOGH™ Pure Chameli Devotional Spray",
    "subtitle": "Flora & Oud Hydrosols · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Flora & Oud Hydrosols",
    "graha": "Shukra & Chandra",
    "mrp": 790,
    "price": 549,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 28,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "flora & oud hydrosols",
      "ammogh™",
      "pure",
      "chameli",
      "devotional"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1057",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Pure Chameli Devotional Spray curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/chameli-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/chameli-devotional-spray.webp",
        "caption": "AMMOGH™ Pure Chameli Devotional Spray"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Pure Chameli Devotional Spray curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shukra & Chandra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-072-std",
        "sku": "ALS-CAT-072",
        "label": "Standard Verified Edition",
        "mrp": 790,
        "price": 549,
        "stock": 28,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Flora & Oud Hydrosols",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Pure Chameli Devotional Spray, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-champa-devotional-sprey",
    "sku": "ALS-CAT-073",
    "name": "AMMOGH™ Swarna Champa Devotional Spray",
    "subtitle": "Flora & Oud Hydrosols · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Flora & Oud Hydrosols",
    "graha": "Guru & Shukra",
    "mrp": 790,
    "price": 549,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 29,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "flora & oud hydrosols",
      "ammogh™",
      "swarna",
      "champa",
      "devotional"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1058",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Swarna Champa Devotional Spray curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/champa-devotional-sprey.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/champa-devotional-sprey.webp",
        "caption": "AMMOGH™ Swarna Champa Devotional Spray"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Swarna Champa Devotional Spray curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Guru & Shukra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-073-std",
        "sku": "ALS-CAT-073",
        "label": "Standard Verified Edition",
        "mrp": 790,
        "price": 549,
        "stock": 29,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Flora & Oud Hydrosols",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Swarna Champa Devotional Spray, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-chandan-devotional-spray",
    "sku": "ALS-CAT-074",
    "name": "AMMOGH™ Pure Mysore Chandan Spray",
    "subtitle": "Chandan & Herbal Sprays · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Chandan & Herbal Sprays",
    "graha": "Budh & Chandra",
    "mrp": 850,
    "price": 599,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 30,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "chandan & herbal sprays",
      "ammogh™",
      "pure",
      "mysore",
      "chandan"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1059",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Pure Mysore Chandan Spray curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/chandan-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/chandan-devotional-spray.webp",
        "caption": "AMMOGH™ Pure Mysore Chandan Spray"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Pure Mysore Chandan Spray curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Budh & Chandra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-074-std",
        "sku": "ALS-CAT-074",
        "label": "Standard Verified Edition",
        "mrp": 850,
        "price": 599,
        "stock": 30,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Chandan & Herbal Sprays",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Pure Mysore Chandan Spray, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-dwarka-dham-devotional-spray",
    "sku": "ALS-CAT-075",
    "name": "AMMOGH™ Dwarka Dham Devotional Spray",
    "subtitle": "Temple & Dham Mists · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Temple & Dham Mists",
    "graha": "Vishnu & Chandra",
    "mrp": 890,
    "price": 649,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 31,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": true,
    "tags": [
      "sacred devotional mist",
      "temple & dham mists",
      "ammogh™",
      "dwarka",
      "dham",
      "devotional"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1060",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Dwarka Dham Devotional Spray curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/dwarka-dham-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/dwarka-dham-devotional-spray.webp",
        "caption": "AMMOGH™ Dwarka Dham Devotional Spray"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Dwarka Dham Devotional Spray curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Vishnu & Chandra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-075-std",
        "sku": "ALS-CAT-075",
        "label": "Standard Verified Edition",
        "mrp": 890,
        "price": 649,
        "stock": 31,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Temple & Dham Mists",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Dwarka Dham Devotional Spray, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-hawan-devotional-mist",
    "sku": "ALS-CAT-076",
    "name": "AMMOGH™ Vedic Hawan Atmosphere Mist",
    "subtitle": "Chandan & Herbal Sprays · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Chandan & Herbal Sprays",
    "graha": "Agni & Surya",
    "mrp": 850,
    "price": 599,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 32,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "chandan & herbal sprays",
      "ammogh™",
      "vedic",
      "hawan",
      "atmosphere"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1061",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Vedic Hawan Atmosphere Mist curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/hawan-devotional-mist.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/hawan-devotional-mist.webp",
        "caption": "AMMOGH™ Vedic Hawan Atmosphere Mist"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Vedic Hawan Atmosphere Mist curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Agni & Surya.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-076-std",
        "sku": "ALS-CAT-076",
        "label": "Standard Verified Edition",
        "mrp": 850,
        "price": 599,
        "stock": 32,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Chandan & Herbal Sprays",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Vedic Hawan Atmosphere Mist, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-kapoor-devotional-spray",
    "sku": "ALS-CAT-077",
    "name": "AMMOGH™ Bhimseni Kapoor Aarti Mist",
    "subtitle": "Chandan & Herbal Sprays · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Chandan & Herbal Sprays",
    "graha": "Chandra",
    "mrp": 790,
    "price": 549,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 33,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "chandan & herbal sprays",
      "ammogh™",
      "bhimseni",
      "kapoor",
      "aarti"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1062",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Bhimseni Kapoor Aarti Mist curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/kapoor-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/kapoor-devotional-spray.webp",
        "caption": "AMMOGH™ Bhimseni Kapoor Aarti Mist"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Bhimseni Kapoor Aarti Mist curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Chandra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-077-std",
        "sku": "ALS-CAT-077",
        "label": "Standard Verified Edition",
        "mrp": 790,
        "price": 549,
        "stock": 33,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Chandan & Herbal Sprays",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Bhimseni Kapoor Aarti Mist, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-kasturi-devotional-sprey",
    "sku": "ALS-CAT-078",
    "name": "AMMOGH™ Herbal Kasturi Devotional Spray",
    "subtitle": "Chandan & Herbal Sprays · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Chandan & Herbal Sprays",
    "graha": "Guru & Shukra",
    "mrp": 990,
    "price": 720,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 34,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "chandan & herbal sprays",
      "ammogh™",
      "herbal",
      "kasturi",
      "devotional"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1063",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Herbal Kasturi Devotional Spray curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/kasturi-devotional-sprey.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/kasturi-devotional-sprey.webp",
        "caption": "AMMOGH™ Herbal Kasturi Devotional Spray"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Herbal Kasturi Devotional Spray curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Guru & Shukra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-078-std",
        "sku": "ALS-CAT-078",
        "label": "Standard Verified Edition",
        "mrp": 990,
        "price": 720,
        "stock": 34,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Chandan & Herbal Sprays",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Herbal Kasturi Devotional Spray, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-kesar-devotional-spray",
    "sku": "ALS-CAT-079",
    "name": "AMMOGH™ Kashmiri Kesar Tilak Spray",
    "subtitle": "Chandan & Herbal Sprays · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Chandan & Herbal Sprays",
    "graha": "Guru & Surya",
    "mrp": 950,
    "price": 699,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 35,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "chandan & herbal sprays",
      "ammogh™",
      "kashmiri",
      "kesar",
      "tilak"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1064",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Kashmiri Kesar Tilak Spray curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/kesar-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/kesar-devotional-spray.webp",
        "caption": "AMMOGH™ Kashmiri Kesar Tilak Spray"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Kashmiri Kesar Tilak Spray curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Guru & Surya.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-079-std",
        "sku": "ALS-CAT-079",
        "label": "Standard Verified Edition",
        "mrp": 950,
        "price": 699,
        "stock": 35,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Chandan & Herbal Sprays",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Kashmiri Kesar Tilak Spray, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-kewda-devotional-spray",
    "sku": "ALS-CAT-080",
    "name": "AMMOGH™ Pure Kewda Devotional Spray",
    "subtitle": "Flora & Oud Hydrosols · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Flora & Oud Hydrosols",
    "graha": "Chandra",
    "mrp": 790,
    "price": 549,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 36,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": true,
    "tags": [
      "sacred devotional mist",
      "flora & oud hydrosols",
      "ammogh™",
      "pure",
      "kewda",
      "devotional"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1065",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Pure Kewda Devotional Spray curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/kewda-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/kewda-devotional-spray.webp",
        "caption": "AMMOGH™ Pure Kewda Devotional Spray"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Pure Kewda Devotional Spray curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Chandra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-080-std",
        "sku": "ALS-CAT-080",
        "label": "Standard Verified Edition",
        "mrp": 790,
        "price": 549,
        "stock": 36,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Flora & Oud Hydrosols",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Pure Kewda Devotional Spray, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-lotus-devotional-spray",
    "sku": "ALS-CAT-081",
    "name": "AMMOGH™ Kamal Sacred Lotus Spray",
    "subtitle": "Flora & Oud Hydrosols · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Flora & Oud Hydrosols",
    "graha": "Shukra & Lakshmi",
    "mrp": 850,
    "price": 599,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 37,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "flora & oud hydrosols",
      "ammogh™",
      "kamal",
      "sacred",
      "lotus"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1066",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Kamal Sacred Lotus Spray curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/lotus-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/lotus-devotional-spray.webp",
        "caption": "AMMOGH™ Kamal Sacred Lotus Spray"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Kamal Sacred Lotus Spray curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shukra & Lakshmi.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-081-std",
        "sku": "ALS-CAT-081",
        "label": "Standard Verified Edition",
        "mrp": 850,
        "price": 599,
        "stock": 37,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Flora & Oud Hydrosols",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Kamal Sacred Lotus Spray, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-madhu-kamini-devotional-spray",
    "sku": "ALS-CAT-082",
    "name": "AMMOGH™ Madhu Kamini Evening Mist",
    "subtitle": "Flora & Oud Hydrosols · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Flora & Oud Hydrosols",
    "graha": "Shukra",
    "mrp": 790,
    "price": 549,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 38,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "flora & oud hydrosols",
      "ammogh™",
      "madhu",
      "kamini",
      "evening"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1067",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Madhu Kamini Evening Mist curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/madhu-kamini-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/madhu-kamini-devotional-spray.webp",
        "caption": "AMMOGH™ Madhu Kamini Evening Mist"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Madhu Kamini Evening Mist curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shukra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-082-std",
        "sku": "ALS-CAT-082",
        "label": "Standard Verified Edition",
        "mrp": 790,
        "price": 549,
        "stock": 38,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Flora & Oud Hydrosols",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Madhu Kamini Evening Mist, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-patchouli-devotional-spray",
    "sku": "ALS-CAT-083",
    "name": "AMMOGH™ Pure Patchouli Meditation Mist",
    "subtitle": "Chandan & Herbal Sprays · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Chandan & Herbal Sprays",
    "graha": "Budh",
    "mrp": 890,
    "price": 649,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 39,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "chandan & herbal sprays",
      "ammogh™",
      "pure",
      "patchouli",
      "meditation"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1068",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Pure Patchouli Meditation Mist curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/patchouli-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/patchouli-devotional-spray.webp",
        "caption": "AMMOGH™ Pure Patchouli Meditation Mist"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Pure Patchouli Meditation Mist curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Budh.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-083-std",
        "sku": "ALS-CAT-083",
        "label": "Standard Verified Edition",
        "mrp": 890,
        "price": 649,
        "stock": 39,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Chandan & Herbal Sprays",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Pure Patchouli Meditation Mist, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-ram-darbar-devotional-spray",
    "sku": "ALS-CAT-084",
    "name": "AMMOGH™ Ram Darbar Sanctuary Spray",
    "subtitle": "Temple & Dham Mists · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Temple & Dham Mists",
    "graha": "Surya & Guru",
    "mrp": 890,
    "price": 649,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 40,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "temple & dham mists",
      "ammogh™",
      "ram",
      "darbar",
      "sanctuary"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1069",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Ram Darbar Sanctuary Spray curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/ram-darbar-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/ram-darbar-devotional-spray.webp",
        "caption": "AMMOGH™ Ram Darbar Sanctuary Spray"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Ram Darbar Sanctuary Spray curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Surya & Guru.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-084-std",
        "sku": "ALS-CAT-084",
        "label": "Standard Verified Edition",
        "mrp": 890,
        "price": 649,
        "stock": 40,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Temple & Dham Mists",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Ram Darbar Sanctuary Spray, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-rose-devotional-spray",
    "sku": "ALS-CAT-085",
    "name": "AMMOGH™ Kannauj Rose Gulaab Spray",
    "subtitle": "Flora & Oud Hydrosols · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Flora & Oud Hydrosols",
    "graha": "Shukra & Chandra",
    "mrp": 790,
    "price": 549,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 41,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": true,
    "tags": [
      "sacred devotional mist",
      "flora & oud hydrosols",
      "ammogh™",
      "kannauj",
      "rose",
      "gulaab"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1070",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Kannauj Rose Gulaab Spray curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/rose-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/rose-devotional-spray.webp",
        "caption": "AMMOGH™ Kannauj Rose Gulaab Spray"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Kannauj Rose Gulaab Spray curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shukra & Chandra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-085-std",
        "sku": "ALS-CAT-085",
        "label": "Standard Verified Edition",
        "mrp": 790,
        "price": 549,
        "stock": 41,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Flora & Oud Hydrosols",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Kannauj Rose Gulaab Spray, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-shyam-darbar-devotional-spray",
    "sku": "ALS-CAT-086",
    "name": "AMMOGH™ Shyam Darbar Khatu Spray",
    "subtitle": "Temple & Dham Mists · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Temple & Dham Mists",
    "graha": "Shani & Vishnu",
    "mrp": 890,
    "price": 649,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 42,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "temple & dham mists",
      "ammogh™",
      "shyam",
      "darbar",
      "khatu"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1071",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Shyam Darbar Khatu Spray curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/shyam-darbar-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/shyam-darbar-devotional-spray.webp",
        "caption": "AMMOGH™ Shyam Darbar Khatu Spray"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Shyam Darbar Khatu Spray curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shani & Vishnu.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-086-std",
        "sku": "ALS-CAT-086",
        "label": "Standard Verified Edition",
        "mrp": 890,
        "price": 649,
        "stock": 42,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Temple & Dham Mists",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Shyam Darbar Khatu Spray, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-tulsi-devotional-spray",
    "sku": "ALS-CAT-087",
    "name": "AMMOGH™ Vrindavan Tulsi Aura Mist",
    "subtitle": "Chandan & Herbal Sprays · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Chandan & Herbal Sprays",
    "graha": "Budh & Vishnu",
    "mrp": 790,
    "price": 549,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 25,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "chandan & herbal sprays",
      "ammogh™",
      "vrindavan",
      "tulsi",
      "aura"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1072",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Vrindavan Tulsi Aura Mist curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/tulsi-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/tulsi-devotional-spray.webp",
        "caption": "AMMOGH™ Vrindavan Tulsi Aura Mist"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Vrindavan Tulsi Aura Mist curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Budh & Vishnu.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-087-std",
        "sku": "ALS-CAT-087",
        "label": "Standard Verified Edition",
        "mrp": 790,
        "price": 549,
        "stock": 25,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Chandan & Herbal Sprays",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Vrindavan Tulsi Aura Mist, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-vrindavan-devotional-spray",
    "sku": "ALS-CAT-088",
    "name": "AMMOGH™ Vrindavan Dham Devotional Spray",
    "subtitle": "Temple & Dham Mists · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Sacred Devotional Mist",
    "subcategory": "Temple & Dham Mists",
    "graha": "Budh & Shukra",
    "mrp": 890,
    "price": 649,
    "gstPercent": 18,
    "offerValidUntil": "31 Dec 2026",
    "stock": 26,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": true,
    "isNewArrival": false,
    "tags": [
      "sacred devotional mist",
      "temple & dham mists",
      "ammogh™",
      "vrindavan",
      "dham",
      "devotional"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1073",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic AMMOGH™ Vrindavan Dham Devotional Spray curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "heroNavagraha",
    "imageUrl": "/src/assets/images/products/vrindavan-devotional-spray.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "heroNavagraha",
        "url": "/src/assets/images/products/vrindavan-devotional-spray.webp",
        "caption": "AMMOGH™ Vrindavan Dham Devotional Spray"
      }
    ],
    "description": "• Authenticity: Genuine AMMOGH™ Vrindavan Dham Devotional Spray curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Budh & Shukra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-088-std",
        "sku": "ALS-CAT-088",
        "label": "Standard Verified Edition",
        "mrp": 890,
        "price": 649,
        "stock": 26,
        "imageKey": "heroNavagraha",
        "available": true
      }
    ],
    "specifications": {
      "type": "Temple & Dham Mists",
      "category": "Sacred Devotional Mist",
      "packageContents": "AMMOGH™ Vrindavan Dham Devotional Spray, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-badrinath-dhoop-sticks",
    "sku": "ALS-CAT-089",
    "name": "Badrinath Bambooless Dhoop Sticks",
    "subtitle": "Jyotirlinga Dhoop Sticks · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Pooja Essentials",
    "subcategory": "Jyotirlinga Dhoop Sticks",
    "graha": "Vishnu & Guru",
    "mrp": 350,
    "price": 249,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 27,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": true,
    "isNewArrival": false,
    "tags": [
      "pooja essentials",
      "jyotirlinga dhoop sticks",
      "badrinath",
      "bambooless",
      "dhoop",
      "sticks"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1074",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Badrinath Bambooless Dhoop Sticks curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/badrinath-dhoop-sticks.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/badrinath-dhoop-sticks.webp",
        "caption": "Badrinath Bambooless Dhoop Sticks"
      }
    ],
    "description": "• Authenticity: Genuine Badrinath Bambooless Dhoop Sticks curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Vishnu & Guru.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-089-std",
        "sku": "ALS-CAT-089",
        "label": "Standard Verified Edition",
        "mrp": 350,
        "price": 249,
        "stock": 27,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Jyotirlinga Dhoop Sticks",
      "category": "Pooja Essentials",
      "packageContents": "Badrinath Bambooless Dhoop Sticks, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-bhimashankar-dhoop-stics",
    "sku": "ALS-CAT-090",
    "name": "Bhimashankar Jyotirlinga Dhoop Sticks",
    "subtitle": "Jyotirlinga Dhoop Sticks · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Pooja Essentials",
    "subcategory": "Jyotirlinga Dhoop Sticks",
    "graha": "Shiva",
    "mrp": 350,
    "price": 249,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 28,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": true,
    "tags": [
      "pooja essentials",
      "jyotirlinga dhoop sticks",
      "bhimashankar",
      "jyotirlinga",
      "dhoop",
      "sticks"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1075",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Bhimashankar Jyotirlinga Dhoop Sticks curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/bhimashankar-dhoop-stics.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/bhimashankar-dhoop-stics.webp",
        "caption": "Bhimashankar Jyotirlinga Dhoop Sticks"
      }
    ],
    "description": "• Authenticity: Genuine Bhimashankar Jyotirlinga Dhoop Sticks curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shiva.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-090-std",
        "sku": "ALS-CAT-090",
        "label": "Standard Verified Edition",
        "mrp": 350,
        "price": 249,
        "stock": 28,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Jyotirlinga Dhoop Sticks",
      "category": "Pooja Essentials",
      "packageContents": "Bhimashankar Jyotirlinga Dhoop Sticks, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-ghrishneshwer-dhoop-stics",
    "sku": "ALS-CAT-091",
    "name": "Grishneshwar Jyotirlinga Dhoop Sticks",
    "subtitle": "Jyotirlinga Dhoop Sticks · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Pooja Essentials",
    "subcategory": "Jyotirlinga Dhoop Sticks",
    "graha": "Shiva",
    "mrp": 350,
    "price": 249,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 29,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "pooja essentials",
      "jyotirlinga dhoop sticks",
      "grishneshwar",
      "jyotirlinga",
      "dhoop",
      "sticks"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1076",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Grishneshwar Jyotirlinga Dhoop Sticks curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/ghrishneshwer-dhoop-stics.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/ghrishneshwer-dhoop-stics.webp",
        "caption": "Grishneshwar Jyotirlinga Dhoop Sticks"
      }
    ],
    "description": "• Authenticity: Genuine Grishneshwar Jyotirlinga Dhoop Sticks curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shiva.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-091-std",
        "sku": "ALS-CAT-091",
        "label": "Standard Verified Edition",
        "mrp": 350,
        "price": 249,
        "stock": 29,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Jyotirlinga Dhoop Sticks",
      "category": "Pooja Essentials",
      "packageContents": "Grishneshwar Jyotirlinga Dhoop Sticks, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-kaahi-vishvanath-premium-dhoop-sticks",
    "sku": "ALS-CAT-092",
    "name": "Kashi Vishwanath Premium Dhoop Sticks",
    "subtitle": "Jyotirlinga Dhoop Sticks · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Pooja Essentials",
    "subcategory": "Jyotirlinga Dhoop Sticks",
    "graha": "Shiva & Surya",
    "mrp": 390,
    "price": 279,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 30,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "pooja essentials",
      "jyotirlinga dhoop sticks",
      "kashi",
      "vishwanath",
      "premium",
      "dhoop"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1077",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Kashi Vishwanath Premium Dhoop Sticks curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/kaahi-vishvanath-premium-dhoop-sticks.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/kaahi-vishvanath-premium-dhoop-sticks.webp",
        "caption": "Kashi Vishwanath Premium Dhoop Sticks"
      }
    ],
    "description": "• Authenticity: Genuine Kashi Vishwanath Premium Dhoop Sticks curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shiva & Surya.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-092-std",
        "sku": "ALS-CAT-092",
        "label": "Standard Verified Edition",
        "mrp": 390,
        "price": 279,
        "stock": 30,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Jyotirlinga Dhoop Sticks",
      "category": "Pooja Essentials",
      "packageContents": "Kashi Vishwanath Premium Dhoop Sticks, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-kedarnath-dhoop-sticks",
    "sku": "ALS-CAT-093",
    "name": "Kedarnath Himalayan Herb Dhoop Sticks",
    "subtitle": "Jyotirlinga Dhoop Sticks · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Pooja Essentials",
    "subcategory": "Jyotirlinga Dhoop Sticks",
    "graha": "Shiva",
    "mrp": 390,
    "price": 279,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 31,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "pooja essentials",
      "jyotirlinga dhoop sticks",
      "kedarnath",
      "himalayan",
      "herb",
      "dhoop"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1078",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Kedarnath Himalayan Herb Dhoop Sticks curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/kedarnath-dhoop-sticks.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/kedarnath-dhoop-sticks.webp",
        "caption": "Kedarnath Himalayan Herb Dhoop Sticks"
      }
    ],
    "description": "• Authenticity: Genuine Kedarnath Himalayan Herb Dhoop Sticks curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shiva.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-093-std",
        "sku": "ALS-CAT-093",
        "label": "Standard Verified Edition",
        "mrp": 390,
        "price": 279,
        "stock": 31,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Jyotirlinga Dhoop Sticks",
      "category": "Pooja Essentials",
      "packageContents": "Kedarnath Himalayan Herb Dhoop Sticks, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-mahakaaleshwer-dhoop-sticks",
    "sku": "ALS-CAT-094",
    "name": "Mahakaleshwar Ujjain Bhasma Dhoop Sticks",
    "subtitle": "Jyotirlinga Dhoop Sticks · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Pooja Essentials",
    "subcategory": "Jyotirlinga Dhoop Sticks",
    "graha": "Shiva & Mangal",
    "mrp": 390,
    "price": 279,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 32,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "pooja essentials",
      "jyotirlinga dhoop sticks",
      "mahakaleshwar",
      "ujjain",
      "bhasma",
      "dhoop"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1079",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Mahakaleshwar Ujjain Bhasma Dhoop Sticks curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/mahakaaleshwer-dhoop-sticks.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/mahakaaleshwer-dhoop-sticks.webp",
        "caption": "Mahakaleshwar Ujjain Bhasma Dhoop Sticks"
      }
    ],
    "description": "• Authenticity: Genuine Mahakaleshwar Ujjain Bhasma Dhoop Sticks curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shiva & Mangal.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-094-std",
        "sku": "ALS-CAT-094",
        "label": "Standard Verified Edition",
        "mrp": 390,
        "price": 279,
        "stock": 32,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Jyotirlinga Dhoop Sticks",
      "category": "Pooja Essentials",
      "packageContents": "Mahakaleshwar Ujjain Bhasma Dhoop Sticks, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-mallikarjuna-dhoop-stics",
    "sku": "ALS-CAT-095",
    "name": "Mallikarjuna Jyotirlinga Dhoop Sticks",
    "subtitle": "Jyotirlinga Dhoop Sticks · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Pooja Essentials",
    "subcategory": "Jyotirlinga Dhoop Sticks",
    "graha": "Shiva",
    "mrp": 350,
    "price": 249,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 33,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": true,
    "tags": [
      "pooja essentials",
      "jyotirlinga dhoop sticks",
      "mallikarjuna",
      "jyotirlinga",
      "dhoop",
      "sticks"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1080",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Mallikarjuna Jyotirlinga Dhoop Sticks curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/mallikarjuna-dhoop-stics.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/mallikarjuna-dhoop-stics.webp",
        "caption": "Mallikarjuna Jyotirlinga Dhoop Sticks"
      }
    ],
    "description": "• Authenticity: Genuine Mallikarjuna Jyotirlinga Dhoop Sticks curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shiva.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-095-std",
        "sku": "ALS-CAT-095",
        "label": "Standard Verified Edition",
        "mrp": 350,
        "price": 249,
        "stock": 33,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Jyotirlinga Dhoop Sticks",
      "category": "Pooja Essentials",
      "packageContents": "Mallikarjuna Jyotirlinga Dhoop Sticks, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-muktinath-dhoop-sticks",
    "sku": "ALS-CAT-096",
    "name": "Muktinath Sacred Cedar Dhoop Sticks",
    "subtitle": "Jyotirlinga Dhoop Sticks · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Pooja Essentials",
    "subcategory": "Jyotirlinga Dhoop Sticks",
    "graha": "Vishnu & Shiva",
    "mrp": 390,
    "price": 279,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 34,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "pooja essentials",
      "jyotirlinga dhoop sticks",
      "muktinath",
      "sacred",
      "cedar",
      "dhoop"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1081",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Muktinath Sacred Cedar Dhoop Sticks curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/muktinath-dhoop-sticks.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/muktinath-dhoop-sticks.webp",
        "caption": "Muktinath Sacred Cedar Dhoop Sticks"
      }
    ],
    "description": "• Authenticity: Genuine Muktinath Sacred Cedar Dhoop Sticks curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Vishnu & Shiva.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-096-std",
        "sku": "ALS-CAT-096",
        "label": "Standard Verified Edition",
        "mrp": 390,
        "price": 279,
        "stock": 34,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Jyotirlinga Dhoop Sticks",
      "category": "Pooja Essentials",
      "packageContents": "Muktinath Sacred Cedar Dhoop Sticks, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-nageshwer-dhoop-sticks",
    "sku": "ALS-CAT-097",
    "name": "Nageshwar Jyotirlinga Dhoop Sticks",
    "subtitle": "Jyotirlinga Dhoop Sticks · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Pooja Essentials",
    "subcategory": "Jyotirlinga Dhoop Sticks",
    "graha": "Rahu & Shiva",
    "mrp": 350,
    "price": 249,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 35,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "pooja essentials",
      "jyotirlinga dhoop sticks",
      "nageshwar",
      "jyotirlinga",
      "dhoop",
      "sticks"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1082",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Nageshwar Jyotirlinga Dhoop Sticks curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/nageshwer-dhoop-sticks.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/nageshwer-dhoop-sticks.webp",
        "caption": "Nageshwar Jyotirlinga Dhoop Sticks"
      }
    ],
    "description": "• Authenticity: Genuine Nageshwar Jyotirlinga Dhoop Sticks curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Rahu & Shiva.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-097-std",
        "sku": "ALS-CAT-097",
        "label": "Standard Verified Edition",
        "mrp": 350,
        "price": 249,
        "stock": 35,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Jyotirlinga Dhoop Sticks",
      "category": "Pooja Essentials",
      "packageContents": "Nageshwar Jyotirlinga Dhoop Sticks, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-omkareshwer-dhoop-stics",
    "sku": "ALS-CAT-098",
    "name": "Omkareshwar Narmada Dhoop Sticks",
    "subtitle": "Jyotirlinga Dhoop Sticks · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Pooja Essentials",
    "subcategory": "Jyotirlinga Dhoop Sticks",
    "graha": "Shiva & Chandra",
    "mrp": 350,
    "price": 249,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 36,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "pooja essentials",
      "jyotirlinga dhoop sticks",
      "omkareshwar",
      "narmada",
      "dhoop",
      "sticks"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1083",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Omkareshwar Narmada Dhoop Sticks curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/omkareshwer-dhoop-stics.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/omkareshwer-dhoop-stics.webp",
        "caption": "Omkareshwar Narmada Dhoop Sticks"
      }
    ],
    "description": "• Authenticity: Genuine Omkareshwar Narmada Dhoop Sticks curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shiva & Chandra.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-098-std",
        "sku": "ALS-CAT-098",
        "label": "Standard Verified Edition",
        "mrp": 350,
        "price": 249,
        "stock": 36,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Jyotirlinga Dhoop Sticks",
      "category": "Pooja Essentials",
      "packageContents": "Omkareshwar Narmada Dhoop Sticks, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-pashupatinath-dhoop-sticks",
    "sku": "ALS-CAT-099",
    "name": "Pashupatinath Nepal Herb Dhoop Sticks",
    "subtitle": "Jyotirlinga Dhoop Sticks · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Pooja Essentials",
    "subcategory": "Jyotirlinga Dhoop Sticks",
    "graha": "Shiva",
    "mrp": 390,
    "price": 279,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 37,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "pooja essentials",
      "jyotirlinga dhoop sticks",
      "pashupatinath",
      "nepal",
      "herb",
      "dhoop"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1084",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Pashupatinath Nepal Herb Dhoop Sticks curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/pashupatinath-dhoop-sticks.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/pashupatinath-dhoop-sticks.webp",
        "caption": "Pashupatinath Nepal Herb Dhoop Sticks"
      }
    ],
    "description": "• Authenticity: Genuine Pashupatinath Nepal Herb Dhoop Sticks curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shiva.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-099-std",
        "sku": "ALS-CAT-099",
        "label": "Standard Verified Edition",
        "mrp": 390,
        "price": 279,
        "stock": 37,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Jyotirlinga Dhoop Sticks",
      "category": "Pooja Essentials",
      "packageContents": "Pashupatinath Nepal Herb Dhoop Sticks, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-rameshwaram-dhoop-sticks",
    "sku": "ALS-CAT-100",
    "name": "Rameshwaram Coastal Temple Dhoop Sticks",
    "subtitle": "Jyotirlinga Dhoop Sticks · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Pooja Essentials",
    "subcategory": "Jyotirlinga Dhoop Sticks",
    "graha": "Shiva & Surya",
    "mrp": 350,
    "price": 249,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 38,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": true,
    "tags": [
      "pooja essentials",
      "jyotirlinga dhoop sticks",
      "rameshwaram",
      "coastal",
      "temple",
      "dhoop"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1085",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Rameshwaram Coastal Temple Dhoop Sticks curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/rameshwaram-dhoop-sticks.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/rameshwaram-dhoop-sticks.webp",
        "caption": "Rameshwaram Coastal Temple Dhoop Sticks"
      }
    ],
    "description": "• Authenticity: Genuine Rameshwaram Coastal Temple Dhoop Sticks curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shiva & Surya.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-100-std",
        "sku": "ALS-CAT-100",
        "label": "Standard Verified Edition",
        "mrp": 350,
        "price": 249,
        "stock": 38,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Jyotirlinga Dhoop Sticks",
      "category": "Pooja Essentials",
      "packageContents": "Rameshwaram Coastal Temple Dhoop Sticks, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-triyambkeshwer-dhoop-stics",
    "sku": "ALS-CAT-101",
    "name": "Trimbakeshwar Jyotirlinga Dhoop Sticks",
    "subtitle": "Jyotirlinga Dhoop Sticks · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Pooja Essentials",
    "subcategory": "Jyotirlinga Dhoop Sticks",
    "graha": "Shiva",
    "mrp": 350,
    "price": 249,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 39,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "pooja essentials",
      "jyotirlinga dhoop sticks",
      "trimbakeshwar",
      "jyotirlinga",
      "dhoop",
      "sticks"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1086",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Trimbakeshwar Jyotirlinga Dhoop Sticks curated by AstroLogical Solutions™",
      "naturalStatus": "Botanical Pure",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/triyambkeshwer-dhoop-stics.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/triyambkeshwer-dhoop-stics.webp",
        "caption": "Trimbakeshwar Jyotirlinga Dhoop Sticks"
      }
    ],
    "description": "• Authenticity: Genuine Trimbakeshwar Jyotirlinga Dhoop Sticks curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Shiva.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-101-std",
        "sku": "ALS-CAT-101",
        "label": "Standard Verified Edition",
        "mrp": 350,
        "price": 249,
        "stock": 39,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Jyotirlinga Dhoop Sticks",
      "category": "Pooja Essentials",
      "packageContents": "Trimbakeshwar Jyotirlinga Dhoop Sticks, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-chandan-hawan-kund",
    "sku": "ALS-CAT-102",
    "name": "Chandan Botanical Hawan Samagri Cups (12 Pcs)",
    "subtitle": "Natural Hawan Kund · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Pooja Essentials",
    "subcategory": "Natural Hawan Kund",
    "graha": "Agni & Budh",
    "mrp": 450,
    "price": 299,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 40,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "pooja essentials",
      "natural hawan kund",
      "chandan",
      "botanical",
      "hawan",
      "samagri"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1087",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Chandan Botanical Hawan Samagri Cups (12 Pcs) curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/chandan-hawan-kund.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/chandan-hawan-kund.webp",
        "caption": "Chandan Botanical Hawan Samagri Cups (12 Pcs)"
      }
    ],
    "description": "• Authenticity: Genuine Chandan Botanical Hawan Samagri Cups (12 Pcs) curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Agni & Budh.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-102-std",
        "sku": "ALS-CAT-102",
        "label": "Standard Verified Edition",
        "mrp": 450,
        "price": 299,
        "stock": 40,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Natural Hawan Kund",
      "category": "Pooja Essentials",
      "packageContents": "Chandan Botanical Hawan Samagri Cups (12 Pcs), Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-jadi-booti-hawan-kund",
    "sku": "ALS-CAT-103",
    "name": "21-Herb Jadi Booti Hawan Kund Cups",
    "subtitle": "Natural Hawan Kund · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Pooja Essentials",
    "subcategory": "Natural Hawan Kund",
    "graha": "Agni & Guru",
    "mrp": 490,
    "price": 329,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 41,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "pooja essentials",
      "natural hawan kund",
      "21-herb",
      "jadi",
      "booti",
      "hawan"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1088",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic 21-Herb Jadi Booti Hawan Kund Cups curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/jadi-booti-hawan-kund.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/jadi-booti-hawan-kund.webp",
        "caption": "21-Herb Jadi Booti Hawan Kund Cups"
      }
    ],
    "description": "• Authenticity: Genuine 21-Herb Jadi Booti Hawan Kund Cups curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Agni & Guru.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-103-std",
        "sku": "ALS-CAT-103",
        "label": "Standard Verified Edition",
        "mrp": 490,
        "price": 329,
        "stock": 41,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Natural Hawan Kund",
      "category": "Pooja Essentials",
      "packageContents": "21-Herb Jadi Booti Hawan Kund Cups, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-loban-hawan-kund",
    "sku": "ALS-CAT-104",
    "name": "Pure Guggal & Loban Hawan Kund Cups",
    "subtitle": "Natural Hawan Kund · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Pooja Essentials",
    "subcategory": "Natural Hawan Kund",
    "graha": "Agni & Shani",
    "mrp": 450,
    "price": 299,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 42,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "pooja essentials",
      "natural hawan kund",
      "pure",
      "guggal",
      "&",
      "loban"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1089",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Pure Guggal & Loban Hawan Kund Cups curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "pujaVastu",
    "imageUrl": "/src/assets/images/products/loban-hawan-kund.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "pujaVastu",
        "url": "/src/assets/images/products/loban-hawan-kund.webp",
        "caption": "Pure Guggal & Loban Hawan Kund Cups"
      }
    ],
    "description": "• Authenticity: Genuine Pure Guggal & Loban Hawan Kund Cups curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Agni & Shani.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-104-std",
        "sku": "ALS-CAT-104",
        "label": "Standard Verified Edition",
        "mrp": 450,
        "price": 299,
        "stock": 42,
        "imageKey": "pujaVastu",
        "available": true
      }
    ],
    "specifications": {
      "type": "Natural Hawan Kund",
      "category": "Pooja Essentials",
      "packageContents": "Pure Guggal & Loban Hawan Kund Cups, Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-gomti-chakra-large",
    "sku": "ALS-CAT-105",
    "name": "Natural Gomti Chakra Large (11 Pieces)",
    "subtitle": "Gomti Chakra & Kowries · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Vastu Shashtra Products",
    "subcategory": "Gomti Chakra & Kowries",
    "graha": "Lakshmi & Vishnu",
    "mrp": 690,
    "price": 450,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 25,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": true,
    "tags": [
      "vastu shashtra products",
      "gomti chakra & kowries",
      "natural",
      "gomti",
      "chakra",
      "large"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1090",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Natural Gomti Chakra Large (11 Pieces) curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "shriYantra",
    "imageUrl": "/src/assets/images/products/gomti-chakra-large.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "shriYantra",
        "url": "/src/assets/images/products/gomti-chakra-large.webp",
        "caption": "Natural Gomti Chakra Large (11 Pieces)"
      }
    ],
    "description": "• Authenticity: Genuine Natural Gomti Chakra Large (11 Pieces) curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Lakshmi & Vishnu.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-105-std",
        "sku": "ALS-CAT-105",
        "label": "Standard Verified Edition",
        "mrp": 690,
        "price": 450,
        "stock": 25,
        "imageKey": "shriYantra",
        "available": true
      }
    ],
    "specifications": {
      "type": "Gomti Chakra & Kowries",
      "category": "Vastu Shashtra Products",
      "packageContents": "Natural Gomti Chakra Large (11 Pieces), Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  },
  {
    "id": "prod-gomti-chakra-small",
    "sku": "ALS-CAT-106",
    "name": "Natural Gomti Chakra Small (21 Pieces)",
    "subtitle": "Gomti Chakra & Kowries · AstroLogical Solutions™ Curated Edition",
    "brand": "AstroLogical Solutions",
    "category": "Vastu Shashtra Products",
    "subcategory": "Gomti Chakra & Kowries",
    "graha": "Lakshmi & Vishnu",
    "mrp": 590,
    "price": 390,
    "gstPercent": 5,
    "offerValidUntil": "31 Dec 2026",
    "stock": 26,
    "stockStatus": "in_stock",
    "publishStatus": "published",
    "minQty": 1,
    "maxQty": 10,
    "isBestSeller": false,
    "isNewArrival": false,
    "tags": [
      "vastu shashtra products",
      "gomti chakra & kowries",
      "natural",
      "gomti",
      "chakra",
      "small"
    ],
    "relatedIds": [
      "prod-5mukhi",
      "prod-tulsi-mala",
      "prod-yantra"
    ],
    "labStandard": "Pure Crafted",
    "certNumber": "ALS-1091",
    "certificateAvailable": false,
    "authenticity": {
      "identification": "Authentic Natural Gomti Chakra Small (21 Pieces) curated by AstroLogical Solutions™",
      "naturalStatus": "Natural",
      "source": "Muzaffarnagar Traditional Verification Desk, UP",
      "testingInfo": "Studio visual inspection and weight calibration prior to insured dispatch."
    },
    "imageKey": "shriYantra",
    "imageUrl": "/src/assets/images/products/gomti-chakra-small.webp",
    "gallery": [
      {
        "label": "Studio View",
        "imageKey": "shriYantra",
        "url": "/src/assets/images/products/gomti-chakra-small.webp",
        "caption": "Natural Gomti Chakra Small (21 Pieces)"
      }
    ],
    "description": "• Authenticity: Genuine Natural Gomti Chakra Small (21 Pieces) curated for daily spiritual worship and harmony.\n• Alignment: Traditionally associated with Lakshmi & Vishnu.\n• Packaging: Delivered in protective AstroLogical Solutions™ packaging with transparent GST invoice.",
    "variants": [
      {
        "id": "var-als-cat-106-std",
        "sku": "ALS-CAT-106",
        "label": "Standard Verified Edition",
        "mrp": 590,
        "price": 390,
        "stock": 26,
        "imageKey": "shriYantra",
        "available": true
      }
    ],
    "specifications": {
      "type": "Gomti Chakra & Kowries",
      "category": "Vastu Shashtra Products",
      "packageContents": "Natural Gomti Chakra Small (21 Pieces), Verification Note & Care Guide",
      "origin": "India / Traditional Belt"
    }
  }
];
const BRACELET_WRIST_PRESETS = [
  { size: "S", label: "Size S (6.0–6.4 in / 15.2–16.3 cm)" },
  { size: "M", label: "Size M (6.5–7.0 in / 16.5–17.8 cm)" },
  { size: "L", label: "Size L (7.1–7.6 in / 18.0–19.3 cm)" },
  { size: "XL", label: "Size XL (7.7–8.3 in / 19.5–21.1 cm)" }
];
for (const prod of INITIAL_PRODUCTS) {
  if (prod.category === "Bracelets" && Array.isArray(prod.variants) && prod.variants.length <= 1) {
    const base = prod.variants[0] || {
      id: `var-${prod.id}`,
      sku: prod.sku,
      mrp: prod.mrp,
      price: prod.price,
      stock: prod.stock,
      imageKey: prod.imageKey,
      available: true
    };
    const perSizeStock = Math.max(4, Math.floor((base.stock ?? prod.stock ?? 20) / 4));
    prod.variants = BRACELET_WRIST_PRESETS.map((preset) => ({
      ...base,
      id: `${prod.id}-size-${preset.size.toLowerCase()}`,
      sku: `${prod.sku}-${preset.size}`,
      label: preset.label,
      braceletSize: preset.size,
      beadSizeMm: 8,
      stock: perSizeStock,
      available: base.available !== false
    }));
  }
}
const INITIAL_ORDERS = [
  {
    id: "#ALS-8942",
    placedDate: "17 Dec 2026",
    customerName: "Aarav Sharma",
    customerPhone: "+91 98100 44210",
    customerEmail: "aarav.sharma@example.in",
    destination: "New Delhi, DL",
    pincode: "110054",
    shippingAddressText: "42 Shanti Niketan, Civil Lines, New Delhi, DL 110054",
    billingAddressText: "42 Shanti Niketan, Civil Lines, New Delhi, DL 110054",
    productId: "prod-1mukhi",
    productName: "Original 1 Mukhi Rudraksh (22K Gold Cap)",
    subtitle: "SKU ALS-RUD-01-AU22 · Qty: 1 · Lab Cert #LC-9921",
    items: [
      {
        productId: "prod-1mukhi",
        sku: "ALS-RUD-01-AU22",
        name: "Original 1 Mukhi Rudraksh",
        variantLabel: "1 Mukhi · 22K Gold Cap",
        quantity: 1,
        unitPrice: 14900,
        unitMrp: 18500,
        imageKey: "rudraksha"
      }
    ],
    quantity: 1,
    labCert: "LC-9921",
    courierName: "BlueDart Air (Shiprocket Insured)",
    awb: "BD-774829104",
    subtotal: 14900,
    couponDiscount: 0,
    firstSignInDiscount: 0,
    shippingFee: 0,
    codFee: 0,
    gstAmount: 434,
    cgstAmount: 0,
    sgstAmount: 0,
    igstAmount: 434,
    amount: 14900,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    transactionId: "PAY_RZP_994821A",
    status: "Shipped",
    fulfillmentNotes: "Verified X-ray plate LC-9921 sealed in velvet box.",
    timeline: [
      { stage: "Order Placed", time: "17 Dec, 10:14 AM", done: true },
      { stage: "Order Confirmed", time: "17 Dec, 10:15 AM", done: true },
      { stage: "Processing", time: "17 Dec, 12:30 PM", done: true },
      { stage: "Packed", time: "17 Dec, 04:10 PM", done: true },
      { stage: "Shipped", time: "17 Dec, 06:45 PM", done: true },
      { stage: "Out for Delivery", time: "Expected 19 Dec", done: false },
      { stage: "Delivered", time: "Pending", done: false }
    ],
    imageKey: "rudraksha"
  },
  {
    id: "#ALS-8941",
    placedDate: "16 Dec 2026",
    customerName: "Meera Iyer",
    customerPhone: "+91 98450 21889",
    customerEmail: "meera.iyer@example.in",
    destination: "Bengaluru, KA",
    pincode: "560001",
    shippingAddressText: "18 Indiranagar 2nd Stage, Bengaluru, KA 560001",
    billingAddressText: "18 Indiranagar 2nd Stage, Bengaluru, KA 560001",
    productId: "prod-pukhraj",
    productName: "Ceylon Yellow Sapphire (4.20 ct)",
    subtitle: "SKU ALS-GEM-04-420L · Qty: 1 · Lab Cert #LC-9934",
    items: [
      {
        productId: "prod-pukhraj",
        sku: "ALS-GEM-04-420L",
        name: "Ceylon Yellow Sapphire (Pukhraj)",
        variantLabel: "4.20 ct · Loose Gemstone",
        quantity: 1,
        unitPrice: 42500,
        unitMrp: 49500,
        imageKey: "yellowSapphire"
      }
    ],
    quantity: 1,
    labCert: "LC-9934",
    courierName: "BlueDart Air (Shiprocket Insured)",
    awb: "Pending Shiprocket AWB",
    subtotal: 42500,
    couponDiscount: 0,
    firstSignInDiscount: 0,
    shippingFee: 0,
    codFee: 0,
    gstAmount: 1238,
    cgstAmount: 0,
    sgstAmount: 0,
    igstAmount: 1238,
    amount: 42500,
    paymentMethod: "Card",
    paymentStatus: "Paid",
    transactionId: "PAY_RZP_994610B",
    status: "Processing",
    fulfillmentNotes: "Lab seal inspection before BlueDart air dispatch.",
    timeline: [
      { stage: "Order Placed", time: "16 Dec, 02:20 PM", done: true },
      { stage: "Order Confirmed", time: "16 Dec, 02:21 PM", done: true },
      { stage: "Processing", time: "17 Dec, 09:00 AM", done: true },
      { stage: "Packed", time: "Pending QC", done: false },
      { stage: "Shipped", time: "Pending", done: false },
      { stage: "Out for Delivery", time: "Pending", done: false },
      { stage: "Delivered", time: "Pending", done: false }
    ],
    imageKey: "yellowSapphire"
  },
  {
    id: "#ALS-8940",
    placedDate: "12 Dec 2026",
    customerName: "Aarav Sharma",
    customerPhone: "+91 98100 44210",
    customerEmail: "aarav.sharma@example.in",
    destination: "New Delhi, DL",
    pincode: "110054",
    shippingAddressText: "42 Shanti Niketan, Civil Lines, New Delhi, DL 110054",
    billingAddressText: "42 Shanti Niketan, Civil Lines, New Delhi, DL 110054",
    productId: "prod-5mukhi",
    productName: "Nepal 5 Mukhi Rudraksh (5 Mukhi · 8 mm Bead)",
    subtitle: "SKU ALS-RUD-05-8MM · Qty: 2 · Delivered",
    items: [
      {
        productId: "prod-5mukhi",
        sku: "ALS-RUD-05-8MM",
        name: "Nepal 5 Mukhi Rudraksh",
        variantLabel: "5 Mukhi · 8 mm Bead",
        quantity: 2,
        unitPrice: 2100,
        unitMrp: 3200,
        imageKey: "rudraksha"
      }
    ],
    quantity: 2,
    labCert: "LC-9955",
    courierName: "Delhivery Air",
    awb: "BD-774829012",
    subtotal: 4200,
    couponDiscount: 0,
    firstSignInDiscount: 0,
    shippingFee: 0,
    codFee: 0,
    gstAmount: 122,
    cgstAmount: 0,
    sgstAmount: 0,
    igstAmount: 122,
    amount: 4200,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    transactionId: "PAY_RZP_993820C",
    status: "Delivered",
    timeline: [
      { stage: "Order Placed", time: "12 Dec", done: true },
      { stage: "Order Confirmed", time: "12 Dec", done: true },
      { stage: "Processing", time: "12 Dec", done: true },
      { stage: "Packed", time: "12 Dec", done: true },
      { stage: "Shipped", time: "13 Dec", done: true },
      { stage: "Out for Delivery", time: "14 Dec", done: true },
      { stage: "Delivered", time: "14 Dec, 03:15 PM", done: true }
    ],
    imageKey: "rudraksha"
  }
];
const INITIAL_PAYMENT_LOG = [
  {
    id: "txn-1",
    orderId: "#ALS-8942",
    customerName: "Aarav Sharma",
    method: "UPI",
    amount: 14900,
    status: "Captured",
    gatewayRef: "PAY_RZP_994821A",
    timestamp: "17 Dec 2026, 10:15 IST"
  },
  {
    id: "txn-2",
    orderId: "#ALS-8941",
    customerName: "Meera Iyer",
    method: "Card",
    amount: 42500,
    status: "Captured",
    gatewayRef: "PAY_RZP_994610B",
    timestamp: "16 Dec 2026, 14:21 IST"
  },
  {
    id: "txn-3",
    orderId: "#ALS-8940",
    customerName: "Aarav Sharma",
    method: "UPI",
    amount: 4200,
    status: "Captured",
    gatewayRef: "PAY_RZP_993820C",
    timestamp: "12 Dec 2026, 11:02 IST"
  }
];
const INITIAL_REFUNDS = [
  {
    id: "#RET-3041",
    orderId: "#ALS-8910",
    item: "7-Day Sealed Return · Tulsi Japa Mala · ₹950",
    amount: 950,
    type: "Full",
    status: "Refund Credited to Original UPI",
    expectedTimeline: "Completed in 3 business days"
  }
];
const INITIAL_PROFILE = {
  fullName: "Aarav Sharma",
  phone: "+91 98100 44210",
  email: "aarav.sharma@example.in",
  emailUpdates: true,
  isSignedIn: false,
  authProvider: "Guest",
  googleFirstDiscountEligible: true,
  sessions: [
    {
      id: "sess-current",
      device: "Chrome on Desktop · Storefront Session",
      location: "New Delhi, IN",
      lastActive: "Active now",
      current: true
    },
    {
      id: "sess-mobile",
      device: "Mobile Safari · iOS",
      location: "Gurugram, IN",
      lastActive: "2 days ago",
      current: false
    }
  ]
};
const INITIAL_ADDRESSES = [
  {
    id: "addr-1",
    label: "Home (Default)",
    street: "42 Shanti Niketan, Civil Lines",
    city: "New Delhi",
    state: "Delhi",
    stateCode: "DL",
    pincode: "110054",
    isDefault: true
  },
  {
    id: "addr-2",
    label: "Muzaffarnagar Studio",
    street: "Bachan Singh Colony, Lane No. 9",
    city: "Muzaffarnagar",
    state: "Uttar Pradesh",
    stateCode: "UP",
    pincode: "251001",
    isDefault: false
  }
];
const INITIAL_CART = [
  {
    lineId: "prod-5mukhi::var-5m-8mm",
    productId: "prod-5mukhi",
    variantId: "var-5m-8mm",
    sku: "ALS-RUD-05-8MM",
    variantLabel: "5 Mukhi · 8 mm Bead",
    mukhi: 5,
    beadSizeMm: 8,
    quantity: 1,
    unitPrice: 2100,
    unitMrp: 3200,
    energizeRequested: true,
    imageKey: "rudraksha"
  }
];
const INITIAL_CONSULTATION_SERVICES = [
  {
    id: "Astrology",
    title: "Vedic Astrology (Kundali & Dasha)",
    durationMinutes: 45,
    price: 1500,
    modes: ["Call", "Video", "In Person"],
    description: "Complete Lagna, Navamsa (D9), Vimshottari Dasha & planetary transit reading using authentic Lahiri Ayanamsa calculations.",
    deliverables: ["Detailed Kundali PDF summary", "Planetary strength & lifestyle guidance", "Artifact pairing suggestions if needed"],
    visible: true
  },
  {
    id: "Numerology",
    title: "Vedic Ank Jyotish (Numerology)",
    durationMinutes: 40,
    price: 1200,
    modes: ["Call", "Video", "In Person"],
    description: "Analysis of Mulank, Bhagyank, Loshu Grid balance, name vibration alignment, and auspicious personal years.",
    deliverables: ["Personal Loshu Grid chart", "Name spelling & signature notes", "Lucky colour & day reference"],
    visible: true
  },
  {
    id: "Mobile Numerology",
    title: "Mobile Numerology Audit",
    durationMinutes: 30,
    price: 900,
    modes: ["Call", "Video"],
    description: "Digit-pair harmony evaluation of your primary mobile number against your Mulank, Bhagyank, and profession goals.",
    deliverables: ["Existing digit-combination score", "3 shortlisted harmonised number combinations"],
    visible: true
  },
  {
    id: "Vastu",
    title: "Residential & Commercial Vastu",
    durationMinutes: 60,
    price: 2500,
    modes: ["Video", "In Person", "Call"],
    description: "16-zone floor-plan directional mapping for entrances, work desks, altars, and Brahmasthan spatial balance without structural demolition.",
    deliverables: ["Annotated 16-zone compass report", "Non-destructive placement guidance"],
    visible: true
  }
];
const INITIAL_CONSULTANTS = [
  {
    id: "cons-maniesh",
    name: "Acharya Maniesh RK Sharma",
    expertise: ["Astrology", "Numerology", "Vastu"],
    languages: ["Hindi", "English"],
    experienceYears: 14,
    bio: "Founder of AstroLogical Solutions. Specialises in Jyotish, gemstone and Rudraksha selection, and practical non-demolition Vastu.",
    imageKey: "editorialGuidance"
  },
  {
    id: "cons-devendra",
    name: "Acharya Devendra Shastri",
    expertise: ["Astrology", "Mobile Numerology", "Numerology"],
    languages: ["Hindi", "English", "Sanskrit"],
    experienceYears: 11,
    bio: "Vaidik Vidhya scholar guiding seekers on Kundali reading, traditional rituals, and mobile/name numerology.",
    imageKey: "shriYantra"
  }
];
const INITIAL_CONSULTATION_SLOTS = [
  { id: "slot-1000", timeLabel: "10:00 AM – 10:45 AM IST", maxCapacity: 2, bookedCount: 1 },
  { id: "slot-1200", timeLabel: "12:00 PM – 12:45 PM IST", maxCapacity: 2, bookedCount: 0 },
  { id: "slot-1600", timeLabel: "04:00 PM – 04:45 PM IST", maxCapacity: 2, bookedCount: 1 },
  { id: "slot-1830", timeLabel: "06:30 PM – 07:15 PM IST", maxCapacity: 2, bookedCount: 0 }
];
const INITIAL_BOOKINGS = [
  {
    id: "#CON-2041",
    service: "Astrology",
    consultantId: "cons-maniesh",
    consultantName: "Acharya Maniesh RK Sharma",
    date: "2026-12-21",
    slotLabel: "10:00 AM – 10:45 AM IST",
    mode: "Video",
    fee: 1500,
    paymentMode: "Online Gateway",
    paymentStatus: "Paid",
    customerName: "Aarav Sharma",
    customerPhone: "+91 98100 44210",
    customerEmail: "aarav.sharma@example.in",
    birthDetails: {
      birthDate: "1994-05-14",
      birthTime: "06:42",
      birthPlace: "New Delhi, India",
      question: "Career transition guidance and Surya / 1 Mukhi suitability check.",
      privacyConsent: true
    },
    status: "Confirmed",
    createdAt: "16 Dec 2026"
  }
];
const INITIAL_POD_REQUESTS = [
  {
    id: "#POD-109",
    customerName: "Aarav Sharma",
    phone: "+91 98100 44210",
    email: "aarav.sharma@example.in",
    productTitle: "Custom 925 Silver-Wire 1–7 Mukhi Siddha Mala",
    category: "Rudraksh",
    desiredMaterial: "Nepal Rudraksh + 925 Hallmarked Silver Caps",
    sizeSpec: "22 inches length · 8 mm beads",
    quantity: 1,
    budgetRange: "₹18,000 – ₹24,000",
    description: "Looking for matched 8 mm Nepal beads hand-linked with heavy 925 silver caps and individual lab certificate.",
    status: "Quoted",
    quotedPrice: 21500,
    estimatedTimeline: "7 business days (including X-ray lab certification)",
    adminNotes: "All 7 Mukhi beads matching 8 mm diameter are available in current Nepal lot.",
    createdAt: "15 Dec 2026"
  }
];
const INITIAL_HERO_CONFIG = {
  badge: "AstroLogical Solutions",
  headline: "Authentic Spiritual Products & Astrology Solutions",
  description: "Discover thoughtfully curated gemstones, Rudraksha, malas, puja essentials, and Vastu remedies alongside trusted personal consultations.",
  primaryCtaLabel: "Shop Products",
  secondaryCtaLabel: "Explore Astrology Solutions",
  show3D: false,
  visible: true
};
const INITIAL_WHY_CHOOSE_US = [
  {
    id: "wcu-1",
    icon: "verified",
    title: "Quality-Assured Products",
    description: "Every Rudraksh lot and loose gemstone undergoes documented physical and optical studio checks before dispatch.",
    visible: true
  },
  {
    id: "wcu-2",
    icon: "diamond",
    title: "Carefully Selected Collections",
    description: "Curated range spanning natural gemstones, Rudraksha, spiritual jewellery, malas, puja vessels, and Vastu essentials.",
    visible: true
  },
  {
    id: "wcu-3",
    icon: "receipt_long",
    title: "Transparent Pricing",
    description: "Clear MRP, selling price, discount savings, and GST-compliant tax breakdown shown upfront across every stage.",
    visible: true
  },
  {
    id: "wcu-4",
    icon: "lock",
    title: "Secure Payment Options",
    description: "Gateway-hosted UPI, cards, net banking, and PIN-verified Cash on Delivery without storing sensitive card data.",
    visible: true
  },
  {
    id: "wcu-5",
    icon: "support_agent",
    title: "Reliable Customer Support",
    description: "Direct order tracking via Shiprocket, responsive support tickets, and accessible WhatsApp assistance.",
    visible: true
  },
  {
    id: "wcu-6",
    icon: "self_improvement",
    title: "Authentic Consultation Services",
    description: "One-to-one Astrology, Numerology, Mobile Numerology, and Vastu sessions with experienced Vaidik Vidhya practitioners.",
    visible: true
  }
];
const INITIAL_WHATSAPP_CONFIG = {
  enabled: true,
  phoneNumber: "+919810044210",
  defaultMessage: "Namaste AstroLogical Solutions, I would like assistance regarding",
  supportHours: "Mon–Sat · 10:00 AM to 7:00 PM IST"
};
const INITIAL_SHIPPING_RULE = {
  freeShippingThreshold: 1999,
  northZoneRate: 79,
  restOfIndiaRate: 119,
  remoteZoneRate: 179,
  codCharge: 60,
  codMaxOrderValue: 15e3
};
const INITIAL_FAQ_ITEMS = [
  {
    id: "faq-1",
    category: "Certification & Lab Reports",
    question: "How do I verify the authenticity details for my Rudraksh or gemstone?",
    answer: "Where verification documents are included, your sealed parcel carries a unique reference number and date matching the purchased item. Each product page clearly discloses verification status and origin.",
    visible: true
  },
  {
    id: "faq-2",
    category: "Gemstones & Rudraksh",
    question: "How do I select the right bead size or bracelet size?",
    answer: "On Rudraksh product pages, select both Mukhi and bead diameter in mm (4 mm to 14 mm). On Bracelet pages, choose S, M, L, XL, or Custom and enter your wrist circumference using our cm/inches guide.",
    visible: true
  },
  {
    id: "faq-3",
    category: "Rituals & Care",
    question: "Can I request optional traditional blessing before dispatch?",
    answer: "Yes. You can opt for free optional traditional blessing directly on the product page before adding to your bag.",
    visible: true
  },
  {
    id: "faq-4",
    category: "Shipping & Returns",
    question: "How are GST invoices and Shiprocket tracking provided?",
    answer: "Every confirmed order generates an itemized GST invoice downloadable from Checkout and My Orders. Once packed, your Shiprocket AWB tracking timeline updates automatically.",
    visible: true
  }
];
const INITIAL_CUSTOMERS = [
  {
    id: "cust-1",
    name: "Aarav Sharma",
    email: "aarav.sharma@example.in",
    phone: "+91 98100 44210",
    city: "New Delhi",
    ordersCount: 4,
    lifetimeValue: 56800,
    tier: "VIP Collector",
    role: "CUSTOMER"
  },
  {
    id: "cust-2",
    name: "Meera Iyer",
    email: "meera.iyer@example.in",
    phone: "+91 98450 21889",
    city: "Bengaluru",
    ordersCount: 2,
    lifetimeValue: 47e3,
    tier: "Verified",
    role: "CUSTOMER"
  },
  {
    id: "cust-3",
    name: "Rohan Deshmukh",
    email: "rohan.d@example.in",
    phone: "+91 98220 11432",
    city: "Pune",
    ordersCount: 1,
    lifetimeValue: 4500,
    tier: "Standard",
    role: "CUSTOMER"
  },
  {
    id: "cust-4",
    name: "Priya Kulkarni (Support Lead)",
    email: "support-desk@astrologicalsolutions.in",
    phone: "+91 98100 44219",
    city: "Muzaffarnagar",
    ordersCount: 0,
    lifetimeValue: 0,
    tier: "Verified",
    role: "SUPPORT"
  }
];
const INITIAL_TICKETS = [
  {
    id: "#SUP-4091",
    name: "Aarav Sharma",
    email: "aarav.sharma@example.in",
    orderId: "#ALS-8942",
    message: "Please share soft copy of ISO Lab Cert LC-9921 ahead of BlueDart delivery.",
    createdAt: "17 Dec 2026",
    ticketStatus: "pending",
    status: "In Review",
    replies: [
      {
        sender: "Studio Support",
        message: "Namaste Aarav ji, Lab Cert LC-9921 is viewable directly inside My Orders -> View Certificate.",
        timestamp: "17 Dec, 05:15 PM"
      }
    ]
  }
];
const INITIAL_BANNERS = [
  {
    id: "ban-1",
    title: "Original Nepal Rudraksh (1–24 Mukhi)",
    subtitle: "Verified bead sizes from 4 mm to 14 mm with GST-compliant dispatch across India.",
    ctaLabel: "Explore Rudraksh",
    ctaRoute: "shop",
    imageKey: "nepalRudrakshBanner",
    startDate: "2026-12-01",
    endDate: "2027-01-31",
    active: true
  },
  {
    id: "ban-2",
    title: "Book One-on-One Vaidik Vidhya Consultations",
    subtitle: "Astrology, Numerology, Mobile Numerology & Non-Demolition Vastu sessions.",
    ctaLabel: "Book Consultation",
    ctaRoute: "astrology",
    imageKey: "consultationBanner",
    startDate: "2026-12-10",
    endDate: "2027-02-28",
    active: true
  }
];
const INITIAL_ANNOUNCEMENTS = [
  {
    id: "ann-1",
    text: "Explore curated spiritual products & personal astrology consultations · Insured pan-India delivery.",
    linkLabel: "Shop Now",
    linkRoute: "shop",
    active: true
  }
];
const INITIAL_CONTACT_SUBMISSIONS = [
  {
    id: "#CNT-701",
    name: "Siddharth Rao",
    email: "siddharth.rao@example.in",
    phone: "+91 98201 77412",
    subject: "Custom 108-Bead 6 Mukhi Mala Sizing Inquiry",
    message: "Could your studio knot a 6 mm 108-bead 6 Mukhi Rudraksh mala with pure silver caps?",
    submittedAt: "17 Dec 2026, 02:10 PM",
    status: "Unread"
  }
];
const INITIAL_REVIEWS = [
  {
    id: "rev-1",
    productId: "prod-5mukhi",
    customerName: "Ananya Verma",
    ratingValue: 5,
    rating: "5.0 ★",
    comment: "Ordered the 5 Mukhi 8 mm bead—matched the exact measurement on my callipers and arrived neatly sealed.",
    date: "14 Dec 2026",
    verifiedPurchase: true,
    helpfulCount: 12,
    featuredOnHome: true,
    adminReply: "Thank you Ananya ji. Wishing you serenity in daily japa.",
    status: "Approved"
  },
  {
    id: "rev-2",
    productId: "prod-1mukhi",
    customerName: "Vikramaditya Joshi",
    ratingValue: 5,
    rating: "5.0 ★",
    comment: "The X-ray lab certificate serial LC-9921 matched the tamper seal on my 1 Mukhi crescent Rudraksh.",
    date: "11 Dec 2026",
    verifiedPurchase: true,
    helpfulCount: 9,
    featuredOnHome: true,
    status: "Approved"
  },
  {
    id: "rev-3",
    productId: "prod-pukhraj",
    customerName: "Meera Iyer",
    ratingValue: 5,
    rating: "5.0 ★",
    comment: "Clear unheated Ceylon Pukhraj stone with transparent ISO report details.",
    date: "16 Dec 2026",
    verifiedPurchase: true,
    helpfulCount: 4,
    featuredOnHome: true,
    status: "Approved"
  },
  {
    id: "rev-4",
    productId: "prod-7mukhi-bracelet",
    customerName: "Karthik Nair",
    ratingValue: 4,
    rating: "4.0 ★",
    comment: "Custom wrist fit was comfortable and beads feel authentic.",
    date: "17 Dec 2026",
    verifiedPurchase: false,
    helpfulCount: 2,
    featuredOnHome: false,
    status: "Pending"
  }
];
const INITIAL_COUPONS = [
  {
    code: "COSMOS10",
    description: "10% off on orders above ₹1,500",
    type: "percentage",
    discountPercent: 10,
    minOrderValue: 1500,
    usageLimit: 500,
    expiresAt: "2027-03-31",
    redemptions: 182,
    active: true
  },
  {
    code: "RUDRA15",
    description: "15% off Rudraksh & Bracelets above ₹2,000",
    type: "percentage",
    discountPercent: 15,
    minOrderValue: 2e3,
    usageLimit: 250,
    expiresAt: "2027-02-28",
    categoryFilter: "Rudraksh",
    redemptions: 64,
    active: true
  },
  {
    code: "FREESHIP",
    description: "Free Express Delivery on any eligible order",
    type: "free_shipping",
    discountPercent: 0,
    minOrderValue: 500,
    usageLimit: 1e3,
    expiresAt: "2027-06-30",
    redemptions: 91,
    active: true
  }
];
const INITIAL_SUBSCRIBERS = [
  {
    email: "aarav.sharma@example.in",
    topics: ["New products", "Astrology & numerology updates"],
    consentAccepted: true,
    subscribedAt: "14 Dec 2026",
    status: "Active"
  }
];
const INITIAL_SEO_CONFIGS = [
  {
    route: "home",
    metaTitle: "AstroLogical Solutions — Astrology, Gemstones & Spiritual Products",
    metaDescription: "Shop authentic gemstones, Rudraksha, malas, puja essentials, Vastu items, and book personal astrology consultations.",
    metaKeywords: "AstroLogical Solutions, Gemstones, Rudraksha, Spiritual Products, Vastu, Astrology Consultations",
    canonicalSlug: "home"
  },
  {
    route: "shop",
    metaTitle: "Shop Gemstones, Rudraksha, Malas & Spiritual Products | AstroLogical Solutions",
    metaDescription: "Browse curated gemstones, Rudraksha, bracelets, crystals, puja essentials, and Vastu items with transparent pricing and specifications.",
    metaKeywords: "Gemstones, Rudraksha, Malas, Bracelets, Puja Essentials, Vastu, AstroLogical Solutions",
    canonicalSlug: "shop"
  }
];
const NAVAGRAHA_DATA = [
  {
    key: "surya",
    name: "Surya",
    dotColorClass: "bg-solar-gold",
    tag: "Sunday · Leo (Simha)",
    metal: "Metal: Gold / Copper",
    title: "Surya — The Solar Sovereign",
    desc: "Governs vitality, leadership, soul purpose, and clarity. Traditionally paired with 1 Mukhi Rudraksh and natural Manik.",
    mantra: "Om Hraam Hreem Hraum Sah Suryaya Namah",
    prodId: "prod-1mukhi",
    prodName: "Original 1 Mukhi Rudraksh",
    prodPrice: "₹14,900 · Lab Certified",
    imageKey: "rudraksha",
    orbitRadius: 48,
    orbitSpeed: 18,
    planetHex: "#FFD66B"
  },
  {
    key: "chandra",
    name: "Chandra",
    dotColorClass: "bg-pale-aqua",
    tag: "Monday · Cancer (Karka)",
    metal: "Metal: 925 Silver",
    title: "Chandra — Lunar Serenity",
    desc: "Governs emotional calm, intuition, and focus. Harmonized with natural Moti and Dakshinavarti Shankh.",
    mantra: "Om Shraam Shreem Shraum Sah Chandraya Namah",
    prodId: "prod-shankh",
    prodName: "Dakshinavarti Shankh",
    prodPrice: "₹3,800 · Natural Shell",
    imageKey: "shankh",
    orbitRadius: 72,
    orbitSpeed: 24,
    planetHex: "#EAFBFC"
  },
  {
    key: "mangal",
    name: "Mangal",
    dotColorClass: "bg-error",
    tag: "Tuesday · Aries & Scorpio",
    metal: "Metal: Copper / Gold",
    title: "Mangal — Courage & Action",
    desc: "Governs drive, vitality, and protective discipline. Balanced with Red Coral and sacred Panchdhatu Yantras.",
    mantra: "Om Kraam Kreem Kraum Sah Bhaumaya Namah",
    prodId: "prod-yantra",
    prodName: "Panchdhatu Meru Shri Yantra",
    prodPrice: "₹4,500 · Studio Cast",
    imageKey: "shriYantra",
    orbitRadius: 96,
    orbitSpeed: 30,
    planetHex: "#D94B4B"
  },
  {
    key: "budh",
    name: "Budh",
    dotColorClass: "bg-success",
    tag: "Wednesday · Gemini & Virgo",
    metal: "Metal: Gold / Panchdhatu",
    title: "Budh — Intellect & Speech",
    desc: "Governs analytical clarity, trade, and communication. Supported by Emerald and serene devotional botanical mists.",
    mantra: "Om Braam Breem Braum Sah Budhaya Namah",
    prodId: "prod-devotional-mist",
    prodName: "AMMOGH™ Temple Chandan Mist",
    prodPrice: "₹890 · Distilled Pure",
    imageKey: "heroNavagraha",
    orbitRadius: 120,
    orbitSpeed: 36,
    planetHex: "#0D7A5F"
  },
  {
    key: "guru",
    name: "Guru",
    dotColorClass: "bg-antique-gold",
    tag: "Thursday · Sagittarius & Pisces",
    metal: "Metal: Gold",
    title: "Guru — Wisdom & Dharma",
    desc: "Governs higher knowledge, wisdom, and mentors. Paired with unheated Ceylon Yellow Sapphire and 5 Mukhi Rudraksh.",
    mantra: "Om Graam Greem Graum Sah Gurave Namah",
    prodId: "prod-pukhraj",
    prodName: "Ceylon Yellow Sapphire",
    prodPrice: "₹42,500 · ISO Certified",
    imageKey: "yellowSapphire",
    orbitRadius: 146,
    orbitSpeed: 44,
    planetHex: "#D8B45B"
  },
  {
    key: "shukra",
    name: "Shukra",
    dotColorClass: "bg-aqua",
    tag: "Friday · Taurus & Libra",
    metal: "Metal: Silver / Platinum",
    title: "Shukra — Harmony & Grace",
    desc: "Governs creativity, refinement, and relationships. Supported by Shri Yantra and Rose Quartz Crystal Trees.",
    mantra: "Om Draam Dreem Draum Sah Shukraya Namah",
    prodId: "prod-crystal-tree",
    prodName: "Citrine & Rose Quartz Tree",
    prodPrice: "₹2,900 · Handcrafted",
    imageKey: "crystalTree",
    orbitRadius: 172,
    orbitSpeed: 52,
    planetHex: "#00C9D8"
  },
  {
    key: "shani",
    name: "Shani",
    dotColorClass: "bg-nebula-blue",
    tag: "Saturday · Capricorn & Aquarius",
    metal: "Metal: Panchdhatu / Iron",
    title: "Shani — Karmic Justice",
    desc: "Governs endurance, patience, and structured effort. Paired with certified Natural Blue Sapphire and 7 Mukhi Rudraksh.",
    mantra: "Om Praam Preem Praum Sah Shanaischaraya Namah",
    prodId: "prod-neelam",
    prodName: "Natural Blue Sapphire",
    prodPrice: "₹38,000 · Lab Certified",
    imageKey: "blueSapphire",
    orbitRadius: 198,
    orbitSpeed: 64,
    planetHex: "#3D8BFF"
  },
  {
    key: "rahu",
    name: "Rahu",
    dotColorClass: "bg-cosmic-violet",
    tag: "Shadow Graha · North Node",
    metal: "Metal: Ashtadhatu",
    title: "Rahu — Cosmic Ambition",
    desc: "Governs innovation and focus in modern pursuits. Balanced with Hessonite (Gomed) and Navagraha bracelets.",
    mantra: "Om Bhraam Bhreem Bhraum Sah Rahave Namah",
    prodId: "prod-7mukhi-bracelet",
    prodName: "Navagraha & Pyrite Bracelet",
    prodPrice: "₹1,950 · Custom Fit",
    imageKey: "tulsiMala",
    orbitRadius: 222,
    orbitSpeed: 76,
    planetHex: "#7654C8"
  },
  {
    key: "ketu",
    name: "Ketu",
    dotColorClass: "bg-dark-outline",
    tag: "Shadow Graha · South Node",
    metal: "Metal: Panchdhatu",
    title: "Ketu — Spiritual Liberation",
    desc: "Governs contemplation and meditation discipline. Supported by 5 Mukhi japa practice and clean altar rituals.",
    mantra: "Om Sraam Sreem Sraum Sah Ketave Namah",
    prodId: "prod-5mukhi",
    prodName: "Nepal 5 Mukhi Rudraksh",
    prodPrice: "₹2,100 · Lab Tested",
    imageKey: "rudraksha",
    orbitRadius: 244,
    orbitSpeed: 88,
    planetHex: "#889299"
  }
];
const MULANK_DATA = {
  "1": {
    planet: "Mulank 1 · Ruled by Surya (Sun)",
    title: "Leadership, Clarity & Independence",
    desc: "Born on the 1st, 10th, 19th, or 28th, you carry solar initiative. Pair with 1 Mukhi Rudraksh or copper-set Sun artifacts.",
    productQuery: "Rudraksh"
  },
  "2": {
    planet: "Mulank 2 · Ruled by Chandra (Moon)",
    title: "Intuition, Grace & Calm",
    desc: "Born on the 2nd, 11th, 20th, or 29th, you thrive in calm environments. Pair with Dakshinavarti Shankh or Moonstone.",
    productQuery: "Shankh"
  },
  "3": {
    planet: "Mulank 3 · Ruled by Guru (Jupiter)",
    title: "Wisdom, Teaching & Expansion",
    desc: "Born on the 3rd, 12th, 21st, or 30th, you excel in mentorship. Pair with 5 Mukhi Rudraksh or Ceylon Yellow Sapphire.",
    productQuery: "Sapphire"
  },
  "4": {
    planet: "Mulank 4 · Ruled by Rahu",
    title: "Innovation & Unconventional Vision",
    desc: "Born on the 4th, 13th, 22nd, or 31st, you bring structure to new ideas. Pair with Navagraha & Pyrite Bracelets.",
    productQuery: "Bracelet"
  },
  "5": {
    planet: "Mulank 5 · Ruled by Budh (Mercury)",
    title: "Adaptability, Wit & Commerce",
    desc: "Born on the 5th, 14th, or 23rd, you connect people and commerce well. Explore Temple Chandan Mist and Citrine crystals.",
    productQuery: "Crystal"
  },
  "6": {
    planet: "Mulank 6 · Ruled by Shukra (Venus)",
    title: "Aesthetics, Love & Abundance",
    desc: "Born on the 6th, 15th, or 24th, you cultivate visual harmony. Pair with Meru Shri Yantra or Rose Quartz Crystal Tree.",
    productQuery: "Yantra"
  },
  "7": {
    planet: "Mulank 7 · Ruled by Ketu",
    title: "Contemplation & Spiritual Insight",
    desc: "Born on the 7th, 16th, or 25th, you seek deeper study. Pair with Nepal 5 Mukhi Rudraksh for daily meditation.",
    productQuery: "5 Mukhi"
  },
  "8": {
    planet: "Mulank 8 · Ruled by Shani (Saturn)",
    title: "Endurance, Justice & Mastery",
    desc: "Born on the 8th, 17th, or 26th, you build lasting foundations. Pair with Natural Blue Sapphire.",
    productQuery: "Blue"
  },
  "9": {
    planet: "Mulank 9 · Ruled by Mangal (Mars)",
    title: "Courage, Service & Vitality",
    desc: "Born on the 9th, 18th, or 27th, you act with conviction. Pair with Panchdhatu Yantras.",
    productQuery: "Yantra"
  }
};
const INITIAL_ARTICLES = [
  {
    id: "art-1",
    slug: "identify-original-1-mukhi-rudraksha",
    category: "rudraksha",
    categoryLabel: "Rudraksh Verification",
    readTime: "7 Min Read",
    title: "How to Identify an Original 1 Mukhi & 5 Mukhi Rudraksh: 7 Lab Checks",
    excerpt: "From natural cleft morphology and bead diameter calibration to internal chamber inspection—learn how natural seeds are verified.",
    author: "Maniesh RK Sharma",
    reads: 4210,
    status: "Live",
    featured: true,
    imageKey: "rudraksha",
    relatedProductId: "prod-5mukhi",
    sections: [
      {
        heading: "1. Natural Continuous Clefts (Mukhis)",
        body: "Natural Elaeocarpus beads show unbroken vertical grooves following organic cellular lines. Artificially carved beads display tool scratches inside shallow channels."
      },
      {
        heading: "2. X-Ray Internal Seed Chambers",
        body: "Non-destructive radiography counts the internal seed locules corresponding to the external Mukhis without harming the seed."
      },
      {
        heading: "3. Calibrated Millimetre Sizing (4–14 mm)",
        body: "Whether wearing an 8 mm daily strand or a 14 mm collector bead, uniform calliper sizing ensures balanced weight and comfort."
      }
    ],
    callout: "Avoid boiling-water or coin-rotation folklore tests—they swell natural cellulose. Verify with documented microscopic and X-ray lab reports where available."
  },
  {
    id: "art-2",
    slug: "1-mukhi-rudraksha-who-should-wear",
    category: "rudraksha",
    categoryLabel: "Rudraksh",
    readTime: "5 Min Read",
    title: "5 Mukhi & 1 Mukhi Rudraksh: Who Should Wear Which Bead?",
    excerpt: "Understand planetary alignment, daily Sattvic care, and how bead size affects japa vs pendant comfort.",
    author: "Maniesh RK Sharma",
    reads: 3180,
    status: "Live",
    imageKey: "heroNavagraha",
    relatedProductId: "prod-1mukhi",
    sections: [
      {
        heading: "Versatility of the 5 Mukhi Rudraksh",
        body: "Ruled by Guru (Brihaspati), 5 Mukhi beads in 6 mm to 10 mm diameters are widely worn by students, practitioners, and families alike."
      },
      {
        heading: "1 Mukhi Crescent Solar Focus",
        body: "Traditionally paired with morning meditation and clean cotton or gold-capped mounting."
      }
    ],
    callout: "Book a Vaidik Vidhya Astrology session to review your Lagna before selecting specialty gemstones or rare Mukhis."
  },
  {
    id: "art-3",
    slug: "how-to-wear-1-mukhi-rudraksha-rituals",
    category: "rituals",
    categoryLabel: "Rituals",
    readTime: "6 Min Read",
    title: "Purification, Prana Pratishtha & Sacred Space Care Rituals",
    excerpt: "Step-by-step morning purification with Ganga Jal, sandalwood mist, and mantra discipline.",
    author: "Acharya Devendra",
    reads: 2940,
    status: "Live",
    imageKey: "shriYantra",
    relatedProductId: "prod-yantra",
    sections: [
      {
        heading: "Clean Altar Preparation",
        body: "Refresh your home altar weekly with pure Chandan hydrosol mist and wipe metal Yantras dry with soft cotton."
      },
      {
        heading: "Mantra Consecration",
        body: "Facing East at sunrise, recite your chosen Beej mantra 108 times with focused breath."
      }
    ],
    callout: "Optional free blessing can be selected above Add to Cart on eligible studio products."
  },
  {
    id: "art-4",
    slug: "why-unheated-ceylon-pukhraj-matters",
    category: "gemstones",
    categoryLabel: "Gemstones",
    readTime: "4 Min Read",
    title: "Natural vs Treated Gemstones: Understanding Gemstone Reports",
    excerpt: "How to read refractive index, specific gravity, and thermal treatment notes honestly on every gemstone report.",
    author: "Maniesh RK Sharma",
    reads: 2150,
    status: "Draft",
    imageKey: "yellowSapphire",
    relatedProductId: "prod-pukhraj",
    sections: [
      {
        heading: "Untreated Crystal Integrity",
        body: "Independent gemological laboratories test via FTIR spectroscopy to distinguish natural untreated corundum from heated or glass-filled specimens."
      },
      {
        heading: "Honest Labelling Standard",
        body: "AstroLogical Solutions clearly states whether each stone is Natural Untreated, Heated, or Lab-Grown with zero exaggerated claims."
      }
    ],
    callout: "Verify the reference number printed inside your tamper-evident parcel."
  }
];
const INITIAL_SETTINGS = {
  businessLegalName: "AstroLogical Solutions",
  gstin: "",
  defaultGstPercent: 3,
  supportEmail: "support@astrologicalsolutions.in",
  supportPhone: "+91 98100 44210",
  shippingSla: "Insured Dispatch within 2–4 Business Days",
  dispatchAddress: "Shiva Aangan, Bachan Singh Colony, Lane No. 9, Muzaffarnagar, UP 251001",
  ga4MeasurementId: "",
  ga4Enabled: true,
  ga4EnhancedEcommerce: true,
  ga4StreamName: "AstroLogical Solutions Web",
  notificationTemplates: {
    orderConfirmSms: "Namaste {name}, your AstroLogical Solutions order {orderId} ({amount}) is confirmed. Track via Shiprocket once QC finishes.",
    whatsappDispatch: "Your certified parcel {orderId} has shipped via {courier} (AWB: {awb}).",
    consultationReminder: "Reminder: Your {service} consultation with {consultant} is scheduled on {date} at {slot}."
  }
};
const INITIAL_PROMOTIONAL_POPUP = {
  enabled: false,
  couponCode: "SHUBH10",
  title: "Unlock Sacred Collection Savings",
  description: "Apply your verified store coupon at checkout on certified Nepal Rudraksha, crystals & Pooja artifacts.",
  discountText: "10% OFF ORDERS ABOVE ₹2,000",
  bannerImageKey: "heroNavagraha",
  ctaLabel: "Claim Offer & Shop",
  ctaRoute: "shop",
  startsAt: "2026-01-01",
  endsAt: "2027-12-31",
  frequency: "once_per_session",
  updatedAt: "2026-12-18T00:00:00.000Z"
};
const INITIAL_AUDIT_LOG = [
  {
    id: "aud-1",
    timestamp: "14:22 IST · Maniesh RK",
    action: "Attached ISO Lab Cert LC-9921 to Order #ALS-8942"
  },
  {
    id: "aud-2",
    timestamp: "11:05 IST · Lab QC",
    action: "Verified 5 Mukhi 8 mm Nepal batch (14 units in stock)"
  },
  {
    id: "aud-3",
    timestamp: "Yesterday · Acharya",
    action: "Updated Shiprocket pickup rules & GST Invoice HSN presets"
  }
];
function formatINR(amount) {
  return "₹" + Math.round(amount).toLocaleString("en-IN");
}
export {
  IMAGE_MAP,
  INITIAL_ADDRESSES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ARTICLES,
  INITIAL_AUDIT_LOG,
  INITIAL_BANNERS,
  INITIAL_BOOKINGS,
  INITIAL_CART,
  INITIAL_CATEGORIES,
  INITIAL_CONSULTANTS,
  INITIAL_CONSULTATION_SERVICES,
  INITIAL_CONSULTATION_SLOTS,
  INITIAL_CONTACT_SUBMISSIONS,
  INITIAL_COUPONS,
  INITIAL_CUSTOMERS,
  INITIAL_FAQ_ITEMS,
  INITIAL_HERO_CONFIG,
  INITIAL_ORDERS,
  INITIAL_PAYMENT_LOG,
  INITIAL_POD_REQUESTS,
  INITIAL_PRODUCTS,
  INITIAL_PROFILE,
  INITIAL_PROMOTIONAL_POPUP,
  INITIAL_REFUNDS,
  INITIAL_REVIEWS,
  INITIAL_SEO_CONFIGS,
  INITIAL_SETTINGS,
  INITIAL_SHIPPING_RULE,
  INITIAL_SUBSCRIBERS,
  INITIAL_TICKETS,
  INITIAL_WHATSAPP_CONFIG,
  INITIAL_WHY_CHOOSE_US,
  MULANK_DATA,
  NAVAGRAHA_DATA,
  formatINR
};
