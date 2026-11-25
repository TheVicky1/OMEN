import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import {
  Link2, Video, Monitor, MessageSquare,
  Copy, Check, ArrowRight,
  Mic, PhoneOff,
  Users, Share2, Smile,
} from "lucide-react";

/* ── Motion tokens ──────────────────────── */
const EASE_SMOOTH = [0.16, 1, 0.3, 1] as const;

/* ── Feature data ───────────────────────── */
const features = [
  {
    id: "instant-link",
    icon: Link2,
    label: "01",
    title: "Instant Links",
    headline: "One click. Everyone's in.",
    description:
      "Generate a room link instantly with no sign-up, no install, and no waiting room. Share it via chat, email, or text, and guests join directly in their browser.",
    color: "#F97316",
    bg: "#FFF7ED",
  },
  {
    id: "hd-video",
    icon: Video,
    label: "02",
    title: "HD Video",
    headline: "See every expression clearly.",
    description:
      "Smart video quality keeps every face sharp and fluid across any connection. Quality adjusts automatically so calls never feel choppy.",
    color: "#3B82F6",
    bg: "#EFF6FF",
  },
  {
    id: "screen-share",
    icon: Monitor,
    label: "03",
    title: "Screen Sharing",
    headline: "Show your work, not describe it.",
    description:
      "Share your full screen, a specific window, or a single browser tab. Present, review, or pair-program in real time with clean, stable output.",
    color: "#8B5CF6",
    bg: "#F5F3FF",
  },
  {
    id: "chat-reactions",
    icon: MessageSquare,
    label: "04",
    title: "Chat & Reactions",
    headline: "Express without interrupting.",
    description:
      "Side panel chat and inline emoji reactions let ideas flow without breaking conversation momentum. Fast, expressive, unobtrusive.",
    color: "#10B981",
    bg: "#ECFDF5",
  },
];

/* ═══════════════════════════════════════════
   Feature Visuals — unique per feature
═══════════════════════════════════════════ */

/* 1. Instant Link — invitation card animation */
function VisualInstantLink({ color }: { color: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  const participants = [
    { initials: "PS", bg: "#F97316" },
    { initials: "MT", bg: "#3B82F6" },
    { initials: "LR", bg: "#10B981" },
  ];

  return (
    <div className="flex flex-col items-center justify-center gap-6 h-full px-4 md:px-8 py-6">
      {/* Invite card */}
      <motion.div
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.45, ease: EASE_SMOOTH }}
        className="w-full max-w-md bg-white rounded-2xl p-6 md:p-8"
        style={{ boxShadow: `0 12px 48px ${color}18, 0 2px 10px rgba(0,0,0,0.06)` }}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-1 font-semibold">Your meeting link</p>
            <p className="text-base md:text-lg font-bold text-navy font-display">Morning sync · Today 10am</p>
          </div>
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ backgroundColor: `${color}18` }}>
            <Link2 size={18} style={{ color }} />
          </div>
        </div>

        {/* Link field */}
        <div className="flex items-center gap-2 bg-ivory rounded-xl px-4 py-3 mb-5 border border-navy/6">
          <span className="text-xs md:text-sm text-slate-600 font-mono flex-1 truncate">omen.call/morning-sync</span>
          <button
            onClick={handleCopy}
            className="shrink-0 flex items-center gap-1.5 text-xs font-bold transition-all duration-150 hover:scale-105 active:scale-95"
            style={{ color: copied ? "#10B981" : color }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>

        {/* Participant avatars */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {participants.map((p) => (
                <div
                  key={p.initials}
                  className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-white font-bold text-[10px]"
                  style={{ backgroundColor: p.bg }}
                >
                  {p.initials}
                </div>
              ))}
              <div className="w-8 h-8 rounded-full border-2 border-white bg-sand flex items-center justify-center">
                <span className="text-[10px] font-bold text-slate-500">+2</span>
              </div>
            </div>
            <span className="text-xs text-slate-500 font-medium ml-1">5 invited</span>
          </div>
          <span className="text-xs font-semibold text-coral">No account needed</span>
        </div>
      </motion.div>

      {/* Connecting indicators */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35, duration: 0.4 }}
        className="flex items-center gap-2 bg-white/80 backdrop-blur-xs rounded-full px-4 py-1.5 border border-navy/5 shadow-xs"
      >
        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse-dot" />
        <span className="text-xs text-slate-500 font-medium">Waiting for guests to join…</span>
      </motion.div>
    </div>
  );
}

/* 2. HD Video — video call grid */
function VisualHDVideo({ color }: { color: string }) {
  const participants = [
    { name: "Priya S.", initials: "PS", bg: "#F97316", speaking: true },
    { name: "Marcus T.", initials: "MT", bg: "#3B82F6", speaking: false },
    { name: "Leila R.", initials: "LR", bg: "#10B981", speaking: false },
    { name: "You", initials: "YO", bg: "#8B5CF6", speaking: false },
  ];

  return (
    <div className="flex flex-col h-full p-4 gap-3">
      {/* Call header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="flex items-center justify-between px-1"
      >
        <span className="text-xs font-semibold text-navy/50">Morning Sync · 09:42</span>
        <span className="text-xs text-green-600 font-semibold flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse-dot" />
          HD · Encrypted
        </span>
      </motion.div>

      {/* 2×2 video grid */}
      <div className="grid grid-cols-2 gap-2 flex-1">
        {participants.map((p, i) => (
          <motion.div
            key={p.name}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 + i * 0.08, duration: 0.5, ease: EASE_SMOOTH }}
            className="relative rounded-xl overflow-hidden flex items-center justify-center"
            style={{
              backgroundColor: `${p.bg}18`,
              outline: p.speaking ? `2px solid ${color}` : "2px solid transparent",
              outlineOffset: "1px",
              minHeight: "80px",
            }}
          >
            {/* Avatar */}
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm"
              style={{ backgroundColor: p.bg }}
            >
              {p.initials}
            </div>
            {/* Name label */}
            <div className="absolute bottom-1.5 left-2 right-2">
              <span className="text-[9px] font-semibold text-navy/70 bg-white/80 backdrop-blur-sm rounded-full px-2 py-0.5">
                {p.name}
              </span>
            </div>
            {/* Speaking indicator */}
            {p.speaking && (
              <div className="absolute top-1.5 right-1.5 flex gap-0.5">
                {[2,3,2].map((h, j) => (
                  <div
                    key={j}
                    className="w-0.5 rounded-full animate-breathe"
                    style={{ height: `${h * 3}px`, backgroundColor: color, animationDelay: `${j * 0.15}s` }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Controls */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="flex items-center justify-center gap-3 pb-1"
      >
        {[Mic, Video, Share2, PhoneOff].map((Icon, i) => (
          <div
            key={i}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              i === 3 ? "bg-red-500" : "bg-navy/8 hover:bg-navy/12"
            }`}
          >
            <Icon size={14} className={i === 3 ? "text-white" : "text-navy/60"} />
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/* 3. Screen Share — shared screen mockup */
function VisualScreenShare({ color }: { color: string }) {
  return (
    <div className="flex flex-col h-full p-4 gap-3">
      {/* Screen share header bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="flex items-center gap-2 px-3 py-2 rounded-xl text-white text-xs font-semibold"
        style={{ backgroundColor: color }}
      >
        <Monitor size={12} />
        You are sharing your screen
        <span className="ml-auto bg-white/20 rounded-full px-2 py-0.5 text-[10px]">Stop</span>
      </motion.div>

      {/* Shared content mockup */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5, ease: EASE_SMOOTH }}
        className="flex-1 rounded-xl bg-white border border-navy/8 overflow-hidden"
        style={{ boxShadow: `0 4px 24px ${color}10` }}
      >
        {/* Fake code / design editor */}
        <div className="bg-navy/5 px-4 py-2.5 flex items-center gap-2 border-b border-navy/6">
          {["#F97316","#3B82F6","#10B981"].map((c) => (
            <div key={c} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c + "80" }} />
          ))}
          <span className="text-[10px] text-slate-400 ml-2 font-mono">design-review.fig</span>
        </div>
        <div className="p-4 space-y-2.5">
          {[80,60,90,45,70].map((w, i) => (
            <div key={i} className="h-1.5 rounded-full" style={{
              width: `${w}%`,
              backgroundColor: i % 2 === 0 ? `${color}30` : "#0C111D14",
            }} />
          ))}
          <div className="mt-4 flex gap-2">
            {[color+"25", "#10B98125", "#3B82F625"].map((bg, i) => (
              <div key={i} className="rounded-lg h-14 flex-1" style={{ backgroundColor: bg }} />
            ))}
          </div>
        </div>
      </motion.div>

      {/* Presenter tile */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4, duration: 0.4, ease: EASE_SMOOTH }}
        className="flex items-center gap-2.5"
      >
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0"
          style={{ backgroundColor: color }}
        >
          PS
        </div>
        <div>
          <p className="text-xs font-semibold text-navy">Priya S. · Presenting</p>
          <div className="flex items-center gap-1 mt-0.5">
            <Users size={9} className="text-slate-400" />
            <p className="text-[10px] text-slate-400">3 viewers</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* 4. Chat & Reactions — live chat mockup */
function VisualChatReactions({ color }: { color: string }) {
  const messages = [
    { from: "PS", text: "Can everyone see my screen?", mine: false, time: "09:41", bg: "#F97316" },
    { from: "MT", text: "Yes! Looks great 👍", mine: false, time: "09:41", bg: "#3B82F6" },
    { from: "You", text: "Crystal clear on my end!", mine: true, time: "09:42", bg: "#8B5CF6" },
  ];
  const reactions = ["👏", "🔥", "💡"];

  return (
    <div className="flex flex-col h-full p-4 gap-3">
      {/* Chat header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="flex items-center justify-between"
      >
        <span className="text-xs font-semibold text-navy/50 flex items-center gap-1.5">
          <MessageSquare size={11} />
          In-call chat
        </span>
        <div className="flex gap-1.5">
          {reactions.map((r, i) => (
            <motion.span
              key={r}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.6 + i * 0.1, type: "spring", stiffness: 400 }}
              className="text-base cursor-pointer hover:scale-125 transition-transform select-none"
            >
              {r}
            </motion.span>
          ))}
        </div>
      </motion.div>

      {/* Messages */}
      <div className="flex flex-col gap-2.5 flex-1 justify-end">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.2 + i * 0.15, duration: 0.4, ease: EASE_SMOOTH }}
            className={`flex gap-2 items-end ${msg.mine ? "flex-row-reverse" : ""}`}
          >
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-white font-bold text-[8px] shrink-0"
              style={{ backgroundColor: msg.bg }}
            >
              {msg.from.slice(0,1)}
            </div>
            <div
              className={`max-w-[70%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                msg.mine ? "text-white" : "text-navy bg-white border border-navy/6"
              }`}
              style={msg.mine ? { backgroundColor: color } : {}}
            >
              {msg.text}
              <span className="block text-[9px] mt-1 opacity-50">{msg.time}</span>
            </div>
          </motion.div>
        ))}

        {/* Typing indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="flex gap-2 items-end"
        >
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center text-white font-bold text-[8px]"
            style={{ backgroundColor: "#F97316" }}
          >P</div>
          <div className="bg-white border border-navy/6 rounded-2xl px-3 py-2.5 flex gap-1 items-center">
            {[0,1,2].map((i) => (
              <div
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-breathe"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
        </motion.div>
      </div>

      {/* Floating reaction */}
      <motion.div
        initial={{ opacity: 0, y: 0, scale: 1 }}
        animate={{ opacity: [0, 1, 1, 0], y: [0, -20, -32, -40], scale: [0.8, 1.3, 1.1, 0.8] }}
        transition={{ delay: 1.2, duration: 1.4, times: [0, 0.2, 0.7, 1] }}
        className="absolute bottom-16 right-10 text-2xl pointer-events-none select-none"
      >
        🔥
      </motion.div>

      {/* Input bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="flex items-center gap-2 bg-white border border-navy/8 rounded-full px-3.5 py-2"
      >
        <Smile size={14} className="text-slate-300 shrink-0" />
        <span className="text-xs text-slate-300 flex-1">Message the group…</span>
        <div
          className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: color }}
        >
          <ArrowRight size={11} className="text-white" />
        </div>
      </motion.div>
    </div>
  );
}

function FeatureVisual({ feature }: { feature: (typeof features)[number] }) {
  return (
    <motion.div
      key={feature.id}
      initial={{ opacity: 0, y: 6, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.99 }}
      transition={{ duration: 0.2, ease: EASE_SMOOTH }}
      className="relative w-full h-full min-h-[380px] lg:min-h-[420px] flex flex-col justify-center overflow-hidden rounded-3xl border bg-white transition-shadow duration-300"
      style={{
        borderColor: `${feature.color}28`,
        boxShadow: `0 20px 48px -12px ${feature.color}1F, 0 8px 24px rgba(12,17,29,0.06)`,
      }}
    >
      {/* Subtle tint overlay */}
      <div
        className="absolute inset-0 opacity-50 transition-colors duration-500"
        style={{ backgroundColor: `${feature.color}0D` }}
      />
      {/* Dot grid background */}
      <div
        className="absolute inset-0 opacity-45"
        style={{
          backgroundImage: `radial-gradient(circle, ${feature.color}28 1px, transparent 1px)`,
          backgroundSize: "24px 24px",
        }}
      />
      <div className="relative z-10 h-full flex flex-col justify-center p-4 md:p-6">
        {feature.id === "instant-link"    && <VisualInstantLink    color={feature.color} />}
        {feature.id === "hd-video"        && <VisualHDVideo        color={feature.color} />}
        {feature.id === "screen-share"    && <VisualScreenShare    color={feature.color} />}
        {feature.id === "chat-reactions"  && <VisualChatReactions  color={feature.color} />}
      </div>
    </motion.div>
  );
}

/* ── Feature selector row ──────────────────── */
function FeatureTab({
  feature,
  isActive,
  onClick,
  onHover,
}: {
  feature: (typeof features)[number];
  isActive: boolean;
  onClick: () => void;
  onHover: () => void;
}) {
  const Icon = feature.icon;
  return (
    <button
      onClick={onClick}
      onMouseEnter={onHover}
      onFocus={onHover}
      className={`group relative text-left w-full rounded-2xl p-4 md:p-5 overflow-hidden border transition-all duration-300 ease-out cursor-pointer ${
        isActive
          ? "bg-white translate-x-1"
          : "bg-white/95 hover:bg-white border-navy/10 shadow-[0_2px_10px_rgba(12,17,29,0.03)] hover:translate-x-1"
      }`}
      style={
        isActive
          ? {
              borderColor: `${feature.color}45`,
              backgroundImage: `linear-gradient(135deg, #FFFFFF 45%, ${feature.color}0A 100%)`,
              boxShadow: `0 16px 36px -10px ${feature.color}28, 0 4px 12px rgba(12,17,29,0.05)`,
            }
          : undefined
      }
    >
      {/* Active color-matched accent rail */}
      {isActive && (
        <motion.div
          layoutId="feature-rail"
          className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full"
          style={{ backgroundColor: feature.color }}
          transition={{ duration: 0.25, ease: EASE_SMOOTH }}
        />
      )}

      <div className="flex items-start gap-4 pl-2">
        {/* Icon */}
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-all duration-200 ${
            isActive ? "shadow-md scale-105" : "group-hover:scale-105"
          }`}
          style={{
            backgroundColor: isActive ? feature.color : `${feature.color}16`,
            boxShadow: isActive ? `0 6px 16px ${feature.color}38` : undefined,
          }}
        >
          <Icon
            size={18}
            style={{ color: isActive ? "#FFFFFF" : feature.color }}
            className="transition-colors duration-200"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2.5">
            <span
              className="text-xs font-mono font-bold transition-colors duration-200"
              style={{ color: isActive ? feature.color : "#64748B" }}
            >
              {feature.label}
            </span>
            <h3 className="font-display font-bold text-base md:text-lg text-navy transition-colors duration-200">
              {feature.title}
            </h3>
          </div>

          {!isActive && (
            <p className="text-xs md:text-sm text-slate-500 font-medium mt-0.5 truncate">
              {feature.headline}
            </p>
          )}

          <AnimatePresence>
            {isActive && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: "easeInOut" }}
              >
                <p className="text-sm md:text-[15px] text-navy/80 leading-relaxed pt-2 pr-4 font-normal">
                  {feature.description}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Arrow */}
        <div
          className={`shrink-0 mt-2.5 transition-all duration-200 ${
            isActive
              ? "opacity-100 translate-x-0"
              : "opacity-35 -translate-x-1 group-hover:opacity-90 group-hover:translate-x-0"
          }`}
        >
          <ArrowRight size={16} style={{ color: isActive ? feature.color : "#475569" }} />
        </div>
      </div>
    </button>
  );
}

/* ── Main section ──────────────────────────── */
export default function Features() {
  const ref       = useRef<HTMLElement>(null);
  const isInView  = useInView(ref, { once: true, amount: 0.1 });
  const [active, setActive] = useState(0);

  return (
    <section ref={ref} id="features" className="section-py relative overflow-hidden">
      <div className="section-container relative z-10">
        {/* Header — Centered above entire feature demonstration layout */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto mb-16 md:mb-20"
        >
          <span className="eyebrow mb-3.5 block">Features</span>
          <h2 className="font-heading text-section text-navy mb-4 tracking-[-0.025em]">
            Less setup. <span className="text-coral">More connection.</span>
          </h2>
          <p className="text-slate-600 max-w-xl mx-auto text-lg md:text-xl leading-relaxed">
            Everything you need for seamless calls, nothing you don't.
          </p>
        </motion.div>

        {/* Two-column grid — equal height columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-stretch">

          {/* Left: visual (sticky on desktop, matches height of right column) */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="lg:sticky lg:top-28 h-full flex flex-col justify-center"
          >
            <AnimatePresence mode="wait">
              <FeatureVisual key={active} feature={features[active]} />
            </AnimatePresence>
          </motion.div>

          {/* Right: tabs */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="flex flex-col gap-3.5 h-full justify-between"
          >
            {features.map((f, i) => (
              <FeatureTab
                key={f.id}
                feature={f}
                isActive={i === active}
                onClick={() => setActive(i)}
                onHover={() => setActive(i)}
              />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
