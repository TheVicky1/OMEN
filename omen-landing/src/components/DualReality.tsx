import { motion } from "framer-motion";
import { Check, Eye } from "lucide-react";
import { Reveal, SectionHead } from "./Reveal";
import { playHoverSound } from "../hooks/audio";

const realityA = [
  { text: "Live video & voice, indistinguishable from any call", detail: "HD peer-to-peer streaming — participants see a meeting, nothing more" },
  { text: "Everyone joins from a single link", detail: "No downloads, no sign-ups. One click and they're in the room" },
  { text: "Chat, participants, and familiar controls", detail: "The same interface people trust from every other video call" },
  { text: "Nothing looks wrong. Nothing feels wrong.", detail: "The meeting must feel completely safe — that's what makes the horror work" },
];

const realityB = [
  { text: "A secret director console", detail: "An invisible control panel no participant will ever see or suspect" },
  { text: "Targeted supernatural events", detail: "Audio distortions, visual entities, and chat whispers directed at one person" },
  { text: "Scripted horror sequences on a timeline", detail: "Every scare is timed, layered, and escalates like a movie scene" },
  { text: "One button kills everything", detail: "Instant abort — full reality restored in a single click" },
];

function RealityColumn({
  tag,
  title,
  subtitle,
  items,
  isHaunting,
}: {
  tag: string;
  title: string;
  subtitle: string;
  items: typeof realityA;
  isHaunting?: boolean;
}) {
  return (
    <div
      onMouseEnter={() => playHoverSound(isHaunting ? "drip" : "bone", 0.55, 300)}
      className="relative flex flex-col justify-between py-6 px-4 md:px-8 cursor-pointer"
    >
      {/* Subtle atmospheric back-halo for legibility without any box borders */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 blur-3xl opacity-40 transition-opacity duration-700"
        style={{
          background: isHaunting
            ? "radial-gradient(circle at 50% 30%, rgba(181, 43, 60, 0.35), transparent 75%)"
            : "radial-gradient(circle at 50% 30%, rgba(80, 120, 160, 0.22), transparent 75%)",
        }}
      />

      <div>
        {/* Eyebrow badge */}
        <div className="mb-3 flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              isHaunting ? "bg-blood-glow shadow-[0_0_10px_#ff122f] animate-pulse" : "bg-live shadow-[0_0_8px_#34d399]"
            }`}
          />
          <span className={`font-omen text-[11px] uppercase tracking-[0.3em] font-semibold ${
            isHaunting ? "text-blood-glow" : "text-bone-mute"
          }`}>
            {tag}
          </span>
        </div>

        {/* Title */}
        <h3 className={`font-serif text-3xl font-bold tracking-tight md:text-5xl mb-2 ${
          isHaunting ? "text-blood-glow drop-shadow-[0_0_24px_rgba(211,18,47,0.45)]" : "text-bone"
        }`}>
          {title}
        </h3>
        <p className="text-sm font-light text-bone-dim/90 mb-8 max-w-md">
          {subtitle}
        </p>

        {/* Items List */}
        <ul className="space-y-6">
          {items.map((item, i) => (
            <motion.li
              key={item.text}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 + i * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              onMouseEnter={() => playHoverSound(isHaunting ? "drip" : "bone", 0.65, 250)}
              data-sound={isHaunting ? "drip" : "bone"}
              className="group flex items-start gap-3.5 cursor-pointer"
            >
              <div
                className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-transform group-hover:scale-110 ${
                  isHaunting
                    ? "bg-blood/25 text-blood-glow shadow-[0_0_12px_rgba(181,43,60,0.5)] border border-blood-glow/40"
                    : "bg-live/15 text-live shadow-[0_0_10px_rgba(52,211,153,0.3)] border border-live/30"
                }`}
              >
                {isHaunting ? <Eye size={13} className="animate-pulse" /> : <Check size={13} />}
              </div>
              <div>
                <p className={`text-[16px] font-medium leading-snug transition-colors ${
                  isHaunting ? "text-bone group-hover:text-blood-glow" : "text-bone group-hover:text-white"
                } drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]`}>
                  {item.text}
                </p>
                <p className="text-[13px] text-bone-dim/75 leading-relaxed mt-0.5">
                  {item.detail}
                </p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function DualReality() {
  return (
    <section id="realities" className="relative scroll-mt-24 py-16 md:py-24 overflow-hidden">
      <div className="container-x">
        <SectionHead
          eyebrow="Two Realities"
          title={
            <>
              One call. <span className="italic text-bone-dim">Two layers.</span>
            </>
          }
        />

        {/* Frameless transparent 2-column layout with subtle hairline divider */}
        <div className="relative mt-8 grid gap-8 md:grid-cols-2 lg:gap-12 items-stretch">
          {/* Subtle vertical separator for desktop */}
          <div
            className="hidden md:block absolute left-1/2 top-4 bottom-4 w-px -translate-x-1/2 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.12) 30%, rgba(181,43,60,0.35) 70%, transparent 100%)",
            }}
          />

          <Reveal>
            <RealityColumn
              tag="Reality A"
              title="The Meeting"
              subtitle="A completely normal video call. That's the point."
              items={realityA}
            />
          </Reveal>

          <Reveal delay={0.12}>
            <RealityColumn
              tag="Reality B"
              title="The Haunting"
              subtitle="A hidden layer only the director can see, touch, and trigger."
              items={realityB}
              isHaunting
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
