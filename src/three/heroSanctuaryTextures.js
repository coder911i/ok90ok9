import * as THREE from "three";
function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = s * 1664525 + 1013904223 >>> 0;
    return s / 4294967296;
  };
}
function finalizeTexture(canvas, isColor, maxAnisotropy, repeatX = 1, repeatY = 1, wrap = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  if (wrap) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}
function createTravertineMaps(maxAnisotropy) {
  const w = 512;
  const h = 512;
  const rng = makeRng(4419);
  const albedoC = document.createElement("canvas");
  albedoC.width = w;
  albedoC.height = h;
  const aCtx = albedoC.getContext("2d");
  const bumpC = document.createElement("canvas");
  bumpC.width = w;
  bumpC.height = h;
  const bCtx = bumpC.getContext("2d");
  const roughC = document.createElement("canvas");
  roughC.width = w;
  roughC.height = h;
  const rCtx = roughC.getContext("2d");
  aCtx.fillStyle = "#E8DFCF";
  aCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = "#9A9A9A";
  bCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = "#C8C8C8";
  rCtx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 2) {
    const wave = Math.sin(y * 0.045) * 0.5 + Math.cos(y * 0.017) * 0.5;
    const tone = Math.round(224 + wave * 12 + (rng() - 0.5) * 14);
    const g = Math.round(tone - 9);
    const b = Math.round(tone - 24);
    aCtx.fillStyle = `rgba(${tone},${g},${b},0.35)`;
    aCtx.fillRect(0, y, w, 3);
    const rv = Math.round(180 + wave * 25);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.28)`;
    rCtx.fillRect(0, y, w, 3);
  }
  for (let i = 0; i < 240; i++) {
    const px = rng() * w;
    const py = rng() * h;
    const rx = 18 + rng() * 68;
    const ry = 5 + rng() * 18;
    const dark = rng() > 0.45;
    aCtx.fillStyle = dark ? "rgba(182, 166, 142, 0.16)" : "rgba(248, 243, 234, 0.24)";
    aCtx.beginPath();
    aCtx.ellipse(px, py, rx, ry, (rng() - 0.5) * 0.14, 0, Math.PI * 2);
    aCtx.fill();
  }
  for (let i = 0; i < 520; i++) {
    const px = rng() * w;
    const py = rng() * h;
    const rx = 1.5 + rng() * 11;
    const ry = 0.7 + rng() * 2.8;
    const rot = (rng() - 0.5) * 0.16;
    const deep = rng();
    aCtx.fillStyle = deep > 0.7 ? "rgba(116, 100, 80, 0.58)" : "rgba(155, 138, 114, 0.36)";
    aCtx.beginPath();
    aCtx.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2);
    aCtx.fill();
    bCtx.fillStyle = deep > 0.7 ? "rgba(20, 20, 20, 0.9)" : "rgba(65, 65, 65, 0.65)";
    bCtx.beginPath();
    bCtx.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2);
    bCtx.fill();
    rCtx.fillStyle = "rgba(240, 240, 240, 0.85)";
    rCtx.beginPath();
    rCtx.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2);
    rCtx.fill();
  }
  return {
    travertineAlbedo: finalizeTexture(albedoC, true, maxAnisotropy, 1.5, 1.5),
    travertineBump: finalizeTexture(bumpC, false, maxAnisotropy, 1.5, 1.5),
    travertineRoughness: finalizeTexture(roughC, false, maxAnisotropy, 1.5, 1.5)
  };
}
function createLinenMaps(maxAnisotropy) {
  const size = 512;
  const rng = makeRng(8207);
  const albedoC = document.createElement("canvas");
  albedoC.width = size;
  albedoC.height = size;
  const aCtx = albedoC.getContext("2d");
  const bumpC = document.createElement("canvas");
  bumpC.width = size;
  bumpC.height = size;
  const bCtx = bumpC.getContext("2d");
  aCtx.fillStyle = "#EFE9DD";
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);
  const step = 4;
  for (let y = 0; y < size; y += step) {
    const shade = Math.round(224 + (rng() - 0.5) * 26);
    aCtx.fillStyle = `rgba(${shade}, ${shade - 8}, ${shade - 21}, 0.45)`;
    aCtx.fillRect(0, y, size, 2);
    const bs = Math.round(122 + (rng() - 0.5) * 55);
    bCtx.fillStyle = `rgba(${bs}, ${bs}, ${bs}, 0.55)`;
    bCtx.fillRect(0, y, size, 2);
  }
  for (let x = 0; x < size; x += step) {
    const shade = Math.round(229 + (rng() - 0.5) * 24);
    aCtx.fillStyle = `rgba(${shade}, ${shade - 7}, ${shade - 18}, 0.4)`;
    aCtx.fillRect(x, 0, 2, size);
    const bs = Math.round(138 + (rng() - 0.5) * 55);
    bCtx.fillStyle = `rgba(${bs}, ${bs}, ${bs}, 0.5)`;
    bCtx.fillRect(x, 0, 2, size);
  }
  for (let i = 0; i < 650; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const isH = rng() > 0.5;
    const len = 8 + rng() * 28;
    aCtx.fillStyle = rng() > 0.5 ? "rgba(186, 173, 152, 0.28)" : "rgba(252, 249, 244, 0.35)";
    if (isH) aCtx.fillRect(x, y, len, 1.5);
    else aCtx.fillRect(x, y, 1.5, len);
  }
  return {
    linenAlbedo: finalizeTexture(albedoC, true, maxAnisotropy, 3.2, 3.2),
    linenBump: finalizeTexture(bumpC, false, maxAnisotropy, 3.2, 3.2)
  };
}
function createShankhMaps(maxAnisotropy) {
  const size = 512;
  const rng = makeRng(1309);
  const albedoC = document.createElement("canvas");
  albedoC.width = size;
  albedoC.height = size;
  const aCtx = albedoC.getContext("2d");
  const bumpC = document.createElement("canvas");
  bumpC.width = size;
  bumpC.height = size;
  const bCtx = bumpC.getContext("2d");
  const baseGrad = aCtx.createLinearGradient(0, 0, size, 0);
  baseGrad.addColorStop(0, "#EFE6D5");
  baseGrad.addColorStop(0.35, "#FAF6EE");
  baseGrad.addColorStop(0.75, "#F5EFE3");
  baseGrad.addColorStop(1, "#E9DDCA");
  aCtx.fillStyle = baseGrad;
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);
  for (let x = 0; x < size; x += 3) {
    const alpha = 0.08 + rng() * 0.14;
    aCtx.fillStyle = rng() > 0.45 ? `rgba(218, 204, 180, ${alpha})` : `rgba(255, 253, 248, ${alpha})`;
    aCtx.fillRect(x, 0, 1.6, size);
    const bVal = Math.round(115 + (rng() - 0.5) * 42);
    bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bCtx.fillRect(x, 0, 1.6, size);
  }
  for (let y = 0; y < size; y += 26) {
    aCtx.fillStyle = "rgba(205, 190, 168, 0.18)";
    aCtx.fillRect(0, y, size, 2.5);
    bCtx.fillStyle = "rgba(190, 190, 190, 0.45)";
    bCtx.fillRect(0, y, size, 3);
  }
  return {
    shankhAlbedo: finalizeTexture(albedoC, true, maxAnisotropy, 1, 1, true),
    shankhBump: finalizeTexture(bumpC, false, maxAnisotropy, 1, 1, true)
  };
}
function createShriYantraCopperMaps(maxAnisotropy) {
  const size = 1024;
  const rng = makeRng(9001);
  const albedoC = document.createElement("canvas");
  albedoC.width = size;
  albedoC.height = size;
  const ctx = albedoC.getContext("2d");
  const bumpC = document.createElement("canvas");
  bumpC.width = size;
  bumpC.height = size;
  const bCtx = bumpC.getContext("2d");
  const roughC = document.createElement("canvas");
  roughC.width = size;
  roughC.height = size;
  const rCtx = roughC.getContext("2d");
  const cuGrad = ctx.createLinearGradient(0, 0, size, size);
  cuGrad.addColorStop(0, "#D48A66");
  cuGrad.addColorStop(0.45, "#C47753");
  cuGrad.addColorStop(0.8, "#CE825E");
  cuGrad.addColorStop(1, "#AE6543");
  ctx.fillStyle = cuGrad;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#B8B8B8";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#404040";
  rCtx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 2) {
    const shade = (rng() - 0.5) * 18;
    ctx.fillStyle = shade > 0 ? `rgba(255,220,198,${shade / 250})` : `rgba(80,35,18,${-shade / 240})`;
    ctx.fillRect(0, y, size, 1.5);
    const rv = Math.round(58 + (rng() - 0.5) * 20);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(0, y, size, 1.5);
  }
  const drawStroke = (fn, lineWidth = 4.5) => {
    ctx.save();
    ctx.strokeStyle = "#532512";
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = "miter";
    ctx.beginPath();
    fn(ctx);
    ctx.stroke();
    ctx.restore();
    bCtx.save();
    bCtx.strokeStyle = "#242424";
    bCtx.lineWidth = lineWidth + 1.5;
    bCtx.lineJoin = "miter";
    bCtx.beginPath();
    fn(bCtx);
    bCtx.stroke();
    bCtx.restore();
    rCtx.save();
    rCtx.strokeStyle = "#A8A8A8";
    rCtx.lineWidth = lineWidth + 1.5;
    rCtx.beginPath();
    fn(rCtx);
    rCtx.stroke();
    rCtx.restore();
  };
  const cx = size / 2;
  const cy = size / 2;
  const drawBhupura = (half, gateW, gateOut, lw) => {
    drawStroke((c) => {
      c.moveTo(cx - half, cy - half);
      c.lineTo(cx - gateW, cy - half);
      c.lineTo(cx - gateW, cy - half - gateOut);
      c.lineTo(cx - gateW * 1.45, cy - half - gateOut);
      c.lineTo(cx - gateW * 1.45, cy - half - gateOut * 1.75);
      c.lineTo(cx + gateW * 1.45, cy - half - gateOut * 1.75);
      c.lineTo(cx + gateW * 1.45, cy - half - gateOut);
      c.lineTo(cx + gateW, cy - half - gateOut);
      c.lineTo(cx + gateW, cy - half);
      c.lineTo(cx + half, cy - half);
      c.lineTo(cx + half, cy - gateW);
      c.lineTo(cx + half + gateOut, cy - gateW);
      c.lineTo(cx + half + gateOut, cy - gateW * 1.45);
      c.lineTo(cx + half + gateOut * 1.75, cy - gateW * 1.45);
      c.lineTo(cx + half + gateOut * 1.75, cy + gateW * 1.45);
      c.lineTo(cx + half + gateOut, cy + gateW * 1.45);
      c.lineTo(cx + half + gateOut, cy + gateW);
      c.lineTo(cx + half, cy + gateW);
      c.lineTo(cx + half, cy + half);
      c.lineTo(cx + gateW, cy + half);
      c.lineTo(cx + gateW, cy + half + gateOut);
      c.lineTo(cx + gateW * 1.45, cy + half + gateOut);
      c.lineTo(cx + gateW * 1.45, cy + half + gateOut * 1.75);
      c.lineTo(cx - gateW * 1.45, cy + half + gateOut * 1.75);
      c.lineTo(cx - gateW * 1.45, cy + half + gateOut);
      c.lineTo(cx - gateW, cy + half + gateOut);
      c.lineTo(cx - gateW, cy + half);
      c.lineTo(cx - half, cy + half);
      c.lineTo(cx - half, cy + gateW);
      c.lineTo(cx - half - gateOut, cy + gateW);
      c.lineTo(cx - half - gateOut, cy + gateW * 1.45);
      c.lineTo(cx - half - gateOut * 1.75, cy + gateW * 1.45);
      c.lineTo(cx - half - gateOut * 1.75, cy - gateW * 1.45);
      c.lineTo(cx - half - gateOut, cy - gateW * 1.45);
      c.lineTo(cx - half - gateOut, cy - gateW);
      c.lineTo(cx - half, cy - gateW);
      c.closePath();
    }, lw);
  };
  drawStroke((c) => {
    c.rect(36, 36, size - 72, size - 72);
  }, 5);
  drawBhupura(340, 82, 34, 4.5);
  drawBhupura(322, 68, 28, 3.8);
  drawBhupura(304, 56, 22, 3.5);
  [284, 272, 228, 218, 174, 166].forEach((r, idx) => {
    drawStroke((c) => {
      c.arc(cx, cy, r, 0, Math.PI * 2);
    }, idx % 2 === 0 ? 4 : 2.8);
  });
  const drawLotus = (count, innerR, outerR, lw) => {
    const step = Math.PI * 2 / count;
    for (let i = 0; i < count; i++) {
      const a = i * step;
      const aL = a - step * 0.48;
      const aR = a + step * 0.48;
      drawStroke((c) => {
        c.moveTo(cx + Math.cos(aL) * innerR, cy + Math.sin(aL) * innerR);
        c.quadraticCurveTo(
          cx + Math.cos(aL + step * 0.2) * (outerR * 0.94),
          cy + Math.sin(aL + step * 0.2) * (outerR * 0.94),
          cx + Math.cos(a) * outerR,
          cy + Math.sin(a) * outerR
        );
        c.quadraticCurveTo(
          cx + Math.cos(aR - step * 0.2) * (outerR * 0.94),
          cy + Math.sin(aR - step * 0.2) * (outerR * 0.94),
          cx + Math.cos(aR) * innerR,
          cy + Math.sin(aR) * innerR
        );
      }, lw);
    }
  };
  drawLotus(16, 228, 271, 3.4);
  drawLotus(8, 174, 217, 3.6);
  const tris = [
    { topY: -158, baseY: 84, halfW: 146 },
    { topY: -120, baseY: 60, halfW: 120 },
    { topY: -86, baseY: 42, halfW: 90 },
    { topY: -50, baseY: 28, halfW: 60 },
    { topY: 158, baseY: -86, halfW: 148 },
    { topY: 126, baseY: -66, halfW: 118 },
    { topY: 92, baseY: -44, halfW: 92 },
    { topY: 58, baseY: -26, halfW: 66 },
    { topY: 32, baseY: -14, halfW: 40 }
  ];
  for (const t of tris) {
    drawStroke((c) => {
      c.moveTo(cx, cy + t.topY);
      c.lineTo(cx - t.halfW, cy + t.baseY);
      c.lineTo(cx + t.halfW, cy + t.baseY);
      c.closePath();
    }, 3.6);
  }
  ctx.fillStyle = "#4B200E";
  ctx.beginPath();
  ctx.arc(cx, cy + 2, 7.5, 0, Math.PI * 2);
  ctx.fill();
  bCtx.fillStyle = "#181818";
  bCtx.beginPath();
  bCtx.arc(cx, cy + 2, 8.5, 0, Math.PI * 2);
  bCtx.fill();
  return {
    yantraAlbedo: finalizeTexture(albedoC, true, maxAnisotropy, 1, 1, false),
    yantraBump: finalizeTexture(bumpC, false, maxAnisotropy, 1, 1, false),
    yantraRoughness: finalizeTexture(roughC, false, maxAnisotropy, 1, 1, false)
  };
}
function createHammeredBrassMaps(maxAnisotropy) {
  const size = 512;
  const rng = makeRng(2718);
  const bumpC = document.createElement("canvas");
  bumpC.width = size;
  bumpC.height = size;
  const bCtx = bumpC.getContext("2d");
  const roughC = document.createElement("canvas");
  roughC.width = size;
  roughC.height = size;
  const rCtx = roughC.getContext("2d");
  bCtx.fillStyle = "#909090";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#464646";
  rCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 420; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 10 + rng() * 14;
    const grad = bCtx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, "rgba(38,38,38,0.55)");
    grad.addColorStop(0.75, "rgba(130,130,130,0.2)");
    grad.addColorStop(1, "rgba(200,200,200,0.0)");
    bCtx.fillStyle = grad;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
    const rGrad = rCtx.createRadialGradient(x, y, 0, x, y, r);
    rGrad.addColorStop(0, "rgba(105,105,105,0.45)");
    rGrad.addColorStop(1, "rgba(65,65,65,0)");
    rCtx.fillStyle = rGrad;
    rCtx.beginPath();
    rCtx.arc(x, y, r, 0, Math.PI * 2);
    rCtx.fill();
  }
  return {
    hammeredBrassBump: finalizeTexture(bumpC, false, maxAnisotropy, 2, 2),
    hammeredBrassRoughness: finalizeTexture(roughC, false, maxAnisotropy, 2, 2)
  };
}
function createRudrakshaBeadMaps(maxAnisotropy) {
  const size = 256;
  const rng = makeRng(5511);
  const albedoC = document.createElement("canvas");
  albedoC.width = size;
  albedoC.height = size;
  const ctx = albedoC.getContext("2d");
  const bumpC = document.createElement("canvas");
  bumpC.width = size;
  bumpC.height = size;
  const bCtx = bumpC.getContext("2d");
  ctx.fillStyle = "#8F6B4B";
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#909090";
  bCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 5; i++) {
    const x = (i + 0.5) * (size / 5);
    const g = ctx.createLinearGradient(x - 10, 0, x + 10, 0);
    g.addColorStop(0, "rgba(55, 34, 18, 0)");
    g.addColorStop(0.5, "rgba(42, 25, 13, 0.9)");
    g.addColorStop(1, "rgba(55, 34, 18, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - 10, 0, 20, size);
    const bg = bCtx.createLinearGradient(x - 9, 0, x + 9, 0);
    bg.addColorStop(0, "rgba(128,128,128,0)");
    bg.addColorStop(0.5, "rgba(16,16,16,0.95)");
    bg.addColorStop(1, "rgba(128,128,128,0)");
    bCtx.fillStyle = bg;
    bCtx.fillRect(x - 9, 0, 18, size);
  }
  for (let i = 0; i < 420; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rx = 2 + rng() * 5;
    const ry = 2 + rng() * 6;
    ctx.fillStyle = rng() > 0.45 ? "rgba(176, 144, 108, 0.45)" : "rgba(72, 46, 26, 0.45)";
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
    bCtx.fillStyle = rng() > 0.45 ? "rgba(235,235,235,0.5)" : "rgba(45,45,45,0.5)";
    bCtx.beginPath();
    bCtx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    bCtx.fill();
  }
  return {
    rudrakshaAlbedo: finalizeTexture(albedoC, true, maxAnisotropy, 1, 1, true),
    rudrakshaBump: finalizeTexture(bumpC, false, maxAnisotropy, 1, 1, true)
  };
}
function createFlameSprite() {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(255, 244, 196, 0.95)");
  grad.addColorStop(0.28, "rgba(255, 192, 82, 0.55)");
  grad.addColorStop(0.6, "rgba(255, 140, 40, 0.14)");
  grad.addColorStop(1, "rgba(255, 120, 20, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
function createContactShadow() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(42, 30, 18, 0.42)");
  grad.addColorStop(0.45, "rgba(58, 42, 26, 0.18)");
  grad.addColorStop(1, "rgba(58, 42, 26, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
function createSanctuaryTextures(maxAnisotropy) {
  const trav = createTravertineMaps(maxAnisotropy);
  const linen = createLinenMaps(maxAnisotropy);
  const shankh = createShankhMaps(maxAnisotropy);
  const yantra = createShriYantraCopperMaps(maxAnisotropy);
  const brass = createHammeredBrassMaps(maxAnisotropy);
  const rudra = createRudrakshaBeadMaps(maxAnisotropy);
  const flameSprite = createFlameSprite();
  const contactShadow = createContactShadow();
  const all = [
    trav.travertineAlbedo,
    trav.travertineBump,
    trav.travertineRoughness,
    linen.linenAlbedo,
    linen.linenBump,
    shankh.shankhAlbedo,
    shankh.shankhBump,
    yantra.yantraAlbedo,
    yantra.yantraBump,
    yantra.yantraRoughness,
    brass.hammeredBrassBump,
    brass.hammeredBrassRoughness,
    rudra.rudrakshaAlbedo,
    rudra.rudrakshaBump,
    flameSprite,
    contactShadow
  ];
  return {
    ...trav,
    ...linen,
    ...shankh,
    ...yantra,
    ...brass,
    ...rudra,
    flameSprite,
    contactShadow,
    disposeAll: () => {
      all.forEach((t) => t.dispose());
    }
  };
}
export {
  createSanctuaryTextures
};
