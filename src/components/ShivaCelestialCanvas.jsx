import { useEffect, useRef } from "react";
import * as THREE from "three";

function fbmNoise2D(x, y) {
  const s1 = Math.sin(x * 0.28 + Math.cos(y * 0.23)) * Math.cos(y * 0.31 - x * 0.14);
  const s2 = Math.sin(x * 0.62 - y * 0.54) * 0.5;
  const s3 = Math.cos(x * 1.35 + y * 1.15) * 0.25;
  return s1 + s2 + s3;
}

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

  ctx.strokeStyle = "rgba(248, 212, 118, 0.95)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 488, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 244, 212, 0.72)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 464, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(245, 208, 112, 0.85)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 376, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(232, 189, 98, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 272, 0, Math.PI * 2);
  ctx.stroke();

  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const isMid = deg % 15 === 0;
    const r1 = isMajor ? 376 : isMid ? 444 : 454;
    const r2 = 464;
    ctx.strokeStyle = isMajor ? "rgba(255, 234, 168, 0.98)" : "rgba(245, 212, 138, 0.45)";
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
    ctx.shadowColor = "rgba(255, 200, 80, 0.9)";
    ctx.shadowBlur = 14;
    ctx.fillText(signs[i], 0, 0);
    ctx.restore();

    ctx.save();
    ctx.translate(cx + Math.cos(angle) * 324, cy + Math.sin(angle) * 324);
    ctx.rotate(angle + Math.PI / 2);
    ctx.font = "700 32px 'Noto Sans Devanagari', Georgia, serif";
    ctx.fillStyle = "rgba(248, 214, 128, 0.9)";
    ctx.fillText(vedicGlyphs[i], 0, 0);
    ctx.restore();
  }

  ctx.strokeStyle = "rgba(245, 208, 112, 0.38)";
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

const ShivaCelestialCanvas = ({ className = "", onReady }) => {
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

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth || 1280, container.clientHeight || 720, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050918);
    scene.fog = new THREE.FogExp2(0x060b1d, 0.026);

    const camera = new THREE.PerspectiveCamera(
      48,
      (container.clientWidth || 1280) / (container.clientHeight || 720),
      0.1,
      140
    );
    // Start slightly pulled back & elevated for the Unity-style cinematic fly-in
    camera.position.set(0, prefersReducedMotion ? 0.5 : 3.2, prefersReducedMotion ? 9.6 : 16.5);

    // 3-Point HDRP-style Lighting
    scene.add(new THREE.AmbientLight(0xd9e4ff, 0.55));

    const sunKey = new THREE.DirectionalLight(0xffdca0, 2.8);
    sunKey.position.set(8, 12, 9);
    scene.add(sunKey);

    const moonRim = new THREE.DirectionalLight(0x4b80d8, 1.9);
    moonRim.position.set(-10, 4, -8);
    scene.add(moonRim);

    const sanctuaryGlow = new THREE.PointLight(0xf6c458, 4.2, 26, 1.4);
    sanctuaryGlow.position.set(0, 1.2, 1.5);
    scene.add(sanctuaryGlow);

    const disposables = [];
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Custom GLSL Cosmic Nebula Sky Dome
    const skyGeo = new THREE.SphereGeometry(58, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 }
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vWorldPos;
        float hash(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }
        float noise(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
            f.z
          );
        }
        void main() {
          vec3 dir = normalize(vWorldPos);
          float n = noise(dir * 3.2 + vec3(uTime * 0.02, 0.0, uTime * 0.015));
          float n2 = noise(dir * 6.5 - vec3(0.0, uTime * 0.018, 0.0));
          float neb = clamp(n * 0.65 + n2 * 0.35, 0.0, 1.0);
          vec3 deepNavy = vec3(0.02, 0.035, 0.095);
          vec3 indigo = vec3(0.06, 0.09, 0.24);
          vec3 goldMist = vec3(0.45, 0.31, 0.11);
          float horizon = smoothstep(-0.2, 0.55, dir.y);
          vec3 col = mix(deepNavy, indigo, neb * 0.85);
          col += goldMist * pow(neb, 3.0) * 0.75 * horizon;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));
    disposables.push(skyGeo, skyMat);

    // 2. 3D Mount Kailash & Sacred Obsidian-Gold Temple Map
    const terrainW = 64;
    const terrainH = 52;
    const segX = 96;
    const segY = 76;
    const terrainGeo = new THREE.PlaneGeometry(terrainW, terrainH, segX, segY);
    terrainGeo.rotateX(-Math.PI / 2);

    const pos = terrainGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cObsidian = new THREE.Color(0x0b1228);
    const cGoldRock = new THREE.Color(0x3a2e22);
    const cSnow = new THREE.Color(0xede2cb);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const distCenter = Math.hypot(x, z + 1.5);
      // Flat sacred sanctuary plaza in center, rising dramatic Kailash ridges around & behind
      const plazaMask = THREE.MathUtils.smoothstep(distCenter, 4.8, 13.5);
      const backPeak = z < -5 ? Math.pow((-z - 5) * 0.11, 1.45) : 0;
      const ridge = Math.abs(fbmNoise2D(x * 0.35, z * 0.35)) * 4.4 + backPeak;
      const y = -3.4 + plazaMask * ridge;
      pos.setY(i, y);

      const tSnow = THREE.MathUtils.smoothstep(y, 0.2, 4.2);
      const tRock = THREE.MathUtils.smoothstep(y, -2.6, 0.5);
      const col = cObsidian.clone().lerp(cGoldRock, tRock).lerp(cSnow, tSnow);
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    terrainGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.72,
      metalness: 0.25,
      flatShading: true
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    rootGroup.add(terrainMesh);
    disposables.push(terrainGeo, terrainMat);

    // Sacred Golden Temple Floor Mandala
    const wheelTex = createZodiacWheelTexture();
    if (wheelTex) disposables.push(wheelTex);

    const floorSealGeo = new THREE.PlaneGeometry(11.5, 11.5);
    floorSealGeo.rotateX(-Math.PI / 2);
    const floorSealMat = new THREE.MeshBasicMaterial({
      map: wheelTex,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const floorSeal = new THREE.Mesh(floorSealGeo, floorSealMat);
    floorSeal.position.set(0, -3.32, -0.5);
    rootGroup.add(floorSeal);
    disposables.push(floorSealGeo, floorSealMat);

    // 3. 3D Sacred Temple Pillars with Glowing Golden Braziers
    const pillarGeo = new THREE.CylinderGeometry(0.18, 0.26, 4.4, 8);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x1a2038,
      roughness: 0.55,
      metalness: 0.45
    });
    const brazierGeo = new THREE.OctahedronGeometry(0.16, 0);
    const brazierMat = new THREE.MeshBasicMaterial({ color: 0xffd26a });
    disposables.push(pillarGeo, pillarMat, brazierGeo, brazierMat);

    const pillarCount = 8;
    const braziers = [];
    for (let i = 0; i < pillarCount; i++) {
      const a = Math.PI * 0.16 + (i / (pillarCount - 1)) * (Math.PI * 0.68);
      const px = Math.cos(a) * 6.4;
      const pz = -Math.sin(a) * 5.6 + 1.4;
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.set(px, -1.2, pz);
      rootGroup.add(pillar);

      const brazier = new THREE.Mesh(brazierGeo, brazierMat);
      brazier.position.set(px, 1.25, pz);
      rootGroup.add(brazier);
      braziers.push(brazier);
    }

    // 4. Massive 3D Zodiac Astrolabe Behind Lord Shiva
    const wheelGeo = new THREE.PlaneGeometry(11.4, 11.4);
    const wheelMat = new THREE.MeshBasicMaterial({
      map: wheelTex,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    const zodiacWheel = new THREE.Mesh(wheelGeo, wheelMat);
    zodiacWheel.position.set(0, 0.55, -3.4);
    rootGroup.add(zodiacWheel);
    disposables.push(wheelGeo, wheelMat);

    const outerTorusGeo = new THREE.TorusGeometry(4.9, 0.045, 16, 128);
    const outerTorusMat = new THREE.MeshStandardMaterial({
      color: 0xf4cb69,
      metalness: 0.92,
      roughness: 0.16
    });
    const outerTorus = new THREE.Mesh(outerTorusGeo, outerTorusMat);
    outerTorus.position.set(0, 0.55, -3.1);
    rootGroup.add(outerTorus);
    disposables.push(outerTorusGeo, outerTorusMat);

    const gyroTorusGeo = new THREE.TorusGeometry(3.8, 0.028, 12, 96);
    const gyroTorusMat = new THREE.MeshStandardMaterial({
      color: 0xfaf0d7,
      metalness: 0.85,
      roughness: 0.2,
      transparent: true,
      opacity: 0.72
    });
    const gyroTorus = new THREE.Mesh(gyroTorusGeo, gyroTorusMat);
    gyroTorus.position.set(0, 0.55, -2.8);
    gyroTorus.rotation.x = 0.45;
    rootGroup.add(gyroTorus);
    disposables.push(gyroTorusGeo, gyroTorusMat);

    // 5. Volumetric Divine Aura & God-Ray Beams
    const haloTex = createGlowSpriteTexture("rgba(255,226,145,0.68)", "rgba(229,170,56,0.18)");
    if (haloTex) disposables.push(haloTex);
    const haloMat = new THREE.SpriteMaterial({
      map: haloTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const haloSprite = new THREE.Sprite(haloMat);
    haloSprite.scale.set(11.5, 11.5, 1);
    haloSprite.position.set(0, 0.6, -2.9);
    rootGroup.add(haloSprite);
    disposables.push(haloMat);

    // 6. Lord Shiva Unity-HDRP Centerpiece inside the 3D World (black void keyed out in GLSL!)
    const texLoader = new THREE.TextureLoader();
    const shivaTex = texLoader.load("/assets/shiva-unity-hero.jpg", () => {
      onReady?.();
    });
    shivaTex.colorSpace = THREE.SRGBColorSpace;
    disposables.push(shivaTex);

    const shivaGeo = new THREE.PlaneGeometry(10.6, 5.96);
    const shivaMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uMap: { value: shivaTex }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        varying vec2 vUv;
        void main() {
          vec4 tex = texture2D(uMap, vUv);
          float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
          float keyAlpha = smoothstep(0.025, 0.11, luma);
          // Smooth feather on left/right/top/bottom edges so Shiva floats seamlessly in 3D space
          float edgeX = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
          float edgeY = smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
          float alpha = keyAlpha * edgeX * edgeY;
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(tex.rgb, alpha);
        }
      `
    });
    const shivaMesh = new THREE.Mesh(shivaGeo, shivaMat);
    shivaMesh.position.set(0, -0.35, -0.6);
    rootGroup.add(shivaMesh);
    disposables.push(shivaGeo, shivaMat);

    // 7. 4 Realistic 3D PBR Orbiting Planets (orbiting in front of & behind Shiva!)
    const orbitConfigs = [
      {
        radius: 5.1,
        tiltX: 1.18,
        tiltZ: -0.26,
        speed: 0.24,
        phase: 0.5,
        planetRadius: 0.40,
        colors: ["#E6C28A", "#8B6032", "rgba(255, 240, 205, 0.28)"],
        hasRings: true
      },
      {
        radius: 4.1,
        tiltX: 1.34,
        tiltZ: 0.34,
        speed: -0.30,
        phase: 2.3,
        planetRadius: 0.28,
        colors: ["#D46B40", "#7D2C16", "rgba(255, 192, 148, 0.24)"],
        hasRings: false
      },
      {
        radius: 5.9,
        tiltX: 1.05,
        tiltZ: 0.16,
        speed: 0.18,
        phase: 4.0,
        planetRadius: 0.32,
        colors: ["#3268B4", "#10244A", "rgba(244, 248, 255, 0.28)"],
        hasRings: false
      },
      {
        radius: 3.4,
        tiltX: 1.42,
        tiltZ: -0.18,
        speed: 0.36,
        phase: 5.1,
        planetRadius: 0.20,
        colors: ["#F4EAD3", "#A89C84", "rgba(255, 252, 242, 0.26)"],
        hasRings: false
      }
    ];

    const orbiters = orbitConfigs.map((cfg) => {
      const orbitGroup = new THREE.Group();
      orbitGroup.position.set(0, 0.3, -0.6);
      orbitGroup.rotation.x = cfg.tiltX;
      orbitGroup.rotation.z = cfg.tiltZ;

      const ringGeo = new THREE.TorusGeometry(cfg.radius, 0.012, 8, 128);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf2ca6b,
        transparent: true,
        opacity: 0.34
      });
      orbitGroup.add(new THREE.Mesh(ringGeo, ringMat));
      disposables.push(ringGeo, ringMat);

      const pTex = createPlanetTexture(cfg.colors[0], cfg.colors[1], cfg.colors[2]);
      if (pTex) disposables.push(pTex);
      const pGeo = new THREE.SphereGeometry(cfg.planetRadius, 36, 36);
      const pMat = new THREE.MeshStandardMaterial({
        map: pTex,
        roughness: 0.4,
        metalness: 0.2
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
          opacity: 0.82,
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

    // 8. 3D Starfield + Floating Golden Embers
    const starCount = window.innerWidth < 768 ? 500 : 1200;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 80;
      starPos[i * 3 + 1] = Math.random() * 34 - 2;
      starPos[i * 3 + 2] = -Math.random() * 48 - 4;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xfff5dc,
      size: 0.14,
      transparent: true,
      opacity: 0.82,
      depthWrite: false
    });
    scene.add(new THREE.Points(starGeo, starMat));
    disposables.push(starGeo, starMat);

    const emberCount = window.innerWidth < 768 ? 180 : 380;
    const emberPos = new Float32Array(emberCount * 3);
    const emberSpeeds = new Float32Array(emberCount);
    for (let i = 0; i < emberCount; i++) {
      emberPos[i * 3] = (Math.random() - 0.5) * 18;
      emberPos[i * 3 + 1] = (Math.random() - 0.5) * 10 - 1;
      emberPos[i * 3 + 2] = (Math.random() - 0.5) * 10;
      emberSpeeds[i] = 0.18 + Math.random() * 0.34;
    }
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPos, 3));
    const dustTex = createGlowSpriteTexture("rgba(255,247,214,0.98)", "rgba(235,194,96,0.45)");
    if (dustTex) disposables.push(dustTex);
    const emberMat = new THREE.PointsMaterial({
      size: 0.18,
      map: dustTex,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    rootGroup.add(new THREE.Points(emberGeo, emberMat));
    disposables.push(emberGeo, emberMat);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let scrollProgress = 0;
    const onScroll = () => {
      const h = window.innerHeight || 720;
      scrollProgress = Math.min(1, Math.max(0, window.scrollY / h));
    };
    window.addEventListener("scroll", onScroll, { passive: true });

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
      skyMat.uniforms.uTime.value = elapsed;

      if (!prefersReducedMotion) {
        zodiacWheel.rotation.z += dt * 0.075;
        outerTorus.rotation.z -= dt * 0.05;
        gyroTorus.rotation.y += dt * 0.14;
        gyroTorus.rotation.z += dt * 0.06;
        floorSeal.rotation.z -= dt * 0.04;

        braziers.forEach((b, idx) => {
          b.rotation.y += dt * 1.4;
          b.position.y = 1.25 + Math.sin(elapsed * 2.5 + idx) * 0.06;
        });

        orbiters.forEach((o) => {
          const angle = o.phase + elapsed * o.speed;
          o.planetHolder.position.set(
            Math.cos(angle) * o.radius,
            Math.sin(angle) * o.radius,
            0
          );
          o.planet.rotation.y += dt * 0.55;
        });

        const posAttr = emberGeo.getAttribute("position");
        for (let i = 0; i < emberCount; i++) {
          let y = posAttr.getY(i) + emberSpeeds[i] * dt;
          if (y > 5.0) y = -4.2;
          posAttr.setY(i, y);
        }
        posAttr.needsUpdate = true;

        // Cinematic fly-in from (0, 3.2, 16.5) -> (0, 0.5, 9.6) over first 2.4s + pointer parallax + scroll choreography
        const flyT = Math.min(1, elapsed / 2.4);
        const easeOut = 1 - Math.pow(1 - flyT, 3);
        const baseZ = THREE.MathUtils.lerp(16.5, 9.6, easeOut) - scrollProgress * 2.2;
        const baseY = THREE.MathUtils.lerp(3.2, 0.45, easeOut) + scrollProgress * 1.1;

        pointer.x += (pointer.targetX - pointer.x) * 0.05;
        pointer.y += (pointer.targetY - pointer.y) * 0.05;

        camera.position.x = pointer.x * 0.85 + Math.sin(elapsed * 0.28) * 0.22;
        camera.position.y = baseY - pointer.y * 0.45 + Math.cos(elapsed * 0.22) * 0.14;
        camera.position.z = baseZ;
        camera.lookAt(0, 0.15 - scrollProgress * 0.4, -0.8);
      } else {
        camera.lookAt(0, 0.15, -0.8);
      }

      renderer.render(scene, camera);
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
      disposables.forEach((item) => item?.dispose?.());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onReady]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
};

export { ShivaCelestialCanvas };
