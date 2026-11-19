import { motion } from "framer-motion";

const drips = [
  { x: 4, w: 5, h: 70, d: 0 }, { x: 11, w: 3, h: 38, d: 0.5 }, { x: 19, w: 6, h: 110, d: 0.2 },
  { x: 27, w: 3, h: 52, d: 0.8 }, { x: 36, w: 4, h: 84, d: 0.35 }, { x: 44, w: 3, h: 30, d: 1 },
  { x: 53, w: 6, h: 124, d: 0.1 }, { x: 61, w: 3, h: 46, d: 0.7 }, { x: 69, w: 5, h: 92, d: 0.45 },
  { x: 78, w: 3, h: 60, d: 0.9 }, { x: 86, w: 6, h: 100, d: 0.25 }, { x: 94, w: 4, h: 44, d: 0.6 },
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
