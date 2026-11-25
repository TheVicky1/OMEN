import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { Link, Video, Monitor, MessageCircle, Check } from "lucide-react";

/* ── Feature data ───────────────────────────── */
const features = [
  {
    id: "instant-link",
    icon: Link,
    title: "Instant Links",
    subtitle: "One click to connect",
    description:
      "Generate a shareable link in one click. Guests join instantly — no downloads, no sign-ups, no waiting rooms.",
    color: "#F97316",
    bgColor: "#FFF7ED",
    bullets: ["No account needed", "Works on mobile & desktop", "Custom room names"],
  },
  {
    id: "hd-video",
    icon: Video,
    title: "HD Video",
    subtitle: "Crystal-clear quality",
    description:
      "Adaptive bitrate streaming ensures sharp, smooth video on any connection. Looks great even on slower networks.",
    color: "#3B82F6",
    bgColor: "#EFF6FF",
    bullets: ["Up to 1080p HD", "Adaptive quality", "Noise cancellation"],
  },
  {
    id: "screen-share",
    icon: Monitor,
    title: "Screen Sharing",
    subtitle: "Show, don't tell",
    description:
      "Share your entire screen, a window, or a single tab. Present ideas, review designs, or debug code together.",
    color: "#8B5CF6",
    bgColor: "#F5F3FF",
    bullets: ["Full screen or single tab", "Audio sharing included", "Annotation tools"],
  },
  {
    id: "chat-reactions",
    icon: MessageCircle,
    title: "Chat & Reactions",
    subtitle: "Stay expressive",
    description:
      "Built-in messaging and emoji reactions keep the conversation flowing without interrupting the speaker.",
    color: "#10B981",
    bgColor: "#ECFDF5",
    bullets: ["Real-time messaging", "Emoji reactions", "File sharing"],
  },
];

/* ── Visual preview component ────────────────── */
function FeatureVisual({ feature }: { feature: (typeof features)[number] }) {
  return (
    <motion.div
      key={feature.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="w-full rounded-2xl overflow-hidden relative"
      style={{ backgroundColor: feature.bgColor, aspectRatio: "4/3" }}
    >
      {/* Dot grid background */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(circle, ${feature.color}22 1px, transparent 1px)`,
          backgroundSize: "24px 24px",
        }}
      />

      {/* Central composition */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 p-8">
        {/* Large icon block */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <div
            className="w-24 h-24 rounded-3xl flex items-center justify-center"
            style={{
              backgroundColor: "white",
              boxShadow: `0 12px 40px ${feature.color}30, 0 2px 8px rgba(0,0,0,0.06)`,
            }}
          >
            <feature.icon size={40} strokeWidth={1.5} style={{ color: feature.color }} />
          </div>
          {/* Ping dot */}
          <span
            className="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white animate-ping"
            style={{ backgroundColor: feature.color, opacity: 0.5 }}
          />
          <span
            className="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white"
            style={{ backgroundColor: feature.color }}
          />
        </motion.div>

        {/* Bullet pills */}
        <div className="flex flex-col gap-2 w-full max-w-xs">
          {feature.bullets.map((bullet, i) => (
            <motion.div
              key={bullet}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.08, duration: 0.4 }}
              className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2.5"
              style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}
            >
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${feature.color}18` }}
              >
                <Check size={11} style={{ color: feature.color }} strokeWidth={2.5} />
              </span>
              <span className="text-sm font-medium text-navy">{bullet}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function Features() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });
  const [activeIdx, setActiveIdx] = useState(0);
  const active = features[activeIdx];

  return (
    <section ref={ref} id="features" className="py-24 md:py-32 bg-white">
      <div className="section-container">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mb-16 md:mb-20"
        >
          <span className="text-coral font-display font-semibold text-sm tracking-wider uppercase mb-4 block">
            Features
          </span>
          <h2 className="font-display text-section text-navy mb-5">
            Less setup.{" "}
            <span className="text-slate-400">More connection.</span>
          </h2>
          <p className="text-subtitle text-slate-500 max-w-lg">
            Everything you need for seamless video calls, nothing you don't.
          </p>
        </motion.div>

        {/* Feature grid: Preview + Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Left: Visual preview — sticky on desktop */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="lg:sticky lg:top-32"
          >
            <AnimatePresence mode="wait">
              <FeatureVisual key={active.id} feature={active} />
            </AnimatePresence>
          </motion.div>

          {/* Right: Feature cards */}
          <div className="flex flex-col gap-2.5">
            {features.map((feature, idx) => {
              const isActive = idx === activeIdx;
              const Icon = feature.icon;
              return (
                <motion.button
                  key={feature.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.3 + idx * 0.1 }}
                  onClick={() => setActiveIdx(idx)}
                  className={`text-left p-5 rounded-xl transition-all duration-300 border-2 ${
                    isActive
                      ? "bg-white border-navy/8 shadow-xl shadow-navy/4"
                      : "bg-transparent border-transparent hover:bg-sand/50"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300"
                      style={{
                        backgroundColor: isActive ? feature.bgColor : "#F8FAFC",
                      }}
                    >
                      <Icon
                        size={18}
                        style={{ color: isActive ? feature.color : "#94A3B8" }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3
                          className={`font-display font-bold text-base transition-colors ${
                            isActive ? "text-navy" : "text-slate-500"
                          }`}
                        >
                          {feature.title}
                        </h3>
                        {isActive && (
                          <motion.span
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-navy/5 text-navy/60 shrink-0"
                          >
                            {feature.subtitle}
                          </motion.span>
                        )}
                      </div>
                      <AnimatePresence>
                        {isActive && (
                          <motion.p
                            initial={{ opacity: 0, height: 0, marginTop: 0 }}
                            animate={{ opacity: 1, height: "auto", marginTop: 6 }}
                            exit={{ opacity: 0, height: 0, marginTop: 0 }}
                            transition={{ duration: 0.3, ease: "easeInOut" }}
                            className="text-sm text-slate-500 leading-relaxed"
                          >
                            {feature.description}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
