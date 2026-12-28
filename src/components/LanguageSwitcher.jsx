import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
const LanguageSwitcher = ({ compact = false }) => {
  const { language, currentLanguage, setLanguage, languages } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef(null);
  useEffect(() => {
    const onDocClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);
  const filtered = query.trim() ? languages.filter(
    (l) => l.label.toLowerCase().includes(query.toLowerCase()) || l.native.toLowerCase().includes(query.toLowerCase()) || l.code.toLowerCase().includes(query.toLowerCase())
  ) : languages;
  const indian = filtered.filter((l) => l.region === "India");
  const global = filtered.filter((l) => l.region === "Global");
  const compactCode = currentLanguage.code.split("-")[0].slice(0, 2).toUpperCase();
  return <div className="sm:relative" ref={ref}>
      <button
    type="button"
    onClick={() => setOpen((v) => !v)}
    aria-expanded={open}
    aria-label="Select website language"
    className={`inline-flex items-center justify-center rounded-full font-label font-semibold transition-colors cursor-pointer notranslate shrink-0 ${compact ? "h-8 px-2.5 border border-[#E8E0D4] bg-[#FDFBF5] hover:border-[#8B4726] hover:bg-[#F5EFE4] text-[#221C18] text-[11px] tracking-[0.04em] gap-1" : "min-h-[40px] px-3 border border-[#E8E0D4] bg-white hover:border-[#221C18] text-[#221C18] gap-1.5 text-xs"}`}
  >
        {!compact && <span className="material-symbols-outlined text-[17px] text-[#8B4726]" aria-hidden="true">
            translate
          </span>}
        <span>{compactCode}</span>
        <ChevronDown
    className={compact ? "w-3.5 h-3.5 text-[#8B4726] shrink-0" : "w-4 h-4 opacity-70 shrink-0"}
    strokeWidth={2.2}
    aria-hidden="true"
  />
      </button>

      {open && <div
    className="absolute inset-x-3 top-full mt-1.5 sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-1.5 sm:w-72 rounded-[6px] bg-white p-3 z-50 border border-[#E8E0D4] shadow-lg notranslate"
    role="dialog"
    aria-label="Language selector"
  >
          <div className="mb-2">
            <input
    type="search"
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    placeholder="Search 35 languages (Hindi, Tamil...)"
    className="w-full h-9 px-3 rounded-[4px] border border-[#D5CEC2] bg-[#FDFBF5] text-xs text-[#221C18] focus:outline-none focus:bg-white focus:border-[#221C18]"
  />
          </div>

          <div className="max-h-72 overflow-y-auto flex flex-col gap-2 pr-1">
            {indian.length > 0 && <div>
                <p className="font-label text-[10px] uppercase tracking-wider text-[#8B4726] font-semibold px-2 pb-1">
                  Indian Languages
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {indian.map((lang) => {
    const active = lang.code === language;
    return <button
      key={lang.code}
      type="button"
      onClick={() => {
        setLanguage(lang.code);
        setOpen(false);
        setQuery("");
      }}
      className={`text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between gap-1 ${active ? "bg-slate-100 text-[#8B4726] font-semibold" : "hover:bg-slate-50 text-slate-700"}`}
    >
                        <div className="min-w-0 flex flex-col">
                          <span className="truncate">{lang.native}</span>
                          <span className={`text-[10px] truncate ${active ? "text-[#8B4726]/80" : "text-slate-500"}`}>
                            {lang.label}
                          </span>
                        </div>
                        {active && <Check className="w-3.5 h-3.5 shrink-0 text-[#8B4726]" strokeWidth={2.5} aria-hidden="true" />}
                      </button>;
  })}
                </div>
              </div>}

            {global.length > 0 && <div>
                <p className="font-label text-[10px] uppercase tracking-wider text-[#8B4726] font-semibold px-2 pb-1">
                  Global Languages
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {global.map((lang) => {
    const active = lang.code === language;
    return <button
      key={lang.code}
      type="button"
      onClick={() => {
        setLanguage(lang.code);
        setOpen(false);
        setQuery("");
      }}
      className={`text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between gap-1 ${active ? "bg-slate-100 text-[#8B4726] font-semibold" : "hover:bg-slate-50 text-slate-700"}`}
    >
                        <div className="min-w-0 flex flex-col">
                          <span className="truncate">{lang.native}</span>
                          <span className={`text-[10px] truncate ${active ? "text-[#8B4726]/80" : "text-slate-500"}`}>
                            {lang.label}
                          </span>
                        </div>
                        {active && <Check className="w-3.5 h-3.5 shrink-0 text-[#8B4726]" strokeWidth={2.5} aria-hidden="true" />}
                      </button>;
  })}
                </div>
              </div>}

            {filtered.length === 0 && <p className="text-center text-xs text-slate-500 py-4">No matching language</p>}
          </div>
        </div>}
    </div>;
};
export {
  LanguageSwitcher
};
