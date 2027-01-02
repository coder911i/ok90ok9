import { Suspense, lazy, useEffect, useRef, useState } from "react";

const ShivaCelestialCanvas = lazy(() =>
  import("./ShivaCelestialCanvas").then((m) => ({ default: m.ShivaCelestialCanvas }))
);

const HeroBrandShowcase = () => {
  const [videoFailed, setVideoFailed] = useState(false);
  const [mount3D, setMount3D] = useState(false);
  const parallaxRef = useRef(null);

  useEffect(() => {
    let idleId;
    let timerId;
    const start = () => setMount3D(true);
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(start, { timeout: 600 });
    } else {
      timerId = setTimeout(start, 200);
    }
    return () => {
      if (idleId && typeof window !== "undefined" && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced) return;

    const onMove = (e) => {
      const el = parallaxRef.current;
      if (!el) return;
      const nx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      const ny = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
      el.style.transform = `perspective(1200px) rotateY(${(nx * 2.0).toFixed(2)}deg) rotateX(${(-ny * 1.4).toFixed(2)}deg) scale(1.03)`;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 w-full h-full overflow-hidden select-none pointer-events-none bg-[#090F24]"
    >
      {/* Preserved Original Reference Composition (8s 1080p seamless loop MP4/WebM + instant poster) */}
      <div
        ref={parallaxRef}
        className="absolute inset-0 w-full h-full transition-transform duration-300 ease-out will-change-transform scale-[1.02]"
      >
        <img
          src="/assets/shiva-hero-poster.jpg"
          alt="Lord Shiva with Cosmic Zodiac Wheel and Planets"
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-[center_22%] opacity-100"
        />

        {!videoFailed && (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/assets/shiva-hero-poster.jpg"
            onError={() => setVideoFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-[center_22%] opacity-100"
          >
            <source src="/assets/shiva-hero.webm" type="video/webm" />
            <source src="/assets/shiva-hero.mp4" type="video/mp4" />
          </video>
        )}
      </div>

      {/* Subtle bottom gradient only for headline legibility, keeping Shiva, zodiac & planets untouched */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 z-[1] bg-gradient-to-t from-[#070B1C]/85 via-[#070B1C]/35 to-transparent" />

      {/* 3D PBR Metallic Rings & Floating Golden Cosmic Dust Particles */}
      {mount3D && (
        <Suspense fallback={null}>
          <ShivaCelestialCanvas className="z-[2]" />
        </Suspense>
      )}
    </div>
  );
};

export { HeroBrandShowcase };
