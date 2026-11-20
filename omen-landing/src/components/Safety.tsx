import { Ban, EyeOff, Hand, MonitorOff } from "lucide-react";
import { Reveal, SectionHead } from "./Reveal";
import { FlickerText } from "./FlickerText";

const promises = [
  { icon: Hand, t: "You can stop it, always", d: "Leave, stop effects, mute horror audio or enable reduced motion at any time. A director cannot override it." },
  { icon: MonitorOff, t: "No access to your screen", d: "Screen sharing only starts when you choose it. Horror commands can never trigger it." },
  { icon: EyeOff, t: "No hidden recording", d: "OMEN never records your camera or sends meeting audio to AI services behind your back." },
  { icon: Ban, t: "No traps", d: "No forced fullscreen, no keyboard trapping, no rapid flashing. The exit is always reachable." },
];

export function Safety() {
  return (
    <section id="safety" className="relative scroll-mt-24 py-14 md:py-18">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-ink-900/60 to-transparent" />
      <div className="container-x relative">
        <SectionHead
          eyebrow="Safety & consent"
          title={
            <>
              Scary,{" "}
              <span className="italic text-bone-dim">
                <FlickerText clean="never unsafe." cursed="NEVER ALONE." trigger="hover" />
              </span>
            </>
          }
          sub="You know the horror is coming. You just don't know when, or who is behind it."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {promises.map((p, i) => (
            <Reveal key={p.t} delay={i * 0.07}>
              <div className="glass flex h-full gap-5 rounded-2xl p-7">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/10 text-bone"><p.icon size={19} /></span>
                <div>
                  <h3 className="mb-1.5 text-lg font-medium tracking-tight">{p.t}</h3>
                  <p className="text-[15px] leading-relaxed text-bone-dim">{p.d}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
