import { useEffect, useState } from "react";
import { reducedMotion } from "../hooks/fx";

type Skull = { id: number; x: number; size: number; r0: number; r1: number; dx: number; dur: number; o: number; blur: number };

function SkullSvg() {
  return (
    <svg viewBox="0 0 64 72" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="boneg" cx="50%" cy="35%" r="70%">
          <stop offset="0" stopColor="#f4efe2" />
          <stop offset="1" stopColor="#8e897c" />
        </radialGradient>
      </defs>
      <path d="M32 3C16 3 6 14 6 29c0 9 4 15 9 19v10c0 3 2 5 5 5h24c3 0 5-2 5-5V48c5-4 9-10 9-19C58 14 48 3 32 3Z" fill="url(#boneg)" />
      <ellipse cx="21" cy="30" rx="7.5" ry="8.5" fill="#050505" />
      <ellipse cx="43" cy="30" rx="7.5" ry="8.5" fill="#050505" />
      <path d="M32 39l-4.5 9h9z" fill="#050505" />
      <g fill="#050505">
        <rect x="19" y="56" width="2" height="9" /><rect x="25" y="56" width="2" height="10" /><rect x="31" y="56" width="2" height="10" />
        <rect x="37" y="56" width="2" height="10" /><rect x="43" y="56" width="2" height="9" />
      </g>
      <path d="M16 54h32" stroke="#050505" strokeWidth="1.6" />
    </svg>
  );
}

/** Now and then, a few skulls tumble down through the page. Faint, slow, out of focus. */
export function SkullRain() {
  const [skulls, setSkulls] = useState<Skull[]>([]);

  useEffect(() => {
    if (reducedMotion()) return;
    let t = 0;
    let id = 0;
    const drop = () => {
      if (!document.hidden) {
        const n = 1 + Math.floor(Math.random() * 3);
        const batch: Skull[] = Array.from({ length: n }, () => ({
          id: id++,
          x: 6 + Math.random() * 88,
          size: 28 + Math.random() * 38,
          r0: -40 + Math.random() * 80,
          r1: -260 + Math.random() * 520,
          dx: -60 + Math.random() * 120,
          dur: 6 + Math.random() * 4,
          o: 0.22 + Math.random() * 0.22,
          blur: Math.random() > 0.5 ? 0 : 1.6,
        }));
        setSkulls((s) => [...s, ...batch]);
        window.setTimeout(() => setSkulls((s) => s.filter((k) => !batch.includes(k))), 11000);
      }
      t = window.setTimeout(drop, 9000 + Math.random() * 8000);
    };
    t = window.setTimeout(drop, 7000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[46] overflow-hidden">
      {skulls.map((k) => (
        <div
          key={k.id}
          className="skull-fall absolute top-0"
          style={{
            left: `${k.x}%`, width: k.size, height: k.size * 1.12, filter: `blur(${k.blur}px)`,
            ["--r0" as string]: `${k.r0}deg`, ["--r1" as string]: `${k.r1}deg`, ["--dx" as string]: `${k.dx}px`,
            ["--dur" as string]: `${k.dur}s`, ["--o" as string]: k.o,
          }}
        >
          <SkullSvg />
        </div>
      ))}
    </div>
  );
}
