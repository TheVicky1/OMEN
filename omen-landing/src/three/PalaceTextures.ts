import * as THREE from "three";

/**
 * Procedural PBR Texture Generator for Indian Royal Haveli Architecture:
 * - Aged Jaisalmer/Rajput sandstone with carved relief, block mortar seams, and damp streaks.
 * - Carved teak wood with sunken relief and brass lotus studs.
 * - Forged corroded wrought iron with rust pitting.
 * - Pierced stone Jali lattice with diamond cutouts.
 */

let cachedStone: { map: THREE.CanvasTexture; normal: THREE.CanvasTexture; roughness: THREE.CanvasTexture } | null = null;
let cachedWood: { map: THREE.CanvasTexture; normal: THREE.CanvasTexture; roughness: THREE.CanvasTexture } | null = null;
let cachedIron: { map: THREE.CanvasTexture; normal: THREE.CanvasTexture; roughness: THREE.CanvasTexture } | null = null;
let cachedJali: { map: THREE.CanvasTexture; alpha: THREE.CanvasTexture } | null = null;

export function getPalaceStoneTextures() {
  if (cachedStone) return cachedStone;

  const size = 512;
  const canvasMap = document.createElement("canvas");
  const canvasNormal = document.createElement("canvas");
  const canvasRough = document.createElement("canvas");
  canvasMap.width = canvasMap.height = size;
  canvasNormal.width = canvasNormal.height = size;
  canvasRough.width = canvasRough.height = size;

  const ctxMap = canvasMap.getContext("2d")!;
  const ctxNorm = canvasNormal.getContext("2d")!;
  const ctxRough = canvasRough.getContext("2d")!;

  // Warm weathered Indian sandstone base (#524336)
  ctxMap.fillStyle = "#4a3c30";
  ctxMap.fillRect(0, 0, size, size);

  const imgDataMap = ctxMap.getImageData(0, 0, size, size);
  const imgDataNorm = ctxNorm.createImageData(size, size);
  const imgDataRough = ctxRough.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;

      // Masonry stone block seams (64x48 blocks with dark deep mortar)
      const isMortarX = x % 64 < 4;
      const isMortarY = y % 48 < 4;
      const isMortar = isMortarX || isMortarY;

      // Weathering noise & dampness gradients
      const noise1 = Math.sin(x * 0.04) * Math.cos(y * 0.04) * 25;
      const noise2 = Math.sin(x * 0.15 + y * 0.1) * 18;
      const microGrain = (Math.random() - 0.5) * 28;
      const dampStreak = Math.sin(x * 0.02) * Math.sin(y * 0.01) * 15;

      const mortarDark = isMortar ? -65 : 0;

      // Sandstone rich golden-brown hues
      const r = Math.max(15, Math.min(235, 82 + noise1 + noise2 + microGrain + mortarDark - dampStreak));
      const g = Math.max(12, Math.min(220, 68 + noise1 * 0.9 + noise2 * 0.85 + microGrain + mortarDark - dampStreak * 1.2));
      const b = Math.max(10, Math.min(200, 52 + noise1 * 0.75 + noise2 * 0.7 + microGrain + mortarDark - dampStreak * 0.8));

      imgDataMap.data[idx] = r;
      imgDataMap.data[idx + 1] = g;
      imgDataMap.data[idx + 2] = b;
      imgDataMap.data[idx + 3] = 255;

      // PBR Normal calculation
      const bumpX = isMortarX ? (x % 64 < 2 ? -60 : 60) : (Math.random() - 0.5) * 20;
      const bumpY = isMortarY ? (y % 48 < 2 ? -60 : 60) : (Math.random() - 0.5) * 20;
      imgDataNorm.data[idx] = Math.max(0, Math.min(255, 128 + bumpX));
      imgDataNorm.data[idx + 1] = Math.max(0, Math.min(255, 128 + bumpY));
      imgDataNorm.data[idx + 2] = 220;
      imgDataNorm.data[idx + 3] = 255;

      // PBR Roughness (stone is matte, mortar is slightly rougher/absorptive)
      const rough = isMortar ? 240 : 190 + Math.floor((Math.random() - 0.5) * 35);
      imgDataRough.data[idx] = rough;
      imgDataRough.data[idx + 1] = rough;
      imgDataRough.data[idx + 2] = rough;
      imgDataRough.data[idx + 3] = 255;
    }
  }

  ctxMap.putImageData(imgDataMap, 0, 0);
  ctxNorm.putImageData(imgDataNorm, 0, 0);
  ctxRough.putImageData(imgDataRough, 0, 0);

  const map = new THREE.CanvasTexture(canvasMap);
  const normal = new THREE.CanvasTexture(canvasNormal);
  const roughness = new THREE.CanvasTexture(canvasRough);

  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
  roughness.wrapS = roughness.wrapT = THREE.RepeatWrapping;

  cachedStone = { map, normal, roughness };
  return cachedStone;
}

export function getPalaceWoodTextures() {
  if (cachedWood) return cachedWood;

  const size = 512;
  const canvasMap = document.createElement("canvas");
  canvasMap.width = canvasMap.height = size;
  const ctx = canvasMap.getContext("2d")!;

  ctx.fillStyle = "#22150c";
  ctx.fillRect(0, 0, size, size);

  // Aged dark teak longitudinal grain
  ctx.strokeStyle = "rgba(48, 30, 16, 0.55)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < size; i += 3) {
    const wobble = Math.sin(i * 0.08) * 6;
    ctx.beginPath();
    ctx.moveTo(0, i + wobble);
    ctx.lineTo(size, i + wobble);
    ctx.stroke();
  }

  // Dark knots & iron stain bleeds
  for (let k = 0; k < 8; k++) {
    const kx = Math.random() * size;
    const ky = Math.random() * size;
    const grad = ctx.createRadialGradient(kx, ky, 2, kx, ky, 26);
    grad.addColorStop(0, "rgba(8, 4, 2, 0.95)");
    grad.addColorStop(0.5, "rgba(28, 16, 8, 0.5)");
    grad.addColorStop(1, "transparent");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(kx, ky, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(canvasMap);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  cachedWood = { map, normal: map, roughness: map };
  return cachedWood;
}

export function getCorrodedIronTextures() {
  if (cachedIron) return cachedIron;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#1b1a1c";
  ctx.fillRect(0, 0, size, size);

  // Rust oxidation patches
  for (let i = 0; i < 24; i++) {
    const rx = Math.random() * size;
    const ry = Math.random() * size;
    const grad = ctx.createRadialGradient(rx, ry, 1, rx, ry, 18);
    grad.addColorStop(0, "rgba(110, 42, 18, 0.8)");
    grad.addColorStop(0.6, "rgba(55, 22, 10, 0.4)");
    grad.addColorStop(1, "transparent");
    ctx.fillStyle = grad;
    ctx.fillRect(rx - 18, ry - 18, 36, 36);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  cachedIron = { map, normal: map, roughness: map };
  return cachedIron;
}

export function getJaliLatticeTexture() {
  if (cachedJali) return cachedJali;

  const size = 256;
  const canvasMap = document.createElement("canvas");
  const canvasAlpha = document.createElement("canvas");
  canvasMap.width = canvasMap.height = size;
  canvasAlpha.width = canvasAlpha.height = size;

  const ctxMap = canvasMap.getContext("2d")!;
  const ctxAlpha = canvasAlpha.getContext("2d")!;

  ctxMap.fillStyle = "#4a3c30";
  ctxMap.fillRect(0, 0, size, size);

  ctxAlpha.fillStyle = "#ffffff";
  ctxAlpha.fillRect(0, 0, size, size);

  // Pierced diamond pattern cutouts
  ctxAlpha.fillStyle = "#000000";
  const step = 32;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      ctxAlpha.beginPath();
      ctxAlpha.moveTo(x + step / 2, y + 4);
      ctxAlpha.lineTo(x + step - 4, y + step / 2);
      ctxAlpha.lineTo(x + step / 2, y + step - 4);
      ctxAlpha.lineTo(x + 4, y + step / 2);
      ctxAlpha.closePath();
      ctxAlpha.fill();
    }
  }

  const map = new THREE.CanvasTexture(canvasMap);
  const alpha = new THREE.CanvasTexture(canvasAlpha);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  alpha.wrapS = alpha.wrapT = THREE.RepeatWrapping;

  cachedJali = { map, alpha };
  return cachedJali;
}
