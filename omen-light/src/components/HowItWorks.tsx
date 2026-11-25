import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { LinkIcon, Users, Zap } from "lucide-react";

const steps = [
  {
    num: "01",
    icon: LinkIcon,
    title: "Create a link",
    description: "Hit \"Start a Call\" and get a unique room link instantly. No account needed.",
    color: "#F97316",
    bgColor: "#FFF7ED",
  },
  {
    num: "02",
    icon: Users,
    title: "Share it",
    description: "Send the link to anyone — via chat, email, or text. They click and join.",
    color: "#3B82F6",
    bgColor: "#EFF6FF",
  },
  {
    num: "03",
    icon: Zap,
    title: "Connect",
    description: "Enjoy crystal-clear video and audio. Screen share, chat, react — all in the browser.",
    color: "#10B981",
    bgColor: "#ECFDF5",
  },
];

export default function HowItWorks() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section
      ref={ref}
      id="how-it-works"
      className="py-24 md:py-32 bg-ivory"
    >
      <div className="section-container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 md:mb-20"
        >
          <span className="text-coral font-display font-semibold text-sm tracking-wider uppercase mb-4 block">
            How It Works
          </span>
          <h2 className="font-display text-section text-navy mx-auto max-w-xl">
            Three steps.{" "}
            <span className="text-slate-400">Zero friction.</span>
          </h2>
        </motion.div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-10">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 24 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{
                  duration: 0.6,
                  delay: 0.2 + idx * 0.15,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative group"
              >
                <div className="feature-card text-center py-12 px-8 h-full">
                  {/* Step number */}
                  <span className="text-6xl font-display font-bold text-navy/[0.04] block mb-4">
                    {step.num}
                  </span>

                  {/* Icon */}
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6 transition-transform duration-300 group-hover:scale-110"
                    style={{ backgroundColor: step.bgColor }}
                  >
                    <Icon size={24} style={{ color: step.color }} />
                  </div>

                  {/* Title */}
                  <h3 className="font-display font-bold text-xl text-navy mb-3">
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="text-sm text-slate-500 leading-relaxed max-w-xs mx-auto">
                    {step.description}
                  </p>
                </div>

                {/* Connecting line (desktop) */}
                {idx < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-5 lg:-right-7 w-4 lg:w-6 h-px bg-navy/10" />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
