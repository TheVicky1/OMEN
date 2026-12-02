export function Logo({
  height = 22,
  className = "",
}: {
  size?: number;
  height?: number;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`} aria-label="OMEN">
      <img
        src="/favicon.png"
        alt=""
        aria-hidden="true"
        style={{ height: Math.round(height * 1.15), width: Math.round(height * 1.15) }}
        className="rounded-full object-contain shrink-0"
      />
      <svg
        height={height}
        viewBox="0 0 144 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible transition-opacity duration-200 hover:opacity-85"
      >
        <defs>
          <linearGradient id="omen-logo-light" x1="0" y1="0" x2="0" y2="100%">
            <stop offset="0%" stopColor="#2A3547" />
            <stop offset="45%" stopColor="#151D2A" />
            <stop offset="85%" stopColor="#0C111D" />
            <stop offset="100%" stopColor="#05080E" />
          </linearGradient>
        </defs>

        {/* 'O' */}
        <path
          d="M 17,7 C 25.5,7 31.5,13 31.5,19.5 C 31.5,26 25.5,32 17,32 C 8.5,32 2.5,26 2.5,19.5 C 2.5,13 8.5,7 17,7 Z M 17,10.5 C 11.5,10.5 6.5,14.5 6.5,19.5 C 6.5,24.5 11.5,28.5 17,28.5 C 22.5,28.5 27.5,24.5 27.5,19.5 C 27.5,14.5 22.5,10.5 17,10.5 Z"
          fill="url(#omen-logo-light)"
        />

        {/* 'M' (Aligned in height and baseline with 'E') */}
        <path
          d="M 39,7.5 L 39,30.5 L 42.5,30.5 L 42.5,16 C 44.5,21.5 49,25.5 55,25.5 C 61,25.5 65.5,21.5 67.5,16 L 67.5,30.5 L 71,30.5 L 71,7.5 L 67.5,7.5 C 65.5,13.5 61.5,18.5 55,18.5 C 48.5,18.5 44.5,13.5 42.5,7.5 Z"
          fill="url(#omen-logo-light)"
        />

        {/* 'E' */}
        <path
          d="M 79,7.5 L 97,7.5 L 97,10.8 L 82.5,10.8 L 82.5,17.2 L 94.5,17.2 L 94.5,20.4 L 82.5,20.4 L 82.5,27.2 L 97.5,27.2 L 97.5,30.5 L 79,30.5 Z"
          fill="url(#omen-logo-light)"
        />

        {/* 'N' */}
        <path
          d="M 105,7.5 L 108.5,7.5 L 122.5,26.5 L 122.5,7.5 L 125.5,7.5 L 125.5,30.5 L 122,30.5 L 108,11.5 L 108,30.5 L 105,30.5 Z"
          fill="url(#omen-logo-light)"
        />
      </svg>
    </span>
  );
}
