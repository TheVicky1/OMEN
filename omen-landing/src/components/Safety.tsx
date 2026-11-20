import { Ban, EyeOff, Hand, MonitorOff } from "lucide-react";
import { Reveal, SectionHead } from "./Reveal";
import { FlickerText } from "./FlickerText";

const promises = [
  {
    icon: Hand,
    t: "You can stop it, always",
    d: "Leave, stop effects, mute horror audio or enable reduced motion at any time. A director cannot override it.",
  },
  {
    icon: MonitorOff,
    t: "No access to your screen",
    d: "Screen sharing only starts when you choose it. Horror commands can never trigger it.",
  },
  {
    icon: EyeOff,
    t: "No hidden recording",
    d: "OMEN never records your camera or sends meeting audio to AI services behind your back.",
  },
  {
    icon: Ban,
    t: "No traps",
    d: "No forced fullscreen, no keyboard trapping, no rapid flashing. The exit is always reachable.",
  },
];

export function Safety() {
  return (
    <section id="safety" className="relative scroll-mt-24 py-16 md:py-24">
      <div className="container-x relative z-10">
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
        <div className="grid gap-5 sm:grid-cols-2">
          {promises.map((p, i) => (
            <Reveal key={p.t} delay={i * 0.07}>
              <div className="group relative flex h-full gap-5 rounded-2xl border border-white/20 border-t-white/35 bg-gradient-to-br from-white/[0.09] via-white/[0.04] to-black/30 p-6 sm:p-7 backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),inset_0_0_20px_rgba(255,255,255,0.02),0_16px_44px_rgba(0,0,0,0.6)] transition-all duration-300 hover:border-white/35 hover:border-t-white/50 hover:from-white/[0.13] hover:via-white/[0.06] hover:shadow-[inset_0_1px_2px_rgba(255,255,255,0.4),0_24px_60px_-10px_rgba(0,0,0,0.75),0_0_30px_rgba(255,255,255,0.06)]">
                {/* Refined Glass Icon Orb */}
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-white/25 border-t-white/40 bg-gradient-to-b from-white/15 to-white/5 text-bone backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_4px_16px_rgba(0,0,0,0.3)] transition-all duration-300 group-hover:border-blood-glow/60 group-hover:bg-blood/20 group-hover:text-blood-glow group-hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.5),0_0_20px_rgba(255,18,47,0.45)]">
                  <p.icon size={20} />
                </span>
                <div>
                  <h3 className="mb-2 font-serif text-lg sm:text-xl font-medium tracking-tight text-bone drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)] group-hover:text-white transition-colors">
                    {p.t}
                  </h3>
                  <p className="text-sm sm:text-[15px] font-light leading-relaxed text-bone-dim/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]">
                    {p.d}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
