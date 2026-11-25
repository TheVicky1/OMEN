import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const stats = [
  { value: "99.9%", label: "Uptime guarantee" },
  { value: "<50ms", label: "Average latency" },
  { value: "0", label: "Downloads required" },
  { value: "∞", label: "Free calls" },
];

const scrollingWords = [
  "Teams everywhere",
  "·",
  "Remote-first companies",
  "·",
  "Freelancers",
  "·",
  "Students",
  "·",
  "Creators",
  "·",
  "Startups",
  "·",
  "Agencies",
  "·",
  "Friends & family",
  "·",
];

export default function Marquee() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section ref={ref} className="py-16 md:py-20 bg-white/45 backdrop-blur-[6px] overflow-hidden border-y border-navy/[0.06]">
      {/* Stats row */}
      <div className="section-container mb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-0 md:divide-x divide-navy/5">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="text-center md:px-8"
            >
              <span className="font-display font-extrabold text-3xl md:text-4xl text-navy block leading-none mb-1.5">
                {stat.value}
              </span>
              <span className="text-xs text-slate-400 uppercase tracking-widest block">
                {stat.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Scrolling marquee strip */}
      <div className="relative">
        {/* Fade edges */}
        <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

        <div className="flex animate-marquee whitespace-nowrap select-none">
          {[...scrollingWords, ...scrollingWords].map((word, i) => (
            <span
              key={i}
              className={`mx-6 text-xs font-display font-semibold uppercase tracking-widest ${
                word === "·" ? "text-coral" : "text-navy/18"
              }`}
            >
              {word}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
