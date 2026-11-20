export function Logo({ height = 22 }: { size?: number; height?: number }) {
  return (
    <span className="inline-flex items-center select-none" aria-label="OMEN">
      <svg
        height={height}
        viewBox="0 0 144 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible filter drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]"
      >
        <defs>
          <linearGradient id="logo-metal" x1="0" y1="0" x2="0" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#ece6da" />
            <stop offset="80%" stopColor="#c2b9a7" />
            <stop offset="100%" stopColor="#7a7160" />
          </linearGradient>
        </defs>

        {/* 'O' - Perfectly aligned to Cap Height 7.5 and Baseline 30.5 */}
        <path
          d="
            M 17,7.5
            C 24.8,7.5 31,12.7 31,19
            C 31,25.3 24.8,30.5 17,30.5
            C 9.2,30.5 3,25.3 3,19
            C 3,12.7 9.2,7.5 17,7.5 Z
            M 17,11
            C 11.4,11 6.8,14.6 6.8,19
            C 6.8,23.4 11.4,27 17,27
            C 22.6,27 27.2,23.4 27.2,19
            C 27.2,14.6 22.6,11 17,11 Z
          "
          fill="url(#logo-metal)"
        />

        {/* 'M' - Perfectly aligned to Cap Height 7.5 and Baseline 30.5 (Clean Crescent) */}
        <path
          d="
            M 39,7.5
            L 39,30.5
            L 42.5,30.5
            L 42.5,15.5
            C 44.5,20.5 49,24.5 55,24.5
            C 61,24.5 65.5,20.5 67.5,15.5
            L 67.5,30.5
            L 71,30.5
            L 71,7.5
            L 67.5,7.5
            C 65.5,13.5 61.5,18 55,18
            C 48.5,18 44.5,13.5 42.5,7.5
            Z
          "
          fill="url(#logo-metal)"
        />

        {/* 'E' - Cap Height 7.5, Baseline 30.5 */}
        <path
          d="M 79,7.5 L 97,7.5 L 97,10.8 L 82.5,10.8 L 82.5,17.2 L 94.5,17.2 L 94.5,20.4 L 82.5,20.4 L 82.5,27.2 L 97.5,27.2 L 97.5,30.5 L 79,30.5 Z"
          fill="url(#logo-metal)"
        />

        {/* 'N' - Cap Height 7.5, Baseline 30.5 */}
        <path
          d="M 105,7.5 L 108.5,7.5 L 122.5,26.5 L 122.5,7.5 L 125.5,7.5 L 125.5,30.5 L 122,30.5 L 108,11.5 L 108,30.5 L 105,30.5 Z"
          fill="url(#logo-metal)"
        />
      </svg>
    </span>
  );
}
