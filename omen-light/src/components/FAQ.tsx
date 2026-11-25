import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "Is OMEN really free?",
    a: "Yes. Create calls, invite guests, share your screen — all completely free. No hidden charges, no trial limits.",
  },
  {
    q: "Do guests need to create an account?",
    a: "No. Guests click your link and join instantly. No sign-ups, no downloads, no waiting rooms.",
  },
  {
    q: "What browsers are supported?",
    a: "OMEN works on all modern browsers — Chrome, Firefox, Safari, and Edge — on both desktop and mobile devices.",
  },
  {
    q: "How many people can join a call?",
    a: "OMEN supports group calls with multiple participants. Performance stays smooth with adaptive streaming that adjusts to each participant's connection.",
  },
  {
    q: "Is my data secure?",
    a: "Absolutely. All video and audio streams are encrypted in transit. We don't record calls, track users, or sell data. Your privacy is our priority.",
  },
  {
    q: "Can I share my screen?",
    a: "Yes. Share your full screen, a specific window, or a browser tab. Perfect for presentations, pair programming, or showing your team what you're working on.",
  },
];

function FaqItem({
  item,
  isOpen,
  onToggle,
  index,
}: {
  item: (typeof faqs)[number];
  isOpen: boolean;
  onToggle: () => void;
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 12 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <button
        onClick={onToggle}
        className="w-full text-left flex items-center justify-between gap-4 py-5 group"
      >
        <span className="font-display font-semibold text-navy text-base group-hover:text-coral transition-colors duration-200">
          {item.q}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
          className="shrink-0 text-slate-400"
        >
          <ChevronDown size={18} />
        </motion.span>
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
            <p className="text-sm text-slate-500 leading-relaxed pb-5 pr-8">
              {item.a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="divider-soft" />
    </motion.div>
  );
}

export default function FAQ() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      ref={ref}
      id="faq"
      className="py-24 md:py-32 bg-ivory"
    >
      <div className="section-container">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Left: Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="lg:sticky lg:top-32 self-start"
          >
            <span className="text-coral font-display font-semibold text-sm tracking-wider uppercase mb-4 block">
              FAQ
            </span>
            <h2 className="font-display text-section text-navy mb-5">
              Questions?{" "}
              <span className="text-slate-400">Answered.</span>
            </h2>
            <p className="text-subtitle text-slate-500 max-w-sm">
              Everything you need to know about OMEN. Can't find what you're looking for? Reach out to us.
            </p>
          </motion.div>

          {/* Right: FAQ items */}
          <div>
            {faqs.map((item, idx) => (
              <FaqItem
                key={idx}
                item={item}
                index={idx}
                isOpen={openIdx === idx}
                onToggle={() =>
                  setOpenIdx(openIdx === idx ? null : idx)
                }
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
