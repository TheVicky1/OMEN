import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const highlights = [
  { value: "99.9%", label: "Call reliability" },
  { value: "<15ms", label: "Real-time latency" },
  { value: "1080p", label: "Studio-clear video" },
  { value: "100%", label: "Private & browser-based" },
];

const useCases = [
  "Daily Standups",
  "Client Presentations",
  "Design Reviews",
  "Remote Workshops",
  "Founder Syncs",
  "1-on-1 Coaching",
  "Creative Teams",
  "Family Catch-Ups",
];

export default function Marquee() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section
      ref={ref}
      className="py-12 md:py-16 bg-white/80 backdrop-blur-sm overflow-hidden border-y border-navy/[0.07]"
    >
      {/* Key Highlights Row */}
      <div className="section-container mb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-0 md:divide-x divide-navy/[0.08]">
          {highlights.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 12 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              className="text-center md:px-8"
            >
              <span className="font-display font-bold text-2xl md:text-3xl text-navy tracking-tight block leading-none mb-2">
                {item.value}
              </span>
              <span className="text-[11px] font-display font-semibold text-slate-500 uppercase tracking-[0.14em] block">
                {item.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Subtle hairline divider */}
      <div className="section-container">
        <div className="h-px bg-gradient-to-r from-transparent via-navy/[0.07] to-transparent mb-6" />
      </div>

      {/* Scrolling Use-Case Strip with alpha mask fade */}
      <div
        className="relative overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
        }}
      >
        <div className="flex w-max animate-marquee whitespace-nowrap select-none">
          {[...useCases, ...useCases, ...useCases].map((item, i) => (
            <div key={i} className="inline-flex items-center mx-5 md:mx-7">
              <span className="w-1.5 h-1.5 rounded-full bg-coral/80 mr-3 shrink-0" />
              <span className="text-xs font-display font-semibold uppercase tracking-[0.15em] text-navy/65">
                {item}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
