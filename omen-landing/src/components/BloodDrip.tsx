import { motion } from "framer-motion";

// Exactly 25% reduced frequency: 9 carefully spaced drips (reduced from 12)
const drips = [
  { x: 6, w: 5, h: 75, d: 0 },
  { x: 16, w: 3, h: 45, d: 0.5 },
  { x: 28, w: 6, h: 115, d: 0.2 },
  { x: 39, w: 4, h: 80, d: 0.8 },
  { x: 51, w: 6, h: 125, d: 0.1 },
  { x: 63, w: 3, h: 50, d: 0.65 },
  { x: 74, w: 5, h: 95, d: 0.35 },
  { x: 85, w: 6, h: 105, d: 0.25 },
  { x: 94, w: 4, h: 48, d: 0.6 },
];

/** Blood running down from the section above; drips grow once when scrolled into view. */
export function BloodDrip() {
  return (
    <div aria-hidden className="pointer-events-none relative z-10 -mb-2 h-[140px] w-full overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-3 bg-gradient-to-b from-blood/90 to-blood/0" />
      {drips.map((d, i) => (
        <motion.div
          key={i}
          className="absolute top-0 rounded-b-full"
          style={{ left: `${d.x}%`, width: d.w, background: "linear-gradient(180deg, #d3122f, #5a0610 75%, #ff3050)", boxShadow: "0 0 10px rgba(211,18,47,0.6)" }}
          initial={{ height: 0 }}
          whileInView={{ height: d.h }}
          viewport={{ once: true }}
          transition={{ duration: 4 + d.h / 30, delay: d.d, ease: [0.3, 0.0, 0.2, 1] }}
        />
      ))}
    </div>
  );
}
