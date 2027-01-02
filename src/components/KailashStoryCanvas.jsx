import { useEffect, useRef } from "react";
import * as THREE from "three";

const STORY_PLATES = {
  mobile: [
    "/assets/story/ch1-m.jpg",
    "/assets/story/ch2-m.jpg",
    "/assets/story/ch3-m.jpg",
    "/assets/story/ch4-m.jpg"
  ],
  desktop: [
    "/assets/story/ch1-d.jpg",
    "/assets/story/ch2-d.jpg",
    "/assets/story/ch3-d.jpg",
    "/assets/story/ch4-d.jpg"
  ]
};

function createMistTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const puffs = [
    { x: 128, y: 128, r: 108, a: 0.22 },
    { x: 86, y: 140, r: 78, a: 0.17 },
    { x: 170, y: 136, r: 82, a: 0.17 },
    { x: 124, y: 98, r: 70, a: 0.14 }
  ];
  for (const p of puffs) {
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
    g.addColorStop(0, `rgba(246, 236, 214, ${p.a})`);
    g.addColorStop(0.55, `rgba(182, 196, 224, ${p.a * 0.4})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSubtleAstrolabeTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const cx = size / 2;
  const cy = size / 2;
  ctx.clearRect(0, 0, size, size);

  ctx.strokeStyle = "rgba(240, 204, 118, 0.55)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, 240, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(248, 224, 158, 0.28)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, 224, 0, Math.PI * 2);
  ctx.stroke();

  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const major = deg % 30 === 0;
    const mid = deg % 15 === 0;
    const r0 = major ? 206 : mid ? 216 : 220;
    ctx.strokeStyle = major ? "rgba(248, 214, 128, 0.65)" : "rgba(240, 208, 136, 0.25)";
    ctx.lineWidth = major ? 1.8 : 0.8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * r0, cy + Math.sin(rad) * r0);
    ctx.lineTo(cx + Math.cos(rad) * 224, cy + Math.sin(rad) * 224);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Cinema-grade depth-parallax + volumetric god rays + water ripple glint + seamless zoom crossfade
const FRAGMENT_SHADER = `
  precision highp float;

  uniform sampler2D uTex0;
  uniform sampler2D uTex1;
  uniform sampler2D uTex2;
  uniform sampler2D uTex3;
  uniform vec2 uRes0;
  uniform vec2 uRes1;
  uniform vec2 uRes2;
  uniform vec2 uRes3;
  uniform vec2 uViewport;
  uniform vec2 uPointer;
  uniform float uProgress;
  uniform float uTime;
  uniform float uReduced;
  uniform float uIsPortrait;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  // Cover-fit UVs preserving exact focal center and zooming cleanly
  vec2 coverUv(vec2 uv, vec2 texRes, vec2 viewRes, float zoom, vec2 pan) {
    float viewAspect = viewRes.x / max(viewRes.y, 1.0);
    float texAspect = texRes.x / max(texRes.y, 1.0);
    vec2 scale = vec2(1.0);
    if (viewAspect > texAspect) {
      scale.y = texAspect / viewAspect;
    } else {
      scale.x = viewAspect / texAspect;
    }
    vec2 centered = (uv - 0.5) * scale / zoom + 0.5 + pan;
    return clamp(centered, 0.002, 0.998);
  }

  // Pseudo-3D relief warp giving every peak, cloud bank, and Shiva real parallax depth
  vec3 samplePlate(sampler2D tex, vec2 texRes, float zoom, vec2 pan, float parallaxAmt, float rippleAmt) {
    vec2 baseUv = coverUv(vUv, texRes, uViewport, zoom, pan);

    // Smooth depth field: foreground (bottom y=0) shifts more than distant starry sky (top y=1)
    float vertDepth = smoothstep(0.92, 0.08, vUv.y);
    float radialCenter = 1.0 - smoothstep(0.0, 0.72, length((vUv - vec2(0.5, 0.44)) * vec2(1.0, 0.9)));
    float depth = mix(0.18, 1.0, vertDepth) + radialCenter * 0.14;

    vec2 offset = uPointer * parallaxAmt * (depth - 0.35);
    vec2 uv = clamp(baseUv - offset, 0.002, 0.998);

    // Subtle real-time water ripple shimmer on Mansarovar (matches exact lake horizon on mobile vs desktop)
    float waterMask = 0.0;
    if (rippleAmt > 0.001) {
      float lakeTop = uIsPortrait > 0.5 ? 0.41 : 0.14;
      float lakeFade = uIsPortrait > 0.5 ? 0.28 : 0.06;
      waterMask = smoothstep(lakeTop, lakeFade, vUv.y) * rippleAmt;
      float wave = sin(vUv.y * 145.0 + uTime * 1.9 + noise(vUv * 12.0 + uTime * 0.18) * 3.0);
      uv.x += wave * 0.0016 * waterMask;
      uv.y += cos(vUv.x * 65.0 - uTime * 1.3) * 0.0005 * waterMask;
    }

    vec3 col = texture2D(tex, uv).rgb;

    // Gentle moonlit/dawn specular sparkle across lake ripples
    if (waterMask > 0.01) {
      float glint = smoothstep(0.76, 0.98, noise(vec2(vUv.x * 46.0, vUv.y * 92.0 - uTime * 0.65)));
      float centerGlow = exp(-pow((vUv.x - 0.5) * 3.4, 2.0));
      col += vec3(0.95, 0.78, 0.42) * glint * waterMask * centerGlow * 0.28;
    }

    return col;
  }

  void main() {
    float p = clamp(uProgress, 0.0, 1.0);
    float drift = uReduced > 0.5 ? 0.0 : 1.0;

    // Subtle ambient breathing camera drift
    vec2 breathe = vec2(
      sin(uTime * 0.24) * 0.004,
      cos(uTime * 0.19) * 0.003
    ) * drift;

    // Compute smooth chapter blend weights across scroll 0 -> 1
    // Ch0: 0.00 - 0.24 | blend 0->1: 0.20 - 0.34
    // Ch1: 0.34 - 0.52 | blend 1->2: 0.48 - 0.62
    // Ch2: 0.62 - 0.76 | blend 2->3: 0.73 - 0.86
    // Ch3: 0.86 - 1.00 (Darshan of Mahadev hold)
    float t01 = smoothstep(0.18, 0.34, p);
    float t12 = smoothstep(0.46, 0.62, p);
    float t23 = smoothstep(0.72, 0.86, p);

    // Cinema zoom-through easing per chapter (min 1.06 guarantees zero clamped borders on pointer tilt)
    float z0 = 1.06 + smoothstep(0.0, 0.34, p) * 0.12 + sin(uTime * 0.2) * 0.006 * drift;
    float z1 = 1.11 - smoothstep(0.18, 0.38, p) * 0.05 + smoothstep(0.38, 0.62, p) * 0.11;
    float z2 = 1.10 - smoothstep(0.46, 0.66, p) * 0.04 + smoothstep(0.66, 0.86, p) * 0.10;
    float z3 = 1.09 - smoothstep(0.72, 0.90, p) * 0.03 + smoothstep(0.90, 1.0, p) * 0.03 + sin(uTime * 0.32) * 0.005 * drift;

    vec2 pan0 = breathe + vec2(0.0, -smoothstep(0.0, 0.34, p) * 0.012);
    vec2 pan1 = breathe * 0.8 + vec2(0.0, 0.014 - smoothstep(0.18, 0.62, p) * 0.026);
    vec2 pan2 = breathe * 0.7 + vec2(0.0, -0.008 + smoothstep(0.46, 0.86, p) * 0.012);
    vec2 pan3 = breathe * 0.55;

    float paraAmt = 0.016 * drift;

    vec3 col = samplePlate(uTex0, uRes0, z0, pan0, paraAmt, (1.0 - t01) * drift);
    if (t01 > 0.001) {
      vec3 c1 = samplePlate(uTex1, uRes1, z1, pan1, paraAmt * 1.1, 0.0);
      col = mix(col, c1, t01);
    }
    if (t12 > 0.001) {
      vec3 c2 = samplePlate(uTex2, uRes2, z2, pan2, paraAmt * 1.0, 0.0);
      col = mix(col, c2, t12);
    }
    if (t23 > 0.001) {
      vec3 c3 = samplePlate(uTex3, uRes3, z3, pan3, paraAmt * 0.85, 0.0);
      col = mix(col, c3, t23);
    }

    // Volumetric mist bloom pulse strictly during chapter transitions
    float mistPulse =
      sin(t01 * 3.14159265) * 0.30 +
      sin(t12 * 3.14159265) * 0.28 +
      sin(t23 * 3.14159265) * 0.34;
    float mistNoise = noise(vUv * vec2(3.6, 2.2) + vec2(uTime * 0.06, -uTime * 0.02));
    vec3 mistColor = mix(vec3(0.76, 0.79, 0.86), vec3(0.95, 0.82, 0.52), t23 * 0.65);
    col = mix(col, mistColor, clamp(mistPulse * (0.45 + mistNoise * 0.55) * 0.55, 0.0, 0.42));

    // Soft diagonal golden sunrise god-ray sweep (strongest in Chapter II & IV)
    float rayAngle = vUv.x * 0.85 + vUv.y * 0.52;
    float rayBands = pow(0.5 + 0.5 * sin(rayAngle * 14.0 - uTime * 0.22 * drift), 3.0);
    float rayOrigin = smoothstep(0.0, 0.95, 1.0 - length((vUv - vec2(0.18, 0.88)) * vec2(0.95, 1.1)));
    float rayWeight = mix(0.05, 0.14, sin(clamp(p, 0.0, 1.0) * 3.14159265)) + t23 * 0.05;
    col += vec3(0.98, 0.82, 0.48) * rayBands * rayOrigin * rayWeight;

    // Gentle golden aura rim radiating from behind Shiva / peak in Chapter III-IV
    float auraDist = length((vUv - vec2(0.5, 0.56)) * vec2(1.15, 1.0));
    float aura = exp(-auraDist * 3.1) * (0.04 + t12 * 0.05 + t23 * 0.06);
    col += vec3(0.96, 0.78, 0.36) * aura;

    // Edge vignette + crisp bottom shadow gradient for ivory serif typography
    float vig = smoothstep(0.98, 0.38, length((vUv - 0.5) * vec2(1.12, 1.08)));
    col *= mix(0.68, 1.0, vig);

    float bottomShade = smoothstep(0.42, 0.0, vUv.y);
    col = mix(col, vec3(0.018, 0.032, 0.088), bottomShade * 0.72);

    // Subtle cinema film grain
    float grain = (hash(gl_FragCoord.xy + fract(uTime * 11.7) * 100.0) - 0.5) * 0.022;
    col += grain;

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

const KailashStoryCanvas = ({ storyProgressRef, pointerRef, onReady }) => {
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
        alpha: false,
        antialias: true,
        powerPreference: "high-performance"
      });
    } catch {
      return;
    }

    const isPortraitNow = () => (container.clientWidth || window.innerWidth) / Math.max(container.clientHeight || window.innerHeight, 1) < 1.05;
    let activeSetKey = isPortraitNow() ? "mobile" : "desktop";

    const maxDpr = isPortraitNow() ? 1.75 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    const initW = container.clientWidth || window.innerWidth || 1280;
    const initH = container.clientHeight || window.innerHeight || 720;
    renderer.setSize(initW, initH, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.autoClear = false;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const disposables = [];

    // Pass 1: Fullscreen GLSL cinema plate scene
    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const placeholderTex = new THREE.DataTexture(new Uint8Array([5, 9, 24, 255]), 1, 1, THREE.RGBAFormat);
    placeholderTex.needsUpdate = true;
    disposables.push(placeholderTex);

    const uniforms = {
      uTex0: { value: placeholderTex },
      uTex1: { value: placeholderTex },
      uTex2: { value: placeholderTex },
      uTex3: { value: placeholderTex },
      uRes0: { value: new THREE.Vector2(1280, 720) },
      uRes1: { value: new THREE.Vector2(1280, 720) },
      uRes2: { value: new THREE.Vector2(1280, 720) },
      uRes3: { value: new THREE.Vector2(1280, 720) },
      uViewport: { value: new THREE.Vector2(initW, initH) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uReduced: { value: prefersReducedMotion ? 1.0 : 0.0 },
      uIsPortrait: { value: isPortraitNow() ? 1.0 : 0.0 }
    };

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const quadMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false
    });
    bgScene.add(new THREE.Mesh(quadGeo, quadMat));
    disposables.push(quadGeo, quadMat);

    // Load orientation-matched story textures
    const loader = new THREE.TextureLoader();
    const loadedSets = { mobile: [], desktop: [] };
    let firstFrameNotified = false;
    let disposed = false;

    const bindPlateSet = (key) => {
      const urls = STORY_PLATES[key];
      const texKeys = ["uTex0", "uTex1", "uTex2", "uTex3"];
      const resKeys = ["uRes0", "uRes1", "uRes2", "uRes3"];

      urls.forEach((url, idx) => {
        if (loadedSets[key][idx]) {
          const t = loadedSets[key][idx];
          uniforms[texKeys[idx]].value = t;
          if (t.image) uniforms[resKeys[idx]].value.set(t.image.width || 1280, t.image.height || 720);
          return;
        }
        const tex = loader.load(
          url,
          (loaded) => {
            if (disposed) return;
            loaded.colorSpace = THREE.SRGBColorSpace;
            loaded.minFilter = THREE.LinearFilter;
            loaded.magFilter = THREE.LinearFilter;
            loaded.generateMipmaps = false;
            if (activeSetKey === key) {
              uniforms[texKeys[idx]].value = loaded;
              if (loaded.image) {
                uniforms[resKeys[idx]].value.set(loaded.image.width || 1280, loaded.image.height || 720);
              }
            }
            if (idx === 0 && !firstFrameNotified && activeSetKey === key) {
              firstFrameNotified = true;
              onReady?.();
            }
          }
        );
        loadedSets[key][idx] = tex;
        disposables.push(tex);
      });
    };

    bindPlateSet(activeSetKey);

    // Pass 2: 3D Atmospheric Overlay (Drifting Mist, Delicate Astrolabe Ring, Golden Embers / Snow)
    const fxScene = new THREE.Scene();
    const fxCamera = new THREE.PerspectiveCamera(45, initW / Math.max(initH, 1), 0.1, 40);
    fxCamera.position.set(0, 0, 10);

    // Subtle drifting Himalayan mist banks
    const mistTex = createMistTexture();
    if (mistTex) disposables.push(mistTex);
    const mistMat = new THREE.SpriteMaterial({
      map: mistTex,
      transparent: true,
      opacity: 0.32,
      depthWrite: false
    });
    disposables.push(mistMat);

    const mistSprites = [];
    const mistCount = isPortraitNow() ? 6 : 9;
    for (let i = 0; i < mistCount; i++) {
      const sp = new THREE.Sprite(mistMat);
      const scaleX = 8 + Math.random() * 6;
      sp.scale.set(scaleX, scaleX * 0.42, 1);
      sp.position.set(
        (Math.random() - 0.5) * 16,
        -2.8 + Math.random() * 2.4,
        -2 + Math.random() * 4
      );
      fxScene.add(sp);
      mistSprites.push({
        sprite: sp,
        speed: (Math.random() > 0.5 ? 1 : -1) * (0.14 + Math.random() * 0.22)
      });
    }

    // Subtle rotating antique-gold astronomical precision ring (fades in smoothly during Ch III & IV)
    const astroTex = createSubtleAstrolabeTexture();
    if (astroTex) disposables.push(astroTex);
    const astroGeo = new THREE.PlaneGeometry(7.2, 7.2);
    const astroMat = new THREE.MeshBasicMaterial({
      map: astroTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const astroRing = new THREE.Mesh(astroGeo, astroMat);
    astroRing.position.set(0, 0.52, -1.2);
    fxScene.add(astroRing);
    disposables.push(astroGeo, astroMat);

    // Depth-of-field bokeh particles (cool Himalayan snow -> warm golden embers in Ch III–IV)
    const particleCount = isPortraitNow() ? 140 : 240;
    const pPos = new Float32Array(particleCount * 3);
    const pSeed = new Float32Array(particleCount);
    const pSize = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 16;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 7;
      pSeed[i] = Math.random() * 6.283;
      pSize[i] = 0.6 + Math.pow(Math.random(), 2.2) * 3.0;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute("aSeed", new THREE.BufferAttribute(pSeed, 1));
    pGeo.setAttribute("aSize", new THREE.BufferAttribute(pSize, 1));

    const pMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uWarmth: { value: 0 },
        uDpr: { value: Math.min(window.devicePixelRatio || 1, maxDpr) }
      },
      vertexShader: `
        attribute float aSeed;
        attribute float aSize;
        uniform float uTime;
        uniform float uDpr;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          pos.y = mod(pos.y + uTime * (0.14 + aSize * 0.08) + 5.0, 10.0) - 5.0;
          pos.x += sin(uTime * 0.35 + aSeed) * 0.35;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp((aSize * 9.5 * uDpr) / max(-mv.z, 1.0), 1.5, 20.0);
          vAlpha = 0.25 + 0.55 * (0.5 + 0.5 * sin(uTime * 1.4 + aSeed * 3.0));
        }
      `,
      fragmentShader: `
        precision mediump float;
        uniform float uWarmth;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float soft = pow(1.0 - d * 2.0, 2.2);
          vec3 snowCol = vec3(0.92, 0.94, 0.98);
          vec3 goldCol = vec3(0.98, 0.80, 0.38);
          vec3 col = mix(snowCol, goldCol, uWarmth);
          gl_FragColor = vec4(col, soft * vAlpha * 0.78);
        }
      `
    });
    const particles = new THREE.Points(pGeo, pMat);
    fxScene.add(particles);
    disposables.push(pGeo, pMat);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth || 1280;
      const h = container.clientHeight || window.innerHeight || 720;
      renderer.setSize(w, h, false);
      uniforms.uViewport.value.set(w, h);
      fxCamera.aspect = w / Math.max(h, 1);
      fxCamera.updateProjectionMatrix();

      const nextIsPortrait = w / Math.max(h, 1) < 1.05;
      uniforms.uIsPortrait.value = nextIsPortrait ? 1.0 : 0.0;
      const nextKey = nextIsPortrait ? "mobile" : "desktop";
      if (nextKey !== activeSetKey) {
        activeSetKey = nextKey;
        bindPlateSet(activeSetKey);
      }
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);
    window.addEventListener("resize", handleResize, { passive: true });

    let isVisible = true;
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(container);

    let smoothedP = storyProgressRef ? storyProgressRef.current : 0;
    const smoothedPtr = { x: 0, y: 0 };
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || disposed) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const targetP = storyProgressRef ? storyProgressRef.current : 0;
      smoothedP += (targetP - smoothedP) * (prefersReducedMotion ? 1 : 0.085);

      const targetPtr = pointerRef ? pointerRef.current : { x: 0, y: 0 };
      smoothedPtr.x += (targetPtr.x - smoothedPtr.x) * 0.06;
      smoothedPtr.y += (targetPtr.y - smoothedPtr.y) * 0.06;

      uniforms.uProgress.value = smoothedP;
      uniforms.uTime.value = elapsed;
      uniforms.uPointer.value.set(smoothedPtr.x, smoothedPtr.y);

      const warmth = THREE.MathUtils.smoothstep(smoothedP, 0.25, 0.85);
      pMat.uniforms.uTime.value = prefersReducedMotion ? 0 : elapsed;
      pMat.uniforms.uWarmth.value = warmth;

      // Astrolabe delicately aligns during Chapter III, recedes subtly during Chapter IV
      const ringIn = THREE.MathUtils.smoothstep(smoothedP, 0.48, 0.68);
      const ringOut = 1.0 - THREE.MathUtils.smoothstep(smoothedP, 0.80, 0.94) * 0.45;
      astroMat.opacity = ringIn * ringOut * 0.42;
      if (!prefersReducedMotion) {
        astroRing.rotation.z += dt * 0.045;
        astroRing.position.x = -smoothedPtr.x * 0.25;
        astroRing.position.y = 0.52 - smoothedPtr.y * 0.16;

        for (const m of mistSprites) {
          m.sprite.position.x += m.speed * dt;
          if (m.sprite.position.x > 11) m.sprite.position.x = -11;
          if (m.sprite.position.x < -11) m.sprite.position.x = 11;
        }
      }

      fxCamera.position.x = smoothedPtr.x * 0.35;
      fxCamera.position.y = -smoothedPtr.y * 0.2;
      fxCamera.lookAt(0, 0, 0);

      renderer.clear();
      renderer.render(bgScene, bgCamera);
      renderer.clearDepth();
      renderer.render(fxScene, fxCamera);
    };

    animate();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      resizeObserver?.disconnect();
      io?.disconnect();
      disposables.forEach((d) => d?.dispose?.());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onReady, pointerRef, storyProgressRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
};

export { KailashStoryCanvas };
