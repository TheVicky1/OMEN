import { useState } from "react";
import { Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SectionHead } from "./Reveal";

const faqs: [string, string][] = [
  ["Is it a real video call?", "Yes. OMEN is built on real-time WebRTC video and audio. The horror is a separate presentation layer on top, so a normal meeting works with it switched off."],
  ["Who can trigger the haunting?", "Only the designated host (or Director). Regular participants experience the events as real glitches, uninvited guests, and psychological audio cues."],
  ["Can I opt out mid-scare?", "Always. An emergency stop control is always visible to everyone in the call. Pressing it ends all paranormal effects instantly for that participant."],
  ["Does OMEN record my camera or screen?", "Never. Video and audio stream peer-to-peer via encrypted WebRTC. OMEN never stores recordings or passes video frames through any external server."],
  ["Do guests need an account?", "No. Guests click an invite link and join immediately in their browser. Zero sign-up, zero downloads."],
  ["Is this available yet?", "OMEN is currently in private testing for horror creators and select teams. Sign up above for the next wave of invite links."],
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="relative z-10 scroll-mt-28 py-16 md:py-24">
      <div className="container-x">
        <SectionHead
          eyebrow="FAQ"
          title={
            <>
              Questions, <span className="italic text-blood-glow">answered.</span>
            </>
          }
        />

        {/* ── Single-Column Line-by-Line Glassy Accordion ── */}
        <div className="mx-auto mt-10 max-w-3xl space-y-3.5">
          {faqs.map(([q, a], i) => {
            const isOpen = open === i;

            return (
              <div
                key={q}
                className={`overflow-hidden rounded-xl border transition-all duration-300 backdrop-blur-xl backdrop-saturate-150 ${
                  isOpen
                    ? "border-white/30 border-t-white/50 bg-gradient-to-br from-white/[0.11] via-white/[0.05] to-black/35 shadow-[inset_0_1px_2px_rgba(255,255,255,0.35),0_20px_50px_rgba(0,0,0,0.65),0_0_25px_rgba(181,43,60,0.2)]"
                    : "border-white/18 border-t-white/30 bg-gradient-to-br from-white/[0.07] via-white/[0.03] to-black/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.22),0_12px_36px_rgba(0,0,0,0.45)] hover:border-white/30 hover:border-t-white/45 hover:from-white/10 hover:shadow-[inset_0_1px_2px_rgba(255,255,255,0.3),0_16px_44px_rgba(0,0,0,0.55)]"
                }`}
              >
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left transition group cursor-pointer"
                  >
                    <span className="font-serif text-base sm:text-lg font-medium text-bone tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] group-hover:text-white transition-colors">
                      {q}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.25 }}
                      className={`shrink-0 transition-colors ${
                        isOpen ? "text-blood-glow drop-shadow-[0_0_8px_#ff122f]" : "text-bone-mute group-hover:text-bone"
                      }`}
                    >
                      <Plus size={20} />
                    </motion.span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-white/[0.12] px-5 py-4 sm:px-6 sm:py-4.5 text-sm sm:text-[15px] font-light leading-relaxed text-bone-dim/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)]">
                        {a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
