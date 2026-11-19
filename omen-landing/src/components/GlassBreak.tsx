import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { jumpscaresAllowed } from "../hooks/fx";
import { playCue } from "../hooks/audio";

/** Fire from anywhere: window.dispatchEvent(new Event("omen:glass")) */
export const GLASS_EVENT = "omen:glass";
export const breakGlass = () => window.dispatchEvent(new Event(GLASS_EVENT));

type Shard = { pts: string; cx: number; cy: number; delay: number; rot: number; dx: number; lit: number };

function rand(a: number, b: number) { return a + Math.random() * (b - a); }

function build(W: number, H: number, ix: number, iy: number) {
  const rays = 15;
  const maxR = Math.hypot(Math.max(ix, W - ix), Math.max(iy, H - iy)) * 1.1;
  const rings = [0, 38, 105, 220, 400, maxR];
  const angles = Array.from({ length: rays }, (_, i) => (i / rays) * Math.PI * 2 + rand(-0.14, 0.14));
  const pt = (ri: number, ai: number) => {
    const a = angles[ai % rays];
    const r = rings[ri] * (ri === 0 ? 0 : rand(0.9, 1.1));
    return [ix + Math.cos(a) * r, iy + Math.sin(a) * r] as const;
  };
  // store points once so neighbouring shards share edges
  const grid = rings.map((_, ri) => angles.map((_, ai) => pt(ri, ai)));
  const shards: Shard[] = [];
  for (let ri = 0; ri < rings.length - 1; ri++) {
    for (let ai = 0; ai < rays; ai++) {
      const a = grid[ri][ai], b = grid[ri + 1][ai], c = grid[ri + 1][(ai + 1) % rays], d = grid[ri][(ai + 1) % rays];
      const cx = (a[0] + b[0] + c[0] + d[0]) / 4;
      const cy = (a[1] + b[1] + c[1] + d[1]) / 4;
      shards.push({
        pts: [a, b, c, d].map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" "),
        cx, cy,
        delay: rand(0, 0.7) + ri * 0.05,
        rot: rand(-40, 40),
        dx: rand(-60, 60),
        lit: Math.random(),
      });
    }
  }
  return { shards, grid, rays, rings };
}

/**
 * The screen cracks from a random impact point, holds for a moment, then the
 * shards fall away and the page is whole again. One-shot, click-through.
 */
export function GlassBreak() {
  const [hit, setHit] = useState<{ id: number; W: number; H: number; ix: number; iy: number } | null>(null);
  const [falling, setFalling] = useState(false);

  useEffect(() => {
    let t = 0;
    let busy = false;
    const fire = () => {
      if (busy || !jumpscaresAllowed() || document.hidden) return;
      busy = true;
      const W = window.innerWidth, H = window.innerHeight;
      setFalling(false);
      setHit({ id: Date.now(), W, H, ix: rand(W * 0.25, W * 0.75), iy: rand(H * 0.25, H * 0.7) });
      playCue("glass");
      window.setTimeout(() => setFalling(true), 1700);
      window.setTimeout(() => { setHit(null); setFalling(false); busy = false; }, 3600);
    };
    const schedule = (first = false) => {
      t = window.setTimeout(() => { fire(); schedule(); }, first ? 32000 + rand(0, 12000) : 75000 + rand(0, 45000));
    };
    schedule(true);
    window.addEventListener(GLASS_EVENT, fire);
    return () => { clearTimeout(t); window.removeEventListener(GLASS_EVENT, fire); };
  }, []);

  const built = useMemo(() => (hit ? build(hit.W, hit.H, hit.ix, hit.iy) : null), [hit]);
  if (!hit || !built) return null;
  const { W, H, ix, iy } = hit;

  return (
    <motion.svg
      key={hit.id}
      aria-hidden
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      className="pointer-events-none fixed inset-0 z-[90]"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
    >
      <defs>
        <radialGradient id="impact" cx={ix} cy={iy} r="260" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {built.shards.map((s, i) => (
        <motion.polygon
          key={i}
          points={s.pts}
          fill={`rgba(210,225,255,${0.04 + s.lit * 0.12})`}
          stroke="rgba(255,255,255,0.55)"
          strokeWidth={0.8}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          animate={falling ? { y: H + 200, x: s.dx, rotate: s.rot, opacity: 0 } : { y: 0, x: 0, rotate: 0, opacity: 1 }}
          transition={falling ? { duration: 1.1 + s.delay, delay: s.delay * 0.6, ease: [0.5, 0, 0.9, 0.5] } : { duration: 0 }}
        />
      ))}
      <motion.circle cx={ix} cy={iy} r="260" fill="url(#impact)" animate={{ opacity: falling ? 0 : 1 }} transition={{ duration: 0.5 }} />
      <motion.circle cx={ix} cy={iy} r="7" fill="rgba(255,255,255,0.8)" animate={{ opacity: falling ? 0 : 1 }} />
    </motion.svg>
  );
}
