export function OmenTypography({ className = "" }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      {/* Subtle Atmospheric Dark Halo */}
      <div
        aria-hidden
        className="pointer-events-none absolute h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(211,18,47,0.18)_0%,transparent_70%)] blur-2xl animate-pulse"
      />

      <svg
        viewBox="0 0 540 120"
        className="h-auto w-full max-w-[620px] overflow-visible"
        style={{
          filter: "drop-shadow(0 4px 24px rgba(0, 0, 0, 0.95))",
        }}
        aria-label="OMEN"
      >
        <defs>
          {/* Metallic Bone Gradient matching the reference wordmark */}
          <linearGradient id="bone-metal" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#f4efe6" />
            <stop offset="70%" stopColor="#d2c9b8" />
            <stop offset="90%" stopColor="#9e9481" />
            <stop offset="100%" stopColor="#635c4d" />
          </linearGradient>
        </defs>

        {/* ── LETTER 'O' ── */}
        <path
          d="
            M 68,24
            C 95,24 118,44 118,70
            C 118,96 95,116 68,116
            C 41,116 18,96 18,70
            C 18,44 41,24 68,24 Z
            M 68,36
            C 48,36 32,51 32,70
            C 32,89 48,104 68,104
            C 88,104 104,89 104,70
            C 104,51 88,36 68,36 Z
          "
          fill="url(#bone-metal)"
        />

        {/* ── LETTER 'M' (Clean Crescent Arch - Red vertical line removed) ── */}
        <path
          d="
            M 148,24
            L 148,96
            L 161,96
            L 161,48
            C 167,66 181,80 200,80
            C 219,80 233,66 239,48
            L 239,96
            L 252,96
            L 252,24
            L 238,24
            C 232,46 220,62 200,62
            C 180,62 168,46 162,24
            Z
          "
          fill="url(#bone-metal)"
        />

        {/* ── LETTER 'E' ── */}
        <path
          d="
            M 284,26
            L 344,26
            L 344,38
            L 297,38
            L 297,63
            L 336,63
            L 336,74
            L 297,74
            L 297,104
            L 346,104
            L 346,116
            L 284,116
            Z
          "
          fill="url(#bone-metal)"
        />

        {/* ── LETTER 'N' ── */}
        <path
          d="
            M 382,26
            L 394,26
            L 438,94
            L 438,26
            L 448,26
            L 448,116
            L 436,116
            L 392,48
            L 392,116
            L 382,116
            Z
          "
          fill="url(#bone-metal)"
        />
      </svg>
    </div>
  );
}
