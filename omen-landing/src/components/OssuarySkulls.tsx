/**
 * Realistic Ossuary Skull Niche:
 * Gothic stone catacomb niche embedded with aged human skulls,
 * cracked cranial sutures, and wax-dripped black tallow candles.
 */
export function OssuaryNiche({
  className = "",
  skullsCount = 3,
}: {
  className?: string;
  skullsCount?: number;
}) {
  return (
    <div
      aria-hidden
      className={`relative overflow-hidden rounded-t-full border border-bone-mute/15 bg-gradient-to-b from-[#080709] via-[#050406] to-[#020203] p-3 shadow-[inset_0_12px_24px_rgba(0,0,0,0.95)] ${className}`}
    >
      {/* Stone Arch Shadow & Masonry Mortar Texture */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,transparent_35%,rgba(0,0,0,0.85)_100%)]" />

      {/* Skulls Stacked Inside Niche */}
      <div className="relative z-10 flex items-end justify-center gap-1.5 pt-4">
        {Array.from({ length: skullsCount }).map((_, idx) => (
          <div
            key={idx}
            className="group relative flex flex-col items-center"
            style={{
              transform: `translateY(${idx === 1 ? "-4px" : "2px"}) rotate(${
                idx === 0 ? "-6deg" : idx === 2 ? "6deg" : "0deg"
              })`,
            }}
          >
            {/* Wax Taper Candle mounted on skull */}
            {idx === 1 && (
              <div className="relative mb-0.5 flex flex-col items-center">
                {/* Flickering Flame */}
                <div className="h-2 w-1.5 animate-pulse rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                {/* Black Candle Taper with Wax Drippings */}
                <div className="h-5 w-1.5 rounded-t bg-[#16141a]">
                  <div className="h-2 w-2 -translate-x-0.5 rounded-full bg-[#201c25]/80" />
                </div>
              </div>
            )}

            {/* Anatomical Bone Skull SVG */}
            <svg
              viewBox="0 0 100 110"
              className="h-14 w-12 drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] sm:h-16 sm:w-14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <radialGradient id={`skullBone-${idx}`} cx="40%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#ded7c6" />
                  <stop offset="45%" stopColor="#b4a993" />
                  <stop offset="75%" stopColor="#685f4e" />
                  <stop offset="100%" stopColor="#252119" />
                </radialGradient>
              </defs>

              {/* Cranium Dome */}
              <path
                d="M50 12 C 24 12, 12 32, 12 55 C 12 70, 20 80, 28 85 L 32 98 L 68 98 L 72 85 C 80 80, 88 70, 88 55 C 88 32, 76 12, 50 12 Z"
                fill={`url(#skullBone-${idx})`}
                stroke="#181510"
                strokeWidth="1.5"
              />

              {/* Cranial Sutures (Fractured cracks across forehead) */}
              <path
                d="M50 12 Q 48 24 52 32 Q 47 40 50 48"
                stroke="#3a3328"
                strokeWidth="0.8"
                strokeDasharray="2 1"
              />
              <path d="M52 32 Q 62 30 72 34" stroke="#3a3328" strokeWidth="0.75" />

              {/* Deep Volumetric Eye Sockets */}
              <path
                d="M26 48 C 26 42, 38 42, 42 48 C 45 54, 40 64, 33 64 C 26 64, 24 54, 26 48 Z"
                fill="#0a0806"
              />
              <path
                d="M58 48 C 62 42, 74 42, 74 48 C 76 54, 74 64, 67 64 C 60 64, 55 54, 58 48 Z"
                fill="#0a0806"
              />
              {/* Dying red ember glint in eye sockets */}
              <circle cx="34" cy="53" r="1.2" fill="#ff3050" opacity="0.85" className="animate-ping" />
              <circle cx="66" cy="53" r="1.2" fill="#ff3050" opacity="0.85" className="animate-ping" />

              {/* Nasal Cavity (Inverted Heart) */}
              <path d="M47 62 L 53 62 L 54 73 L 50 76 L 46 73 Z" fill="#080605" />

              {/* Zygomatic Arch & Maxilla */}
              <path d="M22 68 Q 28 72 32 82" stroke="#252119" strokeWidth="1.4" />
              <path d="M78 68 Q 72 72 68 82" stroke="#252119" strokeWidth="1.4" />

              {/* Upper Teeth Row */}
              <g fill="#e5dfd2" stroke="#241e17" strokeWidth="0.6">
                <rect x="35" y="87" width="5.5" height="7.5" rx="1" />
                <rect x="42" y="87" width="5.5" height="8.5" rx="1" />
                <rect x="49" y="87" width="5.5" height="8.5" rx="1" />
                <rect x="56" y="87" width="5.5" height="7.5" rx="1" />
              </g>

              {/* Dried blood stains on temple */}
              <path
                d="M24 35 Q 26 44 25 52"
                stroke="#680812"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.75"
              />
            </svg>
          </div>
        ))}
      </div>

      {/* Weathered Stone Sill */}
      <div className="relative z-10 -mx-3 -mb-3 mt-1 h-3 border-t border-bone-mute/25 bg-[#141217]" />
    </div>
  );
}

/**
 * Horned Occult Ram/Goat Skull Altar:
 * Mounted above ritual archways or terminal shrines with sprawling curled horns.
 */
export function HornedAltarSkull({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`relative flex flex-col items-center ${className}`}>
      <svg
        viewBox="0 0 240 180"
        className="h-28 w-44 drop-shadow-[0_10px_30px_rgba(0,0,0,0.95)] sm:h-36 sm:w-56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="hornedSkullGrad" cx="50%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#e3dccd" />
            <stop offset="50%" stopColor="#a3967f" />
            <stop offset="85%" stopColor="#4f4637" />
            <stop offset="100%" stopColor="#1c1811" />
          </radialGradient>
          <linearGradient id="hornGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2e271d" />
            <stop offset="50%" stopColor="#574b39" />
            <stop offset="85%" stopColor="#2e271d" />
            <stop offset="100%" stopColor="#120f0a" />
          </linearGradient>
        </defs>

        {/* Massive Curled Ram Horns (Left & Right) */}
        <path
          d="M100 65 C 60 15, -15 25, 10 95 C 25 140, 75 145, 92 105 C 80 120, 40 115, 30 85 C 20 45, 70 35, 95 65 Z"
          fill="url(#hornGrad)"
          stroke="#120e0a"
          strokeWidth="1.5"
        />
        <path
          d="M140 65 C 180 15, 255 25, 230 95 C 215 140, 165 145, 148 105 C 160 120, 200 115, 210 85 C 220 45, 170 35, 145 65 Z"
          fill="url(#hornGrad)"
          stroke="#120e0a"
          strokeWidth="1.5"
        />

        {/* Horn Ridges */}
        <g stroke="#1a150e" strokeWidth="1.2" opacity="0.6">
          <path d="M40 50 Q 55 60 48 75" />
          <path d="M30 75 Q 45 85 38 100" />
          <path d="M200 50 Q 185 60 192 75" />
          <path d="M210 75 Q 195 85 202 100" />
        </g>

        {/* Elongated Animal Cranium */}
        <path
          d="M120 45 C 95 45, 90 70, 95 105 L 105 155 L 135 155 L 145 105 C 150 70, 145 45, 120 45 Z"
          fill="url(#hornedSkullGrad)"
          stroke="#19140e"
          strokeWidth="2"
        />

        {/* Triangular Inverted Orbit Cavities */}
        <polygon points="98,82 110,88 104,102" fill="#090705" />
        <polygon points="142,82 130,88 136,102" fill="#090705" />

        {/* Nasal Fissure & Carved Occult Pentagram Sigil */}
        <path d="M120 108 L 120 142" stroke="#0a0805" strokeWidth="2.5" />
        {/* Carved occult mark on forehead */}
        <path
          d="M120 58 L 115 72 L 127 63 L 113 63 L 125 72 Z"
          stroke="#ff3050"
          strokeWidth="1.2"
          fill="none"
          opacity="0.8"
        />
      </svg>
    </div>
  );
}
