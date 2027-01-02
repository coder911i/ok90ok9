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
      idleId = window.requestIdleCallback(start, { timeout: 400 });
    } else {
      timerId = setTimeout(start, 120);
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
      el.style.transform = `perspective(1200px) rotateY(${(nx * 2.4).toFixed(2)}deg) rotateX(${(-ny * 1.8).toFixed(2)}deg) scale(1.045)`;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 w-full h-full overflow-hidden select-none pointer-events-none bg-[#0B122B]"
    >
      {/* 3D Pointer-Parallax Lord Shiva Focal Layer (Poster + Video) */}
      <div
        ref={parallaxRef}
        className="absolute inset-0 w-full h-full transition-transform duration-300 ease-out will-change-transform scale-[1.03]"
      >
        <img
          src="/assets/shiva-hero-poster.jpg"
          alt="Lord Shiva in Cosmic Meditation"
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-[center_20%] opacity-100"
        />

        {!videoFailed && (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/assets/shiva-hero-poster.jpg"
            onError={() => setVideoFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-[center_20%] opacity-100"
          >
            <source src="/assets/shiva-hero.webm" type="video/webm" />
            <source src="/assets/shiva-hero.mp4" type="video/mp4" />
          </video>
        )}
      </div>

      {/* Edge-only deep navy & golden atmospheric framing so Lord Shiva stays razor-sharp and luminous */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_78%_at_center,transparent_45%,rgba(8,14,34,0.48)_82%,rgba(6,10,24,0.82)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#070C1F]/90 via-[#070C1F]/40 to-transparent" />

      {/* Three.js 3D Zodiac Wheel, Orbiting Planets & Golden Celestial Particles */}
      {mount3D && (
        <Suspense fallback={null}>
          <ShivaCelestialCanvas className="z-[2] opacity-100" />
        </Suspense>
      )}
    </div>
  );
};

export { HeroBrandShowcase };
