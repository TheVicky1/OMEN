import { useEffect, useRef, useState } from "react";
import { playCue } from "../hooks/audio";
import { reducedMotion } from "../hooks/fx";
import type { EntryMode } from "./Gate";

// ── Types ───────────────────────────────────────────────────────────────────

interface StickyDrip {
  x: number;
  y: number;
  vy: number;
  headRadius: number;
  tailLength: number;
  maxTailLength: number;
  stage: "pooling" | "stretching" | "sliding";
  holdFrames: number;
  alpha: number;
  wobble: number;
  wobbleSpeed: number;
  trailPoints: { x: number; y: number; w: number }[];
}

interface BloodImpact {
  x: number;
  y: number;
  r: number;
  alpha: number;
  drips: { x: number; y: number; len: number; speed: number; curLen: number }[];
}

interface Shard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  pts: [number, number][];
  color: string;
  alpha: number;
  isTooth: boolean;
}

interface BloodParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

interface FallingSkull {
  id: number;
  x: number;
  y: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  smashY: number;
  smashed: boolean;
}

interface LightningBolt {
  segments: { x1: number; y1: number; x2: number; y2: number; width: number }[];
  alpha: number;
  strikeX: number;
}

// ── Pre-rendered Anatomical Skull Canvas ─────────────────────────────────────
function createRealisticSkullTexture(size: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  const pad = 24;
  const W = (c.width = Math.ceil(size + pad * 2));
  const H = (c.height = Math.ceil(size * 1.25 + pad * 2));
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  const cx = W / 2;
  const cy = H / 2 - size * 0.08;
  const s = size;

  ctx.save();
  ctx.translate(cx, cy);

  ctx.shadowColor = "rgba(0, 0, 0, 0.95)";
  ctx.shadowBlur = 20;

  // Calvaria / Cranium
  const boneGrad = ctx.createRadialGradient(-s * 0.12, -s * 0.22, s * 0.05, 0, 0, s * 0.75);
  boneGrad.addColorStop(0, "#f2ebe0");
  boneGrad.addColorStop(0.35, "#dfd5c2");
  boneGrad.addColorStop(0.68, "#9e9380");
  boneGrad.addColorStop(0.9, "#544c3c");
  boneGrad.addColorStop(1, "#211c14");

  ctx.fillStyle = boneGrad;
  ctx.beginPath();
  ctx.arc(0, -s * 0.14, s * 0.46, Math.PI * 0.88, Math.PI * 0.12, false);
  ctx.bezierCurveTo(s * 0.44, s * 0.08, s * 0.38, s * 0.26, s * 0.26, s * 0.42);
  ctx.lineTo(-s * 0.26, s * 0.42);
  ctx.bezierCurveTo(-s * 0.38, s * 0.26, -s * 0.44, s * 0.08, -s * 0.46 * Math.cos(Math.PI * 0.12), -s * 0.14 + s * 0.46 * Math.sin(Math.PI * 0.12));
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;

  // Cranial Sutures
  ctx.strokeStyle = "rgba(32, 25, 17, 0.65)";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.58);
  ctx.lineTo(s * 0.06, -s * 0.44);
  ctx.lineTo(-s * 0.04, -s * 0.32);
  ctx.lineTo(s * 0.05, -s * 0.18);
  ctx.lineTo(-s * 0.02, -s * 0.04);
  ctx.stroke();

  // Cavernous Eye Sockets
  ctx.fillStyle = "#040305";
  ctx.beginPath();
  ctx.ellipse(-s * 0.18, -s * 0.06, s * 0.125, s * 0.155, -0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(s * 0.18, -s * 0.06, s * 0.125, s * 0.155, 0.16, 0, Math.PI * 2);
  ctx.fill();

  // Crimson ember reflection in pupils
  ctx.fillStyle = "rgba(180, 10, 24, 0.85)";
  ctx.beginPath();
  ctx.arc(-s * 0.18, -s * 0.06, s * 0.038, 0, Math.PI * 2);
  ctx.arc(s * 0.18, -s * 0.06, s * 0.038, 0, Math.PI * 2);
  ctx.fill();

  // Piriform Aperture (Nasal Cavity)
  ctx.fillStyle = "#070608";
  ctx.beginPath();
  ctx.moveTo(0, s * 0.05);
  ctx.lineTo(s * 0.065, s * 0.22);
  ctx.quadraticCurveTo(0, s * 0.18, -s * 0.065, s * 0.22);
  ctx.closePath();
  ctx.fill();

  // Individual Teeth
  const numTeeth = 8;
  const toothW = (s * 0.44) / numTeeth;
  const toothH = s * 0.12;
  for (let i = 0; i < numTeeth; i++) {
    const tx = -s * 0.22 + i * toothW + toothW * 0.1;
    const ty = s * 0.3;
    const tGrad = ctx.createLinearGradient(tx, ty, tx, ty + toothH);
    tGrad.addColorStop(0, "#ece5d5");
    tGrad.addColorStop(0.65, "#cfc6b0");
    tGrad.addColorStop(1, "#5a503c");

    ctx.fillStyle = tGrad;
    ctx.strokeStyle = "rgba(25, 20, 12, 0.85)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    if (typeof (ctx as any).roundRect === "function") {
      (ctx as any).roundRect(tx, ty, toothW * 0.82, toothH, [1, 1, 3, 3]);
    } else {
      ctx.rect(tx, ty, toothW * 0.82, toothH);
    }
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
  return c;
}

// ── Component ───────────────────────────────────────────────────────────────

export function RealisticHorrorEngine({ mode }: { mode: EntryMode | null }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [screenShake, setScreenShake] = useState(false);
  const [flashIntensity, setFlashIntensity] = useState(0);
  const [flashOrigin, setFlashOrigin] = useState({ x: 50, y: 15 });

  const modeRef = useRef<EntryMode | null>(mode);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (reducedMotion()) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animId = 0;
    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);

    const skullSprites = [
      { size: 55, canvas: createRealisticSkullTexture(55) },
      { size: 75, canvas: createRealisticSkullTexture(75) },
      { size: 95, canvas: createRealisticSkullTexture(95) },
    ];

    const getSkullSprite = (size: number): HTMLCanvasElement => {
      let closest = skullSprites[0];
      let minDiff = Math.abs(size - closest.size);
      for (const sp of skullSprites) {
        const diff = Math.abs(size - sp.size);
        if (diff < minDiff) {
          minDiff = diff;
          closest = sp;
        }
      }
      return closest.canvas;
    };

    const onResize = () => {
      if (!canvas) return;
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    // ── Refined Blood System (Reduced thickness & Randomized lengths) ───────
    const drips: StickyDrip[] = [];
    const bloodImpacts: BloodImpact[] = [];
    const bloodParticles: BloodParticle[] = [];

    const createDrip = (isHome: boolean, startY?: number): StickyDrip => {
      const isSticky = isHome;
      // Slightly reduced thickness: 2.6px to 4.8px (sleek and realistic)
      const headRadius = isSticky ? 2.8 + Math.random() * 2.0 : 1.8 + Math.random() * 1.6;

      // Randomized lengths: Short (35%), Medium (45%), Long (20%)
      const lenRoll = Math.random();
      let tailLength: number;
      let maxTailLength: number;
      if (lenRoll < 0.35) {
        // Short drop
        tailLength = 14 + Math.random() * 18;
        maxTailLength = 32 + Math.random() * 25;
      } else if (lenRoll < 0.8) {
        // Medium drop
        tailLength = 35 + Math.random() * 32;
        maxTailLength = 70 + Math.random() * 45;
      } else {
        // Long dripping stream
        tailLength = 75 + Math.random() * 55;
        maxTailLength = 135 + Math.random() * 85;
      }

      return {
        x: Math.random() * W,
        y: startY ?? (isSticky ? -15 - Math.random() * 40 : Math.random() * H),
        vy: isSticky ? 0.55 + Math.random() * 1.1 : 2.2 + Math.random() * 2.8,
        headRadius,
        tailLength,
        maxTailLength,
        stage: isSticky ? "pooling" : "sliding",
        // Variable hold frames for unpredictable timing
        holdFrames: isSticky ? Math.floor(25 + Math.random() * 140) : 0,
        alpha: 0.92 + Math.random() * 0.08,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.012 + Math.random() * 0.022,
        trailPoints: [],
      };
    };

    // Exactly 25% lower frequency initial pool:
    // Home: 6 drips (was 8)
    // Loading: 13 drips (was 18)
    const isHomeInitially = modeRef.current !== null;
    const initialCount = isHomeInitially ? 6 : 13;
    for (let i = 0; i < initialCount; i++) {
      drips.push(createDrip(isHomeInitially));
    }

    // ── Falling Skulls & Shatter System ─────────────────────────────────────
    const skulls: FallingSkull[] = [];
    const shards: Shard[] = [];
    let skullIdCounter = 0;

    const spawnSkull = () => {
      if (document.hidden) return;
      const size = 58 + Math.random() * 32;
      skulls.push({
        id: ++skullIdCounter,
        x: W * 0.22 + Math.random() * (W * 0.56),
        y: -size - 30,
        vy: 1.9 + Math.random() * 2.0,
        size,
        rot: (Math.random() - 0.5) * 0.35,
        vRot: (Math.random() - 0.5) * 0.018,
        smashY: H * (0.36 + Math.random() * 0.38),
        smashed: false,
      });
    };

    const skullTimeout = window.setTimeout(spawnSkull, 4000);
    const skullInterval = window.setInterval(spawnSkull, 14000 + Math.random() * 7000);

    // ── Realistic Atmospheric Distant Thunderstorm System ───────────────────
    let lightningBolts: LightningBolt[] = [];
    let stormTimeout: number;

    const generateLightningBranch = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      thickness: number,
      displace: number,
      segments: { x1: number; y1: number; x2: number; y2: number; width: number }[]
    ) => {
      if (displace < 7) {
        segments.push({ x1, y1, x2, y2, width: Math.max(0.8, thickness) });
      } else {
        const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
        const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * displace;
        generateLightningBranch(x1, y1, midX, midY, thickness, displace / 2, segments);
        generateLightningBranch(midX, midY, x2, y2, thickness, displace / 2, segments);

        if (Math.random() < 0.28 && displace > 16) {
          const forkAngle = (Math.random() - 0.5) * 1.1;
          const len = displace * 1.5;
          const bx = midX + Math.sin(forkAngle) * len;
          const by = midY + Math.cos(forkAngle) * len;
          generateLightningBranch(midX, midY, bx, by, thickness * 0.5, displace / 2.2, segments);
        }
      }
    };

    const scheduleNextLightning = () => {
      // Natural irregular storm intervals: 12s to 32s
      const delay = 12000 + Math.random() * 20000;
      stormTimeout = window.setTimeout(() => {
        triggerAtmosphericLightning();
        scheduleNextLightning();
      }, delay);
    };

    const triggerAtmosphericLightning = () => {
      if (document.hidden) return;
      const strikeX = W * (0.2 + Math.random() * 0.6);
      const strikePct = (strikeX / W) * 100;
      setFlashOrigin({ x: strikePct, y: 10 + Math.random() * 15 });

      // 3 realistic atmospheric storm variations:
      const roll = Math.random();

      if (roll < 0.55) {
        // 1. Distant Sheet Lightning (Soft rolling cloud illumination)
        setFlashIntensity(0.24 + Math.random() * 0.16);
        playCue("thunder");
        window.setTimeout(() => setFlashIntensity(0.08), 80);
        window.setTimeout(() => setFlashIntensity(0.28), 140);
        window.setTimeout(() => setFlashIntensity(0), 420);
      } else if (roll < 0.85) {
        // 2. High-Altitude Cloud Flash with subtle branch
        const segments: { x1: number; y1: number; x2: number; y2: number; width: number }[] = [];
        generateLightningBranch(strikeX, 0, strikeX + (Math.random() - 0.5) * (W * 0.25), H * 0.55, 2.5, 65, segments);
        lightningBolts.push({ segments, alpha: 0.85, strikeX });

        setFlashIntensity(0.48);
        playCue("thunder");
        window.setTimeout(() => setFlashIntensity(0.12), 60);
        window.setTimeout(() => setFlashIntensity(0.55), 110);
        window.setTimeout(() => setFlashIntensity(0), 380);
      } else {
        // 3. Direct Close Strike with vivid branching bolt
        const segments: { x1: number; y1: number; x2: number; y2: number; width: number }[] = [];
        generateLightningBranch(strikeX, 0, strikeX + (Math.random() - 0.5) * (W * 0.35), H * 0.88, 3.6, 85, segments);
        lightningBolts.push({ segments, alpha: 1, strikeX });

        setFlashIntensity(0.88);
        playCue("thunder");
        window.setTimeout(() => setFlashIntensity(0.22), 50);
        window.setTimeout(() => setFlashIntensity(0.78), 100);
        window.setTimeout(() => setFlashIntensity(0), 320);
      }
    };

    // First distant flash shortly after load, then natural irregular intervals
    const initialLightTimeout = window.setTimeout(triggerAtmosphericLightning, 2400);
    scheduleNextLightning();

    // ── Skull Shatter Physics ───────────────────────────────────────────────
    const shatterSkull = (skull: FallingSkull) => {
      skull.smashed = true;
      playCue("skull_smash");

      setScreenShake(true);
      window.setTimeout(() => setScreenShake(false), 340);

      const impactX = skull.x;
      const impactY = skull.y;

      // Dark arterial impact splatter
      bloodImpacts.push({
        x: impactX,
        y: impactY,
        r: skull.size * 0.42,
        alpha: 0.94,
        drips: Array.from({ length: 3 + Math.floor(Math.random() * 3) }, () => ({
          x: impactX + (Math.random() - 0.5) * skull.size * 0.7,
          y: impactY + (Math.random() - 0.2) * 15,
          len: 16 + Math.random() * 42,
          speed: 0.35 + Math.random() * 0.65,
          curLen: 0,
        })),
      });

      // Arterial blood spray
      for (let i = 0; i < 26; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.8 + Math.random() * 7.5;
        bloodParticles.push({
          x: impactX,
          y: impactY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 2,
          r: 1.8 + Math.random() * 2.6,
          alpha: 0.95,
        });
      }

      // Anatomical bone shards
      const NUM_SHARDS = 26;
      for (let i = 0; i < NUM_SHARDS; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 3.2 + Math.random() * 8.5;
        const isTooth = i < 6;
        const shardR = isTooth ? 3.0 + Math.random() * 3.0 : 6.0 + Math.random() * 14;

        const pts: [number, number][] = [];
        const numPts = isTooth ? 3 : 4 + Math.floor(Math.random() * 3);
        for (let p = 0; p < numPts; p++) {
          const ptAng = (p / numPts) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
          const rVar = shardR * (0.5 + Math.random() * 0.6);
          pts.push([Math.cos(ptAng) * rVar, Math.sin(ptAng) * rVar]);
        }

        const boneShades = ["#e8e1cf", "#d5ccb8", "#a89d88", "#786d58", "#3a3325"];
        shards.push({
          x: impactX + (Math.random() - 0.5) * 10,
          y: impactY + (Math.random() - 0.5) * 10,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 3,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.28,
          pts,
          color: isTooth ? "#f4efe2" : boneShades[Math.floor(Math.random() * boneShades.length)],
          alpha: 1,
          isTooth,
        });
      }
    };

    // ── Animation Loop ──────────────────────────────────────────────────────
    const render = () => {
      ctx.clearRect(0, 0, W, H);

      const isHome = modeRef.current !== null;
      // Exactly 25% lower target count: Home: 6, Gate: 13
      const targetCount = isHome ? 6 : 13;

      // Exactly 25% lower spawn rate: 0.0375
      if (drips.length < targetCount && Math.random() < 0.0375) {
        drips.push(createDrip(isHome));
      } else if (drips.length > targetCount + 3) {
        drips.pop();
      }

      // 1. Draw Lightning Bolts
      for (let i = lightningBolts.length - 1; i >= 0; i--) {
        const b = lightningBolts[i];
        ctx.save();
        ctx.globalCompositeOperation = "screen";

        // Ambient crimson ionization aura
        ctx.strokeStyle = `rgba(160, 15, 30, ${b.alpha * 0.4})`;
        ctx.shadowColor = "rgba(180, 20, 35, 0.85)";
        ctx.shadowBlur = 20;
        ctx.beginPath();
        for (const seg of b.segments) {
          ctx.lineWidth = seg.width * 3.0;
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
        }
        ctx.stroke();

        // White core
        ctx.strokeStyle = `rgba(255, 250, 250, ${b.alpha})`;
        ctx.shadowColor = "#ffffff";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        for (const seg of b.segments) {
          ctx.lineWidth = seg.width;
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
        }
        ctx.stroke();

        ctx.restore();

        b.alpha -= 0.045;
        if (b.alpha <= 0) lightningBolts.splice(i, 1);
      }

      // 2. Draw Blood Impacts & Decals on Glass
      for (let i = bloodImpacts.length - 1; i >= 0; i--) {
        const s = bloodImpacts[i];
        ctx.save();
        ctx.globalAlpha = s.alpha;

        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
        grad.addColorStop(0, "rgba(75, 1, 6, 0.95)");
        grad.addColorStop(0.55, "rgba(40, 0, 3, 0.88)");
        grad.addColorStop(0.85, "rgba(18, 0, 1, 0.65)");
        grad.addColorStop(1, "rgba(10, 0, 1, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(48, 1, 5, 0.92)";
        for (const d of s.drips) {
          if (d.curLen < d.len) d.curLen += d.speed;
          ctx.beginPath();
          ctx.arc(d.x, d.y + d.curLen, 1.6, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "rgba(35, 0, 3, 0.85)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x, d.y + d.curLen);
          ctx.stroke();

          ctx.fillStyle = "rgba(235, 190, 200, 0.45)";
          ctx.beginPath();
          ctx.arc(d.x - 0.4, d.y + d.curLen - 0.4, 0.55, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();

        s.alpha -= 0.0014;
        if (s.alpha <= 0) bloodImpacts.splice(i, 1);
      }

      // 3. Draw Refined Blood Droplets
      for (let i = 0; i < drips.length; i++) {
        const d = drips[i];

        if (d.stage === "pooling") {
          d.holdFrames--;
          d.y += 0.08;
          if (d.holdFrames <= 0) d.stage = "stretching";
        } else if (d.stage === "stretching") {
          d.y += d.vy * 0.42;
          d.tailLength += 0.65;
          if (d.y > 60 || d.tailLength >= d.maxTailLength) d.stage = "sliding";
        } else {
          d.vy = Math.min(d.vy * 1.002, 4.4);
          d.y += d.vy;
        }

        d.wobble += d.wobbleSpeed;
        const xOffset = Math.sin(d.wobble) * (isHome ? 0.9 : 0.45);

        if (isHome && d.stage !== "pooling") {
          d.trailPoints.push({ x: d.x + xOffset, y: d.y, w: d.headRadius * 0.35 });
          if (d.trailPoints.length > 24) d.trailPoints.shift();
        }

        if (d.y - d.tailLength > H) {
          Object.assign(d, createDrip(isHome));
        }

        ctx.save();
        const dropX = d.x + xOffset;
        const dropY = d.y;
        const headR = d.headRadius;
        const tailLen = d.tailLength;

        // Sticky trailing smear on glass
        if (isHome && d.trailPoints.length > 2) {
          ctx.beginPath();
          ctx.moveTo(d.trailPoints[0].x, d.trailPoints[0].y);
          for (let p = 1; p < d.trailPoints.length; p++) {
            ctx.lineTo(d.trailPoints[p].x, d.trailPoints[p].y);
          }
          ctx.strokeStyle = `rgba(32, 0, 3, ${d.alpha * 0.3})`;
          ctx.lineWidth = headR * 0.5;
          ctx.lineCap = "round";
          ctx.stroke();
        }

        // Dark Viscous Liquid Gradient
        const dropGrad = ctx.createLinearGradient(dropX, dropY - tailLen, dropX, dropY + headR);
        dropGrad.addColorStop(0, `rgba(28, 0, 3, ${d.alpha * 0.18})`);
        dropGrad.addColorStop(0.5, `rgba(50, 1, 5, ${d.alpha * 0.88})`);
        dropGrad.addColorStop(0.82, `rgba(82, 3, 10, ${d.alpha * 0.95})`);
        dropGrad.addColorStop(1, `rgba(18, 0, 2, ${d.alpha})`);

        ctx.fillStyle = dropGrad;

        // Sleek teardrop geometry
        ctx.beginPath();
        ctx.moveTo(dropX, dropY - tailLen);
        ctx.bezierCurveTo(
          dropX + headR * 0.3,
          dropY - tailLen * 0.4,
          dropX + headR * 1.2,
          dropY - headR * 0.2,
          dropX + headR,
          dropY
        );
        ctx.arc(dropX, dropY, headR, 0, Math.PI, false);
        ctx.bezierCurveTo(
          dropX - headR * 1.2,
          dropY - headR * 0.2,
          dropX - headR * 0.3,
          dropY - tailLen * 0.4,
          dropX,
          dropY - tailLen
        );
        ctx.closePath();
        ctx.fill();

        // Wet Specular Sheen
        ctx.fillStyle = `rgba(240, 205, 215, ${d.alpha * 0.45})`;
        ctx.beginPath();
        ctx.ellipse(
          dropX - headR * 0.32,
          dropY - headR * 0.22,
          headR * 0.26,
          headR * 0.42,
          -Math.PI / 5,
          0,
          Math.PI * 2
        );
        ctx.fill();

        ctx.restore();
      }

      // 4. Blood Spray Particles
      for (let i = bloodParticles.length - 1; i >= 0; i--) {
        const p = bloodParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.alpha -= 0.016;

        ctx.save();
        ctx.fillStyle = `rgba(80, 2, 8, ${Math.max(0, p.alpha)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (p.alpha <= 0 || p.y > H) bloodParticles.splice(i, 1);
      }

      // 5. Falling Anatomical Skulls
      for (let i = skulls.length - 1; i >= 0; i--) {
        const sk = skulls[i];
        if (sk.smashed) {
          skulls.splice(i, 1);
          continue;
        }

        sk.y += sk.vy;
        sk.rot += sk.vRot;

        if (sk.y >= sk.smashY) {
          shatterSkull(sk);
          continue;
        }

        ctx.save();
        ctx.translate(sk.x, sk.y);
        ctx.rotate(sk.rot);

        const sprite = getSkullSprite(sk.size);
        const drawW = sk.size;
        const drawH = sk.size * 1.25;
        ctx.drawImage(sprite, -drawW / 2, -drawH / 2, drawW, drawH);

        ctx.restore();
      }

      // 6. Flying Bone Shards
      for (let i = shards.length - 1; i >= 0; i--) {
        const sh = shards[i];
        sh.x += sh.vx;
        sh.y += sh.vy;
        sh.vy += 0.32;
        sh.rot += sh.vRot;
        sh.alpha -= 0.009;

        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.rot);
        ctx.globalAlpha = Math.max(0, sh.alpha);

        ctx.fillStyle = sh.color;
        ctx.strokeStyle = "rgba(30, 22, 15, 0.65)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        sh.pts.forEach(([px, py], idx) => {
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();

        if (sh.alpha <= 0 || sh.y > H + 100) shards.splice(i, 1);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      clearTimeout(skullTimeout);
      clearInterval(skullInterval);
      clearTimeout(initialLightTimeout);
      clearTimeout(stormTimeout);
    };
  }, []);

  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-0 z-[105] overflow-hidden transition-transform duration-75 ${
        screenShake ? "translate-x-1.5 -translate-y-1 scale-[1.01]" : ""
      }`}
    >
      {/* Natural Atmospheric Distant Storm Horizon Flash */}
      <div
        className="pointer-events-none fixed inset-0 z-[106] transition-opacity duration-150 ease-out"
        style={{
          opacity: flashIntensity,
          background: `radial-gradient(ellipse 80% 50% at ${flashOrigin.x}% ${flashOrigin.y}%, rgba(255, 248, 248, 0.85) 0%, rgba(180, 20, 35, 0.45) 45%, rgba(6, 0, 2, 0.96) 100%)`,
          mixBlendMode: "screen",
        }}
      />

      {/* Main Simulation Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[105] h-full w-full"
      />
    </div>
  );
}
