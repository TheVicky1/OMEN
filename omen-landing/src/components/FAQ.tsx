import { useState } from "react";
import { Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SectionHead } from "./Reveal";
import { playHoverSound, playSound } from "../hooks/audio";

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

  const toggle = (i: number) => {
    const willOpen = open !== i;
    setOpen(willOpen ? i : null);
    if (willOpen) {
      playSound("bone", 0.75);
      playSound("parchment", 0.9);
    } else {
      playSound("bone", 0.6);
    }
  };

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
                className={`overflow-hidden rounded-xl border transition-all duration-300 backdrop-blur-[2.5px] ${
                  isOpen
                    ? "border-white/20 border-t-white/30 bg-gradient-to-br from-white/[0.04] via-black/15 to-black/30 shadow-[inset_0_1px_2px_rgba(255,255,255,0.18),0_16px_40px_rgba(0,0,0,0.6),0_0_25px_rgba(181,43,60,0.15)]"
                    : "border-white/10 border-t-white/15 bg-gradient-to-br from-white/[0.02] via-black/10 to-black/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_8px_24px_rgba(0,0,0,0.4)] hover:border-white/20 hover:border-t-white/25 hover:from-white/[0.04] hover:shadow-[inset_0_1px_2px_rgba(255,255,255,0.15),0_12px_32px_rgba(0,0,0,0.5)]"
                }`}
              >
                <h3>
                  <button
                    type="button"
                    onMouseEnter={() => playHoverSound("bone", 0.48, 280)}
                    onClick={() => toggle(i)}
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
