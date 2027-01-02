import { useEffect, useRef } from "react";
import * as THREE from "three";

function createZodiacWheelTexture() {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const cx = size / 2;
  const cy = size / 2;
  ctx.clearRect(0, 0, size, size);

  // Outer celestial gold ring
  ctx.strokeStyle = "rgba(232, 193, 102, 0.72)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 488, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(248, 232, 186, 0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 464, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 376, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(212, 168, 72, 0.32)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 270, 0, Math.PI * 2);
  ctx.stroke();

  // 360 degree tick marks
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const isMid = deg % 15 === 0;
    const r1 = isMajor ? 376 : isMid ? 446 : 454;
    const r2 = 464;
    ctx.strokeStyle = isMajor ? "rgba(246, 214, 130, 0.85)" : "rgba(240, 210, 145, 0.35)";
    ctx.lineWidth = isMajor ? 3 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * r1, cy + Math.sin(rad) * r1);
    ctx.lineTo(cx + Math.cos(rad) * r2, cy + Math.sin(rad) * r2);
    ctx.stroke();
  }

  // 12 Zodiac & Vedic Nakshatra symbols
  const signs = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
  const vedicGlyphs = ["ॐ", "न", "क्ष", "त्र", "श्री", "ॐ", "न", "क्ष", "त्र", "श्री", "ॐ", "न"];

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < 12; i++) {
    const angle = ((i * 30 + 15) * Math.PI) / 180;

    // Outer zodiac sign
    ctx.save();
    ctx.translate(cx + Math.cos(angle) * 418, cy + Math.sin(angle) * 418);
    ctx.rotate(angle + Math.PI / 2);
    ctx.font = "600 38px Georgia, serif";
    ctx.fillStyle = "rgba(252, 232, 174, 0.9)";
    ctx.fillText(signs[i], 0, 0);
    ctx.restore();

    // Inner Vedic glyph
    ctx.save();
    ctx.translate(cx + Math.cos(angle) * 322, cy + Math.sin(angle) * 322);
    ctx.rotate(angle + Math.PI / 2);
    ctx.font = "600 30px 'Noto Sans Devanagari', Georgia, serif";
    ctx.fillStyle = "rgba(232, 189, 98, 0.72)";
    ctx.fillText(vedicGlyphs[i], 0, 0);
    ctx.restore();
  }

  // Sacred inner 12-petal mandala geometry
  ctx.strokeStyle = "rgba(235, 198, 114, 0.24)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 12; i++) {
    const a1 = (i * 30 * Math.PI) / 180;
    const a2 = ((i + 5) * 30 * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a1) * 268, cy + Math.sin(a1) * 268);
    ctx.lineTo(cx + Math.cos(a2) * 268, cy + Math.sin(a2) * 268);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createPlanetTexture(primary, secondary, bandColor) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size / 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, size, size / 2);
  grad.addColorStop(0, primary);
  grad.addColorStop(0.5, secondary);
  grad.addColorStop(1, primary);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size / 2);

  for (let y = 0; y < size / 2; y += 9) {
    ctx.fillStyle = bandColor;
    ctx.fillRect(0, y, size, 3 + (y % 4));
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createGlowSpriteTexture(innerColor, outerColor) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.35, outerColor);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const ShivaCelestialCanvas = ({ className = "" }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth || 1280, container.clientHeight || 720, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      (container.clientWidth || 1280) / (container.clientHeight || 720),
      0.1,
      100
    );
    camera.position.set(0, 0.15, 11.5);

    // Cinematic 3-point lighting: warm golden key, cool cosmic rim, soft ivory fill
    const ambient = new THREE.AmbientLight(0xf6ead4, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffdca0, 2.2);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x4b74b8, 1.4);
    rimLight.position.set(-7, -3, -4);
    scene.add(rimLight);

    const auraLight = new THREE.PointLight(0xf2c15a, 2.4, 22);
    auraLight.position.set(0, 0.4, 2.5);
    scene.add(auraLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const disposables = [];

    // 1. Massive 3D Zodiac Wheel behind Lord Shiva
    const wheelTex = createZodiacWheelTexture();
    if (wheelTex) disposables.push(wheelTex);
    const wheelGeo = new THREE.PlaneGeometry(10.8, 10.8);
    const wheelMat = new THREE.MeshBasicMaterial({
      map: wheelTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    const zodiacWheel = new THREE.Mesh(wheelGeo, wheelMat);
    zodiacWheel.position.set(0, 0.1, -3.2);
    rootGroup.add(zodiacWheel);
    disposables.push(wheelGeo, wheelMat);

    // Secondary counter-rotating golden bevel ring
    const outerTorusGeo = new THREE.TorusGeometry(4.65, 0.024, 16, 120);
    const outerTorusMat = new THREE.MeshStandardMaterial({
      color: 0xe5be5c,
      metalness: 0.85,
      roughness: 0.22,
      transparent: true,
      opacity: 0.65
    });
    const outerTorus = new THREE.Mesh(outerTorusGeo, outerTorusMat);
    outerTorus.position.set(0, 0.1, -2.9);
    rootGroup.add(outerTorus);
    disposables.push(outerTorusGeo, outerTorusMat);

    // 2. Volumetric divine halo behind center
    const haloTex = createGlowSpriteTexture("rgba(255,226,148,0.45)", "rgba(218,162,62,0.12)");
    if (haloTex) disposables.push(haloTex);
    const haloMat = new THREE.SpriteMaterial({
      map: haloTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const haloSprite = new THREE.Sprite(haloMat);
    haloSprite.scale.set(9.5, 9.5, 1);
    haloSprite.position.set(0, 0.3, -3.8);
    rootGroup.add(haloSprite);
    disposables.push(haloMat);

    // 3. Multiple Orbital Systems + Realistic Rotating Planetary Bodies
    const orbitConfigs = [
      {
        radius: 5.4,
        tiltX: 1.18,
        tiltZ: -0.28,
        speed: 0.16,
        phase: 0.4,
        planetRadius: 0.34,
        colors: ["#D6B07A", "#8B6336", "rgba(255, 236, 196, 0.22)"],
        hasRings: true
      },
      {
        radius: 4.35,
        tiltX: 1.32,
        tiltZ: 0.34,
        speed: -0.22,
        phase: 2.3,
        planetRadius: 0.24,
        colors: ["#C8623B", "#7A2E1A", "rgba(255, 184, 140, 0.18)"],
        hasRings: false
      },
      {
        radius: 6.3,
        tiltX: 1.08,
        tiltZ: 0.14,
        speed: 0.11,
        phase: 4.2,
        planetRadius: 0.28,
        colors: ["#2C5C9E", "#12264A", "rgba(244, 248, 255, 0.22)"],
        hasRings: false
      }
    ];

    const orbiters = orbitConfigs.map((cfg) => {
      const orbitGroup = new THREE.Group();
      orbitGroup.rotation.x = cfg.tiltX;
      orbitGroup.rotation.z = cfg.tiltZ;

      const ringGeo = new THREE.TorusGeometry(cfg.radius, 0.008, 8, 128);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xe6c36e,
        transparent: true,
        opacity: 0.24
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      orbitGroup.add(ringMesh);
      disposables.push(ringGeo, ringMat);

      const pTex = createPlanetTexture(cfg.colors[0], cfg.colors[1], cfg.colors[2]);
      if (pTex) disposables.push(pTex);
      const pGeo = new THREE.SphereGeometry(cfg.planetRadius, 32, 32);
      const pMat = new THREE.MeshStandardMaterial({
        map: pTex,
        roughness: 0.45,
        metalness: 0.15
      });
      const planet = new THREE.Mesh(pGeo, pMat);
      disposables.push(pGeo, pMat);

      const planetHolder = new THREE.Group();
      planetHolder.add(planet);

      if (cfg.hasRings) {
        const satRingGeo = new THREE.RingGeometry(cfg.planetRadius * 1.45, cfg.planetRadius * 2.35, 48);
        const satRingMat = new THREE.MeshBasicMaterial({
          color: 0xf1d48b,
          transparent: true,
          opacity: 0.65,
          side: THREE.DoubleSide
        });
        const satRing = new THREE.Mesh(satRingGeo, satRingMat);
        satRing.rotation.x = Math.PI / 2.4;
        planetHolder.add(satRing);
        disposables.push(satRingGeo, satRingMat);
      }

      orbitGroup.add(planetHolder);
      rootGroup.add(orbitGroup);

      return { ...cfg, planet, planetHolder };
    });

    // 4. Floating Golden Cosmic Particles
    const particleCount = window.innerWidth < 768 ? 140 : 280;
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1.5;
      speeds[i] = 0.08 + Math.random() * 0.18;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const dustTex = createGlowSpriteTexture("rgba(255,243,200,0.95)", "rgba(229,190,92,0.35)");
    if (dustTex) disposables.push(dustTex);
    const pMat = new THREE.PointsMaterial({
      size: 0.15,
      map: dustTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(pGeo, pMat);
    rootGroup.add(particles);
    disposables.push(pGeo, pMat);

    // Pointer parallax state
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1280;
      const h = container.clientHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener("resize", onResize, { passive: true });

    let isVisible = true;
    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.05 }
          )
        : null;
    observer?.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      rafId = window.requestAnimationFrame(renderFrame);
      if (!isVisible) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      if (!prefersReducedMotion) {
        zodiacWheel.rotation.z += dt * 0.055;
        outerTorus.rotation.z -= dt * 0.035;

        orbiters.forEach((o) => {
          const angle = o.phase + elapsed * o.speed;
          o.planetHolder.position.set(
            Math.cos(angle) * o.radius,
            Math.sin(angle) * o.radius,
            0
          );
          o.planet.rotation.y += dt * 0.45;
        });

        const posAttr = pGeo.getAttribute("position");
        for (let i = 0; i < particleCount; i++) {
          let y = posAttr.getY(i) + speeds[i] * dt;
          if (y > 5.5) y = -5.5;
          posAttr.setY(i, y);
        }
        posAttr.needsUpdate = true;

        pointer.x += (pointer.targetX - pointer.x) * 0.04;
        pointer.y += (pointer.targetY - pointer.y) * 0.04;
        camera.position.x = pointer.x * 0.55 + Math.sin(elapsed * 0.25) * 0.18;
        camera.position.y = 0.15 - pointer.y * 0.35 + Math.cos(elapsed * 0.2) * 0.12;
        camera.lookAt(0, 0, -1.5);
      }

      renderer.render(scene, camera);
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
      disposables.forEach((item) => item?.dispose?.());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
};

export { ShivaCelestialCanvas };
