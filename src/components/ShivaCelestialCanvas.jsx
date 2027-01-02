import { useEffect, useRef } from "react";
import * as THREE from "three";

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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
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
    camera.position.set(0, 0, 10.5);

    scene.add(new THREE.AmbientLight(0xfff1d6, 0.9));

    const sunKey = new THREE.DirectionalLight(0xffe1a8, 2.8);
    sunKey.position.set(6, 7, 8);
    scene.add(sunKey);

    const rimLight = new THREE.DirectionalLight(0x4b7bc7, 1.5);
    rimLight.position.set(-7, -3, -4);
    scene.add(rimLight);

    const disposables = [];
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. PBR Metallic Gold Astrolabe Rings framing the composition in 3D space
    const outerRingGeo = new THREE.TorusGeometry(4.45, 0.022, 16, 128);
    const outerRingMat = new THREE.MeshPhysicalMaterial({
      color: 0xe8c05e,
      metalness: 0.94,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 0.52
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.position.set(0, 0.1, -1.5);
    rootGroup.add(outerRing);
    disposables.push(outerRingGeo, outerRingMat);

    const innerRingGeo = new THREE.TorusGeometry(3.6, 0.014, 12, 120);
    const innerRingMat = new THREE.MeshPhysicalMaterial({
      color: 0xfaf0d7,
      metalness: 0.85,
      roughness: 0.18,
      clearcoat: 0.8,
      transparent: true,
      opacity: 0.35
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.position.set(0, 0.1, -1.2);
    innerRing.rotation.x = 0.25;
    rootGroup.add(innerRing);
    disposables.push(innerRingGeo, innerRingMat);

    // 2. Subtle Volumetric Golden Aura Sprite
    const haloTex = createGlowSpriteTexture("rgba(255,232,165,0.22)", "rgba(229,176,68,0.06)");
    if (haloTex) disposables.push(haloTex);
    const haloMat = new THREE.SpriteMaterial({
      map: haloTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const haloSprite = new THREE.Sprite(haloMat);
    haloSprite.scale.set(11, 11, 1);
    haloSprite.position.set(0, 0.2, -2.5);
    rootGroup.add(haloSprite);
    disposables.push(haloMat);

    // 3. GPU-style 3D Floating Golden Cosmic Dust & Energy Particles
    const particleCount = window.innerWidth < 768 ? 220 : 520;
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);
    const drifts = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 7;
      speeds[i] = 0.10 + Math.random() * 0.22;
      drifts[i] = Math.random() * Math.PI * 2;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const dustTex = createGlowSpriteTexture("rgba(255,247,214,0.95)", "rgba(235,194,96,0.38)");
    if (dustTex) disposables.push(dustTex);
    const pMat = new THREE.PointsMaterial({
      size: 0.14,
      map: dustTex,
      transparent: true,
      opacity: 0.85,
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
        outerRing.rotation.z += dt * 0.06;
        innerRing.rotation.z -= dt * 0.08;
        innerRing.rotation.y += dt * 0.04;

        const posAttr = pGeo.getAttribute("position");
        for (let i = 0; i < particleCount; i++) {
          let y = posAttr.getY(i) + speeds[i] * dt;
          const x = posAttr.getX(i) + Math.sin(elapsed * 0.6 + drifts[i]) * dt * 0.12;
          if (y > 5.5) y = -5.5;
          posAttr.setY(i, y);
          posAttr.setX(i, x);
        }
        posAttr.needsUpdate = true;

        pointer.x += (pointer.targetX - pointer.x) * 0.045;
        pointer.y += (pointer.targetY - pointer.y) * 0.045;
        camera.position.x = pointer.x * 0.55 + Math.sin(elapsed * 0.25) * 0.16;
        camera.position.y = -pointer.y * 0.35 + Math.cos(elapsed * 0.2) * 0.1;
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
