import { useEffect, useRef, useState } from "react";
import { jumpscaresAllowed } from "../hooks/fx";

/**
 * Photorealistic Supernatural Horror Eyes / Presence:
 * - Based on the authentic cinematic horror reference image.
 * - Deep crimson glowing demonic pupils emerging from total darkness with natural anatomical textures.
 * - Seamless 100% borderless radial fade into the dark void.
 * - Organic slow breathing luminescence, natural irregular blinks, and subtle gaze micro-drift.
 * - "The Watching Phenomenon": presence slowly shifts between barely-perceptible whisper and menacing gaze.
 */
export function WatchingEyes({ className = "" }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isBlinking, setIsBlinking] = useState(false);
  const [watchingLevel, setWatchingLevel] = useState<"faint" | "intense">("intense");

  // Subtle biological gaze drift following cursor (strictly bounded to ±3px on GPU)
  useEffect(() => {
    let ticking = false;
    let frame: number;
    const onMove = (e: MouseEvent) => {
      if (!ticking) {
        frame = requestAnimationFrame(() => {
          const el = containerRef.current;
          if (el) {
            const cx = window.innerWidth / 2;
            const cy = window.innerHeight * 0.25;
            const dx = e.clientX - cx;
            const dy = e.clientY - cy;
            const dist = Math.hypot(dx, dy);
            const maxDist = Math.hypot(cx, cy) || 1;
            const factor = Math.min(1, dist / maxDist);

            // Natural micro-offset: max ±3.5px horizontally, ±2.5px vertically
            const px = ((dx / (dist || 1)) * 3.5 * factor).toFixed(2);
            const py = ((dy / (dist || 1)) * 2.5 * factor).toFixed(2);
            el.style.transform = `translate3d(${px}px, ${py}px, 0)`;
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Irregular natural blinking cycle (quick 140ms lid droop every 4.5s–9s)
  useEffect(() => {
    let blinkTimer: number;
    const triggerBlink = () => {
      setIsBlinking(true);
      blinkTimer = window.setTimeout(() => {
        setIsBlinking(false);
        blinkTimer = window.setTimeout(triggerBlink, 4200 + Math.random() * 5200);
      }, 140);
    };

    blinkTimer = window.setTimeout(triggerBlink, 5000);
    return () => clearTimeout(blinkTimer);
  }, []);

  // The Watching Phenomenon: entity shifts between faint shadow and looming presence
  useEffect(() => {
    if (!jumpscaresAllowed()) return;
    let cycleTimer: number;

    const cycleWatching = () => {
      setWatchingLevel("intense");

      // Remains intense for 5.5s, then retreats to faint
      cycleTimer = window.setTimeout(() => {
        setWatchingLevel("faint");
        cycleTimer = window.setTimeout(cycleWatching, 10000 + Math.random() * 8000);
      }, 5500);
    };

    // Initial delay then cycle
    cycleTimer = window.setTimeout(cycleWatching, 6000);
    return () => clearTimeout(cycleTimer);
  }, []);

  const currentOpacity = isBlinking ? 0.05 : watchingLevel === "intense" ? 0.92 : 0.65;

  return (
    <div
      aria-hidden
      style={{
        opacity: currentOpacity,
        transition: isBlinking ? "opacity 0.08s ease-out" : "opacity 1.4s ease-in-out",
      }}
      className={`pointer-events-none select-none overflow-visible ${className}`}
    >
      <div
        ref={containerRef}
        className="relative mx-auto flex items-center justify-center transition-transform duration-300 ease-out"
        style={{ willChange: "transform" }}
      >
        {/* Soft Supernatural Ambient Red Core Glow */}
        <div
          className="absolute -inset-10 rounded-full blur-2xl transition-opacity duration-1000"
          style={{
            background:
              "radial-gradient(ellipse 60% 45% at 50% 50%, rgba(255, 20, 40, 0.4) 0%, rgba(180, 10, 20, 0.2) 40%, transparent 70%)",
            opacity: watchingLevel === "intense" ? 1.0 : 0.6,
          }}
        />

        {/* Photorealistic Horror Eyes emerging seamlessly from darkness */}
        <div
          className="relative max-w-full"
          style={{
            maskImage:
              "radial-gradient(ellipse 65% 55% at 50% 50%, #000 35%, rgba(0,0,0,0.85) 60%, transparent 95%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 65% 55% at 50% 50%, #000 35%, rgba(0,0,0,0.85) 60%, transparent 95%)",
          }}
        >
          <img
            src="/realistic-horror-presence.png"
            alt=""
            className="h-28 w-auto max-w-[380px] object-contain sm:h-32 md:h-36 filter drop-shadow-[0_0_35px_rgba(255,20,40,0.65)]"
            loading="eager"
            decoding="async"
          />

          {/* Glowing Red Pupil Embers (Organic Living Pulse) */}
          <div
            className="absolute inset-0 pointer-events-none mix-blend-screen transition-opacity duration-1000"
            style={{
              background:
                "radial-gradient(circle 12px at 43.5% 49.5%, rgba(255,60,75,0.9) 0%, transparent 70%), radial-gradient(circle 12px at 56.5% 49.5%, rgba(255,60,75,0.9) 0%, transparent 70%)",
              opacity: watchingLevel === "intense" ? 1.0 : 0.7,
            }}
          />
        </div>
      </div>
    </div>
  );
}
