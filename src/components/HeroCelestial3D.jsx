import { useEffect, useRef, useState } from "react";
function createZodiacDialTexture(THREE, maxAniso) {
  const size = 1024;
  const cx = size / 2;
  const cy = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, size, size);
  const baseGrad = ctx.createRadialGradient(cx, cy, size * 0.14, cx, cy, size * 0.49);
  baseGrad.addColorStop(0, "rgba(198, 156, 67, 0.02)");
  baseGrad.addColorStop(0.55, "rgba(16, 94, 104, 0.06)");
  baseGrad.addColorStop(0.76, "rgba(198, 156, 67, 0.11)");
  baseGrad.addColorStop(0.88, "rgba(182, 134, 42, 0.16)");
  baseGrad.addColorStop(0.95, "rgba(14, 82, 92, 0.07)");
  baseGrad.addColorStop(1, "rgba(198, 156, 67, 0)");
  ctx.fillStyle = baseGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.49, 0, Math.PI * 2);
  ctx.fill();
  const drawCircle = (r, color, width, dash) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };
  drawCircle(478, "rgba(142, 102, 26, 0.72)", 2.4);
  drawCircle(470, "rgba(186, 142, 54, 0.55)", 1.1);
  drawCircle(424, "rgba(142, 102, 26, 0.75)", 2);
  drawCircle(414, "rgba(14, 92, 102, 0.42)", 1.2);
  drawCircle(358, "rgba(142, 102, 26, 0.55)", 1.6);
  drawCircle(346, "rgba(14, 92, 102, 0.35)", 1, [5, 6]);
  drawCircle(272, "rgba(168, 124, 38, 0.46)", 1.4);
  drawCircle(198, "rgba(14, 92, 102, 0.28)", 1, [3, 5]);
  for (let i = 0; i < 360; i++) {
    const rad = i * Math.PI / 180;
    const isMajor = i % 30 === 0;
    const isMid = i % 5 === 0;
    const rOut = 470;
    const rIn = isMajor ? 430 : isMid ? 452 : 461;
    ctx.strokeStyle = isMajor ? "rgba(128, 90, 20, 0.85)" : isMid ? "rgba(150, 108, 28, 0.58)" : "rgba(168, 128, 46, 0.34)";
    ctx.lineWidth = isMajor ? 2.4 : isMid ? 1.3 : 0.85;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * rIn, cy + Math.sin(rad) * rIn);
    ctx.lineTo(cx + Math.cos(rad) * rOut, cy + Math.sin(rad) * rOut);
    ctx.stroke();
  }
  for (let i = 0; i < 27; i++) {
    const rad = i / 27 * Math.PI * 2;
    ctx.strokeStyle = "rgba(14, 92, 102, 0.26)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * 346, cy + Math.sin(rad) * 346);
    ctx.lineTo(cx + Math.cos(rad) * 358, cy + Math.sin(rad) * 358);
    ctx.stroke();
  }
  const zodiacGlyphs = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
  const romans = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  for (let i = 0; i < 12; i++) {
    const divRad = i * 30 * Math.PI / 180;
    ctx.strokeStyle = "rgba(138, 98, 24, 0.52)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(divRad) * 358, cy + Math.sin(divRad) * 358);
    ctx.lineTo(cx + Math.cos(divRad) * 424, cy + Math.sin(divRad) * 424);
    ctx.stroke();
    const dx = cx + Math.cos(divRad) * 424;
    const dy = cy + Math.sin(divRad) * 424;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(divRad);
    ctx.fillStyle = "rgba(182, 134, 42, 0.9)";
    ctx.beginPath();
    ctx.moveTo(5.5, 0);
    ctx.lineTo(0, 3.8);
    ctx.lineTo(-5.5, 0);
    ctx.lineTo(0, -3.8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const midRad = (i * 30 + 15) * Math.PI / 180;
    ctx.save();
    ctx.translate(cx + Math.cos(midRad) * 391, cy + Math.sin(midRad) * 391);
    ctx.rotate(midRad + Math.PI / 2);
    ctx.font = "600 30px Georgia, serif";
    ctx.fillStyle = "rgba(116, 80, 18, 0.88)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${zodiacGlyphs[i]}︎`, 0, 0);
    ctx.restore();
    ctx.save();
    ctx.translate(cx + Math.cos(midRad) * 320, cy + Math.sin(midRad) * 320);
    ctx.rotate(midRad + Math.PI / 2);
    ctx.font = '600 18px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = "rgba(12, 86, 96, 0.65)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(romans[i], 0, 0);
    ctx.restore();
  }
  ctx.save();
  ctx.strokeStyle = "rgba(164, 120, 34, 0.30)";
  ctx.lineWidth = 1.25;
  for (let i = 0; i < 12; i++) {
    const rad = i * 30 * Math.PI / 180;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rad);
    ctx.beginPath();
    ctx.moveTo(0, -198);
    ctx.quadraticCurveTo(36, -242, 0, -272);
    ctx.quadraticCurveTo(-36, -242, 0, -198);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  const drawStarPoly = (r, sides, offset, color, lw) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (let i = 0; i <= sides; i++) {
      const a = offset + i / sides * Math.PI * 2;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  };
  drawStarPoly(270, 3, -Math.PI / 2, "rgba(168, 122, 34, 0.25)", 1.2);
  drawStarPoly(270, 3, Math.PI / 2, "rgba(168, 122, 34, 0.25)", 1.2);
  drawStarPoly(270, 3, -Math.PI / 6, "rgba(12, 86, 96, 0.18)", 1);
  drawStarPoly(270, 3, Math.PI / 6, "rgba(12, 86, 96, 0.18)", 1);
  for (let i = 0; i < 8; i++) {
    const rad = i * 45 * Math.PI / 180;
    const isCard = i % 2 === 0;
    ctx.strokeStyle = isCard ? "rgba(138, 98, 24, 0.36)" : "rgba(14, 92, 102, 0.20)";
    ctx.lineWidth = isCard ? 1.4 : 0.9;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * 110, cy + Math.sin(rad) * 110);
    ctx.lineTo(cx + Math.cos(rad) * (isCard ? 296 : 258), cy + Math.sin(rad) * (isCard ? 296 : 258));
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}
function createConstellationRingTexture(THREE, maxAniso) {
  const size = 1024;
  const cx = size / 2;
  const cy = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = "rgba(12, 86, 96, 0.28)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, 466, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(176, 130, 42, 0.36)";
  ctx.lineWidth = 1.1;
  ctx.setLineDash([8, 10]);
  ctx.beginPath();
  ctx.arc(cx, cy, 434, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  const starClusters = 8;
  for (let c = 0; c < starClusters; c++) {
    const baseAngle = c / starClusters * Math.PI * 2 + 0.12;
    const pts = [];
    for (let s = 0; s < 4; s++) {
      const a = baseAngle + (s - 1.5) * 0.085 + ((c * 17 + s * 31) % 7 - 3) * 0.012;
      const rad = 398 + (c * 23 + s * 41) % 58;
      pts.push({
        x: cx + Math.cos(a) * rad,
        y: cy + Math.sin(a) * rad,
        r: s === 1 || s === 2 ? 3.8 : 2.5
      });
    }
    ctx.strokeStyle = "rgba(148, 108, 30, 0.42)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let s = 1; s < pts.length; s++) ctx.lineTo(pts[s].x, pts[s].y);
    ctx.stroke();
    for (const p of pts) {
      ctx.fillStyle = c % 2 === 0 ? "rgba(164, 118, 28, 0.85)" : "rgba(12, 92, 102, 0.72)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(196, 152, 58, 0.52)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(p.x - p.r * 2.4, p.y);
      ctx.lineTo(p.x + p.r * 2.4, p.y);
      ctx.moveTo(p.x, p.y - p.r * 2.4);
      ctx.lineTo(p.x, p.y + p.r * 2.4);
      ctx.stroke();
    }
  }
  for (let i = 0; i < 36; i++) {
    const a = i / 36 * Math.PI * 2;
    ctx.strokeStyle = "rgba(176, 130, 42, 0.16)";
    ctx.lineWidth = i % 3 === 0 ? 1.2 : 0.7;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 290, cy + Math.sin(a) * 290);
    ctx.lineTo(cx + Math.cos(a) * 350, cy + Math.sin(a) * 350);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}
const HeroCelestial3D = ({ className = "" }) => {
  const mountRef = useRef(null);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    let disposed = false;
    let frameId = 0;
    let resizeObserver = null;
    let onPointerMove = null;
    let cleanupGpu = null;
    const prefersReducedMotion = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const init = async () => {
      try {
        const isSoftwareGl = (() => {
          const probe = document.createElement("canvas");
          const gl = probe.getContext("webgl2");
          if (!gl) return true;
          const ext = gl.getExtension("WEBGL_debug_renderer_info");
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
          const gpu = String(gl.getParameter(param) || "");
          gl.getExtension("WEBGL_lose_context")?.loseContext();
          return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        })();
        const [THREE, { RoomEnvironment }] = await Promise.all([
          import("three"),
          import("three/addons/environments/RoomEnvironment.js")
        ]);
        if (disposed || !mountRef.current) return;
        const width = Math.max(container.clientWidth, 1);
        const height = Math.max(container.clientHeight, 1);
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
        camera.position.set(0, 0.05, 8.2);
        camera.lookAt(0, 0, 0);
        const renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          alpha: true,
          powerPreference: "high-performance"
        });
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
        renderer.setClearColor(0, 0);
        renderer.setSize(width, height, false);
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        renderer.domElement.style.display = "block";
        container.innerHTML = "";
        container.appendChild(renderer.domElement);
        const maxAniso = renderer.capabilities.getMaxAnisotropy();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;
        pmrem.dispose();
        scene.add(new THREE.HemisphereLight(16185592, 14205851, 0.9));
        const keyLight = new THREE.DirectionalLight(16773580, 2.3);
        keyLight.position.set(4.5, 5.2, 6.5);
        scene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(2065040, 1.15);
        rimLight.position.set(-5.5, -2.5, 3);
        scene.add(rimLight);
        const backLight = new THREE.DirectionalLight(15387006, 0.95);
        backLight.position.set(0, 3.5, -5);
        scene.add(backLight);
        const zodiacTex = createZodiacDialTexture(THREE, maxAniso);
        const constellationTex = createConstellationRingTexture(THREE, maxAniso);
        const goldBezelMat = new THREE.MeshPhysicalMaterial({
          color: 12752959,
          metalness: 0.94,
          roughness: 0.2,
          clearcoat: 0.55,
          clearcoatRoughness: 0.18,
          transparent: true,
          opacity: 0.86
        });
        const burnishedBronzeMat = new THREE.MeshStandardMaterial({
          color: 9399076,
          metalness: 0.86,
          roughness: 0.34,
          transparent: true,
          opacity: 0.68
        });
        const enamelTealMat = new THREE.MeshPhysicalMaterial({
          color: 744294,
          metalness: 0.55,
          roughness: 0.18,
          clearcoat: 1,
          transparent: true,
          opacity: 0.72
        });
        const dialPlaneMat = new THREE.MeshBasicMaterial({
          map: zodiacTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.92,
          side: THREE.DoubleSide
        });
        const constellationMat = new THREE.MeshBasicMaterial({
          map: constellationTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.84,
          side: THREE.DoubleSide
        });
        const auraGeo = new THREE.PlaneGeometry(7.2, 7.2);
        const auraMat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: {
            uTime: { value: 0 }
          },
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            varying vec2 vUv;
            uniform float uTime;
            void main() {
              vec2 p = (vUv - 0.5) * 2.0;
              float r = length(p);
              float angle = atan(p.y, p.x);

              // Slow rotating golden sunbeam rays (12-fold zodiac symmetry)
              float rays = 0.5 + 0.5 * cos(angle * 12.0 - uTime * 0.18);
              float softRays = pow(rays, 3.0) * smoothstep(0.95, 0.25, r) * smoothstep(0.18, 0.52, r);

              // Subtle breathing ring halo around zodiac chapter band
              float ringPulse = exp(-pow((r - 0.69) / 0.11, 2.0)) * (0.28 + 0.08 * sin(uTime * 0.9));
              float outerMist = exp(-pow((r - 0.42) / 0.34, 2.0)) * 0.16;

              vec3 gold = vec3(0.84, 0.66, 0.28);
              vec3 teal = vec3(0.06, 0.42, 0.48);

              float tealWave = 0.5 + 0.5 * sin(angle * 3.0 + uTime * 0.22);
              vec3 col = mix(gold, teal, tealWave * 0.34);

              float alpha = (softRays * 0.26 + ringPulse + outerMist) * smoothstep(1.0, 0.72, r);
              gl_FragColor = vec4(col, alpha);
            }
          `
        });
        const astrolabe = new THREE.Group();
        astrolabe.position.set(0, 0, -0.3);
        scene.add(astrolabe);
        const auraMesh = new THREE.Mesh(auraGeo, auraMat);
        auraMesh.position.z = -0.55;
        astrolabe.add(auraMesh);
        const constellationGeo = new THREE.PlaneGeometry(5.8, 5.8);
        const constellationDisc = new THREE.Mesh(constellationGeo, constellationMat);
        constellationDisc.position.z = -0.22;
        astrolabe.add(constellationDisc);
        const dialGeo = new THREE.PlaneGeometry(5.15, 5.15);
        const dialDisc = new THREE.Mesh(dialGeo, dialPlaneMat);
        dialDisc.position.z = 0;
        astrolabe.add(dialDisc);
        const bezelOuterGeo = new THREE.TorusGeometry(2.42, 0.036, 20, 144);
        const bezelOuter = new THREE.Mesh(bezelOuterGeo, goldBezelMat);
        bezelOuter.position.z = 0.04;
        astrolabe.add(bezelOuter);
        const bezelMidGeo = new THREE.TorusGeometry(2.14, 0.018, 16, 128);
        const bezelMid = new THREE.Mesh(bezelMidGeo, enamelTealMat);
        bezelMid.position.z = 0.06;
        astrolabe.add(bezelMid);
        const bezelInnerGeo = new THREE.TorusGeometry(1.76, 0.022, 16, 112);
        const bezelInner = new THREE.Mesh(bezelInnerGeo, burnishedBronzeMat);
        bezelInner.position.z = 0.02;
        astrolabe.add(bezelInner);
        const gimbalGeo = new THREE.TorusGeometry(2.68, 0.016, 16, 128);
        const gimbalGroup = new THREE.Group();
        const gimbalRing = new THREE.Mesh(gimbalGeo, goldBezelMat);
        gimbalRing.rotation.x = Math.PI * 0.34;
        gimbalRing.rotation.y = Math.PI * 0.14;
        gimbalGroup.add(gimbalRing);
        astrolabe.add(gimbalGroup);
        const markerGeo = new THREE.OctahedronGeometry(0.062, 0);
        const markerInst = new THREE.InstancedMesh(markerGeo, goldBezelMat, 12);
        const tmpMat = new THREE.Matrix4();
        const tmpPos = new THREE.Vector3();
        const tmpQuat = new THREE.Quaternion();
        const tmpScale = new THREE.Vector3(0.85, 1.45, 0.7);
        const tmpEuler = new THREE.Euler();
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * Math.PI * 2;
          tmpPos.set(Math.cos(a) * 2.42, Math.sin(a) * 2.42, 0.08);
          tmpEuler.set(0, 0, a - Math.PI / 2);
          tmpQuat.setFromEuler(tmpEuler);
          tmpMat.compose(tmpPos, tmpQuat, tmpScale);
          markerInst.setMatrixAt(i, tmpMat);
        }
        markerInst.instanceMatrix.needsUpdate = true;
        markerInst.computeBoundingSphere();
        astrolabe.add(markerInst);
        const planetSpecs = [
          { r: 2.14, speed: 0.24, phase: 0.4, zTilt: 0.22, size: 0.115, color: 883295, rough: 0.14, metal: 0.25 },
          // Emerald
          { r: 2.42, speed: -0.16, phase: 2.1, zTilt: 0.36, size: 0.145, color: 14263866, rough: 0.16, metal: 0.88 },
          // Sun Citrine-Gold
          { r: 1.76, speed: 0.34, phase: 3.9, zTilt: 0.18, size: 0.1, color: 1920622, rough: 0.14, metal: 0.35 },
          // Sapphire
          { r: 2.68, speed: 0.19, phase: 5.1, zTilt: 0.52, size: 0.105, color: 15854818, rough: 0.2, metal: 0.15 },
          // Pearl Moonstone
          { r: 1.38, speed: -0.31, phase: 1.25, zTilt: 0.26, size: 0.082, color: 12744806, rough: 0.22, metal: 0.3 }
          // Coral/Rose
        ];
        const planetGeo = new THREE.SphereGeometry(1, 28, 28);
        const collarGeo = new THREE.TorusGeometry(1.38, 0.09, 10, 36);
        const planetMats = [];
        const planetGroups = [];
        for (const spec of planetSpecs) {
          const g = new THREE.Group();
          const pm = new THREE.MeshPhysicalMaterial({
            color: spec.color,
            metalness: spec.metal,
            roughness: spec.rough,
            clearcoat: 1,
            clearcoatRoughness: 0.1
          });
          planetMats.push(pm);
          const orb = new THREE.Mesh(planetGeo, pm);
          orb.scale.setScalar(spec.size);
          const collar = new THREE.Mesh(collarGeo, goldBezelMat);
          collar.scale.setScalar(spec.size);
          collar.rotation.x = Math.PI * 0.42;
          g.add(orb, collar);
          astrolabe.add(g);
          planetGroups.push(g);
        }
        const starCount = 110;
        const starPositions = new Float32Array(starCount * 3);
        const starSeeds = new Float32Array(starCount);
        const starSizes = new Float32Array(starCount);
        for (let i = 0; i < starCount; i++) {
          const angle = i * 2.3999632;
          const radius = 0.7 + Math.sqrt(i / starCount) * 3.5;
          starPositions[i * 3] = Math.cos(angle) * radius;
          starPositions[i * 3 + 1] = Math.sin(angle) * radius;
          starPositions[i * 3 + 2] = -0.8 + i * 37 % 100 / 100 * 1.9;
          starSeeds[i] = i * 1.71;
          starSizes[i] = 10 + i * 19 % 100 / 100 * 16;
        }
        const starGeo = new THREE.BufferGeometry();
        starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
        starGeo.setAttribute("aSeed", new THREE.BufferAttribute(starSeeds, 1));
        starGeo.setAttribute("aSize", new THREE.BufferAttribute(starSizes, 1));
        const starMat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: {
            uTime: { value: 0 },
            uPixelRatio: { value: renderer.getPixelRatio() }
          },
          vertexShader: `
            attribute float aSeed;
            attribute float aSize;
            uniform float uTime;
            uniform float uPixelRatio;
            varying float vAlpha;
            varying float vHue;
            void main() {
              vec3 pos = position;
              float angle = uTime * 0.045 + aSeed * 0.015;
              float c = cos(angle);
              float s = sin(angle);
              pos.xy = mat2(c, -s, s, c) * pos.xy;
              pos.z += sin(uTime * 0.45 + aSeed) * 0.14;

              vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
              gl_PointSize = aSize * uPixelRatio * (6.5 / max(-mvPos.z, 1.0));
              vAlpha = 0.28 + 0.46 * pow(0.5 + 0.5 * sin(uTime * 1.35 + aSeed), 2.0);
              vHue = fract(aSeed * 0.37);
              gl_Position = projectionMatrix * mvPos;
            }
          `,
          fragmentShader: `
            varying float vAlpha;
            varying float vHue;
            void main() {
              vec2 uv = gl_PointCoord - 0.5;
              float d = length(uv) * 2.0;
              if (d > 1.0) discard;
              // Crisp star sparkle core + soft champagne halo
              float core = exp(-d * d * 7.5);
              float crossFlare = max(0.0, 1.0 - abs(uv.x) * 14.0) * max(0.0, 1.0 - abs(uv.y) * 2.8)
                               + max(0.0, 1.0 - abs(uv.y) * 14.0) * max(0.0, 1.0 - abs(uv.x) * 2.8);
              float glow = clamp(core + crossFlare * 0.35, 0.0, 1.0);

              vec3 gold = vec3(0.76, 0.54, 0.16);
              vec3 teal = vec3(0.05, 0.42, 0.48);
              vec3 col = mix(gold, teal, step(0.72, vHue) * 0.78);
              gl_FragColor = vec4(col, glow * vAlpha);
            }
          `
        });
        const starPoints = new THREE.Points(starGeo, starMat);
        astrolabe.add(starPoints);
        if (!isSoftwareGl) {
          renderer.compile(scene, camera);
        }
        const timer = new THREE.Timer();
        timer.connect(document);
        const targetPointer = { x: 0, y: 0 };
        const dampedPointer = { x: 0, y: 0 };
        onPointerMove = (e) => {
          const rect = container.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          targetPointer.x = THREE.MathUtils.clamp((e.clientX - rect.left) / rect.width * 2 - 1, -1, 1);
          targetPointer.y = THREE.MathUtils.clamp((e.clientY - rect.top) / rect.height * 2 - 1, -1, 1);
        };
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        const updateScene = (elapsed, delta) => {
          const dt = Math.min(delta, 0.1);
          dampedPointer.x = THREE.MathUtils.damp(dampedPointer.x, targetPointer.x, 3, dt);
          dampedPointer.y = THREE.MathUtils.damp(dampedPointer.y, targetPointer.y, 3, dt);
          astrolabe.rotation.y = dampedPointer.x * 0.28 + Math.sin(elapsed * 0.22) * 0.08;
          astrolabe.rotation.x = dampedPointer.y * 0.2 + Math.cos(elapsed * 0.18) * 0.06;
          dialDisc.rotation.z = -elapsed * 0.045;
          constellationDisc.rotation.z = elapsed * 0.028;
          bezelMid.rotation.z = elapsed * 0.06;
          markerInst.rotation.z = -elapsed * 0.045;
          gimbalGroup.rotation.y = elapsed * 0.12;
          gimbalGroup.rotation.x = Math.sin(elapsed * 0.16) * 0.15;
          auraMat.uniforms.uTime.value = elapsed;
          starMat.uniforms.uTime.value = elapsed;
          for (let i = 0; i < planetSpecs.length; i++) {
            const s = planetSpecs[i];
            const g = planetGroups[i];
            const a = s.phase + elapsed * s.speed;
            g.position.set(
              Math.cos(a) * s.r,
              Math.sin(a) * s.r,
              Math.sin(a * 1 + i) * s.zTilt + 0.14
            );
            g.rotation.y = elapsed * 0.65 + i;
            g.rotation.x = elapsed * 0.3;
          }
        };
        const handleResize = () => {
          if (disposed || !container) return;
          const w = Math.max(container.clientWidth, 1);
          const h = Math.max(container.clientHeight, 1);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
          starMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();
          if (prefersReducedMotion) renderer.render(scene, camera);
        };
        if (typeof ResizeObserver !== "undefined") {
          resizeObserver = new ResizeObserver(handleResize);
          resizeObserver.observe(container);
        }
        const afterDraw = (cb) => {
          const gl = renderer.getContext();
          const sync = typeof gl.fenceSync === "function" ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
          gl.flush();
          if (!sync) {
            frameId = window.setTimeout(cb, 80);
            return;
          }
          const poll = () => {
            if (disposed) {
              gl.deleteSync(sync);
              return;
            }
            const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 5);
            } else {
              gl.deleteSync(sync);
              frameId = window.setTimeout(cb, 80);
            }
          };
          frameId = window.setTimeout(poll, 5);
        };
        updateScene(2.4, 0.016);
        renderer.render(scene, camera);
        let isInViewport = true;
        const startLoop = () => {
          if (disposed || prefersReducedMotion || !isInViewport) return;
          if (isSoftwareGl) afterDraw(() => tick());
          else frameId = requestAnimationFrame(tick);
        };
        const tick = (timestamp) => {
          if (disposed || !isInViewport) return;
          timer.update(timestamp);
          const delta = timer.getDelta();
          const elapsed = timer.getElapsed() + 2.4;
          updateScene(elapsed, delta);
          renderer.render(scene, camera);
          if (isSoftwareGl) afterDraw(() => tick());
          else frameId = requestAnimationFrame(tick);
        };
        let intersectionObserver = null;
        if (typeof IntersectionObserver !== "undefined") {
          intersectionObserver = new IntersectionObserver(
            (entries) => {
              const visible = entries.some((entry) => entry.isIntersecting);
              if (visible === isInViewport) return;
              isInViewport = visible;
              if (visible) {
                timer.update();
                startLoop();
              } else {
                cancelAnimationFrame(frameId);
                clearTimeout(frameId);
              }
            },
            { threshold: 0.05 }
          );
          intersectionObserver.observe(container);
        }
        startLoop();
        cleanupGpu = () => {
          intersectionObserver?.disconnect();
          timer.dispose();
          envTex.dispose();
          zodiacTex.dispose();
          constellationTex.dispose();
          auraGeo.dispose();
          auraMat.dispose();
          constellationGeo.dispose();
          constellationMat.dispose();
          dialGeo.dispose();
          dialPlaneMat.dispose();
          bezelOuterGeo.dispose();
          bezelMidGeo.dispose();
          bezelInnerGeo.dispose();
          gimbalGeo.dispose();
          markerGeo.dispose();
          planetGeo.dispose();
          collarGeo.dispose();
          starGeo.dispose();
          starMat.dispose();
          goldBezelMat.dispose();
          burnishedBronzeMat.dispose();
          enamelTealMat.dispose();
          planetMats.forEach((m) => m.dispose());
          renderer.dispose();
        };
      } catch {
        if (!disposed) setFallback(true);
      }
    };
    void init();
    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      if (resizeObserver) resizeObserver.disconnect();
      if (onPointerMove) window.removeEventListener("pointermove", onPointerMove);
      if (cleanupGpu) cleanupGpu();
    };
  }, []);
  if (fallback) {
    return <div aria-hidden="true" className={`pointer-events-none select-none overflow-hidden ${className}`}>
        <div className="w-full h-full flex items-center justify-center opacity-30">
          <div className="w-80 h-80 rounded-full border-2 border-[#B89242]" />
        </div>
      </div>;
  }
  return <div
    ref={mountRef}
    aria-hidden="true"
    className={`pointer-events-none select-none overflow-hidden ${className}`}
  />;
};
var HeroCelestial3D_default = HeroCelestial3D;
export {
  HeroCelestial3D,
  HeroCelestial3D_default as default
};
