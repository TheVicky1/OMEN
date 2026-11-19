import { useId } from "react";

/**
 * Procedural uncanny face (SVG, no image assets): elongated pale skull,
 * hollow sockets, gaping mouth, with an animated displacement warp.
 * Purely illustrative / original artwork.
 */
export function Face({ className = "", warp = true }: { className?: string; warp?: boolean }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 200 260" className={className} aria-hidden preserveAspectRatio="xMidYMid meet">
      <defs>
        <filter id={`warp${uid}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.018 0.05" numOctaves="2" seed="3" result="n">
            <animate attributeName="seed" values="1;5;2;8;3;6" dur="0.75s" repeatCount="indefinite" calcMode="discrete" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale={warp ? 11 : 0} />
        </filter>
        <radialGradient id={`skin${uid}`} cx="50%" cy="38%" r="68%">
          <stop offset="0" stopColor="#f1eee3" />
          <stop offset="0.55" stopColor="#a8a69b" />
          <stop offset="1" stopColor="#1d1d1f" />
        </radialGradient>
        <radialGradient id={`socket${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#000" />
          <stop offset="0.8" stopColor="#050505" />
          <stop offset="1" stopColor="#1a0a0c" />
        </radialGradient>
      </defs>
      <g filter={`url(#warp${uid})`}>
        <path d="M100 6C152 6 174 62 170 122C166 184 140 252 100 254C60 252 34 184 30 122C26 62 48 6 100 6Z" fill={`url(#skin${uid})`} />
        {/* cheek hollows */}
        <ellipse cx="58" cy="170" rx="16" ry="30" fill="#000" opacity="0.28" />
        <ellipse cx="142" cy="170" rx="16" ry="30" fill="#000" opacity="0.28" />
        {/* sockets */}
        <ellipse cx="70" cy="104" rx="20" ry="29" fill={`url(#socket${uid})`} transform="rotate(-9 70 104)" />
        <ellipse cx="131" cy="104" rx="20" ry="29" fill={`url(#socket${uid})`} transform="rotate(9 131 104)" />
        <circle cx="70" cy="112" r="2.2" fill="#ff3050" opacity="0.95" />
        <circle cx="131" cy="112" r="2.2" fill="#ff3050" opacity="0.95" />
        {/* nose */}
        <path d="M100 136L91 170L109 170Z" fill="#000" opacity="0.55" />
        {/* gaping mouth */}
        <path d="M68 190C80 175 120 175 132 190C138 218 121 250 100 252C79 250 62 218 68 190Z" fill="#000" />
        <path d="M82 188C92 182 108 182 118 188" stroke="#d8d4c8" strokeWidth="1.4" fill="none" opacity="0.5" />
      </g>
    </svg>
  );
}
