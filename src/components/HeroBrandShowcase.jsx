import { Suspense, lazy, useEffect, useRef, useState } from "react";

const KailashStoryCanvas = lazy(() =>
  import("./KailashStoryCanvas").then((m) => ({ default: m.KailashStoryCanvas }))
);

const CHAPTERS = [
  {
    id: "dawn",
    numeral: "I",
    eyebrow: "Mount Kailash · Lake Mansarovar",
    title: "Where earth meets",
    accent: "cosmic stillness.",
    line: "Golden dawn over sacred Himalayan waters.",
    range: [0.0, 0.27]
  },
  {
    id: "ascent",
    numeral: "II",
    eyebrow: "The Sacred Ascent",
    title: "Through ancient mist,",
    accent: "toward clarity.",
    line: "Golden light breaks across timeless Himalayan ridges.",
    range: [0.27, 0.55]
  },
  {
    id: "alignment",
    numeral: "III",
    eyebrow: "Jyotisha · Vedic Alignment",
    title: "Every moment inscribed",
    accent: "in celestial rhythm.",
    line: "Precision born of ancient astronomy and sacred tradition.",
    range: [0.55, 0.80]
  },
  {
    id: "darshan",
    numeral: "IV",
    eyebrow: "Darshan of Mahadev",
    title: "Sacred essentials, crafted",
    accent: "for daily harmony.",
    line: "Energized Rudraksha, certified gemstones & Vedic guidance.",
    range: [0.80, 1.01]
  }
];

function computeChapterOpacity(p, start, end, isFirst, isLast) {
  const fadeIn = isFirst ? 1 : Math.min(1, Math.max(0, (p - (start - 0.06)) / 0.08));
  const fadeOut = isLast ? 1 : Math.min(1, Math.max(0, (end + 0.05 - p) / 0.08));
  return fadeIn * fadeOut;
}

const HeroBrandShowcase = ({ headline }) => {
  const trackRef = useRef(null);
  const progressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const barRef = useRef(null);
  const hintRef = useRef(null);
  const chapterRefs = useRef([]);
  const dotRefs = useRef([]);

  const [headerHeight, setHeaderHeight] = useState(130);
  const [mount3D, setMount3D] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  // Measure sticky <header> height accurately across mobile, tablet, and desktop
  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const sync = () => {
      const h = Math.round(header.getBoundingClientRect().height);
      if (h > 40 && h < 260) setHeaderHeight(h);
    };
    sync();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    ro?.observe(header);
    window.addEventListener("resize", sync, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, []);

  // Mount WebGL scene right after first paint so LCP poster paints instantaneously
  useEffect(() => {
    let rafId = 0;
    let timerId = 0;
    const kick = () => setMount3D(true);
    rafId = window.requestAnimationFrame(() => {
      timerId = window.setTimeout(kick, 40);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, []);

  // Smooth scroll progress + direct DOM chapter choreography (zero React re-renders during scroll)
  useEffect(() => {
    const updateDOM = () => {
      const track = trackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const stageHeight = Math.max(window.innerHeight - headerHeight, 420);
      const scrollable = Math.max(rect.height - stageHeight, 1);
      const raw = (headerHeight - rect.top) / scrollable;
      const p = Math.min(1, Math.max(0, raw));
      progressRef.current = p;

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      if (hintRef.current) {
        const hintAlpha = Math.max(0, 1 - p / 0.14);
        hintRef.current.style.opacity = hintAlpha.toFixed(3);
        hintRef.current.style.transform = `translateY(${((1 - hintAlpha) * 12).toFixed(1)}px)`;
      }

      CHAPTERS.forEach((ch, idx) => {
        const isFirst = idx === 0;
        const isLast = idx === CHAPTERS.length - 1;
        const alpha = computeChapterOpacity(p, ch.range[0], ch.range[1], isFirst, isLast);
        const el = chapterRefs.current[idx];
        if (el) {
          el.style.opacity = alpha.toFixed(3);
          const center = (ch.range[0] + ch.range[1]) * 0.5;
          const shift = Math.max(-18, Math.min(18, (p - center) * -120));
          el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
          el.style.pointerEvents = isLast && alpha > 0.5 ? "auto" : "none";
        }
        const dot = dotRefs.current[idx];
        if (dot) {
          const isCurrent = isLast
            ? p >= ch.range[0] - 0.02
            : isFirst
              ? p < ch.range[1] - 0.02
              : p >= ch.range[0] - 0.02 && p < ch.range[1] - 0.02;
          dot.style.opacity = isCurrent ? "1" : "0.42";
          dot.style.transform = isCurrent ? "scaleX(1)" : "scaleX(0.55)";
          dot.style.backgroundColor = isCurrent ? "#E6C265" : "#FAF4E8";
        }
      });
    };

    const onScroll = () => updateDOM();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateDOM();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headerHeight]);

  // Subtle pointer & touch parallax
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced) return;

    const onPointer = (e) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    };

    const onTouch = (e) => {
      const t = e.touches?.[0];
      if (!t) return;
      const nx = (t.clientX / Math.max(window.innerWidth, 1) - 0.5) * 1.4;
      const ny = (t.clientY / Math.max(window.innerHeight, 1) - 0.5) * 0.9;
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("touchmove", onTouch);
    };
  }, []);

  const jumpToChapter = (idx) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const stageHeight = Math.max(window.innerHeight - headerHeight, 420);
    const scrollable = Math.max(rect.height - stageHeight, 1);
    const targetP = idx === 0 ? 0 : idx === CHAPTERS.length - 1 ? 0.96 : (CHAPTERS[idx].range[0] + CHAPTERS[idx].range[1]) * 0.5;
    window.scrollTo({
      top: trackTop - headerHeight + targetP * scrollable,
      behavior: "smooth"
    });
  };

  const skipPastStory = () => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const targetY = window.scrollY + rect.bottom - headerHeight;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  return (
    <section
      ref={trackRef}
      aria-label="Sacred Ascent to Mount Kailash"
      className="relative w-full h-[340svh] sm:h-[380svh] bg-[#040816]"
    >
      <div
        className="sticky z-10 w-full overflow-hidden bg-[#040816] select-none"
        style={{
          top: `${headerHeight}px`,
          height: `calc(100svh - ${headerHeight}px)`,
          minHeight: "420px"
        }}
      >
        {/* Instant LCP responsive poster (mobile 9:16 vs desktop 16:9) */}
        <picture
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full transition-opacity duration-700 ${
            canvasReady ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          <source media="(max-width: 767px)" srcSet="/assets/story/ch1-m.jpg" />
          <img
            src="/assets/story/ch1-d.jpg"
            alt="Dawn at Mount Kailash and Lake Mansarovar"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="w-full h-full object-cover object-center"
          />
        </picture>

        {/* Real-time WebGL Cinema Story Engine (Depth Parallax, Mist, God Rays, Bokeh Sparks, Lake Shimmer) */}
        {mount3D && (
          <Suspense fallback={null}>
            <KailashStoryCanvas
              storyProgressRef={progressRef}
              pointerRef={pointerRef}
              onReady={() => setCanvasReady(true)}
            />
          </Suspense>
        )}

        {/* Crisp atmospheric bottom scrim for typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] z-[2] bg-gradient-to-t from-[#040816]/90 via-[#040816]/42 to-transparent"
        />

        {/* Story Chapter Captions (cross-faded on GPU transform/opacity) */}
        <div className="pointer-events-none absolute inset-0 z-[3] flex items-end justify-center px-5 sm:px-10 pb-[56px] sm:pb-12">
          <div className="relative w-full max-w-2xl h-[180px] sm:h-[200px]">
            {CHAPTERS.map((ch, idx) => {
              const isLast = idx === CHAPTERS.length - 1;
              return (
                <div
                  key={ch.id}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  style={{ opacity: idx === 0 ? 1 : 0 }}
                  className="absolute inset-x-0 bottom-0 flex flex-col items-center text-center will-change-transform"
                >
                  <div className="inline-flex items-center gap-2.5 mb-2">
                    <span className="h-[1px] w-5 bg-[#E6C265]/75" aria-hidden="true" />
                    <span className="font-label text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F2D17A] drop-shadow-[0_2px_8px_rgba(4,8,22,0.95)]">
                      {ch.numeral} &middot; {ch.eyebrow}
                    </span>
                    <span className="h-[1px] w-5 bg-[#E6C265]/75" aria-hidden="true" />
                  </div>

                  {isLast ? (
                    <h1 className="font-headline text-[24px] sm:text-[36px] lg:text-[42px] leading-[1.08] font-medium text-[#FAF4E8] tracking-[-0.015em] drop-shadow-[0_4px_20px_rgba(4,8,22,0.98)]">
                      {headline || (
                        <>
                          {ch.title}{" "}
                          <em className="italic font-normal text-[#F2CB63]">{ch.accent}</em>
                        </>
                      )}
                    </h1>
                  ) : (
                    <h2 className="font-headline text-[30px] sm:text-[44px] lg:text-[50px] leading-[1.06] font-medium text-[#FAF4E8] tracking-[-0.015em] drop-shadow-[0_4px_20px_rgba(4,8,22,0.98)]">
                      {ch.title}
                      <br />
                      <em className="italic font-normal text-[#F2CB63]">{ch.accent}</em>
                    </h2>
                  )}

                  <p className="mt-2.5 font-body text-[12.5px] sm:text-[14.5px] text-[#EDE5D5]/90 max-w-md leading-relaxed drop-shadow-[0_2px_10px_rgba(4,8,22,0.95)]">
                    {ch.line}
                  </p>

                  {isLast && (
                    <button
                      type="button"
                      onClick={skipPastStory}
                      className="mt-3.5 inline-flex items-center gap-2 font-label text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#F2D17A] hover:text-[#FAF4E8] border-b border-[#E6C265]/60 pb-1 transition-colors cursor-pointer"
                    >
                      <span>Enter the Sanctuary</span>
                      <span aria-hidden="true">↓</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right-edge Minimal Chapter Index Rail (Tappable on Mobile & Desktop) */}
        <nav
          aria-label="Story chapters"
          className="absolute right-3.5 sm:right-6 top-1/2 -translate-y-1/2 z-[4] flex flex-col items-end gap-3.5"
        >
          {CHAPTERS.map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => jumpToChapter(idx)}
              aria-label={`Jump to chapter ${ch.numeral}: ${ch.eyebrow}`}
              className="group flex items-center gap-2 py-1 pl-3 cursor-pointer"
            >
              <span className="hidden sm:inline font-label text-[9.5px] tracking-[0.16em] text-[#FAF4E8]/60 group-hover:text-[#F2D17A] transition-colors">
                {ch.numeral}
              </span>
              <span
                ref={(el) => {
                  dotRefs.current[idx] = el;
                }}
                style={{
                  transformOrigin: "right center",
                  opacity: idx === 0 ? 1 : 0.42,
                  transform: idx === 0 ? "scaleX(1)" : "scaleX(0.55)",
                  backgroundColor: idx === 0 ? "#E6C265" : "#FAF4E8"
                }}
                className="block w-6 sm:w-8 h-[2px] rounded-full transition-[opacity,transform,background-color] duration-300"
              />
            </button>
          ))}
        </nav>

        {/* Scroll to Ascend Cue (Chapter I only) */}
        <div
          ref={hintRef}
          className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-[4] flex flex-col items-center gap-1 transition-opacity duration-200"
        >
          <span className="font-label text-[9.5px] uppercase tracking-[0.24em] text-[#F2D17A]/85">
            Scroll to ascend
          </span>
          <span className="block w-[1px] h-4 bg-gradient-to-b from-[#E6C265] to-transparent animate-pulse" />
        </div>

        {/* Bottom Hairline Golden Progress Rail */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] z-[5] bg-white/10">
          <div
            ref={barRef}
            style={{ transformOrigin: "left center", transform: "scaleX(0)" }}
            className="h-full w-full bg-gradient-to-r from-[#C89B3C] via-[#F5D67B] to-[#FAF4E8]"
          />
        </div>
      </div>
    </section>
  );
};

export { HeroBrandShowcase };
