import { useEffect, useRef } from "react";

const createSmokeSprite = (variant = "light") => {
  const size = 160;
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  const cx = size / 2;
  const cy = size / 2;

  const isDark = variant === "dark";
  const lobes = [
    { x: cx, y: cy, r: size * 0.44, a: isDark ? 0.46 : 0.44 },
    { x: cx - 18, y: cy - 12, r: size * 0.30, a: isDark ? 0.32 : 0.30 },
    { x: cx + 20, y: cy + 8, r: size * 0.32, a: isDark ? 0.30 : 0.28 },
    { x: cx + 6, y: cy - 22, r: size * 0.24, a: isDark ? 0.24 : 0.22 }
  ];

  lobes.forEach((l) => {
    const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
    if (isDark) {
      g.addColorStop(0, `rgba(244, 236, 224, ${l.a})`);
      g.addColorStop(0.45, `rgba(225, 214, 198, ${l.a * 0.56})`);
      g.addColorStop(0.78, `rgba(205, 192, 174, ${l.a * 0.2})`);
      g.addColorStop(1, "rgba(205, 192, 174, 0)");
    } else {
      g.addColorStop(0, `rgba(128, 111, 94, ${l.a})`);
      g.addColorStop(0.45, `rgba(156, 141, 126, ${l.a * 0.56})`);
      g.addColorStop(0.78, `rgba(182, 170, 156, ${l.a * 0.2})`);
      g.addColorStop(1, "rgba(182, 170, 156, 0)");
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
    ctx.fill();
  });

  return off;
};

const spawnPuff = (w, h, streamIdx, initialSpread = false, variant = "light") => {
  const anchorX =
    streamIdx === 0
      ? w * (0.76 + Math.random() * 0.2)
      : streamIdx === 1
        ? w * (0.46 + Math.random() * 0.44)
        : w * (0.04 + Math.random() * 0.26);

  const startY = initialSpread
    ? Math.random() * (h + 140) - 60
    : h + 80 + Math.random() * 140;

  const isDark = variant === "dark";

  return {
    streamIdx,
    x: anchorX,
    y: startY,
    vx: streamIdx === 1 ? -14 - Math.random() * 12 : (Math.random() - 0.58) * 14,
    vy: -(16 + Math.random() * 18),
    radius: 105 + Math.random() * 115,
    grow: 10 + Math.random() * 10,
    age: initialSpread ? Math.random() * 0.85 : 0,
    life: 16 + Math.random() * 12,
    swayAmp: 18 + Math.random() * 28,
    swayFreq: 0.42 + Math.random() * 0.42,
    phase: Math.random() * Math.PI * 2,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.14,
    peakAlpha: isDark
      ? streamIdx === 0
        ? 0.12
        : streamIdx === 1
          ? 0.095
          : 0.075
      : streamIdx === 0
        ? 0.088
        : streamIdx === 1
          ? 0.068
          : 0.052
  };
};

const AmbientDhoopSmoke = ({ variant = "light", zClass = "z-[24]" }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const sprite = createSmokeSprite(variant);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let lastTs = performance.now();
    let isPaused = document.hidden;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width));
      canvas.height = Math.max(1, Math.floor(height));
    };

    resize();

    const count = width < 768 ? 12 : 18;
    const puffs = Array.from({ length: count }, (_, idx) =>
      spawnPuff(width, height, idx % 3, true, variant)
    );

    const frame = (ts) => {
      if (isPaused) {
        lastTs = ts;
        rafId = window.requestAnimationFrame(frame);
        return;
      }

      const elapsedMs = ts - lastTs;
      if (elapsedMs < 32) {
        rafId = window.requestAnimationFrame(frame);
        return;
      }

      const dt = Math.min(0.06, Math.max(0.001, elapsedMs / 1000));
      lastTs = ts;
      const t = ts * 0.001;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < puffs.length; i += 1) {
        const p = puffs[i];
        p.age += dt / p.life;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.radius += p.grow * dt;
        p.rot += p.rotSpeed * dt;

        if (p.age >= 1 || p.y < -p.radius * 1.4 || p.x < -p.radius * 1.5 || p.x > width + p.radius * 1.5) {
          puffs[i] = spawnPuff(width, height, p.streamIdx, false, variant);
          continue;
        }

        const fade = Math.sin(p.age * Math.PI);
        const alpha = p.peakAlpha * Math.pow(Math.max(0, fade), 1.35);
        if (alpha <= 0.002) continue;

        const swayX = Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;

        ctx.save();
        ctx.translate(p.x + swayX, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, -p.radius, -p.radius, p.radius * 2, p.radius * 2);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    const handleVisibility = () => {
      isPaused = document.hidden;
    };

    const handleMotionChange = (e) => {
      if (e.matches) {
        window.cancelAnimationFrame(rafId);
        ctx.clearRect(0, 0, width, height);
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener?.("change", handleMotionChange);

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener?.("change", handleMotionChange);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 ${zClass} w-full h-full`}
    />
  );
};

export { AmbientDhoopSmoke };
