import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { playCue } from "../hooks/audio";
import { jumpscaresAllowed } from "../hooks/fx";

/**
 * Dramatic Skull Freeze Event:
 * Sudden freezing of the screen, darkening/glitching of the viewport,
 * while an anatomical bone skull takes center stage, revolves dramatically
 * in 3D with shifting chiaroscuro shadows, and then restores the screen.
 */
export function DramaticSkullFreeze() {
  const [active, setActive] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  // Trigger periodically (first at 20s, then every 75-100s)
  useEffect(() => {
    let t: number;
    let breathTimer: number;
    let restoreTimer: number;
    const trigger = () => {
      if (jumpscaresAllowed() && !document.hidden) {
        setActive(true);
        playCue("static");
        breathTimer = window.setTimeout(() => playCue("breath"), 1200);

        // Auto restore after 4.5 seconds
        restoreTimer = window.setTimeout(() => {
          setActive(false);
          scheduleNext();
        }, 4500);
      } else {
        scheduleNext();
      }
    };

    const scheduleNext = (initial = false) => {
      const delay = initial ? 20000 : 75000 + Math.random() * 30000;
      t = window.setTimeout(trigger, delay);
    };

    scheduleNext(true);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(false);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      clearTimeout(t);
      clearTimeout(breathTimer);
      clearTimeout(restoreTimer);
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Animate the 3D revolving anatomical skull on canvas
  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = (canvas.width = 640);
    const H = (canvas.height = 640);
    const cx = W / 2;
    const cy = H / 2;
    const startTime = performance.now();

    const drawSkull = (angleY: number, lightOffset: number) => {
      ctx.clearRect(0, 0, W, H);

      ctx.save();
      ctx.translate(cx, cy);

      // Perspective scale based on rotation
      const cosA = Math.cos(angleY);
      const sinA = Math.sin(angleY);
      const s = 240;

      // Shadow behind skull
      ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
      ctx.shadowBlur = 45;

      // ── Cranium (Main Dome) ──
      const craniumGrad = ctx.createRadialGradient(
        -s * 0.15 + lightOffset * 50,
        -s * 0.25,
        s * 0.08,
        sinA * 20,
        0,
        s * 0.75
      );
      craniumGrad.addColorStop(0, "#f8f3ea");
      craniumGrad.addColorStop(0.3, "#e2d7c3");
      craniumGrad.addColorStop(0.65, "#9c8f7a");
      craniumGrad.addColorStop(0.88, "#544a3a");
      craniumGrad.addColorStop(1, "#18140e");

      ctx.fillStyle = craniumGrad;
      ctx.beginPath();
      ctx.ellipse(sinA * 15, -s * 0.1, s * 0.44 * (0.88 + 0.12 * Math.abs(cosA)), s * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();

      // ── Temporal / Zygomatic cheek arches ──
      ctx.fillStyle = "#8a7d68";
      ctx.beginPath();
      // Left cheek arch
      ctx.ellipse(-s * 0.3 + sinA * 25, s * 0.12, s * 0.14, s * 0.22, -0.2, 0, Math.PI * 2);
      // Right cheek arch
      ctx.ellipse(s * 0.3 + sinA * 25, s * 0.12, s * 0.14, s * 0.22, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // ── Maxilla & Upper Jaw ──
      const jawGrad = ctx.createLinearGradient(0, s * 0.05, 0, s * 0.45);
      jawGrad.addColorStop(0, "#c8bcab");
      jawGrad.addColorStop(0.5, "#968975");
      jawGrad.addColorStop(1, "#383124");
      ctx.fillStyle = jawGrad;

      ctx.beginPath();
      const jawX = sinA * 22;
      ctx.moveTo(jawX - s * 0.22, s * 0.14);
      ctx.lineTo(jawX + s * 0.22, s * 0.14);
      ctx.lineTo(jawX + s * 0.18, s * 0.44);
      ctx.lineTo(jawX - s * 0.18, s * 0.44);
      ctx.closePath();
      ctx.fill();

      // ── Eye Cavities (Volumetric hollows) ──
      const eyeSpacing = s * 0.18;
      const eyeY = s * 0.02;
      const eyeR = s * 0.12;

      // Left eye cavity
      const leftEyeGrad = ctx.createRadialGradient(
        -eyeSpacing + sinA * 30,
        eyeY,
        eyeR * 0.1,
        -eyeSpacing + sinA * 30,
        eyeY,
        eyeR * 1.1
      );
      leftEyeGrad.addColorStop(0, "#000000");
      leftEyeGrad.addColorStop(0.7, "#0c0806");
      leftEyeGrad.addColorStop(1, "#3a3024");

      ctx.fillStyle = leftEyeGrad;
      ctx.beginPath();
      ctx.ellipse(-eyeSpacing + sinA * 30, eyeY, eyeR * 0.9, eyeR * 1.15, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // Right eye cavity
      const rightEyeGrad = ctx.createRadialGradient(
        eyeSpacing + sinA * 30,
        eyeY,
        eyeR * 0.1,
        eyeSpacing + sinA * 30,
        eyeY,
        eyeR * 1.1
      );
      rightEyeGrad.addColorStop(0, "#000000");
      rightEyeGrad.addColorStop(0.7, "#0c0806");
      rightEyeGrad.addColorStop(1, "#3a3024");

      ctx.fillStyle = rightEyeGrad;
      ctx.beginPath();
      ctx.ellipse(eyeSpacing + sinA * 30, eyeY, eyeR * 0.9, eyeR * 1.15, 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Faint glowing red embers deep in sockets
      ctx.fillStyle = "rgba(255, 48, 80, 0.75)";
      ctx.beginPath();
      ctx.arc(-eyeSpacing + sinA * 30, eyeY + 2, 3.5, 0, Math.PI * 2);
      ctx.arc(eyeSpacing + sinA * 30, eyeY + 2, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // ── Nasal Aperture (Inverted heart / pyriform cavity) ──
      ctx.fillStyle = "#050403";
      ctx.beginPath();
      const noseX = sinA * 30;
      const noseY = s * 0.16;
      ctx.moveTo(noseX, noseY - s * 0.08);
      ctx.lineTo(noseX + s * 0.06, noseY + s * 0.04);
      ctx.lineTo(noseX + s * 0.02, noseY + s * 0.06);
      ctx.lineTo(noseX, noseY + s * 0.03);
      ctx.lineTo(noseX - s * 0.02, noseY + s * 0.06);
      ctx.lineTo(noseX - s * 0.06, noseY + s * 0.04);
      ctx.closePath();
      ctx.fill();

      // ── Teeth Row (Detailed incisors & canines) ──
      ctx.fillStyle = "#e8e1d2";
      ctx.strokeStyle = "#1a1610";
      ctx.lineWidth = 1.8;
      const teethY = s * 0.36;
      const toothW = s * 0.042;
      const toothH = s * 0.08;

      for (let i = -3; i <= 3; i++) {
        const tx = jawX + i * (toothW + 2);
        ctx.beginPath();
        ctx.roundRect(tx - toothW / 2, teethY, toothW, toothH * (1 - Math.abs(i) * 0.08), 2);
        ctx.fill();
        ctx.stroke();
      }

      // ── Cranial Sutures (Fractured jagged lines) ──
      ctx.strokeStyle = "rgba(35, 28, 20, 0.65)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      let sx = sinA * 15;
      let sy = -s * 0.54;
      ctx.moveTo(sx, sy);
      for (let i = 0; i < 7; i++) {
        sx += (Math.sin(i * 1.8 + angleY) * 6);
        sy += s * 0.04;
        ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      ctx.restore();
    };

    const render = (time: number) => {
      const elapsed = (time - startTime) / 1000;
      // Dramatic slow revolving yaw from -0.55 rad to +0.55 rad and back
      const angleY = Math.sin(elapsed * 1.4) * 0.48;
      const lightOffset = Math.sin(elapsed * 1.4) * 0.3;

      drawSkull(angleY, lightOffset);

      if (active) {
        rafRef.current = requestAnimationFrame(render);
      }
    };

    rafRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [active]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="skull-freeze-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5 } }}
          transition={{ duration: 0.12 }}
          onClick={() => setActive(false)}
          className="fixed inset-0 z-[110] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-black/95 backdrop-blur-md"
          role="dialog"
          aria-label="Paranormal Event: The Skull"
        >
          {/* CRT Freeze Scanlines & Vignette */}
          <div aria-hidden className="scanlines pointer-events-none absolute inset-0 opacity-70" />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background: "radial-gradient(circle at center, transparent 30%, rgba(0, 0, 0, 0.95) 85%)",
            }}
          />

          {/* Ominous red ambient aura */}
          <div
            aria-hidden
            className="pointer-events-none absolute h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(211,18,47,0.3)_0%,transparent_70%)] blur-3xl animate-pulse"
          />

          {/* Top Warning Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="relative z-10 mb-4 flex items-center gap-2 rounded-full border border-blood-glow/40 bg-blood/20 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.25em] text-blood-glow"
          >
            <span className="rec-dot h-2 w-2 rounded-full bg-blood-glow" />
            CRITICAL SIGNAL SUSPENSION // 0.00 FPS
          </motion.div>

          {/* Center Stage Revolving Skull Canvas */}
          <motion.div
            initial={{ scale: 0.65, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.15, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-[380px] w-[380px] items-center justify-center sm:h-[460px] sm:w-[460px] md:h-[540px] md:w-[540px]"
          >
            <canvas ref={canvasRef} className="h-full w-full object-contain filter drop-shadow-[0_20px_50px_rgba(0,0,0,1)]" />
          </motion.div>

          {/* Bottom Prompt */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            transition={{ delay: 1, duration: 0.6 }}
            className="relative z-10 mt-6 font-mono text-[11px] uppercase tracking-[0.3em] text-bone-mute"
          >
            Click or press ESC to dismiss
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
