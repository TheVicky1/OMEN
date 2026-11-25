import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Shield, Lock, Globe, Fingerprint } from "lucide-react";

const trusts = [
  {
    icon: Lock,
    title: "End-to-End Encrypted",
    description: "All calls are encrypted in transit. Your conversations stay between you and your team.",
  },
  {
    icon: Globe,
    title: "Works Everywhere",
    description: "Chrome, Firefox, Safari, Edge — desktop or mobile. No plugins, no installs.",
  },
  {
    icon: Fingerprint,
    title: "No Account Needed",
    description: "Guests join with just a link. No sign-up forms, no personal data collected.",
  },
  {
    icon: Shield,
    title: "Built for Privacy",
    description: "No recordings without consent. No tracking. No data selling. Ever.",
  },
];

export default function Trust() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section ref={ref} className="py-24 md:py-32 bg-white">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-coral font-display font-semibold text-sm tracking-wider uppercase mb-4 block">
            Trust & Security
          </span>
          <h2 className="font-display text-section text-navy max-w-lg mx-auto">
            Private by{" "}
            <span className="text-slate-400">design.</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {trusts.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{
                  duration: 0.5,
                  delay: 0.15 + idx * 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group p-6 rounded-2xl bg-ivory hover:bg-cream/70 border border-transparent hover:border-navy/5 transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-xl bg-navy/5 flex items-center justify-center mb-4 group-hover:bg-coral/10 transition-colors duration-300">
                  <Icon
                    size={18}
                    className="text-navy/40 group-hover:text-coral transition-colors duration-300"
                  />
                </div>
                <h3 className="font-display font-bold text-navy mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
