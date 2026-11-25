import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Lock, Globe, Fingerprint, Shield } from "lucide-react";

const trusts = [
  {
    icon: Lock,
    title: "Private by Default",
    description:
      "Every conversation is automatically encrypted from end to end, keeping your personal and team calls strictly between the people in the room.",
    color: "#F97316",
    bg: "#FFF7ED",
  },
  {
    icon: Globe,
    title: "Works in Any Browser",
    description:
      "Open your link in Chrome, Safari, Firefox, or Edge on laptop or mobile. There is nothing to download, update, or configure.",
    color: "#3B82F6",
    bg: "#EFF6FF",
  },
  {
    icon: Fingerprint,
    title: "No Account Required",
    description:
      "Guests simply click your link and join right away. No sign-up forms, no forgotten passwords, and no friction for first-time callers.",
    color: "#8B5CF6",
    bg: "#F5F3FF",
  },
  {
    icon: Shield,
    title: "Your Calls Stay Yours",
    description:
      "We never record your meetings, serve ads, or sell your personal information. Once a call ends, your conversation is completely yours.",
    color: "#10B981",
    bg: "#ECFDF5",
  },
];

export default function Trust() {
  const ref      = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });

  return (
    <section ref={ref} id="trust" className="section-py relative overflow-hidden">
      <div className="section-container relative z-10">
        {/* Header — Centered across the full section width */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center max-w-5xl mx-auto mb-16 md:mb-20"
        >
          <span className="eyebrow mb-3.5 block">Trust & Security</span>
          <h2 className="font-heading text-section text-navy mb-4 tracking-[-0.025em]">
            Private calls. <span className="text-coral">Zero tracking.</span>
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto text-lg md:text-xl leading-relaxed">
            Designed around your privacy from day one, with no downloads, no accounts, and no surprises.
          </p>
        </motion.div>

        {/* Trust feature grid — 4 cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trusts.map((item, idx) => {
            const Icon = item.icon;
            // Distinct premium tinted card backgrounds
            const cardBgClass = [
              "bg-gradient-to-b from-[#FFFDF9] to-[#FFF4EA] border-orange-200/60 shadow-[0_4px_20px_rgba(249,115,22,0.06)] hover:border-orange-300",
              "bg-gradient-to-b from-[#FAFDFE] to-[#EEF5FF] border-blue-200/60 shadow-[0_4px_20px_rgba(59,130,246,0.06)] hover:border-blue-300",
              "bg-gradient-to-b from-[#FCFAFF] to-[#F3EBFF] border-purple-200/60 shadow-[0_4px_20px_rgba(139,92,246,0.06)] hover:border-purple-300",
              "bg-gradient-to-b from-[#FAFEFA] to-[#E9FBF0] border-emerald-200/60 shadow-[0_4px_20px_rgba(16,185,129,0.06)] hover:border-emerald-300",
            ][idx % 4];

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{
                  duration: 0.45,
                  delay: 0.08 + idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`group relative p-7 rounded-2xl border flex flex-col cursor-pointer transition-all duration-150 ease-out hover:-translate-y-2 hover:scale-[1.015] hover:shadow-[0_20px_48px_rgba(12,17,29,0.12)] ${cardBgClass}`}
              >
                {/* Icon with prominent hover reaction */}
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5 transition-transform duration-150 ease-out group-hover:scale-115 group-hover:-rotate-3 shadow-xs"
                  style={{ backgroundColor: `${item.color}20` }}
                >
                  <Icon size={22} style={{ color: item.color }} className="transition-transform duration-150 group-hover:scale-105" />
                </div>
                <h3 className="font-display font-bold text-navy text-lg mb-2.5 transition-colors duration-150 group-hover:text-coral">{item.title}</h3>
                <p className="text-sm md:text-base text-slate-600 leading-relaxed flex-1">{item.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
