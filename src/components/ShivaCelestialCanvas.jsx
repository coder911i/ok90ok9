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

  // Outer golden-ivory celestial ring
  ctx.strokeStyle = "rgba(245, 208, 112, 0.92)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 488, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 244, 212, 0.7)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 464, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(245, 208, 112, 0.8)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 376, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(232, 189, 98, 0.52)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 272, 0, Math.PI * 2);
  ctx.stroke();

  // 360 degree precision ticks
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const isMid = deg % 15 === 0;
    const r1 = isMajor ? 376 : isMid ? 444 : 454;
    const r2 = 464;
    ctx.strokeStyle = isMajor ? "rgba(255, 232, 160, 0.95)" : "rgba(245, 212, 138, 0.45)";
    ctx.lineWidth = isMajor ? 3.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * r1, cy + Math.sin(rad) * r1);
    ctx.lineTo(cx + Math.cos(rad) * r2, cy + Math.sin(rad) * r2);
    ctx.stroke();
  }

  const signs = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
  const vedicGlyphs = ["ॐ", "न", "क्ष", "त्र", "श्री", "ॐ", "न", "क्ष", "त्र", "श्री", "ॐ", "न"];

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < 12; i++) {
    const angle = ((i * 30 + 15) * Math.PI) / 180;

    ctx.save();
    ctx.translate(cx + Math.cos(angle) * 420, cy + Math.sin(angle) * 420);
    ctx.rotate(angle + Math.PI / 2);
    ctx.font = "700 42px Georgia, serif";
    ctx.fillStyle = "rgba(255, 240, 188, 0.98)";
    ctx.shadowColor = "rgba(255, 200, 80, 0.85)";
    ctx.shadowBlur = 12;
    ctx.fillText(signs[i], 0, 0);
    ctx.restore();

    ctx.save();
    ctx.translate(cx + Math.cos(angle) * 324, cy + Math.sin(angle) * 324);
    ctx.rotate(angle + Math.PI / 2);
    ctx.font = "700 32px 'Noto Sans Devanagari', Georgia, serif";
    ctx.fillStyle = "rgba(248, 214, 128, 0.88)";
    ctx.fillText(vedicGlyphs[i], 0, 0);
    ctx.restore();
  }

  // Sacred 12-petal mandala geometry
  ctx.strokeStyle = "rgba(245, 208, 112, 0.36)";
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 12; i++) {
    const a1 = (i * 30 * Math.PI) / 180;
    const a2 = ((i + 5) * 30 * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a1) * 270, cy + Math.sin(a1) * 270);
    ctx.lineTo(cx + Math.cos(a2) * 270, cy + Math.sin(a2) * 270);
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

  for (let y = 0; y < size / 2; y += 7) {
    ctx.fillStyle = bandColor;
    ctx.fillRect(0, y, size, 3 + (y % 4));
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createGlowSpriteTexture(innerColor, midColor) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.35, midColor);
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
      46,
      (container.clientWidth || 1280) / (container.clientHeight || 720),
      0.1,
      100
    );
    camera.position.set(0, 0.1, 10.5);

    const ambient = new THREE.AmbientLight(0xfff1d6, 1.05);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffe1a8, 2.6);
    keyLight.position.set(6, 7, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x4a7bc7, 1.7);
    rimLight.position.set(-7, -3, -4);
    scene.add(rimLight);

    const auraLight = new THREE.PointLight(0xf6c963, 2.8, 24);
    auraLight.position.set(0, 0.5, 3);
    scene.add(auraLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);
    const disposables = [];

    // 1. Massive 3D Zodiac Wheel & Beveled Golden Rings
    const wheelTex = createZodiacWheelTexture();
    if (wheelTex) disposables.push(wheelTex);
    const wheelGeo = new THREE.PlaneGeometry(11.6, 11.6);
    const wheelMat = new THREE.MeshBasicMaterial({
      map: wheelTex,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    const zodiacWheel = new THREE.Mesh(wheelGeo, wheelMat);
    zodiacWheel.position.set(0, 0.15, -2.4);
    rootGroup.add(zodiacWheel);
    disposables.push(wheelGeo, wheelMat);

    const outerTorusGeo = new THREE.TorusGeometry(4.95, 0.032, 16, 128);
    const outerTorusMat = new THREE.MeshStandardMaterial({
      color: 0xf2ca6b,
      metalness: 0.9,
      roughness: 0.18,
      transparent: true,
      opacity: 0.82
    });
    const outerTorus = new THREE.Mesh(outerTorusGeo, outerTorusMat);
    outerTorus.position.set(0, 0.15, -2.1);
    rootGroup.add(outerTorus);
    disposables.push(outerTorusGeo, outerTorusMat);

    const innerTorusGeo = new THREE.TorusGeometry(3.45, 0.02, 12, 96);
    const innerTorusMat = new THREE.MeshStandardMaterial({
      color: 0xfaf0d7,
      metalness: 0.75,
      roughness: 0.25,
      transparent: true,
      opacity: 0.55
    });
    const innerTorus = new THREE.Mesh(innerTorusGeo, innerTorusMat);
    innerTorus.position.set(0, 0.15, -1.9);
    rootGroup.add(innerTorus);
    disposables.push(innerTorusGeo, innerTorusMat);

    // 2. Volumetric Divine Golden Halo
    const haloTex = createGlowSpriteTexture("rgba(255,232,165,0.55)", "rgba(229,176,68,0.16)");
    if (haloTex) disposables.push(haloTex);
    const haloMat = new THREE.SpriteMaterial({
      map: haloTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const haloSprite = new THREE.Sprite(haloMat);
    haloSprite.scale.set(11, 11, 1);
    haloSprite.position.set(0, 0.3, -3.2);
    rootGroup.add(haloSprite);
    disposables.push(haloMat);

    // 3. Multiple Tilted 3D Orbital Systems + Realistic Rotating Planets
    const orbitConfigs = [
      {
        radius: 5.2,
        tiltX: 1.15,
        tiltZ: -0.32,
        speed: 0.22,
        phase: 0.6,
        planetRadius: 0.42,
        colors: ["#E4C089", "#8E6334", "rgba(255, 240, 205, 0.28)"],
        hasRings: true
      },
      {
        radius: 4.15,
        tiltX: 1.3,
        tiltZ: 0.36,
        speed: -0.28,
        phase: 2.1,
        planetRadius: 0.30,
        colors: ["#D46B40", "#7D2C16", "rgba(255, 192, 148, 0.24)"],
        hasRings: false
      },
      {
        radius: 6.1,
        tiltX: 1.04,
        tiltZ: 0.16,
        speed: 0.16,
        phase: 4.1,
        planetRadius: 0.34,
        colors: ["#3268B4", "#10244A", "rgba(244, 248, 255, 0.28)"],
        hasRings: false
      },
      {
        radius: 3.3,
        tiltX: 1.42,
        tiltZ: -0.18,
        speed: 0.34,
        phase: 5.2,
        planetRadius: 0.22,
        colors: ["#F4EAD3", "#A89C84", "rgba(255, 252, 242, 0.26)"],
        hasRings: false
      }
    ];

    const orbiters = orbitConfigs.map((cfg) => {
      const orbitGroup = new THREE.Group();
      orbitGroup.rotation.x = cfg.tiltX;
      orbitGroup.rotation.z = cfg.tiltZ;

      const ringGeo = new THREE.TorusGeometry(cfg.radius, 0.011, 8, 128);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf2ca6b,
        transparent: true,
        opacity: 0.36
      });
      orbitGroup.add(new THREE.Mesh(ringGeo, ringMat));
      disposables.push(ringGeo, ringMat);

      const pTex = createPlanetTexture(cfg.colors[0], cfg.colors[1], cfg.colors[2]);
      if (pTex) disposables.push(pTex);
      const pGeo = new THREE.SphereGeometry(cfg.planetRadius, 36, 36);
      const pMat = new THREE.MeshStandardMaterial({
        map: pTex,
        roughness: 0.4,
        metalness: 0.18
      });
      const planet = new THREE.Mesh(pGeo, pMat);
      disposables.push(pGeo, pMat);

      const planetHolder = new THREE.Group();
      planetHolder.add(planet);

      if (cfg.hasRings) {
        const satRingGeo = new THREE.RingGeometry(cfg.planetRadius * 1.45, cfg.planetRadius * 2.4, 56);
        const satRingMat = new THREE.MeshBasicMaterial({
          color: 0xf7dc94,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide
        });
        const satRing = new THREE.Mesh(satRingGeo, satRingMat);
        satRing.rotation.x = Math.PI / 2.35;
        planetHolder.add(satRing);
        disposables.push(satRingGeo, satRingMat);
      }

      orbitGroup.add(planetHolder);
      rootGroup.add(orbitGroup);

      return { ...cfg, planet, planetHolder };
    });

    // 4. Floating Golden Celestial Particles
    const particleCount = window.innerWidth < 768 ? 180 : 360;
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 0.5;
      speeds[i] = 0.12 + Math.random() * 0.24;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const dustTex = createGlowSpriteTexture("rgba(255,247,214,0.98)", "rgba(235,194,96,0.45)");
    if (dustTex) disposables.push(dustTex);
    const pMat = new THREE.PointsMaterial({
      size: 0.18,
      map: dustTex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(pGeo, pMat);
    rootGroup.add(particles);
    disposables.push(pGeo, pMat);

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
        zodiacWheel.rotation.z += dt * 0.085;
        outerTorus.rotation.z -= dt * 0.05;
        innerTorus.rotation.z += dt * 0.06;

        orbiters.forEach((o) => {
          const angle = o.phase + elapsed * o.speed;
          o.planetHolder.position.set(
            Math.cos(angle) * o.radius,
            Math.sin(angle) * o.radius,
            0
          );
          o.planet.rotation.y += dt * 0.55;
        });

        const posAttr = pGeo.getAttribute("position");
        for (let i = 0; i < particleCount; i++) {
          let y = posAttr.getY(i) + speeds[i] * dt;
          if (y > 5.5) y = -5.5;
          posAttr.setY(i, y);
        }
        posAttr.needsUpdate = true;

        pointer.x += (pointer.targetX - pointer.x) * 0.05;
        pointer.y += (pointer.targetY - pointer.y) * 0.05;
        camera.position.x = pointer.x * 0.75 + Math.sin(elapsed * 0.3) * 0.24;
        camera.position.y = 0.1 - pointer.y * 0.45 + Math.cos(elapsed * 0.24) * 0.16;
        camera.lookAt(0, 0, -1.2);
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
