import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Link2, Share2, Zap } from "lucide-react";

const EASE_SMOOTH = [0.16, 1, 0.3, 1] as const;

const steps = [
  {
    num: "01",
    icon: Link2,
    title: "Create a link",
    description: "Hit \"New Call\" and get a unique room link instantly. No account, no install.",
    color: "#F97316",
    bg: "#FFF7ED",
    visual: (
      <div className="flex flex-col gap-2 items-start">
        <div className="text-[10px] font-mono text-slate-400 mb-1">Your room is ready</div>
        <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-2.5 w-full border border-navy/8">
          <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center shrink-0">
            <Zap size={9} className="text-white" />
          </div>
          <span className="text-[10px] font-mono text-navy truncate flex-1">omen.call/cozy-morning</span>
          <div className="shrink-0 text-[10px] font-semibold text-coral">Copy</div>
        </div>
        <div className="flex items-center gap-1.5 mt-1">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse-dot" />
          <span className="text-[10px] text-slate-400">Ready · 0 participants</span>
        </div>
      </div>
    ),
  },
  {
    num: "02",
    icon: Share2,
    title: "Share it",
    description: "Drop the link in a chat, email, or text. Recipients click and join with zero friction.",
    color: "#3B82F6",
    bg: "#EFF6FF",
    visual: (
      <div className="flex flex-col gap-2">
        <div className="text-[10px] font-mono text-slate-400 mb-1">Sent via message</div>
        {[
          { name: "Priya",  text: "omen.call/cozy-morning 🔗", mine: false },
          { name: "Marcus", text: "Joining now! 👋",           mine: false },
          { name: "You",    text: "See you in a sec!",          mine: true },
        ].map((m, i) => (
          <div key={i} className={`flex gap-1.5 items-end ${m.mine ? "flex-row-reverse" : ""}`}>
            <div className="w-5 h-5 rounded-full bg-sky flex items-center justify-center text-white font-bold text-[8px] shrink-0">
              {m.name[0]}
            </div>
            <div
              className={`text-[10px] rounded-xl px-2.5 py-1.5 max-w-[70%] ${
                m.mine ? "text-white" : "bg-white border border-navy/8 text-navy"
              }`}
              style={m.mine ? { backgroundColor: "#3B82F6" } : {}}
            >
              {m.text}
            </div>
          </div>
        ))}
      </div>
    ),
  },
  {
    num: "03",
    icon: Zap,
    title: "Connect",
    description: "Everyone's in. Enjoy crystal-clear video, screen sharing, and chat right in your browser.",
    color: "#10B981",
    bg: "#ECFDF5",
    visual: (
      <div className="flex flex-col gap-2">
        <div className="text-[10px] font-mono text-slate-400 mb-1">3 people connected</div>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { i: "PS", c: "#F97316", speak: true },
            { i: "MT", c: "#3B82F6", speak: false },
            { i: "LR", c: "#10B981", speak: false },
          ].map((p) => (
            <div
              key={p.i}
              className="aspect-square rounded-xl flex items-center justify-center relative"
              style={{
                backgroundColor: `${p.c}18`,
                outline: p.speak ? `2px solid #10B981` : "2px solid transparent",
                outlineOffset: "1px",
              }}
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-[10px]"
                style={{ backgroundColor: p.c }}
              >
                {p.i}
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1 mt-1">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse-dot" />
          <span className="text-[10px] text-slate-400 font-medium">HD · Encrypted · 42ms</span>
        </div>
      </div>
    ),
  },
];

export default function HowItWorks() {
  const ref      = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <section ref={ref} id="how-it-works" className="section-py relative overflow-hidden">
      <div className="section-container relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto mb-16 md:mb-20"
        >
          <span className="eyebrow mb-3.5 block">How It Works</span>
          <h2 className="font-heading text-section text-navy mb-4 tracking-[-0.025em]">
            Three steps. <span className="text-coral">Zero friction.</span>
          </h2>
          <p className="text-slate-600 max-w-xl mx-auto text-lg md:text-xl leading-relaxed">
            No account creation, no download, no waiting rooms.
          </p>
        </motion.div>

        {/* Steps row */}
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">

          {/* SVG connecting line — desktop only */}
          <div className="hidden md:block absolute top-[88px] left-[33%] right-[33%] pointer-events-none" style={{ zIndex: 0 }}>
            <svg width="100%" height="4" viewBox="0 0 400 4" preserveAspectRatio="none" fill="none">
              <motion.path
                d="M 0 2 L 400 2"
                stroke="url(#lineGrad)"
                strokeWidth="2"
                strokeDasharray="1"
                strokeDashoffset="1"
                pathLength="1"
                animate={isInView ? { strokeDashoffset: 0 } : {}}
                transition={{ duration: 1.2, delay: 0.6, ease: EASE_SMOOTH }}
              />
              <defs>
                <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox">
                  <stop offset="0%"   stopColor="#F97316" stopOpacity="0.5" />
                  <stop offset="50%"  stopColor="#3B82F6" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.5" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isHov = hovered === idx;
            const stepBg = [
              "bg-gradient-to-b from-[#FFFDF9] to-[#FFF4EA] border-orange-200/70 hover:border-orange-300",
              "bg-gradient-to-b from-[#FAFDFE] to-[#EEF5FF] border-blue-200/70 hover:border-blue-300",
              "bg-gradient-to-b from-[#FAFEFA] to-[#E9FBF0] border-emerald-200/70 hover:border-emerald-300",
            ][idx % 3];

            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 28 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{
                  duration: 0.5,
                  delay: 0.1 + idx * 0.1,
                  ease: EASE_SMOOTH,
                }}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                className="relative z-10 group cursor-pointer transition-all duration-150 ease-out hover:-translate-y-2 hover:scale-[1.015]"
              >
                <div
                  className={`rounded-2xl p-7 h-full flex flex-col gap-6 border transition-all duration-150 ease-out hover:shadow-[0_20px_48px_rgba(12,17,29,0.12)] ${stepBg}`}
                  style={{
                    boxShadow: isHov
                      ? `0 16px 48px ${step.color}20, 0 4px 16px rgba(0,0,0,0.06)`
                      : `0 4px 20px ${step.color}08, 0 1px 3px rgba(0,0,0,0.02)`,
                  }}
                >
                  {/* Icon + number */}
                  <div className="flex items-center justify-between">
                    <motion.div
                      animate={isHov ? { scale: 1.15, rotate: -4 } : { scale: 1, rotate: 0 }}
                      transition={{ duration: 0.25, ease: [0.34, 1.56, 0.64, 1] }}
                      className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-xs"
                      style={{ backgroundColor: `${step.color}20` }}
                    >
                      <Icon size={22} style={{ color: step.color }} />
                    </motion.div>
                    <span
                      className="font-display font-black text-5xl transition-all duration-300 group-hover:scale-105"
                      style={{ color: `${step.color}25`, lineHeight: 1 }}
                    >
                      {step.num}
                    </span>
                  </div>

                  {/* Text */}
                  <div>
                    <h3 className="font-display font-bold text-xl text-navy mb-2.5 transition-colors duration-200 group-hover:text-coral">{step.title}</h3>
                    <p className="text-base text-slate-600 leading-relaxed">{step.description}</p>
                  </div>

                  {/* Mini visual */}
                  <div
                    className="rounded-xl p-3.5 mt-auto transition-all duration-300 bg-white/80 border border-white/60 shadow-xs"
                  >
                    {step.visual}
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
