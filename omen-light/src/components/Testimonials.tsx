import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const testimonials = [
  {
    quote: "Finally a video call tool that just works. No downloads, no account chaos. We use it for every standup.",
    name: "Priya S.",
    role: "Design Lead",
    initials: "PS",
    color: "#F97316",
    bg: "#FFF7ED",
  },
  {
    quote: "I sent a link to my entire extended family. They all joined without any help from me, and that's the bar.",
    name: "Marcus T.",
    role: "Freelance Developer",
    initials: "MT",
    color: "#3B82F6",
    bg: "#EFF6FF",
  },
  {
    quote: "Screen sharing plus live chat together made my remote workshops run so much smoother. Quality is excellent.",
    name: "Leila R.",
    role: "Workshop Facilitator",
    initials: "LR",
    color: "#10B981",
    bg: "#ECFDF5",
  },
];

export default function Testimonials() {
  const ref      = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });

  return (
    <section ref={ref} className="section-py relative overflow-hidden">
      <div className="section-container relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto mb-16 md:mb-20"
        >
          <span className="eyebrow mb-3.5 block">What people say</span>
          <h2 className="font-heading text-section text-navy mb-4 tracking-[-0.025em]">
            Loved by teams. <span className="text-coral">Trusted everywhere.</span>
          </h2>
          <p className="text-slate-600 max-w-xl mx-auto text-lg md:text-xl leading-relaxed">
            Real feedback from creators, engineering leads, and remote teams.
          </p>
        </motion.div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => {
            const cardBg = [
              "bg-gradient-to-b from-[#FFFDF9] to-[#FFF5EA] border-orange-200/70 hover:border-orange-300",
              "bg-gradient-to-b from-[#FAFDFE] to-[#EEF5FF] border-blue-200/70 hover:border-blue-300",
              "bg-gradient-to-b from-[#FAFEFA] to-[#E9FBF0] border-emerald-200/70 hover:border-emerald-300",
            ][idx % 3];

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 24 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{
                  duration: 0.5,
                  delay: 0.08 + idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`group relative rounded-2xl p-8 flex flex-col gap-6 cursor-pointer border transition-all duration-150 ease-out hover:-translate-y-2 hover:scale-[1.015] hover:shadow-[0_20px_48px_rgba(12,17,29,0.12)] ${cardBg}`}
                style={{
                  boxShadow: `0 4px 20px ${t.color}08, 0 1px 3px rgba(0,0,0,0.02)`,
                }}
              >
                {/* Large open quote accent */}
                <div
                  className="text-6xl font-display font-black leading-none select-none mb-1 transition-transform duration-300 group-hover:scale-110"
                  style={{ color: `${t.color}25`, lineHeight: 0.8 }}
                >
                  "
                </div>

                <p className="text-navy/90 text-base md:text-lg leading-relaxed flex-1 -mt-2 font-normal">
                  {t.quote}
                </p>

                <div
                  className="flex items-center gap-3.5 pt-5 border-t"
                  style={{ borderColor: `${t.color}25` }}
                >
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-display font-bold text-sm shrink-0 transition-transform duration-300 group-hover:scale-115 group-hover:rotate-3 shadow-xs"
                    style={{ backgroundColor: t.color }}
                  >
                    {t.initials}
                  </div>
                  <div>
                    <p className="font-display font-bold text-navy text-base transition-colors duration-200 group-hover:text-coral">{t.name}</p>
                    <p className="text-sm text-slate-500">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
