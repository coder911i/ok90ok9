import { createContext, useCallback, useContext, useEffect, useState } from "react";
const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English", native: "English", region: "Global" },
  { code: "hi", label: "Hindi", native: "हिन्दी", region: "India" },
  { code: "ta", label: "Tamil", native: "தமிழ்", region: "India" },
  { code: "te", label: "Telugu", native: "తెలుగు", region: "India" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ", region: "India" },
  { code: "ml", label: "Malayalam", native: "മലയാളം", region: "India" },
  { code: "bn", label: "Bengali", native: "বাংলা", region: "India" },
  { code: "mr", label: "Marathi", native: "मराठी", region: "India" },
  { code: "gu", label: "Gujarati", native: "ગુજરાતી", region: "India" },
  { code: "pa", label: "Punjabi", native: "ਪੰਜਾਬੀ", region: "India" },
  { code: "or", label: "Odia", native: "ଓଡ଼ିଆ", region: "India" },
  { code: "as", label: "Assamese", native: "অসমীয়া", region: "India" },
  { code: "ur", label: "Urdu", native: "اردو", region: "India" },
  { code: "sa", label: "Sanskrit", native: "संस्कृतम्", region: "India" },
  { code: "ne", label: "Nepali", native: "नेपाली", region: "India" },
  { code: "mai", label: "Maithili", native: "मैथिली", region: "India" },
  { code: "sd", label: "Sindhi", native: "سنڌي", region: "India" },
  { code: "si", label: "Sinhala", native: "සිංහල", region: "Global" },
  { code: "fr", label: "French", native: "Français", region: "Global" },
  { code: "es", label: "Spanish", native: "Español", region: "Global" },
  { code: "de", label: "German", native: "Deutsch", region: "Global" },
  { code: "it", label: "Italian", native: "Italiano", region: "Global" },
  { code: "pt", label: "Portuguese", native: "Português", region: "Global" },
  { code: "ru", label: "Russian", native: "Русский", region: "Global" },
  { code: "ar", label: "Arabic", native: "العربية", region: "Global" },
  { code: "fa", label: "Persian", native: "فارسی", region: "Global" },
  { code: "ja", label: "Japanese", native: "日本語", region: "Global" },
  { code: "ko", label: "Korean", native: "한국어", region: "Global" },
  { code: "zh-CN", label: "Chinese (Simplified)", native: "中文 (简体)", region: "Global" },
  { code: "zh-TW", label: "Chinese (Traditional)", native: "中文 (繁體)", region: "Global" },
  { code: "th", label: "Thai", native: "ไทย", region: "Global" },
  { code: "id", label: "Indonesian", native: "Bahasa Indonesia", region: "Global" },
  { code: "ms", label: "Malay", native: "Bahasa Melayu", region: "Global" },
  { code: "vi", label: "Vietnamese", native: "Tiếng Việt", region: "Global" },
  { code: "nl", label: "Dutch", native: "Nederlands", region: "Global" }
];
const DICTIONARY = {
  en: {
    heroEyebrow: "AstroLogical Solutions",
    heroTitle: "Authentic Spiritual Products & Astrology Solutions",
    heroDesc: "Discover thoughtfully curated gemstones, Rudraksha, malas, puja essentials, and Vastu remedies alongside trusted personal consultations.",
    shopAll: "Shop Products",
    freeKundali: "Explore Astrology Solutions",
    freeBenefitsLink: "Shipping & Order Information",
    navHome: "Home",
    navShop: "Shop",
    navKundali: "Free Kundali",
    navAstrology: "Astrology Services",
    navNumerology: "Numerology",
    navVastu: "Vastu",
    navJournal: "Journal",
    navAbout: "About Us",
    navContact: "Contact",
    navAccount: "My Account",
    catHeading: "Shop by Category",
    viewAllProducts: "View All Products",
    bestSellers: "Best Sellers",
    browseAll: "Browse All",
    newArrivals: "New Arrivals",
    exploreAll: "Explore All",
    journalHeading: "Guides & Insights",
    readAllArticles: "Read All Articles",
    readArticle: "Read Guide",
    productOnDemand: "Product on Demand",
    bookConsultation: "Book Consultation"
  },
  hi: {
    heroEyebrow: "AstroLogical Solutions",
    heroTitle: "विश्वसनीय आध्यात्मिक उत्पाद और ज्योतिष समाधान",
    heroDesc: "प्राकृतिक रत्न, रुद्राक्ष, माला, पूजा सामग्री और वास्तु उत्पादों के साथ व्यक्तिगत ज्योतिष, अंक ज्योतिष एवं वास्तु परामर्श।",
    shopAll: "उत्पाद देखें",
    freeKundali: "ज्योतिष सेवाएं देखें",
    freeBenefitsLink: "शिपिंग एवं ऑर्डर जानकारी",
    navHome: "होम",
    navShop: "शॉप",
    navKundali: "कुंडली",
    navAstrology: "ज्योतिष सेवाएं",
    navNumerology: "अंक ज्योतिष",
    navVastu: "वास्तु",
    navJournal: "लेख",
    navAbout: "हमारे बारे में",
    navContact: "संपर्क",
    navAccount: "मेरा खाता",
    catHeading: "श्रेणी के अनुसार चुनें",
    viewAllProducts: "सभी उत्पाद देखें",
    bestSellers: "लोकप्रिय उत्पाद",
    browseAll: "पूरा कैटलॉग देखें",
    newArrivals: "नए उत्पाद",
    exploreAll: "और देखें",
    journalHeading: "मार्गदर्शन एवं लेख",
    readAllArticles: "सभी लेख पढ़ें",
    readArticle: "लेख पढ़ें",
    productOnDemand: "कस्टम उत्पाद अनुरोध",
    bookConsultation: "परामर्श बुक करें"
  },
  ta: {
    heroEyebrow: "AstroLogical Solutions",
    heroTitle: "நம்பகமான ஆன்மீக பொருட்கள் மற்றும் ஜோதிட தீர்வுகள்",
    heroDesc: "இயற்கை ரத்தினங்கள், ருத்ராட்சம், மாலைகள், பூஜை மற்றும் வாஸ்து பொருட்களுடன் தனிப்பட்ட ஜோதிட ஆலோசனைகள்.",
    shopAll: "பொருட்களை காண்க",
    freeKundali: "ஜோதிட சேவைகள்",
    freeBenefitsLink: "ஷிப்பிங் மற்றும் ஆர்டர் தகவல்",
    navHome: "முகப்பு",
    navShop: "கடை",
    navKundali: "ஜாதகம்",
    navAstrology: "ஜோதிட சேவைகள்",
    navNumerology: "எண் கணிதம்",
    navVastu: "வாஸ்து",
    navJournal: "கட்டுரைகள்",
    navAbout: "எங்களைப் பற்றி",
    navContact: "தொடர்புக்கு",
    navAccount: "என் கணக்கு",
    catHeading: "வகையின் அடிப்படையில் தேர்வு செய்க",
    viewAllProducts: "அனைத்து பொருட்களையும் காண்க",
    bestSellers: "பிரபலமானவை",
    browseAll: "அனைத்தும் காண்க",
    newArrivals: "புதிய வரவுகள்",
    exploreAll: "மேலும் காண்க",
    journalHeading: "வழிகாட்டிகள் மற்றும் கட்டுரைகள்",
    readAllArticles: "அனைத்து கட்டுரைகளும்",
    readArticle: "கட்டுரை படிக்க",
    productOnDemand: "தேவைக்கேற்ப பொருள்",
    bookConsultation: "ஆலோசனை முன்பதிவு"
  }
};
const STORAGE_KEY = "als_site_language";
function setGoogleTranslateCookie(langCode) {
  if (typeof document === "undefined") return;
  const host = window.location.hostname;
  if (langCode === "en") {
    document.cookie = "googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    document.cookie = `googtrans=; path=/; domain=${host}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    document.cookie = `googtrans=; path=/; domain=.${host}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  } else {
    const val = `/en/${langCode}`;
    document.cookie = `googtrans=${val}; path=/`;
    if (host.includes(".")) {
      document.cookie = `googtrans=${val}; path=/; domain=${host}`;
    }
  }
}
function triggerGoogleTranslateSelect(langCode) {
  if (typeof document === "undefined") return false;
  const select = document.querySelector("select.goog-te-combo");
  if (!select) return false;
  select.value = langCode === "en" ? "" : langCode;
  select.dispatchEvent(new Event("change"));
  return true;
}
function ensureGoogleTranslateLoaded(onReady) {
  if (typeof document === "undefined") return;
  if (!document.getElementById("google_translate_element")) {
    const mount = document.createElement("div");
    mount.id = "google_translate_element";
    mount.className = "sr-only";
    mount.setAttribute("aria-hidden", "true");
    document.body.appendChild(mount);
  }
  if (window.google?.translate?.TranslateElement) {
    onReady?.();
    return;
  }
  window.googleTranslateElementInit = () => {
    try {
      new window.google.translate.TranslateElement(
        {
          pageLanguage: "en",
          includedLanguages: SUPPORTED_LANGUAGES.map((l) => l.code).join(","),
          autoDisplay: false
        },
        "google_translate_element"
      );
      window.setTimeout(() => onReady?.(), 250);
    } catch {
    }
  };
  if (!document.getElementById("google-translate-script")) {
    const script = document.createElement("script");
    script.id = "google-translate-script";
    script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    document.body.appendChild(script);
  }
}
const LanguageContext = createContext(null);
const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    if (typeof window === "undefined") return "en";
    const saved = window.localStorage.getItem(STORAGE_KEY) || "en";
    return SUPPORTED_LANGUAGES.some((l) => l.code === saved) ? saved : "en";
  });
  const applyLanguage = useCallback((code) => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = code;
      document.documentElement.dir = code === "ar" || code === "ur" || code === "fa" || code === "sd" ? "rtl" : "ltr";
    }
    setGoogleTranslateCookie(code);
    if (code === "en") {
      const resetOk = triggerGoogleTranslateSelect("en");
      if (!resetOk && typeof window !== "undefined" && document.body.classList.contains("translated-ltr")) {
        window.location.reload();
      }
      return;
    }
    ensureGoogleTranslateLoaded(() => {
      if (!triggerGoogleTranslateSelect(code)) {
        window.setTimeout(() => triggerGoogleTranslateSelect(code), 600);
      }
    });
  }, []);
  useEffect(() => {
    if (language !== "en") {
      applyLanguage(language);
    } else if (typeof document !== "undefined") {
      document.documentElement.lang = "en";
      document.documentElement.dir = "ltr";
    }
  }, [language, applyLanguage]);
  const setLanguage = useCallback(
    (code) => {
      const valid = SUPPORTED_LANGUAGES.some((l) => l.code === code) ? code : "en";
      setLanguageState(valid);
      try {
        window.localStorage.setItem(STORAGE_KEY, valid);
      } catch {
      }
      applyLanguage(valid);
    },
    [applyLanguage]
  );
  const t = useCallback(
    (key) => {
      return DICTIONARY[language]?.[key] ?? DICTIONARY.en[key] ?? key;
    },
    [language]
  );
  const currentLanguage = SUPPORTED_LANGUAGES.find((l) => l.code === language) ?? SUPPORTED_LANGUAGES[0];
  return <LanguageContext.Provider
    value={{ language, currentLanguage, setLanguage, t, languages: SUPPORTED_LANGUAGES }}
  >
      {children}
    </LanguageContext.Provider>;
};
function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
export {
  LanguageProvider,
  SUPPORTED_LANGUAGES,
  useLanguage
};
