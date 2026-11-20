interface CobwebProps {
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "header";
  className?: string;
  opacity?: number;
}

/**
 * Realistic, dirty, multi-layered spiderwebs:
 * Designed with natural thread sag, broken strands, and dust-caked nodes
 * to look authentically haunted rather than clean and geometric.
 */
export function RealisticCobwebs({
  position = "top-left",
  className = "",
  opacity = 0.55,
}: CobwebProps) {
  const isRight = position === "top-right" || position === "bottom-right";
  const isBottom = position === "bottom-left" || position === "bottom-right";

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute z-[15] overflow-visible select-none ${
        isRight ? "right-0" : "left-0"
      } ${isBottom ? "bottom-0" : "top-0"} ${className}`}
      style={{
        opacity,
        transform: `${isRight ? "scaleX(-1)" : ""} ${isBottom ? "scaleY(-1)" : ""}`.trim(),
      }}
    >
      <svg
        viewBox="0 0 320 320"
        className="h-44 w-44 sm:h-64 sm:w-64 md:h-80 md:w-80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Grimy, dust-colored thread stroke */}
          <linearGradient id="webThread" x1="0" y1="0" x2="320" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e2ded4" stopOpacity="0.75" />
            <stop offset="45%" stopColor="#9a9486" stopOpacity="0.5" />
            <stop offset="85%" stopColor="#4a463c" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#1a1814" stopOpacity="0.05" />
          </linearGradient>

          {/* Torn thread opacity mask */}
          <filter id="dustRoughness" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>

        <g filter="url(#dustRoughness)" stroke="url(#webThread)">
          {/* Primary Anchor Ribs (radiating from corner with natural slight curvature) */}
          <path d="M0 0 Q 35 70 80 180 Q 110 240 135 320" strokeWidth="1.6" strokeDasharray="180 3 90 2" />
          <path d="M0 0 Q 80 50 190 120 Q 255 160 320 185" strokeWidth="1.6" strokeDasharray="150 4 120 2" />
          <path d="M0 0 Q 60 60 145 145 Q 215 215 295 295" strokeWidth="1.8" />
          <path d="M0 0 Q 20 85 45 195 Q 60 260 70 320" strokeWidth="1.3" />
          <path d="M0 0 Q 85 20 195 45 Q 260 60 320 70" strokeWidth="1.3" />
          <path d="M0 0 Q 50 95 105 210 Q 130 270 150 320" strokeWidth="1.1" strokeOpacity="0.6" />
          <path d="M0 0 Q 95 50 210 105 Q 270 130 320 150" strokeWidth="1.1" strokeOpacity="0.6" />

          {/* Deep Sagging Concentric Swags (Inner Layer - Dense & Dusty) */}
          <path d="M12 40 Q 22 28 40 12" strokeWidth="1.1" />
          <path d="M22 68 Q 42 50 68 22" strokeWidth="1.1" />
          <path d="M35 102 Q 68 76 102 35" strokeWidth="1.2" />
          <path d="M52 145 Q 98 110 145 52" strokeWidth="1.2" />

          {/* Mid Layer Swags (With irregular sag and broken frayed gaps) */}
          <path d="M72 195 Q 118 168 152 152 Q 185 135 195 72" strokeWidth="1.3" />
          <path d="M96 248 Q 155 218 205 198 Q 235 178 248 96" strokeWidth="1.4" strokeDasharray="120 8 90" />
          <path d="M124 295 Q 192 268 252 242 Q 285 218 295 124" strokeWidth="1.3" strokeDasharray="80 12 110" />

          {/* Outer Ragged Hanging Strands (Broken & Drifting) */}
          <path d="M142 315 Q 175 285 215 272" strokeWidth="0.9" strokeDasharray="35 5 15" />
          <path d="M272 215 Q 285 175 315 142" strokeWidth="0.9" strokeDasharray="40 6 20" />
          <path d="M80 180 Q 95 210 88 245" strokeWidth="0.8" strokeOpacity="0.5" />
          <path d="M180 80 Q 210 95 245 88" strokeWidth="0.8" strokeOpacity="0.5" />

          {/* Hanging Droop Fibers (Torn threads that dangle into empty space) */}
          <path d="M102 35 C 108 55 98 75 104 95" strokeWidth="0.8" strokeOpacity="0.4" />
          <path d="M35 102 C 55 108 75 98 95 104" strokeWidth="0.8" strokeOpacity="0.4" />
          <path d="M205 198 C 215 225 208 245 220 270" strokeWidth="0.9" strokeOpacity="0.5" />
        </g>

        {/* Realistic Trapped Dust Specks & Motes */}
        <g fill="#d8d2c4" opacity="0.6">
          <circle cx="52" cy="145" r="1.5" />
          <circle cx="98" cy="110" r="1.8" />
          <circle cx="145" cy="52" r="1.2" />
          <circle cx="152" cy="152" r="2.2" />
          <circle cx="205" cy="198" r="1.6" />
          <circle cx="72" cy="195" r="1.4" />
          <circle cx="248" cy="96" r="1.5" />
          <circle cx="118" cy="168" r="1.3" />
        </g>
      </svg>
    </div>
  );
}
