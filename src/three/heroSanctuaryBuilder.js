import * as THREE from "three";
import { createSanctuaryTextures } from "./heroSanctuaryTextures";
const SLAB_HEIGHT = 0.24;
function addContactShadow(parent, tex, x, y, z, sx, sz, opacity = 0.42) {
  const geo = new THREE.PlaneGeometry(sx, sz);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  });
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y + 4e-3, z);
  m.renderOrder = 1;
  parent.add(m);
  return m;
}
function drapeTableSurfaceHeight(x, z) {
  const edge = THREE.MathUtils.smoothstep(x, 1.35, 2.2);
  const foldA = Math.sin(x * 2.1 + z * 0.8) * 0.022 * edge;
  const foldB = Math.cos(z * 1.9 - x * 0.7) * 0.016 * edge;
  return 0.025 + edge * 0.14 + foldA + foldB;
}
function buildConchShellGeometry() {
  const uSegs = 84;
  const vSegs = 40;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let iu = 0; iu <= uSegs; iu++) {
    const u = iu / uSegs;
    const x = -0.78 + u * 1.56;
    const spireEnv = Math.pow(THREE.MathUtils.smoothstep(u, 0, 0.44), 0.72);
    const tailEnv = 1 - Math.pow(THREE.MathUtils.smoothstep(u, 0.42, 1), 1.32);
    const baseR = 0.03 + 0.42 * spireEnv * tailEnv;
    const whorlMask = 1 - THREE.MathUtils.smoothstep(u, 0.24, 0.42);
    const whorlRidge = whorlMask * (Math.sin(u * Math.PI * 16) * 0.032 + Math.pow(Math.abs(Math.sin(u * Math.PI * 8)), 3) * 0.018);
    const centerY = Math.sin(u * Math.PI) * 0.055 - Math.pow(u, 2.2) * 0.03;
    const centerZ = Math.sin(u * Math.PI * 1.15 - 0.35) * 0.07;
    for (let iv = 0; iv <= vSegs; iv++) {
      const v = iv / vSegs;
      const theta = v * Math.PI * 2;
      const spiralTwist = theta + u * 14.5 * whorlMask;
      const flute = Math.sin(spiralTwist) * 0.011 * whorlMask;
      const bodyMask = THREE.MathUtils.smoothstep(u, 0.26, 0.48) * (1 - THREE.MathUtils.smoothstep(u, 0.72, 0.94));
      const lipBulge = bodyMask * Math.max(0, Math.sin(theta - 0.4)) * 0.095;
      const r = Math.max(0.014, baseR + whorlRidge + flute + lipBulge);
      const ryScale = 0.92;
      const rzScale = 1.06;
      let y = centerY + Math.sin(theta) * r * ryScale;
      const z = centerZ + Math.cos(theta) * r * rzScale;
      if (y < -0.34) {
        y = -0.34 + (y + 0.34) * 0.35;
      }
      positions.push(x, y, z);
      uvs.push(u * 2.2, v);
    }
  }
  for (let iu = 0; iu < uSegs; iu++) {
    for (let iv = 0; iv < vSegs; iv++) {
      const a = iu * (vSegs + 1) + iv;
      const b = a + vSegs + 1;
      const c = b + 1;
      const d = a + 1;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function buildRightLinenDrapeGeometry() {
  const segX = 48;
  const segZ = 56;
  const geo = new THREE.PlaneGeometry(3.4, 5.8, segX, segZ);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i);
    const ly = pos.getY(i);
    const u = (lx + 1.7) / 3.4;
    const v = 1 - (ly + 2.9) / 5.8;
    const curveT = THREE.MathUtils.smoothstep(v, 0.34, 0.64);
    const verticalY = 3.55 - v * 4.55;
    const horizontalY = drapeTableSurfaceHeight(1.3 + u * 2.5, -1.6 + v * 3.8);
    const worldX = 1.28 + u * 2.85 + Math.sin(v * 3.2) * 0.08 * (1 - u);
    const worldY = THREE.MathUtils.lerp(Math.max(0.05, verticalY), horizontalY, curveT);
    const pleatEnv = 1 - curveT * 0.72;
    const pleat = (Math.sin(u * Math.PI * 5.2 + 0.5) * 0.16 + Math.sin(u * Math.PI * 10.5 - 0.8) * 0.065 + Math.cos(v * 4.4 + u * 3.5) * 0.04) * pleatEnv;
    const drapeZVertical = -1.75 + u * 0.35 + pleat;
    const drapeZHorizontal = -1.65 + (v - 0.42) * 6.35;
    const worldZ = THREE.MathUtils.lerp(drapeZVertical, drapeZHorizontal, curveT);
    pos.setXYZ(i, worldX, worldY + (curveT > 0.4 ? Math.abs(pleat) * 0.2 : 0), worldZ);
  }
  geo.computeVertexNormals();
  return geo;
}
function buildFacetedCrystalGeometry(radius, heightScale, seed, detail = 1) {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const noise = 1 + 0.16 * Math.sin(x * 11.3 + seed) + 0.12 * Math.cos(y * 9.7 - seed * 1.4) + 0.1 * Math.sin(z * 13.1 + seed * 0.7);
    pos.setXYZ(i, x * noise, y * heightScale * (0.94 + 0.08 * Math.cos(x * 6)), z * noise);
  }
  geo.computeVertexNormals();
  return geo;
}
function buildHeroSanctuary(maxAnisotropy, isSoftwareGl) {
  const textures = createSanctuaryTextures(maxAnisotropy);
  const root = new THREE.Group();
  const disposables = [];
  const trackGeo = (g) => {
    disposables.push(g);
    return g;
  };
  const trackMat = (m) => {
    disposables.push(m);
    return m;
  };
  const travertineMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 16777215,
      map: textures.travertineAlbedo,
      bumpMap: textures.travertineBump,
      bumpScale: 0.028,
      roughnessMap: textures.travertineRoughness,
      roughness: 0.86,
      metalness: 0.02
    })
  );
  const backWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 16051424,
      map: textures.travertineAlbedo,
      bumpMap: textures.travertineBump,
      bumpScale: 0.018,
      roughness: 0.92,
      metalness: 0
    })
  );
  const linenTableMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 16777215,
      map: textures.linenAlbedo,
      bumpMap: textures.linenBump,
      bumpScale: 0.015,
      roughness: 0.93,
      metalness: 0,
      sheen: 0.35,
      sheenRoughness: 0.85,
      sheenColor: new THREE.Color(16513008)
    })
  );
  const linenDrapeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 16513007,
      map: textures.linenAlbedo,
      bumpMap: textures.linenBump,
      bumpScale: 0.02,
      roughness: 0.9,
      metalness: 0,
      sheen: 0.45,
      sheenRoughness: 0.78,
      sheenColor: new THREE.Color(16777215),
      side: THREE.DoubleSide
    })
  );
  const shankhMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 16775922,
      map: textures.shankhAlbedo,
      bumpMap: textures.shankhBump,
      bumpScale: 0.014,
      roughness: 0.34,
      metalness: 0,
      clearcoat: 0.32,
      clearcoatRoughness: 0.34,
      envMapIntensity: 0.85
    })
  );
  const antiqueBrassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 12755292,
      bumpMap: textures.hammeredBrassBump,
      bumpScale: 8e-3,
      roughness: 0.25,
      metalness: 0.93,
      envMapIntensity: 1.25
    })
  );
  const hammeredBowlMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 13017946,
      bumpMap: textures.hammeredBrassBump,
      bumpScale: 0.022,
      roughnessMap: textures.hammeredBrassRoughness,
      roughness: 0.28,
      metalness: 0.94,
      envMapIntensity: 1.35
    })
  );
  const copperYantraMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 13666660,
      roughness: 0.24,
      metalness: 0.9,
      envMapIntensity: 1.15
    })
  );
  const copperYantraTopMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 16777215,
      map: textures.yantraAlbedo,
      bumpMap: textures.yantraBump,
      bumpScale: 0.016,
      roughnessMap: textures.yantraRoughness,
      roughness: 0.28,
      metalness: 0.88,
      clearcoat: 0.22,
      clearcoatRoughness: 0.28,
      envMapIntensity: 1.2
    })
  );
  const rudrakshaMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 16777215,
      map: textures.rudrakshaAlbedo,
      bumpMap: textures.rudrakshaBump,
      bumpScale: 0.032,
      roughness: 0.86,
      metalness: 0.04
    })
  );
  const quartzBeadMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 16251903,
      roughness: 0.08,
      metalness: 0.02,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.56 : 1,
      ior: 1.54,
      thickness: 0.25,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.5
    })
  );
  const sandalwoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 15127475,
      roughness: 0.72,
      metalness: 0
    })
  );
  const tasselSilkMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 12751716,
      roughness: 0.78,
      metalness: 0.05,
      sheen: 0.65,
      sheenColor: new THREE.Color(15783602)
    })
  );
  const tableMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(18, 12)), linenTableMat);
  tableMesh.rotation.x = -Math.PI / 2;
  tableMesh.position.set(0, 0, 0.5);
  tableMesh.receiveShadow = true;
  root.add(tableMesh);
  const backWall = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(12, 8)), backWallMat);
  backWall.position.set(2.3, 3.6, -2.05);
  backWall.receiveShadow = true;
  root.add(backWall);
  const windowJambMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 16315886, roughness: 0.85, metalness: 0 })
  );
  const windowPillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 8, 0.55)), windowJambMat);
  windowPillar.position.set(-2.35, 3.6, -1.9);
  windowPillar.castShadow = !isSoftwareGl;
  windowPillar.receiveShadow = true;
  root.add(windowPillar);
  const leftBackdrop = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(10, 9)),
    trackMat(new THREE.MeshStandardMaterial({ color: 16447474, roughness: 0.96, metalness: 0 }))
  );
  leftBackdrop.position.set(-6.8, 3.6, -2.1);
  root.add(leftBackdrop);
  const drapeMesh = new THREE.Mesh(trackGeo(buildRightLinenDrapeGeometry()), linenDrapeMat);
  drapeMesh.castShadow = !isSoftwareGl;
  drapeMesh.receiveShadow = true;
  root.add(drapeMesh);
  const slabGroup = new THREE.Group();
  slabGroup.position.set(-0.08, 0, 0.16);
  slabGroup.rotation.y = -0.26;
  root.add(slabGroup);
  const slabW = 4.35;
  const slabD = 2.68;
  const slabShape = new THREE.Shape();
  const hw = slabW / 2;
  const hd = slabD / 2;
  const cr = 0.04;
  slabShape.moveTo(-hw + cr, -hd);
  slabShape.lineTo(hw - cr, -hd);
  slabShape.quadraticCurveTo(hw, -hd, hw, -hd + cr);
  slabShape.lineTo(hw, hd - cr);
  slabShape.quadraticCurveTo(hw, hd, hw - cr, hd);
  slabShape.lineTo(-hw + cr, hd);
  slabShape.quadraticCurveTo(-hw, hd, -hw, hd - cr);
  slabShape.lineTo(-hw, -hd + cr);
  slabShape.quadraticCurveTo(-hw, -hd, -hw + cr, -hd);
  const slabGeo = trackGeo(
    new THREE.ExtrudeGeometry(slabShape, {
      depth: SLAB_HEIGHT - 0.04,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.02,
      bevelThickness: 0.02
    })
  );
  slabGeo.rotateX(Math.PI / 2);
  slabGeo.computeBoundingBox();
  const slabMinY = slabGeo.boundingBox.min.y;
  slabGeo.translate(0, -slabMinY, 0);
  const slabPos = slabGeo.attributes.position;
  const slabNorm = slabGeo.attributes.normal;
  const slabUv = slabGeo.attributes.uv;
  for (let i = 0; i < slabPos.count; i++) {
    const nx = Math.abs(slabNorm.getX(i));
    const ny = Math.abs(slabNorm.getY(i));
    if (ny > 0.5) {
      slabUv.setXY(i, (slabPos.getX(i) + hw) / slabW, (slabPos.getZ(i) + hd) / slabD);
    } else if (nx > 0.5) {
      slabUv.setXY(i, (slabPos.getZ(i) + hd) / slabD, slabPos.getY(i) / 0.5);
    } else {
      slabUv.setXY(i, (slabPos.getX(i) + hw) / slabW, slabPos.getY(i) / 0.5);
    }
  }
  slabUv.needsUpdate = true;
  const slabMesh = new THREE.Mesh(slabGeo, travertineMat);
  slabMesh.castShadow = !isSoftwareGl;
  slabMesh.receiveShadow = true;
  slabGroup.add(slabMesh);
  addContactShadow(slabGroup, textures.contactShadow, 0.06, -2e-3, 0.08, slabW * 1.12, slabD * 1.15, 0.34);
  const shankhGroup = new THREE.Group();
  shankhGroup.position.set(-1.12, SLAB_HEIGHT, -0.04);
  shankhGroup.rotation.y = 0.24;
  slabGroup.add(shankhGroup);
  const shankhGeo = trackGeo(buildConchShellGeometry());
  shankhGeo.computeBoundingBox();
  const sMinY = shankhGeo.boundingBox.min.y;
  const shankhBody = new THREE.Mesh(shankhGeo, shankhMat);
  shankhBody.position.y = -sMinY;
  shankhBody.castShadow = !isSoftwareGl;
  shankhBody.receiveShadow = true;
  shankhGroup.add(shankhBody);
  for (let i = 0; i < 3; i++) {
    const ringR = 0.055 + i * 0.058;
    const whorlRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(ringR, 0.012, 10, 28)),
      shankhMat
    );
    whorlRing.rotation.y = Math.PI / 2;
    whorlRing.position.set(-0.71 + i * 0.095, -sMinY + 0.01, -0.03 + i * 0.01);
    whorlRing.castShadow = !isSoftwareGl;
    shankhGroup.add(whorlRing);
  }
  const apexTip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.038, 16, 12)), shankhMat);
  apexTip.position.set(-0.77, -sMinY + 5e-3, -0.035);
  shankhGroup.add(apexTip);
  const lipAperture = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.14, 16, 12)),
    trackMat(new THREE.MeshStandardMaterial({ color: 13284244, roughness: 0.78, metalness: 0 }))
  );
  lipAperture.scale.set(1.85, 0.36, 0.72);
  lipAperture.position.set(0.04, 0.09, 0.33);
  lipAperture.rotation.set(0.18, -0.22, -0.15);
  shankhGroup.add(lipAperture);
  addContactShadow(slabGroup, textures.contactShadow, -1.04, SLAB_HEIGHT, 0.02, 1.75, 0.96, 0.38);
  const diyaGroup = new THREE.Group();
  diyaGroup.position.set(0.32, SLAB_HEIGHT, -0.34);
  slabGroup.add(diyaGroup);
  const diyaProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.24, 0),
    new THREE.Vector2(0.24, 0.025),
    new THREE.Vector2(0.19, 0.065),
    new THREE.Vector2(0.13, 0.14),
    new THREE.Vector2(0.095, 0.24),
    // pinched stem waist
    new THREE.Vector2(0.115, 0.29),
    new THREE.Vector2(0.09, 0.33),
    // collar bead
    new THREE.Vector2(0.19, 0.39),
    new THREE.Vector2(0.3, 0.49),
    new THREE.Vector2(0.345, 0.62),
    // outer rim top
    new THREE.Vector2(0.32, 0.64),
    new THREE.Vector2(0.3, 0.61),
    // inner lip
    new THREE.Vector2(0.23, 0.49),
    new THREE.Vector2(0.1, 0.43),
    new THREE.Vector2(0, 0.42)
  ];
  const diyaLathe = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(diyaProfile, 44)), antiqueBrassMat);
  diyaLathe.castShadow = !isSoftwareGl;
  diyaLathe.receiveShadow = true;
  diyaGroup.add(diyaLathe);
  const diyaCollar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.102, 0.016, 12, 32)), antiqueBrassMat);
  diyaCollar.rotation.x = Math.PI / 2;
  diyaCollar.position.y = 0.285;
  diyaGroup.add(diyaCollar);
  const spoutShape = new THREE.Shape();
  spoutShape.moveTo(-0.08, 0);
  spoutShape.quadraticCurveTo(0, 0.02, 0.08, 0);
  spoutShape.lineTo(0.025, 0.2);
  spoutShape.quadraticCurveTo(0, 0.24, -0.025, 0.2);
  spoutShape.closePath();
  const spoutGeo = trackGeo(
    new THREE.ExtrudeGeometry(spoutShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2
    })
  );
  spoutGeo.rotateX(Math.PI / 2);
  const spoutMesh = new THREE.Mesh(spoutGeo, antiqueBrassMat);
  spoutMesh.position.set(0.31, 0.63, 0.06);
  spoutMesh.rotation.set(0.22, -1.28, -0.06);
  spoutMesh.castShadow = !isSoftwareGl;
  diyaGroup.add(spoutMesh);
  const gheePool = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.285, 36)),
    trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 14460208,
        roughness: 0.1,
        metalness: 0.05,
        transmission: isSoftwareGl ? 0 : 0.45,
        transparent: true,
        opacity: isSoftwareGl ? 0.85 : 0.96,
        ior: 1.46,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        emissive: 3875332,
        emissiveIntensity: 0.35
      })
    )
  );
  gheePool.rotation.x = -Math.PI / 2;
  gheePool.position.y = 0.548;
  diyaGroup.add(gheePool);
  const wickCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.14, 0.545, 0.02),
    new THREE.Vector3(0.3, 0.59, 0.05),
    new THREE.Vector3(0.41, 0.65, 0.075)
  ]);
  const wickMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(wickCurve, 14, 0.016, 8, false)),
    trackMat(new THREE.MeshStandardMaterial({ color: 2891799, roughness: 0.95, metalness: 0 }))
  );
  diyaGroup.add(wickMesh);
  const flameProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.036, 0.035),
    new THREE.Vector2(0.044, 0.085),
    new THREE.Vector2(0.028, 0.165),
    new THREE.Vector2(0.011, 0.24),
    new THREE.Vector2(0, 0.285)
  ];
  const flameOuter = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(flameProfile, 16)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 16757575,
        transparent: true,
        opacity: 0.88,
        depthWrite: false
      })
    )
  );
  flameOuter.position.set(0.415, 0.645, 0.075);
  diyaGroup.add(flameOuter);
  const innerProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.02, 0.028),
    new THREE.Vector2(0.022, 0.068),
    new THREE.Vector2(8e-3, 0.135),
    new THREE.Vector2(0, 0.17)
  ];
  const flameInner = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(innerProfile, 12)),
    trackMat(new THREE.MeshBasicMaterial({ color: 16775388, depthWrite: false }))
  );
  flameInner.position.set(0.415, 0.652, 0.075);
  diyaGroup.add(flameInner);
  const flameHalo = new THREE.Sprite(
    trackMat(
      new THREE.SpriteMaterial({
        map: textures.flameSprite,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    )
  );
  flameHalo.scale.set(0.55, 0.68, 1);
  flameHalo.position.set(0.415, 0.77, 0.075);
  diyaGroup.add(flameHalo);
  const flameLight = new THREE.PointLight(16757836, 1.35, 3.8, 2);
  flameLight.position.set(0.44, 0.92, 0.1);
  diyaGroup.add(flameLight);
  addContactShadow(slabGroup, textures.contactShadow, 0.34, SLAB_HEIGHT, -0.32, 0.66, 0.62, 0.44);
  const yantraGroup = new THREE.Group();
  yantraGroup.position.set(0.52, SLAB_HEIGHT, 0.76);
  yantraGroup.rotation.y = 0.04;
  slabGroup.add(yantraGroup);
  const yantraPlateGeo = trackGeo(new THREE.BoxGeometry(1.04, 0.022, 1.04));
  const yantraMaterials = [
    copperYantraMat,
    copperYantraMat,
    copperYantraTopMat,
    // +Y etched top face
    copperYantraMat,
    copperYantraMat,
    copperYantraMat
  ];
  const yantraMesh = new THREE.Mesh(yantraPlateGeo, yantraMaterials);
  yantraMesh.position.y = 0.011;
  yantraMesh.castShadow = !isSoftwareGl;
  yantraMesh.receiveShadow = true;
  yantraGroup.add(yantraMesh);
  addContactShadow(slabGroup, textures.contactShadow, 0.54, SLAB_HEIGHT, 0.78, 1.18, 1.18, 0.36);
  const bowlX = 2.02;
  const bowlZ = -0.02;
  const bowlBaseY = Math.max(SLAB_HEIGHT - 0.03, drapeTableSurfaceHeight(bowlX, bowlZ));
  const bowlGroup = new THREE.Group();
  bowlGroup.position.set(bowlX, bowlBaseY, bowlZ);
  root.add(bowlGroup);
  const bowlProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.42, 0),
    new THREE.Vector2(0.52, 0.03),
    new THREE.Vector2(0.68, 0.11),
    new THREE.Vector2(0.79, 0.24),
    new THREE.Vector2(0.84, 0.37),
    new THREE.Vector2(0.815, 0.385),
    new THREE.Vector2(0.79, 0.36),
    new THREE.Vector2(0.66, 0.17),
    new THREE.Vector2(0.47, 0.065),
    new THREE.Vector2(0, 0.055)
  ];
  const bowlMesh = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(bowlProfile, 52)), hammeredBowlMat);
  bowlMesh.castShadow = !isSoftwareGl;
  bowlMesh.receiveShadow = true;
  bowlGroup.add(bowlMesh);
  addContactShadow(root, textures.contactShadow, bowlX + 0.04, bowlBaseY, bowlZ + 0.04, 1.48, 1.48, 0.44);
  const bowlFloorY = 0.065;
  const pukhrajMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 16041265,
      roughness: 0.14,
      metalness: 0.02,
      transmission: isSoftwareGl ? 0 : 0.86,
      transparent: true,
      opacity: isSoftwareGl ? 0.88 : 1,
      ior: 1.77,
      thickness: 0.45,
      attenuationColor: new THREE.Color(14455563),
      attenuationDistance: 0.5,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.7
    })
  );
  const pukhrajGeo = trackGeo(buildFacetedCrystalGeometry(0.22, 0.78, 1.7, 1));
  pukhrajGeo.computeBoundingBox();
  const pukhrajMesh = new THREE.Mesh(pukhrajGeo, pukhrajMat);
  pukhrajMesh.position.set(-0.26, bowlFloorY - pukhrajGeo.boundingBox.min.y + 5e-3, -0.02);
  pukhrajMesh.rotation.set(0.18, 0.5, -0.14);
  pukhrajMesh.castShadow = !isSoftwareGl;
  bowlGroup.add(pukhrajMesh);
  const emeraldMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 959591,
      roughness: 0.08,
      metalness: 0.02,
      transmission: isSoftwareGl ? 0 : 0.82,
      transparent: true,
      opacity: isSoftwareGl ? 0.9 : 1,
      ior: 1.58,
      thickness: 0.4,
      attenuationColor: new THREE.Color(289346),
      attenuationDistance: 0.45,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.8
    })
  );
  const emShape = new THREE.Shape();
  const ew = 0.15;
  const eh = 0.125;
  const ec = 0.04;
  emShape.moveTo(-ew + ec, -eh);
  emShape.lineTo(ew - ec, -eh);
  emShape.lineTo(ew, -eh + ec);
  emShape.lineTo(ew, eh - ec);
  emShape.lineTo(ew - ec, eh);
  emShape.lineTo(-ew + ec, eh);
  emShape.lineTo(-ew, eh - ec);
  emShape.lineTo(-ew, -eh + ec);
  emShape.closePath();
  const emeraldGeo = trackGeo(
    new THREE.ExtrudeGeometry(emShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.045,
      bevelSegments: 2
    })
  );
  emeraldGeo.rotateX(Math.PI / 2);
  emeraldGeo.computeBoundingBox();
  const emeraldMesh = new THREE.Mesh(emeraldGeo, emeraldMat);
  emeraldMesh.position.set(-0.04, bowlFloorY - emeraldGeo.boundingBox.min.y, 0.25);
  emeraldMesh.rotation.set(0.08, 0.14, 0.05);
  emeraldMesh.castShadow = !isSoftwareGl;
  bowlGroup.add(emeraldMesh);
  const amethystMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 8274596,
      roughness: 0.12,
      metalness: 0.02,
      transmission: isSoftwareGl ? 0 : 0.84,
      transparent: true,
      opacity: isSoftwareGl ? 0.88 : 1,
      ior: 1.55,
      thickness: 0.42,
      attenuationColor: new THREE.Color(4921453),
      attenuationDistance: 0.5,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.65
    })
  );
  const amethystGeo = trackGeo(buildFacetedCrystalGeometry(0.195, 0.72, 4.3, 2));
  amethystGeo.computeBoundingBox();
  const amethystMesh = new THREE.Mesh(amethystGeo, amethystMat);
  amethystMesh.position.set(0.24, bowlFloorY - amethystGeo.boundingBox.min.y + 4e-3, -0.18);
  amethystMesh.scale.set(1.16, 0.86, 0.94);
  amethystMesh.rotation.set(-0.08, 0.42, 0.12);
  amethystMesh.castShadow = !isSoftwareGl;
  bowlGroup.add(amethystMesh);
  const neelamMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 1920440,
      roughness: 0.07,
      metalness: 0.04,
      transmission: isSoftwareGl ? 0 : 0.85,
      transparent: true,
      opacity: isSoftwareGl ? 0.92 : 1,
      ior: 1.77,
      thickness: 0.36,
      attenuationColor: new THREE.Color(729193),
      attenuationDistance: 0.4,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.9
    })
  );
  const neelamGeo = trackGeo(new THREE.OctahedronGeometry(0.155, 2));
  neelamGeo.computeBoundingBox();
  const neelamMesh = new THREE.Mesh(neelamGeo, neelamMat);
  neelamMesh.scale.set(0.95, 0.62, 1.15);
  neelamMesh.position.set(0.32, bowlFloorY + 0.095, 0.18);
  neelamMesh.rotation.set(0.12, -0.35, -0.06);
  neelamMesh.castShadow = !isSoftwareGl;
  bowlGroup.add(neelamMesh);
  const malaCurvePoints = [
    new THREE.Vector3(1.88, 0, 1.25),
    new THREE.Vector3(2.26, 0, 0.95),
    new THREE.Vector3(2.74, 0, 0.78),
    new THREE.Vector3(3.12, 0, 0.92),
    new THREE.Vector3(3.04, 0, 1.28),
    new THREE.Vector3(2.58, 0, 1.44),
    new THREE.Vector3(2.22, 0, 1.32),
    new THREE.Vector3(2.34, 0, 1.04),
    new THREE.Vector3(2.82, 0, 1.12),
    new THREE.Vector3(2.68, 0, 1.34),
    new THREE.Vector3(2.12, 0, 1.56),
    new THREE.Vector3(1.84, 0, 1.42)
  ].map((p) => new THREE.Vector3(p.x, drapeTableSurfaceHeight(p.x, p.z) + 0.052, p.z));
  const malaCurve = new THREE.CatmullRomCurve3(malaCurvePoints, true);
  const beadCount = 46;
  const quartzGeo = trackGeo(new THREE.IcosahedronGeometry(0.044, 1));
  const rudraGeo = trackGeo(new THREE.SphereGeometry(0.058, 16, 12));
  const spacerGeo = trackGeo(new THREE.SphereGeometry(0.02, 8, 8));
  const quartzCount = beadCount - Math.floor(beadCount / 4);
  const rudraCount = Math.floor(beadCount / 4);
  const quartzInst = new THREE.InstancedMesh(quartzGeo, quartzBeadMat, quartzCount);
  const rudraInst = new THREE.InstancedMesh(rudraGeo, rudrakshaMat, rudraCount);
  const spacerInst = new THREE.InstancedMesh(spacerGeo, antiqueBrassMat, beadCount);
  quartzInst.castShadow = !isSoftwareGl;
  rudraInst.castShadow = !isSoftwareGl;
  const dummy = new THREE.Object3D();
  let qIdx = 0;
  let rIdx = 0;
  for (let i = 0; i < beadCount; i++) {
    const t = i / beadCount;
    const pt = malaCurve.getPointAt(t);
    const tangent = malaCurve.getTangentAt(t);
    const isRudra = i % 4 === 0 && rIdx < rudraCount;
    dummy.position.set(pt.x, drapeTableSurfaceHeight(pt.x, pt.z) + (isRudra ? 0.056 : 0.044), pt.z);
    dummy.rotation.set(i * 0.4, i * 0.8, i * 0.3);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    if (isRudra) {
      rudraInst.setMatrixAt(rIdx++, dummy.matrix);
    } else if (qIdx < quartzCount) {
      quartzInst.setMatrixAt(qIdx++, dummy.matrix);
    }
    dummy.position.set(
      pt.x + tangent.x * 0.05,
      drapeTableSurfaceHeight(pt.x, pt.z) + 0.036,
      pt.z + tangent.z * 0.05
    );
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    spacerInst.setMatrixAt(i, dummy.matrix);
  }
  quartzInst.count = qIdx;
  rudraInst.count = rIdx;
  quartzInst.instanceMatrix.needsUpdate = true;
  rudraInst.instanceMatrix.needsUpdate = true;
  spacerInst.instanceMatrix.needsUpdate = true;
  quartzInst.computeBoundingSphere();
  rudraInst.computeBoundingSphere();
  spacerInst.computeBoundingSphere();
  root.add(quartzInst, rudraInst, spacerInst);
  const tasselOrigin = new THREE.Vector3(1.88, drapeTableSurfaceHeight(1.88, 1.44) + 0.05, 1.44);
  const tasselGroup = new THREE.Group();
  tasselGroup.position.copy(tasselOrigin);
  tasselGroup.rotation.set(0.06, -0.58, 0);
  root.add(tasselGroup);
  const guruBead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.064, 16, 12)), quartzBeadMat);
  tasselGroup.add(guruBead);
  const knotCap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.044, 0.08, 14)), tasselSilkMat);
  knotCap.rotation.z = Math.PI / 2;
  knotCap.position.set(-0.08, -0.01, 0);
  tasselGroup.add(knotCap);
  for (let s = 0; s < 14; s++) {
    const spread = (s / 13 - 0.5) * 0.22;
    const strandCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.11, -0.01, 0),
      new THREE.Vector3(-0.26, -0.035, spread * 0.55),
      new THREE.Vector3(-0.42, -0.042, spread)
    ]);
    const strand = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(strandCurve, 8, 85e-4, 5, false)),
      tasselSilkMat
    );
    tasselGroup.add(strand);
  }
  const braceCx = 2.48;
  const braceCz = 1.92;
  const braceR = 0.28;
  const braceCount = 22;
  const braceBeadGeo = trackGeo(new THREE.SphereGeometry(0.041, 14, 12));
  const braceInst = new THREE.InstancedMesh(braceBeadGeo, sandalwoodMat, braceCount);
  braceInst.castShadow = !isSoftwareGl;
  for (let i = 0; i < braceCount; i++) {
    const a = i / braceCount * Math.PI * 2;
    const bx = braceCx + Math.cos(a) * braceR * 1.12;
    const bz = braceCz + Math.sin(a) * braceR * 0.88;
    const by = drapeTableSurfaceHeight(bx, bz) + 0.041;
    dummy.position.set(bx, by, bz);
    dummy.rotation.set(0, a, 0);
    dummy.scale.set(1, 0.96, 1);
    dummy.updateMatrix();
    braceInst.setMatrixAt(i, dummy.matrix);
  }
  braceInst.instanceMatrix.needsUpdate = true;
  braceInst.computeBoundingSphere();
  root.add(braceInst);
  addContactShadow(root, textures.contactShadow, braceCx, drapeTableSurfaceHeight(braceCx, braceCz), braceCz, 0.82, 0.66, 0.3);
  const dustCount = 36;
  const dustPos = new Float32Array(dustCount * 3);
  const dustBaseY = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i++) {
    const x = -1.6 + i * 73 % 100 * 0.048;
    const y = 0.6 + i * 37 % 100 * 0.024;
    const z = -1.1 + i * 59 % 100 * 0.028;
    dustPos[i * 3] = x;
    dustPos[i * 3 + 1] = y;
    dustPos[i * 3 + 2] = z;
    dustBaseY[i] = y;
  }
  const dustGeo = trackGeo(new THREE.BufferGeometry());
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustMat = trackMat(
    new THREE.PointsMaterial({
      color: 16245157,
      size: 0.035,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  root.add(dustPoints);
  const update = (elapsed) => {
    const flicker = Math.sin(elapsed * 9.5) * 0.06 + Math.sin(elapsed * 17.3 + 1.1) * 0.035 + Math.cos(elapsed * 5.2) * 0.025;
    flameOuter.scale.set(1 + flicker * 0.35, 1 + flicker * 0.85, 1 + flicker * 0.35);
    flameOuter.rotation.z = Math.sin(elapsed * 7.4) * 0.065;
    flameInner.scale.set(1 + flicker * 0.25, 1 + flicker * 0.65, 1 + flicker * 0.25);
    flameInner.rotation.z = Math.sin(elapsed * 7.4) * 0.045;
    flameHalo.material.opacity = 0.66 + flicker * 0.45;
    flameLight.intensity = 1.28 + flicker * 1.1;
    const attr = dustGeo.attributes.position;
    for (let i = 0; i < dustCount; i++) {
      attr.setY(i, dustBaseY[i] + Math.sin(elapsed * 0.45 + i * 1.1) * 0.07);
    }
    attr.needsUpdate = true;
  };
  const dispose = () => {
    disposables.forEach((d) => d.dispose());
    textures.disposeAll();
  };
  return {
    root,
    flameOuter,
    flameInner,
    flameHalo,
    flameLight,
    dustPoints,
    dustBaseY,
    update,
    dispose
  };
}
export {
  buildHeroSanctuary
};
