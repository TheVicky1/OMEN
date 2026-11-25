import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const EASE_SMOOTH = [0.16, 1, 0.3, 1] as const;

const faqs = [
  {
    q: "Is OMEN really free?",
    a: "Yes. Create calls, invite guests, and share your screen completely free. No hidden charges, no trial limits, and no credit card required.",
  },
  {
    q: "Do guests need to create an account?",
    a: "No. Guests click your link and join instantly in their browser. No sign-up forms, no downloads, no waiting rooms.",
  },
  {
    q: "What browsers are supported?",
    a: "OMEN runs smoothly in Chrome, Firefox, Safari, and Edge on both desktop and mobile, with nothing extra to install.",
  },
  {
    q: "How many people can join a call?",
    a: "OMEN supports group calls with multiple participants. Video quality adjusts automatically so conversations stay smooth on any connection.",
  },
  {
    q: "Is my call data secure?",
    a: "Yes. Every call is encrypted in transit, and we never record your meetings or sell your data. Your conversations stay strictly between participants.",
  },
  {
    q: "Can I share my screen?",
    a: "Yes, you can share your full screen, a specific window, or a single browser tab. Ideal for presentations, design reviews, or working together.",
  },
];

function FaqItem({
  item, isOpen, onToggle, index,
}: {
  item: (typeof faqs)[number];
  isOpen: boolean;
  onToggle: () => void;
  index: number;
}) {
  const ref      = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 14 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.45, delay: index * 0.05, ease: EASE_SMOOTH }}
      className={`mb-3.5 rounded-2xl border transition-all duration-150 ease-out hover:-translate-y-1 overflow-hidden ${
        isOpen
          ? "bg-gradient-to-br from-white via-[#FFFDF9] to-[#FFF6ED] border-orange-200/90 shadow-[0_8px_24px_rgba(249,115,22,0.08)]"
          : "bg-white/80 hover:bg-white border-navy/5 hover:border-orange-200/50 shadow-xs hover:shadow-md"
      }`}
    >
      <button
        onClick={onToggle}
        className="w-full text-left flex items-center justify-between gap-5 px-6 py-5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/40"
      >
        <span
          className={`font-display font-bold text-base md:text-lg leading-snug transition-colors duration-200 ${
            isOpen ? "text-coral" : "text-navy group-hover:text-coral"
          }`}
        >
          {item.q}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-200"
          style={{ backgroundColor: isOpen ? "#F97316" : "rgba(12, 17, 29, 0.05)" }}
        >
          <ChevronDown size={16} className={isOpen ? "text-white" : "text-slate-500"} />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p className="text-base text-slate-600 leading-relaxed px-6 pb-6 pt-1 pr-12">{item.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function FAQ() {
  const ref      = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section ref={ref} id="faq" className="section-py relative overflow-hidden">
      <div className="section-container relative z-10">
        {/* Header — Centered across the full section width */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto mb-16 md:mb-20"
        >
          <span className="eyebrow mb-3.5 block">FAQ</span>
          <h2 className="font-heading text-section text-navy mb-4 tracking-[-0.025em]">
            Questions? <span className="text-coral">Clear answers.</span>
          </h2>
          <p className="text-slate-600 max-w-xl mx-auto text-lg md:text-xl leading-relaxed">
            Everything you need to know about OMEN's privacy, browser compatibility, and calling.
          </p>
        </motion.div>

        {/* Centered Accordion Container */}
        <div className="max-w-3xl mx-auto">
          {faqs.map((item, idx) => (
            <FaqItem
              key={idx}
              item={item}
              index={idx}
              isOpen={openIdx === idx}
              onToggle={() => setOpenIdx(openIdx === idx ? null : idx)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
