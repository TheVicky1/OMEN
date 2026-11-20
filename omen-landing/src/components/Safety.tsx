import { Ban, EyeOff, Hand, MonitorOff } from "lucide-react";
import { Reveal, SectionHead } from "./Reveal";
import { RealisticCobwebs } from "./RealisticCobwebs";

const promises = [
  {
    icon: Hand,
    t: "You can stop it, always (Emergency Escape)",
    d: "Leave, purge effects with Escape, mute ambient horror audio or enable reduced motion at any time. A director cannot override your autonomy.",
  },
  {
    icon: MonitorOff,
    t: "No unprompted screen access",
    d: "Screen sharing only starts when you explicitly choose it. Horror triggers can never inspect or manipulate your local screen.",
  },
  {
    icon: EyeOff,
    t: "No hidden biometric recording",
    d: "OMEN never records your camera feed or sends your audio streams to background AI classifiers without your permission.",
  },
  {
    icon: Ban,
    t: "No traps or strobe hazards",
    d: "No forced fullscreens, no keyboard trapping, and no rapid strobing. The exit is always one click away.",
  },
];

export function Safety() {
  return (
    <section id="safety" className="relative scroll-mt-24 py-28 md:py-36">
      <RealisticCobwebs position="top-left" opacity={0.5} />
      <RealisticCobwebs position="top-right" opacity={0.5} />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-ink-900/60 to-transparent"
      />

      <div className="container-x relative">
        <div className="mb-4 flex items-center justify-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-blood-glow">
            CHAPTER VI // THE CONSECRATED SANCTUARY
          </span>
        </div>

        <SectionHead
          eyebrow="Protective Wards & Consent"
          title={
            <>
              Scary, <span className="italic text-bone-dim">never unsafe.</span>
            </>
          }
          sub="Like a salt circle against the dark, OMEN provides absolute boundaries. The horror is psychological, consensual, and completely under your control."
        />

        <div className="grid gap-5 sm:grid-cols-2">
          {promises.map((p, i) => (
            <Reveal key={p.t} delay={i * 0.08}>
              <div className="glass flex h-full gap-5 rounded-2xl p-7 border border-bone-mute/15 shadow-[0_12px_30px_rgba(0,0,0,0.8)]">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-bone-mute/25 bg-void/80 text-blood-glow shadow-inner">
                  <p.icon size={20} />
                </span>
                <div>
                  <h3 className="mb-1.5 text-lg font-medium tracking-tight text-bone font-serif">
                    {p.t}
                  </h3>
                  <p className="text-[14px] leading-relaxed text-bone-dim font-sans">{p.d}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
