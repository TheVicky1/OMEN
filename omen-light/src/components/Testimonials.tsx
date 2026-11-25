import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Quote } from "lucide-react";

const testimonials = [
  {
    quote: "Finally, a video call tool that just works. No plugins, no account creation chaos. We use it for every team standup.",
    name: "Priya S.",
    role: "Design Lead",
    initials: "PS",
    color: "#F97316",
  },
  {
    quote: "I sent a link to my entire extended family and they all joined without any help from me. That's impressive.",
    name: "Marcus T.",
    role: "Freelance Developer",
    initials: "MT",
    color: "#3B82F6",
  },
  {
    quote: "Screen sharing and chat together — my remote workshops run so much smoother now. The quality blew me away.",
    name: "Leila R.",
    role: "Workshop Facilitator",
    initials: "LR",
    color: "#10B981",
  },
];

export default function Testimonials() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });

  return (
    <section ref={ref} className="py-24 md:py-32 bg-cream/40">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="text-coral font-display font-semibold text-sm tracking-wider uppercase mb-4 block">
            What people say
          </span>
          <h2 className="font-display text-section text-navy max-w-lg mx-auto">
            Loved by teams{" "}
            <span className="text-slate-400">everywhere.</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 24 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 + idx * 0.12 }}
              className="bg-white rounded-2xl p-7 flex flex-col gap-5"
              style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.04)" }}
            >
              <Quote size={20} className="text-slate-200" />
              <p className="text-navy/80 text-sm leading-relaxed flex-1">
                "{t.quote}"
              </p>
              <div className="flex items-center gap-3 pt-2 border-t border-navy/5">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white font-display font-bold text-xs shrink-0"
                  style={{ backgroundColor: t.color }}
                >
                  {t.initials}
                </div>
                <div>
                  <p className="font-display font-semibold text-navy text-sm">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
