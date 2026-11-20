import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { useEffect, useId, useState } from "react";

interface OmenTypographyProps {
  className?: string;
  scrollInteractive?: boolean;
}

export function OmenTypography({
  className = "",
  scrollInteractive = true,
}: OmenTypographyProps) {
  const gradId = useId();
  const [glitchPhase, setGlitchPhase] = useState<number>(0);

  // Scary intermittent glitch seizures (every 4-7s, unpredictable horror signal corruption)
  useEffect(() => {
    let timer: number;
    const triggerGlitch = () => {
      // Rapid horror stutter
      setGlitchPhase(1);
      setTimeout(() => setGlitchPhase(2), 60);
      setTimeout(() => setGlitchPhase(3), 130);
      setTimeout(() => setGlitchPhase(0), 220);

      const nextInterval = 4500 + Math.random() * 4000;
      timer = window.setTimeout(triggerGlitch, nextInterval);
    };

    // Initial sinister arrival shudder at 1.4s after load
    const initialDelay = window.setTimeout(triggerGlitch, 1400);

    return () => {
      clearTimeout(initialDelay);
      clearTimeout(timer);
    };
  }, []);

  // Scroll linkage for split and burst effect as user moves further down
  const { scrollY } = useScroll();

  // Weighted visceral physics spring
  const springConfig = { stiffness: 120, damping: 20, mass: 0.9 };

  const rawXO = useTransform(scrollY, [0, 180, 520], [0, -36, -80]);
  const rawXM = useTransform(scrollY, [0, 180, 520], [0, -16, -34]);
  const rawXE = useTransform(scrollY, [0, 180, 520], [0, 16, 34]);
  const rawXN = useTransform(scrollY, [0, 180, 520], [0, 36, 80]);

  const rawRotO = useTransform(scrollY, [0, 220, 520], [0, -2.2, -5]);
  const rawRotM = useTransform(scrollY, [0, 220, 520], [0, -1, -2.2]);
  const rawRotE = useTransform(scrollY, [0, 220, 520], [0, 1, 2.2]);
  const rawRotN = useTransform(scrollY, [0, 220, 520], [0, 2.2, 5]);

  // Horror rift and spectral chromatic separation expanding on scroll
  const rawRiftOpacity = useTransform(scrollY, [0, 90, 280, 560], [0, 0.85, 1, 0.2]);
  const rawRiftScale = useTransform(scrollY, [0, 280, 560], [0.5, 1.6, 2.5]);

  const xO = useSpring(rawXO, springConfig);
  const xM = useSpring(rawXM, springConfig);
  const xE = useSpring(rawXE, springConfig);
  const xN = useSpring(rawXN, springConfig);
  const rotO = useSpring(rawRotO, springConfig);
  const rotM = useSpring(rawRotM, springConfig);
  const rotE = useSpring(rawRotE, springConfig);
  const rotN = useSpring(rawRotN, springConfig);

  const riftOpacity = useSpring(rawRiftOpacity, springConfig);
  const riftScale = useSpring(rawRiftScale, springConfig);

  const activeXO = scrollInteractive ? xO : 0;
  const activeXM = scrollInteractive ? xM : 0;
  const activeXE = scrollInteractive ? xE : 0;
  const activeXN = scrollInteractive ? xN : 0;
  const activeRotO = scrollInteractive ? rotO : 0;
  const activeRotM = scrollInteractive ? rotM : 0;
  const activeRotE = scrollInteractive ? rotE : 0;
  const activeRotN = scrollInteractive ? rotN : 0;

  // Glitch offsets during intermittent seizures
  const glitchOffsetX = glitchPhase === 1 ? -3 : glitchPhase === 2 ? 4 : glitchPhase === 3 ? -1 : 0;
  const glitchOffsetY = glitchPhase === 1 ? 1 : glitchPhase === 2 ? -2 : 0;
  const glitchSkew = glitchPhase === 1 ? -1.5 : glitchPhase === 2 ? 2 : 0;

  // Path definitions: Cap Height = 26, Baseline = 116 (Height = 90, Center Y = 71) across ALL letters
  // Perfect bounding box: X spans 18 to 448 (Width = 430, Center X = 233)
  // Inside ViewBox 0 0 466 142 -> Left & Right padding = exactly 18px. Top & Bottom padding = exactly 26px.
  const pathO = `
    M 68,26
    C 95.6,26 118,46.1 118,71
    C 118,95.9 95.6,116 68,116
    C 40.4,116 18,95.9 18,71
    C 18,46.1 40.4,26 68,26 Z
    M 68,39
    C 47.6,39 31,53.3 31,71
    C 31,88.7 47.6,103 68,103
    C 88.4,103 105,88.7 105,71
    C 105,53.3 88.4,39 68,39 Z
  `;

  const pathM = `
    M 148,26
    L 148,116
    L 161,116
    L 161,56
    C 168,76 182,94 200,94
    C 218,94 232,76 239,56
    L 239,116
    L 252,116
    L 252,26
    L 238,26
    C 232,50 219,68 200,68
    C 181,68 168,50 162,26
    Z
  `;

  const pathE = `
    M 284,26
    L 346,26
    L 346,38
    L 297,38
    L 297,64
    L 336,64
    L 336,76
    L 297,76
    L 297,104
    L 346,104
    L 346,116
    L 284,116
    Z
  `;

  const pathN = `
    M 382,26
    L 395,26
    L 435,94
    L 435,26
    L 448,26
    L 448,116
    L 435,116
    L 395,48
    L 395,116
    L 382,116
    Z
  `;

  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      {/* Central Blood/Void Rift that bursts open when scrolling further into the abyss */}
      {scrollInteractive && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute h-36 w-32 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,18,47,0.55)_0%,rgba(160,0,24,0.3)_45%,transparent_75%)] blur-2xl"
          style={{
            opacity: riftOpacity,
            scale: riftScale,
          }}
        />
      )}

      {/* Atmospheric Cold Sinister Breathing Halo */}
      <motion.div
        aria-hidden
        animate={{
          scale: [1, 1.08, 0.98, 1],
          opacity: [0.18, 0.32, 0.15, 0.18],
        }}
        transition={{
          duration: 6.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute h-44 w-52 rounded-full bg-[radial-gradient(circle,rgba(211,18,47,0.32)_0%,transparent_70%)] blur-2xl"
      />

      {/* Main Container with Scary Arrival Animation on load & intermittent glitch twitches */}
      <motion.div
        initial={{
          opacity: 0,
          scale: 0.92,
          filter: "blur(14px) brightness(0.3)",
        }}
        animate={{
          opacity: glitchPhase > 0 ? (glitchPhase === 2 ? 0.65 : 0.95) : 1,
          scale: glitchPhase === 2 ? 1.02 : 1,
          filter:
            glitchPhase > 0
              ? "blur(1px) brightness(1.5) contrast(1.2)"
              : "blur(0px) brightness(1) contrast(1)",
          x: glitchOffsetX,
          y: glitchOffsetY,
          skewX: glitchSkew,
        }}
        transition={{
          opacity: { duration: 1.6, ease: [0.16, 1, 0.3, 1] },
          filter: { duration: 1.8, ease: [0.16, 1, 0.3, 1] },
          scale: { duration: 1.6, ease: [0.16, 1, 0.3, 1] },
        }}
        className="w-full flex items-center justify-center"
      >
        <svg
          viewBox="0 0 466 142"
          className="h-auto w-full max-w-[560px] overflow-visible"
          style={{
            filter: "drop-shadow(0 4px 26px rgba(0, 0, 0, 0.98)) drop-shadow(0 0 18px rgba(211, 18, 47, 0.15))",
          }}
          aria-label="OMEN"
        >
          <defs>
            {/* Metallic Bone Gradient */}
            <linearGradient id={`bone-metal-${gradId}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="30%" stopColor="#f4efe6" />
              <stop offset="65%" stopColor="#d2c9b8" />
              <stop offset="85%" stopColor="#9e9481" />
              <stop offset="100%" stopColor="#635c4d" />
            </linearGradient>

            {/* Sinister Blood Chromatic Rift Underlay Gradient */}
            <linearGradient id={`blood-chroma-${gradId}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ff122f" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#8b0000" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#ff122f" stopOpacity="0.85" />
            </linearGradient>

            {/* Cyan/Violet Aberration Ghost Gradient */}
            <linearGradient id={`cyan-chroma-${gradId}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#9d00ff" stopOpacity="0.4" />
            </linearGradient>
          </defs>

          {/* ── SPECTRAL CHROMATIC SPLIT UNDERLAYER (Tears outward on scroll or glitch) ── */}
          {(scrollInteractive || glitchPhase > 0) && (
            <motion.g
              aria-hidden
              style={{
                opacity: glitchPhase > 0 ? 0.8 : riftOpacity,
              }}
            >
              {/* Sinister Red displacement ghost */}
              <motion.g style={{ x: activeXO, rotate: activeRotO, transformOrigin: "68px 71px" }}>
                <motion.path
                  d={pathO}
                  fill={`url(#blood-chroma-${gradId})`}
                  transform={`translate(${glitchPhase > 0 ? -4 : -3.5}, 0)`}
                  opacity={0.65}
                />
              </motion.g>
              <motion.g style={{ x: activeXM, rotate: activeRotM, transformOrigin: "200px 71px" }}>
                <motion.path
                  d={pathM}
                  fill={`url(#blood-chroma-${gradId})`}
                  transform={`translate(${glitchPhase > 0 ? -3 : -2.5}, 0)`}
                  opacity={0.65}
                />
              </motion.g>
              <motion.g style={{ x: activeXE, rotate: activeRotE, transformOrigin: "315px 71px" }}>
                <motion.path
                  d={pathE}
                  fill={`url(#blood-chroma-${gradId})`}
                  transform={`translate(${glitchPhase > 0 ? 3 : 2.5}, 0)`}
                  opacity={0.65}
                />
              </motion.g>
              <motion.g style={{ x: activeXN, rotate: activeRotN, transformOrigin: "415px 71px" }}>
                <motion.path
                  d={pathN}
                  fill={`url(#blood-chroma-${gradId})`}
                  transform={`translate(${glitchPhase > 0 ? 4 : 3.5}, 0)`}
                  opacity={0.65}
                />
              </motion.g>

              {/* Cyan/Violet Aberration Ghost during glitches */}
              {glitchPhase > 0 && (
                <g opacity={0.55} transform="translate(3, -1)">
                  <path d={pathO} fill={`url(#cyan-chroma-${gradId})`} />
                  <path d={pathM} fill={`url(#cyan-chroma-${gradId})`} />
                  <path d={pathE} fill={`url(#cyan-chroma-${gradId})`} />
                  <path d={pathN} fill={`url(#cyan-chroma-${gradId})`} />
                </g>
              )}
            </motion.g>
          )}

          {/* ── PRIMARY METALLIC BONE GLYPHS ── */}
          {/* Letter 'O' */}
          <motion.path
            d={pathO}
            fill={`url(#bone-metal-${gradId})`}
            style={{
              x: activeXO,
              rotate: activeRotO,
              transformOrigin: "68px 71px",
            }}
          />

          {/* Letter 'M' (Clean Harmonized Crescent Bridge) */}
          <motion.path
            d={pathM}
            fill={`url(#bone-metal-${gradId})`}
            style={{
              x: activeXM,
              rotate: activeRotM,
              transformOrigin: "200px 71px",
            }}
          />

          {/* Letter 'E' */}
          <motion.path
            d={pathE}
            fill={`url(#bone-metal-${gradId})`}
            style={{
              x: activeXE,
              rotate: activeRotE,
              transformOrigin: "315px 71px",
            }}
          />

          {/* Letter 'N' */}
          <motion.path
            d={pathN}
            fill={`url(#bone-metal-${gradId})`}
            style={{
              x: activeXN,
              rotate: activeRotN,
              transformOrigin: "415px 71px",
            }}
          />
        </svg>
      </motion.div>
    </div>
  );
}
