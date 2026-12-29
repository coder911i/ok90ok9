import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
const isSoftwareGlRenderer = () => {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
};
function hasWebGLSupport() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}
function createRudrakshTexture(maxAnisotropy) {
  const size = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext("2d");
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");
  ctx.fillStyle = "#5c3419";
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 5; i++) {
    const x = i / 5 * size + size * 0.1;
    const grad = ctx.createLinearGradient(x - 16, 0, x + 16, 0);
    grad.addColorStop(0, "rgba(35, 16, 6, 0)");
    grad.addColorStop(0.5, "rgba(26, 11, 4, 0.88)");
    grad.addColorStop(1, "rgba(35, 16, 6, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(x - 16, 0, 32, size);
    const bGrad = bCtx.createLinearGradient(x - 14, 0, x + 14, 0);
    bGrad.addColorStop(0, "rgba(128,128,128,0)");
    bGrad.addColorStop(0.5, "rgba(15,15,15,0.95)");
    bGrad.addColorStop(1, "rgba(128,128,128,0)");
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(x - 14, 0, 28, size);
  }
  for (let n = 0; n < 1400; n++) {
    const px = n * 137.5 % 1 * size;
    const py = n * 293.3 % 1 * size;
    const rx = 2 + n % 5;
    const ry = 2 + n * 3 % 6;
    ctx.fillStyle = n % 3 === 0 ? "rgba(124, 74, 38, 0.42)" : "rgba(42, 21, 9, 0.48)";
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, n % 6 * 0.4, 0, Math.PI * 2);
    ctx.fill();
    bCtx.fillStyle = n % 2 === 0 ? "rgba(225,225,225,0.38)" : "rgba(45,45,45,0.45)";
    bCtx.beginPath();
    bCtx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
    bCtx.fill();
  }
  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.wrapS = THREE.RepeatWrapping;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.wrapS = THREE.RepeatWrapping;
  return { map, bumpMap };
}
function createBrushedMetalRoughness(maxAnisotropy) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#383838";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const shade = 45 + y * 19 % 35;
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
const ThreeArtifactViewer = ({
  kind,
  modelUrl,
  modelLabel,
  accentColor = "#FFD66B",
  heightClass = "h-72 md:h-96",
  interactive = true,
  onUnavailable,
  fallback
}) => {
  const containerRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const [contextLost, setContextLost] = useState(false);
  const [modelState, setModelState] = useState(
    modelUrl ? "loading" : "procedural"
  );
  const [canRender3D, setCanRender3D] = useState(() => {
    if (typeof window === "undefined") return false;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return false;
    return hasWebGLSupport();
  });
  const setCameraPreset = (preset) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    ctrl.autoRotate = preset === "reset";
    if (preset === "front") cam.position.set(0, 0.5, 3.8);
    else if (preset === "side") cam.position.set(3.8, 0.6, 0.2);
    else if (preset === "top") cam.position.set(0, 4.1, 0.6);
    else cam.position.set(0, 1.4, 3.9);
    ctrl.target.set(0, 0, 0);
    ctrl.update();
  };
  useEffect(() => {
    if (!canRender3D || !containerRef.current) {
      onUnavailable?.();
      return;
    }
    const mount = containerRef.current;
    const width = Math.max(240, mount.clientWidth || 420);
    const height = Math.max(220, mount.clientHeight || 320);
    const isSoftwareGl = isSoftwareGlRenderer();
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: "high-performance"
      });
    } catch {
      setCanRender3D(false);
      onUnavailable?.();
      return;
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);
    const handleContextLost = (e) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", handleContextRestored);
    let isDisposed = false;
    const scene = new THREE.Scene();
    let envTarget = null;
    void import("three/addons/environments/RoomEnvironment.js").then(({ RoomEnvironment }) => {
      if (isDisposed) return;
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new RoomEnvironment();
      envTarget = pmrem.fromScene(envScene, 0.04);
      scene.environment = envTarget.texture;
      envScene.dispose();
      pmrem.dispose();
    }).catch(() => {
    });
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 1.4, 3.9);
    cameraRef.current = camera;
    const hemi = new THREE.HemisphereLight(15399932, 1448998, 0.95);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(16773584, 2.3);
    keyLight.position.set(3.2, 4.8, 3.5);
    keyLight.castShadow = !isSoftwareGl;
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(51672, 1.55);
    rimLight.position.set(-3.4, 1.4, -2.5);
    scene.add(rimLight);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const metalRoughTex = createBrushedMetalRoughness(maxAniso);
    const rootGroup = new THREE.Group();
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#DEB85B"),
      metalness: 0.94,
      roughness: 0.22,
      roughnessMap: metalRoughTex,
      anisotropy: 0.65,
      clearcoat: 0.25
    });
    const brushedCopperMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#B56D43"),
      metalness: 0.88,
      roughness: 0.28,
      roughnessMap: metalRoughTex
    });
    const accentMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(accentColor),
      metalness: 0.08,
      roughness: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      ior: 1.77,
      reflectivity: 0.9,
      transmission: isSoftwareGl ? 0 : 0.35,
      thickness: 1.2
    });
    const geometries = [];
    const materials = [goldMat, brushedCopperMat, accentMat];
    const textures = [metalRoughTex];
    const plinthGeo = new THREE.CylinderGeometry(1.22, 1.36, 0.14, 48);
    geometries.push(plinthGeo);
    const plinth = new THREE.Mesh(plinthGeo, goldMat);
    plinth.position.y = -0.96;
    plinth.receiveShadow = !isSoftwareGl;
    rootGroup.add(plinth);
    const stepGeo = new THREE.CylinderGeometry(1.02, 1.15, 0.08, 48);
    geometries.push(stepGeo);
    const step = new THREE.Mesh(stepGeo, brushedCopperMat);
    step.position.y = -0.85;
    rootGroup.add(step);
    const ringGeo = new THREE.TorusGeometry(1.42, 0.022, 16, 72);
    geometries.push(ringGeo);
    const orbitRing = new THREE.Mesh(ringGeo, goldMat);
    orbitRing.rotation.x = Math.PI / 2.4;
    rootGroup.add(orbitRing);
    if (kind === "yantra") {
      for (let p = 0; p < 12; p++) {
        const angle = p / 12 * Math.PI * 2;
        const petalGeo = new THREE.SphereGeometry(0.18, 12, 10);
        geometries.push(petalGeo);
        const petal = new THREE.Mesh(petalGeo, brushedCopperMat);
        petal.scale.set(1.2, 0.28, 0.72);
        petal.position.set(Math.cos(angle) * 0.96, -0.76, Math.sin(angle) * 0.96);
        petal.rotation.y = -angle;
        rootGroup.add(petal);
      }
      [0, 1, 2].forEach((tier) => {
        const radius = 0.88 - tier * 0.22;
        const tierGeo = new THREE.BoxGeometry(radius * 1.45, 0.16, radius * 1.45);
        geometries.push(tierGeo);
        const mesh = new THREE.Mesh(tierGeo, tier % 2 === 0 ? goldMat : brushedCopperMat);
        mesh.position.y = -0.64 + tier * 0.2;
        mesh.rotation.y = tier * Math.PI / 4;
        mesh.castShadow = !isSoftwareGl;
        rootGroup.add(mesh);
      });
      const apexGeo = new THREE.ConeGeometry(0.34, 0.62, 4);
      geometries.push(apexGeo);
      const apex = new THREE.Mesh(apexGeo, goldMat);
      apex.position.y = 0.26;
      apex.rotation.y = Math.PI / 4;
      rootGroup.add(apex);
      const binduGeo = new THREE.OctahedronGeometry(0.12, 1);
      geometries.push(binduGeo);
      const bindu = new THREE.Mesh(binduGeo, accentMat);
      bindu.position.y = 0.66;
      rootGroup.add(bindu);
    } else if (kind === "crystal") {
      const crystalConfigs = [
        { x: 0, z: 0, h: 1.25, r: 0.22, rx: 0.04, rz: -0.05 },
        { x: 0.34, z: 0.18, h: 0.92, r: 0.16, rx: 0.18, rz: -0.24 },
        { x: -0.32, z: 0.22, h: 0.86, r: 0.15, rx: 0.22, rz: 0.22 },
        { x: 0.16, z: -0.34, h: 0.78, r: 0.14, rx: -0.25, rz: -0.14 },
        { x: -0.25, z: -0.28, h: 0.68, r: 0.13, rx: -0.22, rz: 0.25 },
        { x: 0.44, z: -0.14, h: 0.54, r: 0.11, rx: -0.08, rz: -0.36 },
        { x: -0.45, z: -0.05, h: 0.5, r: 0.11, rx: 0.08, rz: 0.38 }
      ];
      crystalConfigs.forEach((cfg) => {
        const group = new THREE.Group();
        const shaftGeo = new THREE.CylinderGeometry(cfg.r, cfg.r * 1.06, cfg.h, 6);
        const tipGeo = new THREE.ConeGeometry(cfg.r, cfg.r * 1.7, 6);
        geometries.push(shaftGeo, tipGeo);
        const shaft = new THREE.Mesh(shaftGeo, accentMat);
        const tip = new THREE.Mesh(tipGeo, accentMat);
        tip.position.y = cfg.h / 2 + cfg.r * 1.7 / 2;
        group.add(shaft, tip);
        group.position.set(cfg.x, -0.78 + cfg.h / 2, cfg.z);
        group.rotation.set(cfg.rx, cfg.x * 2, cfg.rz);
        rootGroup.add(group);
      });
    } else if (kind === "gemstone") {
      const crownGeo = new THREE.CylinderGeometry(0.46, 0.74, 0.24, 8);
      const pavilionGeo = new THREE.ConeGeometry(0.74, 0.56, 8);
      geometries.push(crownGeo, pavilionGeo);
      const crown = new THREE.Mesh(crownGeo, accentMat);
      crown.position.y = 0.22;
      const pavilion = new THREE.Mesh(pavilionGeo, accentMat);
      pavilion.rotation.x = Math.PI;
      pavilion.position.y = -0.18;
      rootGroup.add(crown, pavilion);
      const colletGeo = new THREE.TorusGeometry(0.72, 0.045, 14, 36);
      geometries.push(colletGeo);
      const collet = new THREE.Mesh(colletGeo, goldMat);
      collet.rotation.x = Math.PI / 2;
      collet.position.y = 0.06;
      rootGroup.add(collet);
      for (let i = 0; i < 4; i++) {
        const angle = i * Math.PI / 2 + Math.PI / 4;
        const prongGeo = new THREE.CylinderGeometry(0.036, 0.052, 0.62, 12);
        geometries.push(prongGeo);
        const prong = new THREE.Mesh(prongGeo, goldMat);
        prong.position.set(Math.cos(angle) * 0.66, -0.18, Math.sin(angle) * 0.66);
        rootGroup.add(prong);
      }
    } else {
      const { map, bumpMap } = createRudrakshTexture(maxAniso);
      textures.push(map, bumpMap);
      const beadMat = new THREE.MeshStandardMaterial({
        map,
        bumpMap,
        bumpScale: 0.055,
        roughness: 0.78,
        metalness: 0.05
      });
      materials.push(beadMat);
      const beadGeo = new THREE.SphereGeometry(0.68, 48, 36);
      const posAttr = beadGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const y = posAttr.getY(i);
        const z = posAttr.getZ(i);
        const angle = Math.atan2(z, x);
        const radial = Math.sqrt(x * x + z * z);
        const cleft = Math.abs(Math.sin(angle * 2.5));
        const scale = 1 - 0.1 * Math.pow(1 - cleft, 3) * (radial / 0.68);
        posAttr.setXYZ(i, x * scale, y * 0.92, z * scale);
      }
      beadGeo.computeVertexNormals();
      geometries.push(beadGeo);
      const bead = new THREE.Mesh(beadGeo, beadMat);
      bead.castShadow = !isSoftwareGl;
      rootGroup.add(bead);
      const capGeo = new THREE.ConeGeometry(0.32, 0.24, 24);
      geometries.push(capGeo);
      const topCap = new THREE.Mesh(capGeo, goldMat);
      topCap.position.y = 0.66;
      const botCap = new THREE.Mesh(capGeo, goldMat);
      botCap.rotation.x = Math.PI;
      botCap.position.y = -0.66;
      rootGroup.add(topCap, botCap);
      const bailGeo = new THREE.TorusGeometry(0.14, 0.032, 14, 28);
      geometries.push(bailGeo);
      const bail = new THREE.Mesh(bailGeo, goldMat);
      bail.position.y = 0.88;
      rootGroup.add(bail);
    }
    scene.add(rootGroup);
    const disposeObjectTree = (obj) => {
      obj.traverse((child) => {
        if (child.isMesh) {
          const mesh = child;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m?.dispose());
        }
      });
    };
    let gltfRoot = null;
    if (modelUrl && /^https?:\/\//i.test(modelUrl) || modelUrl && modelUrl.startsWith("/")) {
      setModelState("loading");
      void import("three/addons/loaders/GLTFLoader.js").then(({ GLTFLoader }) => {
        if (isDisposed) return;
        const loader = new GLTFLoader();
        loader.load(
          modelUrl,
          (gltf) => {
            if (isDisposed) {
              disposeObjectTree(gltf.scene);
              return;
            }
            rootGroup.visible = false;
            gltfRoot = gltf.scene;
            const box = new THREE.Box3().setFromObject(gltfRoot);
            const size = new THREE.Vector3();
            const center = new THREE.Vector3();
            box.getSize(size);
            box.getCenter(center);
            const maxDim = Math.max(size.x, size.y, size.z, 1e-3);
            const scale = 2 / maxDim;
            gltfRoot.scale.setScalar(scale);
            gltfRoot.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
            scene.add(gltfRoot);
            setModelState("loaded");
          },
          void 0,
          () => {
            if (!isDisposed) {
              rootGroup.visible = true;
              setModelState("error");
            }
          }
        );
      }).catch(() => {
        if (!isDisposed) {
          rootGroup.visible = true;
          setModelState("error");
        }
      });
    } else {
      setModelState("procedural");
    }
    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.enablePan = false;
    controls.enableZoom = interactive;
    controls.minDistance = 2.2;
    controls.maxDistance = 6.5;
    controls.enableRotate = interactive;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1;
    let frameId = 0;
    let isVisible = true;
    let lastFrameTs = performance.now();
    const afterDraw = (cb) => {
      const gl = renderer.getContext();
      if (gl && typeof gl.fenceSync === "function") {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (isDisposed) return;
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 8);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };
    const tick = () => {
      if (isDisposed) return;
      if (!isVisible) {
        frameId = window.setTimeout(tick, 250);
        return;
      }
      const nowTs = performance.now();
      const delta = Math.min((nowTs - lastFrameTs) / 1e3, 0.1);
      lastFrameTs = nowTs;
      orbitRing.rotation.z += delta * 0.35;
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();
    const observer = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    }) : null;
    observer?.observe(mount);
    const handleResize = () => {
      if (!mount || isDisposed) return;
      const w = Math.max(240, mount.clientWidth);
      const h = Math.max(220, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(mount);
    window.addEventListener("resize", handleResize);
    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", handleContextRestored);
      controls.dispose();
      cameraRef.current = null;
      controlsRef.current = null;
      if (gltfRoot) {
        scene.remove(gltfRoot);
        disposeObjectTree(gltfRoot);
      }
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget?.dispose();
      renderer.dispose();
    };
  }, [accentColor, canRender3D, interactive, kind, modelUrl, onUnavailable]);
  if (!canRender3D || contextLost) {
    return <>{fallback}</>;
  }
  const badgeText = modelState === "loaded" ? modelLabel || "Approved 3D Model (.GLB)" : modelState === "loading" ? "Loading approved 3D model..." : modelState === "error" ? "3D model unavailable · showing studio preview" : modelLabel || "Interactive studio 3D preview (not a scanned GLB)";
  return <div
    className={`relative w-full ${heightClass} rounded-2xl overflow-hidden bg-space-black border border-white/15 shadow-[0_22px_50px_-14px_rgba(3,3,10,0.65)]`}
  >
      <div
    ref={containerRef}
    className="w-full h-full"
    aria-label={`Interactive 3D view of ${kind} sacred artifact`}
  />

      {interactive && <div className="absolute top-3 left-3 flex items-center gap-1 bg-[rgba(8,13,32,0.88)] border border-white/15 rounded-lg p-1">
          {["front", "side", "top", "reset"].map((preset) => <button
    key={preset}
    type="button"
    onClick={() => setCameraPreset(preset)}
    className="px-2 py-1 rounded text-[11px] font-label capitalize text-white hover:bg-white/15 transition-colors cursor-pointer"
  >
              {preset}
            </button>)}
        </div>}

      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-[11px] font-mono text-dark-on-surface-variant bg-[rgba(8,13,32,0.9)] px-3 py-1.5 rounded-xl border border-white/15">
        <span className="truncate">{badgeText}</span>
        <span className="shrink-0 text-solar-gold">{modelState === "loaded" ? "3D Asset" : "Preview"}</span>
      </div>
    </div>;
};
var ThreeArtifactViewer_default = ThreeArtifactViewer;
export {
  ThreeArtifactViewer,
  ThreeArtifactViewer_default as default
};
