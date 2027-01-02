import { Suspense, lazy, useEffect, useState } from "react";

const ShivaCelestialCanvas = lazy(() =>
  import("./ShivaCelestialCanvas").then((m) => ({ default: m.ShivaCelestialCanvas }))
);

const HeroBrandShowcase = () => {
  const [videoFailed, setVideoFailed] = useState(false);
  const [mount3D, setMount3D] = useState(false);

  useEffect(() => {
    let idleId;
    let timerId;
    const start = () => setMount3D(true);
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(start, { timeout: 900 });
    } else {
      timerId = setTimeout(start, 350);
    }
    return () => {
      if (idleId && typeof window !== "undefined" && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 w-full h-full overflow-hidden select-none pointer-events-none bg-[#090F24]"
    >
      {/* Poster / fallback layer with subtle cinematic push-in */}
      <img
        src="/assets/shiva-hero-poster.jpg"
        alt="Lord Shiva in Cosmic Meditation"
        loading="eager"
        decoding="sync"
        fetchPriority="high"
        className="absolute inset-0 w-full h-full object-cover object-center scale-[1.03] motion-safe:animate-[pulse_18s_ease-in-out_infinite] opacity-95"
      />

      {/* Cinematic Veo Hero Video (plays automatically when shiva-hero.webm / .mp4 is present) */}
      {!videoFailed && (
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/assets/shiva-hero-poster.jpg"
          onError={() => setVideoFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-100"
        >
          <source src="/assets/shiva-hero.webm" type="video/webm" />
          <source src="/assets/shiva-hero.mp4" type="video/mp4" />
        </video>
      )}

      {/* Deep Navy, Golden & Ivory Cinematic Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_80%_at_center,rgba(9,15,36,0.18)_0%,rgba(9,15,36,0.52)_58%,rgba(6,10,24,0.86)_100%)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#080D1E] via-transparent to-[#080D1E]/55" />

      {/* Lazy-loaded Three.js 3D Zodiac Wheel, Orbiting Planets & Golden Celestial Particles */}
      {mount3D && (
        <Suspense fallback={null}>
          <ShivaCelestialCanvas className="z-[2] mix-blend-screen opacity-90" />
        </Suspense>
      )}
    </div>
  );
};

export { HeroBrandShowcase };
