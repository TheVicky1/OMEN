import { motion } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Eerie, realistic watching eyes that gaze from the shadows.
 * Features smooth pupil cursor-tracking and lifelike natural blinks.
 */
export function WatchingEyes({
  className = "",
}: {
  idleMs?: number;
  className?: string;
}) {
  const [pupilPos, setPupilPos] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);

  // Smooth pupil tracking following cursor across viewport
  useEffect(() => {
    let ticking = false;
    const onMove = (e: MouseEvent) => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const cx = window.innerWidth / 2;
          const cy = window.innerHeight * 0.35;
          const dx = e.clientX - cx;
          const dy = e.clientY - cy;
          const dist = Math.hypot(dx, dy);
          const maxDist = Math.hypot(cx, cy);
          const factor = Math.min(1, dist / maxDist);
          // Max pupil offset 8px horizontally, 4px vertically
          const px = (dx / (dist || 1)) * 8 * factor;
          const py = (dy / (dist || 1)) * 4.5 * factor;
          setPupilPos({ x: px, y: py });
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  // Irregular natural blinking cycle
  useEffect(() => {
    let timer: number;
    const triggerBlink = () => {
      setIsBlinking(true);
      window.setTimeout(() => {
        setIsBlinking(false);
        // Random interval between 3.5s and 8.5s
        timer = window.setTimeout(triggerBlink, 3500 + Math.random() * 5000);
      }, 160);
    };

    timer = window.setTimeout(triggerBlink, 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none select-none transition-opacity duration-1000 ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 0.88 }}
      transition={{ duration: 2.2, ease: "easeIn" }}
    >
      <svg
        viewBox="0 0 280 100"
        className="h-full w-full overflow-visible"
        style={{
          filter: "drop-shadow(0 0 20px rgba(211, 18, 47, 0.45))",
        }}
      >
        <defs>
          {/* Eerie Sclera Gradient */}
          <radialGradient id="eyeSclera" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f5f0e4" />
            <stop offset="65%" stopColor="#c5beb0" />
            <stop offset="88%" stopColor="#7a2a35" />
            <stop offset="100%" stopColor="#280308" />
          </radialGradient>

          {/* Iris Gradient */}
          <radialGradient id="eyeIris" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#020203" />
            <stop offset="55%" stopColor="#450009" />
            <stop offset="85%" stopColor="#9e0c1e" />
            <stop offset="100%" stopColor="#080204" />
          </radialGradient>

          {/* Soft Atmospheric Blur */}
          <filter id="eyeAtmosphere" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="0.8" />
          </filter>
        </defs>

        <g filter="url(#eyeAtmosphere)">
          {[80, 200].map((cx) => (
            <g key={cx}>
              {/* Outer Eye Socket Shadow */}
              <ellipse
                cx={cx}
                cy="50"
                rx="38"
                ry={isBlinking ? 1 : 18}
                fill="#050002"
                className="transition-all duration-150 ease-out"
              />

              {/* Sclera (Eyeball) */}
              <ellipse
                cx={cx}
                cy="50"
                rx="34"
                ry={isBlinking ? 0.5 : 16}
                fill="url(#eyeSclera)"
                className="transition-all duration-150 ease-out"
              />

              {/* Crimson Vascular Sclera Veins */}
              {!isBlinking && (
                <g opacity="0.45" stroke="#7e0816" strokeWidth="0.75" fill="none">
                  <path d={`M ${cx - 30},50 Q ${cx - 20},48 ${cx - 12},50`} />
                  <path d={`M ${cx + 30},50 Q ${cx + 20},52 ${cx + 12},50`} />
                  <path d={`M ${cx - 24},44 Q ${cx - 16},47 ${cx - 8},49`} />
                </g>
              )}

              {/* Pupil & Iris tracking the visitor */}
              {!isBlinking && (
                <g
                  style={{
                    transform: `translate(${pupilPos.x}px, ${pupilPos.y}px)`,
                    transition: "transform 0.12s cubic-bezier(0.2, 0.8, 0.4, 1)",
                  }}
                >
                  {/* Iris */}
                  <circle cx={cx} cy="50" r="10" fill="url(#eyeIris)" />
                  {/* Dark Pupil */}
                  <circle cx={cx} cy="50" r="4.8" fill="#000000" />
                  {/* Glint of Light Reflection */}
                  <circle cx={cx - 3.2} cy="47" r="1.5" fill="rgba(255, 255, 255, 0.95)" />
                </g>
              )}

              {/* Upper Eyelid Shadow Crease */}
              <path
                d={`M ${cx - 36},50 Q ${cx},${isBlinking ? 50 : 33} ${cx + 36},50`}
                stroke="#150004"
                strokeWidth="2.5"
                fill="none"
              />
            </g>
          ))}
        </g>
      </svg>
    </motion.div>
  );
}
