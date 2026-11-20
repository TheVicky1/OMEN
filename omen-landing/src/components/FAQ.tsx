import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useState } from "react";
import { SectionHead } from "./Reveal";

const faqs = [
  ["Is it a real video call?", "Yes. OMEN is built on real-time WebRTC video and audio. The horror is a separate presentation layer on top, so a normal meeting works with it switched off."],
  ["Who can trigger the haunting?", "Only an authorized director, initially the meeting host. Authorization is enforced on the server, so typing a secret command or editing the page grants nothing."],
  ["Can I opt out mid-scare?", "Always. You can stop effects, mute horror audio, enable reduced motion or leave the meeting. A director cannot override your choice."],
  ["Does OMEN record my camera or screen?", "No. Effects are rendered locally over the interface and the real media stream is never altered. Screen sharing only starts when you start it."],
  ["Do guests need an account?", "No. Invited guests join through a link, with a prejoin screen to pick devices and consent to surprise effects."],
  ["Is this available yet?", "OMEN is being built for the Kiroween 2026 hackathon. This page is the project's public face; request early access below."],
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="scroll-mt-24 py-14 md:py-18">
      <div className="container-x">
        <SectionHead eyebrow="FAQ" title={<>Questions, <span className="italic text-blood-glow">answered.</span></>} />
        <div className="mx-auto max-w-3xl divide-y divide-white/[0.07] border-y border-white/[0.07]">
          {faqs.map(([q, a], i) => {
            const isOpen = open === i;
            return (
              <div key={q}>
                <h3>
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg text-bone tracking-tight transition hover:text-white"
                  >
                    {q}
                    <motion.span animate={{ rotate: isOpen ? 45 : 0 }} transition={{ duration: 0.3 }} className="text-bone-mute"><Plus size={20} /></motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 pr-10 leading-relaxed text-bone-dim">{a}</p>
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
