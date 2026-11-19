import { useId } from "react";

/**
 * A tall, backlit human silhouette with wrong proportions (arms too long, head
 * tilted). Edges are eaten by a turbulence displacement + soft blur so it reads
 * as something standing in fog rather than a flat cut-out.
 */
export function ShadowFigure({ className = "", rim = true }: { className?: string; rim?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const body =
    "M60 60C48 60 34 64 29 78C26 92 24 132 22 176L21 252C21 261 31 261 32 252L35 182C37 152 39 134 41 120L43 218L40 305L39 394L55 394L57 248L60 242L63 248L65 394L81 394L80 305L77 218L79 120C81 134 83 152 85 182L88 252C89 261 99 261 99 252L98 176C96 132 94 92 91 78C86 64 72 60 60 60Z";
  return (
    <svg viewBox="0 0 120 400" className={className} aria-hidden preserveAspectRatio="xMidYMax meet">
      <defs>
        <filter id={`smoke${uid}`} x="-30%" y="-10%" width="160%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.02" numOctaves="3" seed="11" result="n">
            <animate attributeName="baseFrequency" values="0.035 0.02;0.04 0.026;0.035 0.02" dur="6s" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="9" result="d" />
          <feGaussianBlur in="d" stdDeviation="1.6" />
        </filter>
        <linearGradient id={`fade${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="1" />
          <stop offset="0.85" stopColor="#000" stopOpacity="1" />
          <stop offset="1" stopColor="#000" stopOpacity="0.75" />
        </linearGradient>
      </defs>
      <g filter={`url(#smoke${uid})`}>
        {rim && <path d={body} fill="none" stroke="rgba(170,200,255,0.35)" strokeWidth="3" transform="translate(1.5 0)" />}
        <g transform="rotate(9 60 52)">
          <ellipse cx="60" cy="34" rx="13" ry="18" fill={`url(#fade${uid})`} />
          {rim && <ellipse cx="60" cy="34" rx="13" ry="18" fill="none" stroke="rgba(170,200,255,0.3)" strokeWidth="2" transform="translate(1.2 0)" />}
        </g>
        <rect x="54" y="48" width="12" height="16" fill="#000" />
        <path d={body} fill={`url(#fade${uid})`} />
      </g>
    </svg>
  );
}
