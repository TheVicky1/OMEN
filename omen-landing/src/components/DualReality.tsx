import { motion } from "framer-motion";
import { Check, Eye } from "lucide-react";
import { Reveal, SectionHead } from "./Reveal";

const a = ["Real camera & mic over WebRTC", "Screen share you start yourself", "Chat, participants, device settings", "Guests join with a link, no account"];
const b = ["Director-only console, checked server-side", "Effects target one consenting participant", "Cinematic encounters on a timeline", "Always one click to stop"];

function Col({ tag, title, items, dark }: { tag: string; title: string; items: string[]; dark?: boolean }) {
  return (
    <div className={`relative h-full overflow-hidden rounded-2xl p-8 md:p-10 ${dark ? "border border-blood/30 bg-gradient-to-b from-blood-deep/25 to-ink-950" : "glass"}`}>
      {dark && <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blood/20 blur-[90px]" />}
      <p className={`eyebrow mb-4 ${dark ? "!text-blood-glow" : ""}`}>{tag}</p>
      <h3 className="display mb-8 text-4xl md:text-5xl">{title}</h3>
      <ul className="space-y-4">
        {items.map((t, i) => (
          <motion.li
            key={t}
            initial={{ opacity: 0, x: -14 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 + i * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-start gap-3 text-[15px] text-bone-dim"
          >
            {dark ? <Eye size={16} className="mt-0.5 shrink-0 text-blood-glow" /> : <Check size={16} className="mt-0.5 shrink-0 text-live" />}
            {t}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

export function DualReality() {
  return (
    <section className="py-28 md:py-36">
      <div className="container-x">
        <SectionHead
          eyebrow="Two realities"
          title={<>One call. <span className="italic text-bone-dim">Two layers.</span></>}
          sub="The meeting is real and works on its own. The haunting is a separate layer on top, so if it ever fails, your call does not."
        />
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal><Col tag="Reality A" title="The meeting" items={a} /></Reveal>
          <Reveal delay={0.12}><Col tag="Reality B" title="The haunting" items={b} dark /></Reveal>
        </div>
      </div>
    </section>
  );
}
