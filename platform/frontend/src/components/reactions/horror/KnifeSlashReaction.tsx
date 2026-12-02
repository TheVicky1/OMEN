import React, { useEffect, useRef, useState } from 'react';
import type { HorrorAnimationProps } from './types';
import knifeAudioUrl from '../sound/🔪-sound-horror.mp3';

interface TileRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface BloodDroplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

interface BloodDrip {
  x: number;
  startY: number;
  length: number;
  maxLength: number;
  speed: number;
  width: number;
}

/**
 * Draws a realistic metallic hunting/chef blade with bevel, bolster, and riveted dark handle.
 * Origin (0, 0) is the tip of the blade; blade extends along +X axis toward handle.
 */
function drawHorrorKnife(
  ctx: CanvasRenderingContext2D,
  bloodAmount: number,
  glintProgress: number,
) {
  ctx.save();

  // Subtle drop shadow for 3D depth over the video feed
  ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetX = 6;
  ctx.shadowOffsetY = 14;

  // --- 1. STEEL BLADE ---
  ctx.beginPath();
  ctx.moveTo(0, 0); // Razor tip
  ctx.quadraticCurveTo(130, -18, 430, -24); // Spine (top edge)
  ctx.lineTo(430, 56); // Heel
  ctx.quadraticCurveTo(210, 62, 0, 0); // Curved belly & cutting edge
  ctx.closePath();

  const bladeGrad = ctx.createLinearGradient(0, -24, 0, 62);
  bladeGrad.addColorStop(0, '#4a505c');
  bladeGrad.addColorStop(0.28, '#9aa3b2');
  bladeGrad.addColorStop(0.48, '#e6ecf5');
  bladeGrad.addColorStop(0.55, '#68707e');
  bladeGrad.addColorStop(0.82, '#c8d1de');
  bladeGrad.addColorStop(1, '#ffffff');
  ctx.fillStyle = bladeGrad;
  ctx.fill();

  // Sharp bevel edge highlight along the cutting edge
  ctx.shadowColor = 'transparent';
  ctx.beginPath();
  ctx.moveTo(4, 1);
  ctx.quadraticCurveTo(210, 56, 428, 50);
  ctx.lineTo(428, 56);
  ctx.quadraticCurveTo(210, 62, 0, 0);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.fill();

  // Moving specular steel glint
  if (glintProgress > 0 && glintProgress < 1) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(130, -18, 430, -24);
    ctx.lineTo(430, 56);
    ctx.quadraticCurveTo(210, 62, 0, 0);
    ctx.closePath();
    ctx.clip();

    const gx = -80 + glintProgress * 580;
    const glintGrad = ctx.createLinearGradient(gx - 60, -30, gx + 60, 70);
    glintGrad.addColorStop(0, 'rgba(255,255,255,0)');
    glintGrad.addColorStop(0.5, 'rgba(255,255,255,0.85)');
    glintGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glintGrad;
    ctx.fillRect(0, -30, 440, 100);
    ctx.restore();
  }

  // Blood stain along the blade edge after impact
  if (bloodAmount > 0.01) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(130, -18, 430, -24);
    ctx.lineTo(430, 56);
    ctx.quadraticCurveTo(210, 62, 0, 0);
    ctx.closePath();
    ctx.clip();

    ctx.globalAlpha = Math.min(1, bloodAmount);
    const bloodGrad = ctx.createLinearGradient(0, 20, 260, 60);
    bloodGrad.addColorStop(0, 'rgba(155, 8, 18, 0.95)');
    bloodGrad.addColorStop(0.6, 'rgba(110, 4, 12, 0.85)');
    bloodGrad.addColorStop(1, 'rgba(80, 0, 8, 0)');
    ctx.fillStyle = bloodGrad;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(110, 38, 250, 26);
    ctx.quadraticCurveTo(320, 44, 390, 58);
    ctx.lineTo(0, 65);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // --- 2. STEEL BOLSTER / GUARD ---
  ctx.beginPath();
  ctx.moveTo(426, -26);
  ctx.lineTo(454, -28);
  ctx.lineTo(456, 46);
  ctx.quadraticCurveTo(440, 58, 426, 56);
  ctx.closePath();
  const bolsterGrad = ctx.createLinearGradient(426, -28, 456, 58);
  bolsterGrad.addColorStop(0, '#5a6270');
  bolsterGrad.addColorStop(0.45, '#d5dce6');
  bolsterGrad.addColorStop(1, '#3b404a');
  ctx.fillStyle = bolsterGrad;
  ctx.fill();

  // --- 3. EBONY RIVETED HANDLE ---
  ctx.beginPath();
  ctx.moveTo(452, -26);
  ctx.quadraticCurveTo(560, -32, 690, -20);
  ctx.quadraticCurveTo(725, -14, 728, 6);
  ctx.quadraticCurveTo(724, 30, 692, 34);
  ctx.quadraticCurveTo(600, 26, 510, 32);
  ctx.quadraticCurveTo(474, 34, 452, 44);
  ctx.closePath();

  const handleGrad = ctx.createLinearGradient(452, -32, 452, 44);
  handleGrad.addColorStop(0, '#2a262c');
  handleGrad.addColorStop(0.28, '#171418');
  handleGrad.addColorStop(0.65, '#0b090c');
  handleGrad.addColorStop(1, '#1e1a20');
  ctx.fillStyle = handleGrad;
  ctx.fill();

  // Subtle top highlight on handle
  ctx.beginPath();
  ctx.moveTo(458, -22);
  ctx.quadraticCurveTo(565, -27, 685, -16);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // 3 metallic rivets
  const rivetPositions = [505, 585, 665];
  for (const rx of rivetPositions) {
    ctx.beginPath();
    ctx.arc(rx, 4, 6.5, 0, Math.PI * 2);
    const rivetGrad = ctx.createRadialGradient(rx - 2, 2, 1, rx, 4, 6.5);
    rivetGrad.addColorStop(0, '#f0f4f8');
    rivetGrad.addColorStop(0.6, '#8b95a5');
    rivetGrad.addColorStop(1, '#2b303a');
    ctx.fillStyle = rivetGrad;
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Individual Camera Block Knife Slash Player
 * Uses 1280x720 HD HTML5 Canvas for 60fps procedural blade slash, gash, and blood drips.
 */
const KnifeCameraTilePlayer: React.FC<{
  rect: TileRect;
  duration: number;
  isReduced: boolean;
}> = ({ rect, duration, isReduced }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const animDuration = Math.min(duration, 3000);
    const startTime = performance.now();
    let rafId = 0;

    // Slash trajectory across the camera frame (top-right -> bottom-left)
    const slashX1 = W * 0.84;
    const slashY1 = H * 0.12;
    const slashX2 = W * 0.16;
    const slashY2 = H * 0.88;

    // Pre-seed deterministic blood droplets & drips for impact at ~680ms
    const droplets: BloodDroplet[] = Array.from({ length: isReduced ? 12 : 34 }, (_, i) => {
      const t = (i + 0.5) / (isReduced ? 12 : 34);
      const bx = slashX1 + (slashX2 - slashX1) * t;
      const by = slashY1 + (slashY2 - slashY1) * t;
      const angle = (Math.sin(i * 7.3) * 0.9) + (i % 2 === 0 ? -0.7 : 2.4);
      const speed = 140 + ((i * 53) % 260);
      return {
        x: bx,
        y: by,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        radius: 3 + ((i * 19) % 8),
        alpha: 0.75 + ((i % 4) * 0.06),
      };
    });

    const drips: BloodDrip[] = Array.from({ length: isReduced ? 5 : 14 }, (_, i) => {
      const t = 0.12 + ((i * 0.062) % 0.78);
      return {
        x: slashX1 + (slashX2 - slashX1) * t,
        startY: slashY1 + (slashY2 - slashY1) * t,
        length: 0,
        maxLength: 75 + ((i * 47) % 190),
        speed: 45 + ((i * 29) % 75),
        width: 3.5 + (i % 4) * 1.6,
      };
    });

    const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
    const easeInOutCubic = (x: number) =>
      x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / animDuration, 1);

      ctx.clearRect(0, 0, W, H);

      // Global fade-out during the final 20% of the animation
      const globalAlpha = progress > 0.8 ? Math.max(0, 1 - (progress - 0.8) / 0.2) : 1;
      ctx.save();
      ctx.globalAlpha = globalAlpha;

      // 1. IMPACT FLASH VIGNETTE (at ~550ms - 950ms)
      if (!isReduced && elapsed >= 500 && elapsed <= 1000) {
        const flashP = (elapsed - 500) / 500;
        const flashAlpha = Math.sin(flashP * Math.PI) * 0.34;
        const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.18, W / 2, H / 2, W * 0.72);
        vig.addColorStop(0, 'rgba(120, 0, 10, 0)');
        vig.addColorStop(1, `rgba(165, 8, 18, ${flashAlpha})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);
      }

      // 2. DIAGONAL SLASH GASH & GLINT ARC (starts opening at 420ms)
      if (elapsed >= 420) {
        const gashProgress = Math.min(1, (elapsed - 420) / 300);
        const easedGash = easeOutCubic(gashProgress);
        const curX2 = slashX1 + (slashX2 - slashX1) * easedGash;
        const curY2 = slashY1 + (slashY2 - slashY1) * easedGash;

        // Outer crimson laceration glow
        ctx.save();
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(slashX1, slashY1);
        ctx.lineTo(curX2, curY2);
        ctx.strokeStyle = 'rgba(155, 8, 18, 0.82)';
        ctx.lineWidth = isReduced ? 12 : 18;
        ctx.shadowColor = 'rgba(220, 20, 35, 0.85)';
        ctx.shadowBlur = 18;
        ctx.stroke();

        // Deep dark core of the cut
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.moveTo(slashX1, slashY1);
        ctx.lineTo(curX2, curY2);
        ctx.strokeStyle = 'rgba(18, 2, 5, 0.92)';
        ctx.lineWidth = isReduced ? 5 : 7;
        ctx.stroke();

        // Brief razor-white slash streak during the cut itself
        if (elapsed <= 820) {
          const streakAlpha = Math.max(0, 1 - (elapsed - 420) / 400);
          ctx.beginPath();
          ctx.moveTo(slashX1 + 30, slashY1 - 24);
          ctx.lineTo(curX2 - 20, curY2 + 16);
          ctx.strokeStyle = `rgba(255, 255, 255, ${streakAlpha * 0.75})`;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. BLOOD SPLATTER SPRAY & GRAVITY DRIPS (after 560ms)
      if (elapsed >= 560) {
        const dt = (elapsed - 560) / 1000;

        // Spray droplets
        for (const d of droplets) {
          const dx = d.x + d.vx * dt * 0.45;
          const dy = d.y + d.vy * dt * 0.45 + 0.5 * 420 * dt * dt;
          if (dy < H + 30) {
            ctx.beginPath();
            ctx.arc(dx, dy, d.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(145, 8, 18, ${d.alpha * Math.max(0, 1 - dt * 0.45)})`;
            ctx.fill();
          }
        }

        // Viscous blood drips oozing down from the gash
        for (const drip of drips) {
          const curLen = Math.min(drip.maxLength, drip.speed * dt);
          if (curLen > 2) {
            const endY = drip.startY + curLen;
            const dripGrad = ctx.createLinearGradient(drip.x, drip.startY, drip.x, endY);
            dripGrad.addColorStop(0, 'rgba(95, 4, 12, 0.9)');
            dripGrad.addColorStop(1, 'rgba(165, 10, 22, 0.95)');

            ctx.beginPath();
            ctx.moveTo(drip.x - drip.width * 0.45, drip.startY);
            ctx.lineTo(drip.x + drip.width * 0.45, drip.startY);
            ctx.lineTo(drip.x + drip.width * 0.35, endY);
            ctx.arc(drip.x, endY, drip.width * 0.55, 0, Math.PI, false);
            ctx.closePath();
            ctx.fillStyle = dripGrad;
            ctx.fill();
          }
        }
      }

      // 4. ANIMATED KNIFE BLADE (Lunge -> Slash -> Hover -> Retract)
      // Tip position & rotation angle in radians
      let tipX = W * 1.15;
      let tipY = H * 0.05;
      let angle = -0.35;
      let bladeOpacity = 1;

      if (elapsed < 420) {
        // Phase A: Lunge in from upper-right, poised to strike
        const p = easeOutCubic(elapsed / 420);
        tipX = W * (1.18 - 0.32 * p);
        tipY = H * (0.04 + 0.12 * p);
        angle = -0.25 - 0.35 * p;
      } else if (elapsed < 740) {
        // Phase B: High-speed diagonal slash across the camera tile
        const p = easeInOutCubic((elapsed - 420) / 320);
        tipX = W * (0.86 - 0.68 * p);
        tipY = H * (0.16 + 0.70 * p);
        angle = -0.60 + 0.18 * p;
      } else if (elapsed < 1750) {
        // Phase C: Menacing recoil/hover with bloodied blade
        const p = easeOutCubic((elapsed - 740) / 1010);
        tipX = W * (0.18 + 0.16 * p);
        tipY = H * (0.86 - 0.14 * p);
        angle = -0.42 + 0.08 * Math.sin(p * Math.PI);
      } else {
        // Phase D: Retract back into the dark
        const p = easeInOutCubic(Math.min(1, (elapsed - 1750) / 650));
        tipX = W * (0.34 - 0.65 * p);
        tipY = H * (0.72 + 0.45 * p);
        angle = -0.42 - 0.2 * p;
        bladeOpacity = Math.max(0, 1 - p);
      }

      if (bladeOpacity > 0.01) {
        ctx.save();
        ctx.globalAlpha = globalAlpha * bladeOpacity;
        ctx.translate(tipX, tipY);
        ctx.rotate(angle);
        ctx.scale(0.95, 0.95);
        const bloodOnBlade = elapsed >= 520 ? Math.min(1, (elapsed - 520) / 280) : 0;
        const glintP = elapsed >= 180 && elapsed <= 900 ? (elapsed - 180) / 720 : 0;
        drawHorrorKnife(ctx, bloodOnBlade, glintP);
        ctx.restore();
      }

      ctx.restore();

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, W, H);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, W, H);
    };
  }, [duration, isReduced]);

  return (
    <div
      className="fixed pointer-events-none select-none rounded-xl overflow-hidden z-40"
      style={{
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        animation: isReduced
          ? `omen-reduced-fade ${duration}ms ease-in-out forwards`
          : undefined,
      }}
    >
      <canvas
        ref={canvasRef}
        width={1280}
        height={720}
        className="w-full h-full object-cover pointer-events-none select-none"
      />
    </div>
  );
};

/**
 * Safely query exactly one bounding rect per participant camera tile
 */
function queryCameraTiles(): TileRect[] {
  if (typeof document === 'undefined') return [];

  // Target exclusively the top-level participant aspect-video containers
  const tiles = document.querySelectorAll('.aspect-video');
  const found: TileRect[] = [];
  const seen = new Set<string>();

  tiles.forEach((tile) => {
    const r = tile.getBoundingClientRect();
    // Validate visible camera tile dimensions on screen
    if (r.width > 80 && r.height > 60) {
      // Coarse grid bucket to guarantee zero duplicate registrations
      const key = `${Math.round(r.left / 20)}_${Math.round(r.top / 20)}`;
      if (!seen.has(key)) {
        seen.add(key);
        found.push({
          top: r.top,
          left: r.left,
          width: r.width,
          height: r.height,
        });
      }
    }
  });

  return found;
}

/**
 * 🔪 KNIFE — "The Sudden Slash" (3,200 ms)
 * - Targets ONLY the camera blocks (participant video tiles) on screen.
 * - Slashes all camera blocks simultaneously with exactly ONE instance per camera block.
 * - Plays 🔪-sound-horror.mp3 after exactly 100 milliseconds delay.
 * - Triggers stage shake on impact in full intensity mode.
 */
export const KnifeSlashReaction: React.FC<HorrorAnimationProps> = ({
  reaction,
  intensity,
  onTriggerStageShake,
}) => {
  const isReduced = intensity === 'reduced';
  const duration = reaction.durationMs || 3200;
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Synchronously compute tiles on initial mount to eliminate duplicate / delayed player mount
  const [tileRects, setTileRects] = useState<TileRect[]>(() => queryCameraTiles());

  // 1. Play audio after EXACTLY 100 milliseconds
  useEffect(() => {
    const audioTimer = setTimeout(() => {
      try {
        const audio = new Audio(knifeAudioUrl);
        audio.volume = 0.9;
        audioRef.current = audio;
        audio.play().catch(() => {});
      } catch {
        // Safe fallback for autoplay policies in automated test runners
      }
    }, 100);

    return () => {
      clearTimeout(audioTimer);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
    };
  }, []);

  // 2. Trigger brief stage micro-shake precisely at slash impact
  useEffect(() => {
    if (isReduced || !onTriggerStageShake) return;
    const impactTimer = setTimeout(() => {
      onTriggerStageShake();
    }, 680);
    return () => clearTimeout(impactTimer);
  }, [isReduced, onTriggerStageShake]);

  // 3. Keep tile coordinates updated on viewport resize
  useEffect(() => {
    const updateTiles = () => {
      const updated = queryCameraTiles();
      if (updated.length > 0) {
        setTileRects(updated);
      }
    };

    // If initial query didn't find tiles (e.g. initial DOM layout settling), check once more next tick
    if (tileRects.length === 0) {
      const settleTimer = setTimeout(updateTiles, 30);
      return () => clearTimeout(settleTimer);
    }

    window.addEventListener('resize', updateTiles);
    return () => window.removeEventListener('resize', updateTiles);
  }, [tileRects.length]);

  return (
    <div
      data-testid="horror-reaction-knife"
      data-intensity={intensity}
      className="fixed inset-0 pointer-events-none select-none z-30"
    >
      {tileRects.map((rect, idx) => (
        <KnifeCameraTilePlayer
          key={`slash-tile-${idx}`}
          rect={rect}
          duration={duration}
          isReduced={isReduced}
        />
      ))}
    </div>
  );
};
