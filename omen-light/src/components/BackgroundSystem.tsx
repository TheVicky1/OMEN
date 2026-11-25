import { motion, useScroll, useSpring, useTransform, useReducedMotion } from "framer-motion";

export default function BackgroundSystem() {
  const shouldReduceMotion = useReducedMotion();

  // Global page scroll progress (0 at top, 1 at bottom)
  const { scrollYProgress } = useScroll();

  // Ultra-smooth spring physics for fluid reverse/forward scrolling without snapping
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 26,
    restDelta: 0.0008,
  });

  // Effective progress (freeze at 0 if reduced motion is requested)
  const p = shouldReduceMotion ? scrollYProgress : smoothProgress;

  /* ─────────────────────────────────────────────────────────────
     1. Top-Left Peach Arc Transformations
     Hero: Anchor top-left quadrant (reference image)
     Features: Morphs into a wide horizontal wave/oval
     How It Works: Connects as upper guide curve
     Trust/FAQ: Recedes and calms
  ───────────────────────────────────────────────────────────── */
  const peachX = useTransform(p, [0, 0.28, 0.55, 0.85, 1], ["0%", "18%", "8%", "-4%", "-8%"]);
  const peachY = useTransform(p, [0, 0.28, 0.55, 0.85, 1], ["0%", "12%", "-4%", "-10%", "-15%"]);
  const peachScaleX = useTransform(p, [0, 0.28, 0.55, 0.85, 1], [1, 1.6, 1.85, 1.1, 0.9]);
  const peachScaleY = useTransform(p, [0, 0.28, 0.55, 0.85, 1], [1, 0.85, 0.7, 0.95, 0.85]);
  const peachOpacity = useTransform(p, [0, 0.28, 0.55, 0.85, 1], [0.92, 0.65, 0.5, 0.25, 0.12]);

  /* ─────────────────────────────────────────────────────────────
     2. Bottom-Left Vibrant Orange Arc Transformations
     Hero: Vibrant semicircular arc rising from bottom-left corner
     Features: Broadens downward into warm grounding glow
     How It Works: Reaches toward Step 1 (Create link) node
     Trust/FAQ: Softens into minimal outline/glow
  ───────────────────────────────────────────────────────────── */
  const orangeX = useTransform(p, [0, 0.28, 0.55, 0.85, 1], ["0%", "-4%", "6%", "2%", "0%"]);
  const orangeY = useTransform(p, [0, 0.28, 0.55, 0.85, 1], ["0%", "14%", "-8%", "-2%", "8%"]);
  const orangeScale = useTransform(p, [0, 0.28, 0.55, 0.85, 1], [1, 1.25, 0.95, 0.8, 0.6]);
  const orangeOpacity = useTransform(p, [0, 0.28, 0.55, 0.85, 1], [0.95, 0.6, 0.75, 0.35, 0.15]);

  /* ─────────────────────────────────────────────────────────────
     3. Bottom-Right Muted Blue-Gray Arc Transformations
     Hero: Anchor bottom-right corner (reference image)
     Features: Glides upward along the right side, balancing preview
     How It Works: Anchors right edge near Step 3 (Connect)
     Trust/FAQ: Fades gracefully into subtle slate whisper
  ───────────────────────────────────────────────────────────── */
  const blueX = useTransform(p, [0, 0.28, 0.55, 0.85, 1], ["0%", "-6%", "-10%", "-4%", "0%"]);
  const blueY = useTransform(p, [0, 0.28, 0.55, 0.85, 1], ["0%", "-26%", "-18%", "-10%", "5%"]);
  const blueScale = useTransform(p, [0, 0.28, 0.55, 0.85, 1], [1, 1.15, 0.92, 0.82, 0.7]);
  const blueOpacity = useTransform(p, [0, 0.28, 0.55, 0.85, 1], [0.82, 0.65, 0.5, 0.28, 0.12]);

  /* ─────────────────────────────────────────────────────────────
     4. Geometric Grid Intersection Markers & Connecting Paths
     Hero: Orange square marker at (x: ~5.5%, y: ~31%)
     Features: Tracks gently along guide line
     How It Works: Node accents highlight the 3-step journey
  ───────────────────────────────────────────────────────────── */
  const markerY = useTransform(p, [0, 0.3, 0.6, 1], ["31vh", "44vh", "58vh", "75vh"]);
  const markerOpacity = useTransform(p, [0, 0.25, 0.65, 0.9, 1], [1, 0.8, 0.6, 0.3, 0]);

  // Subtle background tone warmth evolution
  const bgHue = useTransform(
    p,
    [0, 0.32, 0.6, 0.85, 1],
    [
      "rgba(250, 248, 245, 1)", // Ivory
      "rgba(251, 246, 240, 1)", // Warm peach ambiance in features
      "rgba(249, 247, 242, 1)", // Warm sand in how it works
      "rgba(250, 248, 245, 1)", // Clean ivory in trust/faq
      "rgba(248, 246, 242, 1)", // Ivory-sand in final CTA
    ]
  );

  return (
    <motion.div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      style={{ backgroundColor: bgHue }}
      aria-hidden="true"
    >
      {/* ── Base Architectural Grid (Crisp 1px lines as in reference) ── */}
      <svg
        className="absolute inset-0 w-full h-full opacity-65"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Main 220px structural square grid */}
          <pattern
            id="arch-grid"
            width="220"
            height="220"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 220 0 L 0 0 0 220"
              fill="none"
              stroke="#0C111D"
              strokeWidth="1"
              strokeOpacity="0.042"
            />
          </pattern>

          {/* Sub-grid with fine subdivisions */}
          <pattern
            id="sub-grid"
            width="440"
            height="440"
            patternUnits="userSpaceOnUse"
          >
            <rect width="440" height="440" fill="url(#arch-grid)" />
            <path
              d="M 440 0 L 0 0 0 440"
              fill="none"
              stroke="#0C111D"
              strokeWidth="1.2"
              strokeOpacity="0.065"
            />
          </pattern>

          {/* 1. Peach gradient for top-left arc */}
          <radialGradient
            id="peachGradient"
            cx="25%"
            cy="25%"
            r="80%"
            fx="20%"
            fy="20%"
          >
            <stop offset="0%" stopColor="#FDEFE8" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#FADCD0" stopOpacity="0.85" />
            <stop offset="85%" stopColor="#F5CBC0" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#F0BCB0" stopOpacity="0.5" />
          </radialGradient>

          {/* 2. Vibrant orange gradient for bottom-left arc */}
          <radialGradient
            id="vibrantOrangeGradient"
            cx="30%"
            cy="40%"
            r="80%"
            fx="20%"
            fy="30%"
          >
            <stop offset="0%" stopColor="#FF8533" stopOpacity="1" />
            <stop offset="55%" stopColor="#F97316" stopOpacity="0.95" />
            <stop offset="85%" stopColor="#EA580C" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#DC4E00" stopOpacity="0.8" />
          </radialGradient>

          {/* 3. Muted blue-gray gradient for bottom-right arc */}
          <radialGradient
            id="mutedBlueGradient"
            cx="65%"
            cy="55%"
            r="75%"
            fx="70%"
            fy="60%"
          >
            <stop offset="0%" stopColor="#B3C5DC" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#C2D1E2" stopOpacity="0.8" />
            <stop offset="85%" stopColor="#D4DFED" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#E4ECF5" stopOpacity="0.4" />
          </radialGradient>
        </defs>

        {/* Global Grid Fill */}
        <rect width="100%" height="100%" fill="url(#sub-grid)" />

        {/* Reference Alignment Line: Vertical coordinate guide on left */}
        <line
          x1="5.6%"
          y1="0"
          x2="5.6%"
          y2="100%"
          stroke="#0C111D"
          strokeWidth="1"
          strokeOpacity="0.055"
        />

        {/* Reference Alignment Line: Horizontal cross coordinate */}
        <line
          x1="0"
          y1="31.2%"
          x2="100%"
          y2="31.2%"
          stroke="#0C111D"
          strokeWidth="1"
          strokeOpacity="0.055"
        />

        {/* Architectural Crosshair Junctions */}
        <g stroke="#0C111D" strokeWidth="1" strokeOpacity="0.12" fill="none">
          {/* Top-left area */}
          <path d="M 215 220 L 225 220 M 220 215 L 220 225" />
          {/* Center area */}
          <path d="M 655 440 L 665 440 M 660 435 L 660 445" />
          {/* Right area */}
          <path d="M 1095 220 L 1105 220 M 1100 215 L 1100 225" />
          <path d="M 875 660 L 885 660 M 880 655 L 880 665" />
        </g>
      </svg>

      {/* ── 1. Top-Left Cropped Peach Quadrant Arc ────────────────── */}
      <motion.div
        className="absolute top-0 left-0 origin-top-left"
        style={{
          x: peachX,
          y: peachY,
          scaleX: peachScaleX,
          scaleY: peachScaleY,
          opacity: peachOpacity,
          width: "clamp(340px, 32vw, 560px)",
          height: "clamp(340px, 32vw, 560px)",
        }}
      >
        <svg
          viewBox="0 0 500 500"
          className="w-full h-full overflow-visible"
          fill="none"
        >
          {/* Peach Filled Quadrant Arc */}
          <path
            d="M 0 0 L 460 0 A 460 460 0 0 1 0 460 Z"
            fill="url(#peachGradient)"
          />
          {/* Fine concentric outer arc stroke */}
          <path
            d="M 500 0 A 500 500 0 0 1 0 500"
            stroke="#EA580C"
            strokeWidth="1"
            strokeOpacity="0.12"
            fill="none"
          />
        </svg>
      </motion.div>

      {/* ── 2. Reference Orange Square Marker at Intersection ───── */}
      <motion.div
        className="absolute z-10"
        style={{
          left: "5.6%",
          top: markerY,
          opacity: markerOpacity,
          transform: "translate(-50%, -50%)",
        }}
      >
        <motion.div
          animate={shouldReduceMotion ? {} : { scale: [1, 1.15, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="w-2.5 h-2.5 bg-coral rounded-[1.5px] shadow-sm shadow-coral/30"
        />
      </motion.div>

      {/* ── 3. Bottom-Left Vibrant Orange Arc ───────────────────── */}
      <motion.div
        className="absolute bottom-0 left-0 origin-bottom-left"
        style={{
          x: orangeX,
          y: orangeY,
          scale: orangeScale,
          opacity: orangeOpacity,
          width: "clamp(260px, 24vw, 440px)",
          height: "clamp(260px, 24vw, 440px)",
        }}
      >
        <svg
          viewBox="0 0 400 400"
          className="w-full h-full overflow-visible"
          fill="none"
        >
          {/* Vibrant Orange Rising Arc */}
          <path
            d="M 0 400 L 0 80 A 320 320 0 0 1 320 400 Z"
            fill="url(#vibrantOrangeGradient)"
          />
          {/* Outer subtle stroke ring */}
          <path
            d="M 0 40 A 360 360 0 0 1 360 400"
            stroke="#EA580C"
            strokeWidth="1.5"
            strokeOpacity="0.22"
            fill="none"
          />
        </svg>
      </motion.div>

      {/* ── 4. Bottom-Right Muted Blue-Gray Arc ─────────────────── */}
      <motion.div
        className="absolute bottom-0 right-0 origin-bottom-right"
        style={{
          x: blueX,
          y: blueY,
          scale: blueScale,
          opacity: blueOpacity,
          width: "clamp(300px, 26vw, 480px)",
          height: "clamp(300px, 26vw, 480px)",
        }}
      >
        <svg
          viewBox="0 0 400 400"
          className="w-full h-full overflow-visible"
          fill="none"
        >
          {/* Muted Blue-Gray Segment */}
          <path
            d="M 400 400 L 400 80 A 320 320 0 0 0 80 400 Z"
            fill="url(#mutedBlueGradient)"
          />
          {/* Outer slate boundary line */}
          <path
            d="M 400 40 A 360 360 0 0 0 40 400"
            stroke="#3B82F6"
            strokeWidth="1"
            strokeOpacity="0.14"
            fill="none"
          />
        </svg>
      </motion.div>

      {/* ── Soft Depth Lighting (Warm center diffusion) ────────── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 35%, rgba(255, 255, 255, 0.45) 0%, rgba(250, 248, 245, 0) 75%)",
        }}
      />
    </motion.div>
  );
}
