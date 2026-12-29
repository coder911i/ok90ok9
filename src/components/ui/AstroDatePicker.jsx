import { useEffect, useMemo, useRef, useState } from "react";

const MONTHS_FULL = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];
const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function pad2(n) {
  return String(n).padStart(2, "0");
}

function parseIso(iso) {
  if (!iso || typeof iso !== "string") return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function toIso(year, month, day) {
  return `${String(year).padStart(4, "0")}-${pad2(month)}-${pad2(day)}`;
}

function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

const AstroDatePicker = ({
  label,
  value = "",
  onChange,
  minYear = 1920,
  maxYear,
  minDate,
  maxDate,
  required = false,
  helperText,
  errorText,
  dark = false,
  allowClear = true,
  placeholder = "Select date (DD/MM/YYYY)",
  containerClassName = "",
  className = ""
}) => {
  const currentYear = new Date().getFullYear();
  const isBirthField = typeof label === "string" && /birth|dob|janma/i.test(label);
  const resolvedMinYear = minDate && parseIso(minDate) ? parseIso(minDate).year : minYear;
  const resolvedMaxYear =
    maxDate && parseIso(maxDate)
      ? parseIso(maxDate).year
      : maxYear ?? (isBirthField ? currentYear : currentYear + 5);

  const parsed = useMemo(() => parseIso(value), [value]);
  const defaultYear = parsed?.year ?? (isBirthField ? 1996 : currentYear);
  const defaultMonth = parsed?.month ?? (isBirthField ? 1 : new Date().getMonth() + 1);

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(defaultYear);
  const [viewMonth, setViewMonth] = useState(defaultMonth);
  const [manualText, setManualText] = useState(
    parsed ? `${pad2(parsed.day)}/${pad2(parsed.month)}/${parsed.year}` : ""
  );
  const [manualError, setManualError] = useState(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
      setManualText(`${pad2(parsed.day)}/${pad2(parsed.month)}/${parsed.year}`);
      setManualError(null);
    } else {
      setManualText("");
    }
  }, [parsed]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const today = useMemo(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      iso: toIso(now.getFullYear(), now.getMonth() + 1, now.getDate())
    };
  }, []);

  const yearsList = useMemo(() => {
    const list = [];
    for (let y = resolvedMaxYear; y >= resolvedMinYear; y--) list.push(y);
    return list;
  }, [resolvedMinYear, resolvedMaxYear]);

  const decadeOptions = useMemo(() => {
    const span = resolvedMaxYear - resolvedMinYear;
    if (span < 25) return [];
    const presets = isBirthField
      ? [2010, 2000, 1990, 1980, 1970, 1960, 1950]
      : [currentYear + 2, currentYear + 1, currentYear, currentYear - 1, currentYear - 5];
    return presets.filter((y) => y >= resolvedMinYear && y <= resolvedMaxYear);
  }, [resolvedMinYear, resolvedMaxYear, isBirthField, currentYear]);

  const calendarCells = useMemo(() => {
    const firstDow = new Date(Date.UTC(viewYear, viewMonth - 1, 1)).getUTCDay();
    const totalDays = daysInMonth(viewYear, viewMonth);
    const prevMonth = viewMonth === 1 ? 12 : viewMonth - 1;
    const prevYear = viewMonth === 1 ? viewYear - 1 : viewYear;
    const prevDays = daysInMonth(prevYear, prevMonth);
    const cells = [];
    for (let i = firstDow - 1; i >= 0; i--) {
      const d = prevDays - i;
      cells.push({ year: prevYear, month: prevMonth, day: d, inCurrentMonth: false, iso: toIso(prevYear, prevMonth, d) });
    }
    for (let d = 1; d <= totalDays; d++) {
      cells.push({ year: viewYear, month: viewMonth, day: d, inCurrentMonth: true, iso: toIso(viewYear, viewMonth, d) });
    }
    const nextMonth = viewMonth === 12 ? 1 : viewMonth + 1;
    const nextYear = viewMonth === 12 ? viewYear + 1 : viewYear;
    let nextDay = 1;
    while (cells.length < 42) {
      cells.push({ year: nextYear, month: nextMonth, day: nextDay, inCurrentMonth: false, iso: toIso(nextYear, nextMonth, nextDay) });
      nextDay++;
    }
    return cells;
  }, [viewYear, viewMonth]);

  const isDisabledIso = (iso) => {
    if (minDate && iso < minDate) return true;
    if (maxDate && iso > maxDate) return true;
    return false;
  };

  const emitChange = (iso) => {
    onChange?.(iso);
  };

  const selectDate = (year, month, day) => {
    const clampedY = Math.min(Math.max(year, resolvedMinYear), resolvedMaxYear);
    const iso = toIso(clampedY, month, day);
    if (isDisabledIso(iso)) return;
    emitChange(iso);
    setViewYear(clampedY);
    setViewMonth(month);
    setManualError(null);
    setOpen(false);
  };

  const handleManualInput = (raw) => {
    const digits = raw.replace(/\D/g, "").slice(0, 8);
    let formatted = digits;
    if (digits.length > 4) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    } else if (digits.length > 2) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    setManualText(formatted);
    setManualError(null);
    if (digits.length === 8) {
      const d = Number(digits.slice(0, 2));
      const m = Number(digits.slice(2, 4));
      const y = Number(digits.slice(4, 8));
      if (y < resolvedMinYear || y > resolvedMaxYear) {
        setManualError(`Year must be ${resolvedMinYear}–${resolvedMaxYear}`);
        return;
      }
      if (m < 1 || m > 12) {
        setManualError("Month must be 01–12");
        return;
      }
      const maxD = daysInMonth(y, m);
      if (d < 1 || d > maxD) {
        setManualError(`Day must be 01–${pad2(maxD)}`);
        return;
      }
      const iso = toIso(y, m, d);
      if (isDisabledIso(iso)) {
        setManualError("Date outside allowed range");
        return;
      }
      setViewYear(y);
      setViewMonth(m);
      emitChange(iso);
    }
  };

  const goPrevMonth = () => {
    if (viewMonth === 1) {
      if (viewYear > resolvedMinYear) {
        setViewYear((y) => y - 1);
        setViewMonth(12);
      }
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 12) {
      if (viewYear < resolvedMaxYear) {
        setViewYear((y) => y + 1);
        setViewMonth(1);
      }
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const displayLabel = parsed
    ? `${pad2(parsed.day)} ${MONTHS_SHORT[parsed.month - 1]} ${parsed.year}`
    : placeholder;

  return (
    <div className={`flex flex-col gap-1 min-w-0 relative ${containerClassName}`} ref={containerRef}>
      {label && (
        <span
          className={`font-label text-[11.5px] font-medium ${dark ? "text-dark-on-surface-variant" : "text-[#221C18]"}`}
        >
          {label}
          {required && <span className="text-[#8B4726] ml-0.5">*</span>}
        </span>
      )}

      <input type="hidden" value={value} required={required} />

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`w-full max-w-full min-w-0 box-border rounded-[12px] px-3.5 py-2.5 font-body text-sm font-medium flex items-center justify-between gap-2 text-left cursor-pointer tabular-nums transition-colors ${
          dark
            ? "glass-input-dark"
            : "bg-[#FDFBF5] border border-[#DFCEB0] text-[#221C18] hover:border-[#8B4726]"
        } ${open ? "border-[#8B4726] ring-2 ring-[#8B4726]/15" : ""} ${errorText ? "border-error" : ""} ${className}`}
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          <span className="material-symbols-outlined text-[18px] text-[#8B4726] shrink-0" aria-hidden="true">
            calendar_month
          </span>
          <span className={`truncate ${parsed ? (dark ? "text-white font-medium" : "text-[#221C18] font-medium") : "text-[#7A7168]"}`}>
            {displayLabel}
          </span>
        </span>
        <span className="material-symbols-outlined text-[18px] text-[#7A7168] shrink-0" aria-hidden="true">
          {open ? "expand_less" : "expand_more"}
        </span>
      </button>

      {errorText && <span className="font-body text-[11.5px] text-error">{errorText}</span>}
      {!errorText && helperText && (
        <span className={`font-body text-[11.5px] ${dark ? "text-dark-on-surface-variant" : "text-[#625B54]"}`}>
          {helperText}
        </span>
      )}

      {open && (
        <>
          <div
            className="sm:hidden fixed inset-0 z-50 bg-[#221C18]/45 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          <div
            role="dialog"
            aria-label={label || "Choose Date"}
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 sm:translate-y-0 sm:inset-x-auto sm:absolute sm:top-full sm:mt-1.5 sm:left-0 sm:right-auto z-[60] w-[calc(100vw-32px)] sm:w-[328px] max-w-full rounded-[18px] bg-white border border-[#DFCEB0] shadow-[0_24px_56px_-14px_rgba(24,18,12,0.28)] overflow-hidden"
          >
            {/* Header with instant DD/MM/YYYY typing */}
            <div className="bg-[linear-gradient(90deg,#1C2A39_0%,#2B221B_100%)] text-white px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex flex-col min-w-0">
                <span className="font-label text-[10px] uppercase tracking-[0.14em] text-[#EED9A8] font-semibold">
                  {parsed ? `${pad2(parsed.day)} ${MONTHS_FULL[parsed.month - 1]} ${parsed.year}` : "Fast Date Selector"}
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={manualText}
                  onChange={(e) => handleManualInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && manualText.length === 10 && !manualError) {
                      e.preventDefault();
                      setOpen(false);
                    }
                  }}
                  placeholder="Type DD/MM/YYYY"
                  aria-label="Type date DD/MM/YYYY"
                  className="bg-transparent border-0 outline-none p-0 text-[15px] font-mono font-semibold text-white placeholder:text-white/55 tracking-wide w-[150px]"
                />
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close calendar"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">close</span>
              </button>
            </div>

            {manualError && (
              <div className="px-3.5 py-1.5 bg-error/10 border-b border-error/20 font-label text-[11px] text-error">
                {manualError}
              </div>
            )}

            {/* Instant Month + Year Dropdowns — ZERO scrolling to reach any year */}
            <div className="px-3 py-2.5 bg-[#FDFBF5] border-b border-[#EAE0CB] flex flex-col gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrevMonth}
                  aria-label="Previous month"
                  disabled={viewYear === resolvedMinYear && viewMonth === 1}
                  className="w-8 h-8 rounded-lg border border-[#E2D6C3] bg-white hover:border-[#8B4726] hover:text-[#8B4726] disabled:opacity-35 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_left</span>
                </button>

                <select
                  aria-label="Select month"
                  value={viewMonth}
                  onChange={(e) => setViewMonth(Number(e.target.value))}
                  className="flex-1 h-8 rounded-lg border border-[#E2D6C3] bg-white px-2 font-title text-[12.5px] font-semibold text-[#221C18] focus:outline-none focus:border-[#8B4726] cursor-pointer"
                >
                  {MONTHS_FULL.map((m, idx) => (
                    <option key={m} value={idx + 1}>{m}</option>
                  ))}
                </select>

                <select
                  aria-label="Select year"
                  value={viewYear}
                  onChange={(e) => setViewYear(Number(e.target.value))}
                  className="w-[82px] h-8 rounded-lg border border-[#C3A362] bg-white px-1.5 font-mono text-[12.5px] font-bold text-[#8B4726] focus:outline-none focus:border-[#8B4726] cursor-pointer tabular-nums"
                >
                  {yearsList.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={goNextMonth}
                  aria-label="Next month"
                  disabled={viewYear === resolvedMaxYear && viewMonth === 12}
                  className="w-8 h-8 rounded-lg border border-[#E2D6C3] bg-white hover:border-[#8B4726] hover:text-[#8B4726] disabled:opacity-35 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_right</span>
                </button>
              </div>

              {/* Quick 1-Tap Year Jump Pills */}
              {decadeOptions.length > 0 && (
                <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {decadeOptions.map((y) => (
                    <button
                      key={y}
                      type="button"
                      onClick={() => setViewYear(y)}
                      className={`px-2 py-0.5 rounded-md font-mono text-[10.5px] font-semibold shrink-0 transition-colors cursor-pointer ${
                        viewYear === y
                          ? "bg-[#8B4726] text-white"
                          : "bg-[#F2E9D9] text-[#4A423C] hover:bg-[#E5D5BA]"
                      }`}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 7-column Days Grid */}
            <div className="p-2.5 bg-white">
              <div className="grid grid-cols-7 gap-0.5 mb-1">
                {WEEKDAYS.map((wd, idx) => (
                  <div
                    key={wd}
                    className={`text-center font-label text-[10.5px] font-semibold py-1 ${
                      idx === 0 ? "text-[#8B4726]" : "text-[#6B6057]"
                    }`}
                  >
                    {wd}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-0.5">
                {calendarCells.map((cell) => {
                  const isSelected = value === cell.iso;
                  const isToday = cell.iso === today.iso;
                  const disabled = cell.year < resolvedMinYear || cell.year > resolvedMaxYear || isDisabledIso(cell.iso);
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      disabled={disabled}
                      onClick={() => selectDate(cell.year, cell.month, cell.day)}
                      className={`h-8 rounded-lg font-mono text-[12px] tabular-nums flex items-center justify-center transition-colors cursor-pointer disabled:opacity-25 disabled:pointer-events-none ${
                        isSelected
                          ? "bg-[#8B4726] text-white font-bold shadow-xs"
                          : isToday
                            ? "bg-[#FAF0DC] text-[#8B4726] font-semibold border border-[#C3A362]"
                            : cell.inCurrentMonth
                              ? "text-[#221C18] hover:bg-[#F5EFE4] hover:text-[#8B4726] font-medium"
                              : "text-[#A69C91] hover:bg-[#FAF7F2]"
                      }`}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Compact Footer */}
            <div className="px-3 py-2 bg-[#FDFBF5] border-t border-[#EAE0CB] flex items-center justify-between gap-2">
              {allowClear && value ? (
                <button
                  type="button"
                  onClick={() => {
                    emitChange("");
                    setManualText("");
                    setOpen(false);
                  }}
                  className="font-label text-[11px] font-semibold text-[#6B6057] hover:text-error cursor-pointer"
                >
                  Clear
                </button>
              ) : (
                <span className="font-label text-[10.5px] text-[#7B7168]">
                  Instant year dropdown above
                </span>
              )}

              <button
                type="button"
                disabled={isDisabledIso(today.iso)}
                onClick={() => selectDate(today.year, today.month, today.day)}
                className="px-3 py-1 rounded-full bg-white border border-[#C3A362] hover:bg-[#8B4726] hover:border-[#8B4726] hover:text-white text-[#8B4726] font-label text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-40"
              >
                Today
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export { AstroDatePicker };
