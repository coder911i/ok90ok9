import { Suspense, lazy, useEffect, useState } from "react";

const ShivaCelestialCanvas = lazy(() =>
  import("./ShivaCelestialCanvas").then((m) => ({ default: m.ShivaCelestialCanvas }))
);

const HeroBrandShowcase = () => {
  const [videoFailed, setVideoFailed] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [mount3D, setMount3D] = useState(false);

  useEffect(() => {
    const timerId = setTimeout(() => setMount3D(true), 60);
    return () => clearTimeout(timerId);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 w-full h-full overflow-hidden select-none pointer-events-none bg-[#050918]"
    >
      {/* Instant LCP fallback poster while WebGL 3D Kailash map initializes */}
      <img
        src="/assets/shiva-unity-hero.jpg"
        alt="Lord Shiva in Cosmic Sanctuary"
        loading="eager"
        decoding="sync"
        fetchPriority="high"
        className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ${
          canvasReady ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* Optional Veo Video Layer when shiva-hero.webm / .mp4 exists */}
      {!videoFailed && (
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/assets/shiva-unity-hero.jpg"
          onError={() => setVideoFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-100"
        >
          <source src="/assets/shiva-hero.webm" type="video/webm" />
          <source src="/assets/shiva-hero.mp4" type="video/mp4" />
        </video>
      )}

      {/* Full Unity-Grade 3D Kailash Sanctuary Map + GLSL Shiva + 3D Zodiac + 4 Orbiting Planets */}
      {mount3D && (
        <Suspense fallback={null}>
          <ShivaCelestialCanvas
            className="z-[2]"
            onReady={() => setCanvasReady(true)}
          />
        </Suspense>
      )}

      {/* Subtle bottom gradient for crisp ivory/gold headline legibility */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 z-[3] bg-gradient-to-t from-[#050918]/90 via-[#050918]/40 to-transparent" />
    </div>
  );
};

export { HeroBrandShowcase };
