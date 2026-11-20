import { Headphones, KeyRound, Layers, Link2, ShieldCheck, SlidersHorizontal, Video, Users } from "lucide-react";
import type { ReactNode } from "react";
import { Reveal, SectionHead } from "./Reveal";
import { onSpotlightMove } from "../hooks/useSpotlight";

function Card({ className = "", icon: I, title, body, children, delay = 0 }: {
  className?: string; icon: typeof Video; title: string; body: string; children?: ReactNode; delay?: number;
}) {
  return (
    <Reveal delay={delay} className={className}>
      <div onMouseMove={onSpotlightMove} className="spotlight glass group flex h-full flex-col rounded-2xl p-7 transition-transform duration-500 hover:-translate-y-1">
        <span className="mb-6 grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-bone transition group-hover:border-blood/50 group-hover:text-blood-glow">
          <I size={18} />
        </span>
        <h3 className="mb-2 text-xl font-medium tracking-tight">{title}</h3>
        <p className="text-[15px] leading-relaxed text-bone-dim">{body}</p>
        {children && <div className="mt-auto pt-7">{children}</div>}
      </div>
    </Reveal>
  );
}

function Intensity() {
  return (
    <div className="space-y-2">
      {["Dormant", "Unease", "Disturbance", "Manifestation", "Climax"].map((l, i) => (
        <div key={l} className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-bone-mute">
          <span className="w-6">L{i}</span>
          <div className="h-1 flex-1 rounded-full bg-white/[0.06]">
            <div className="h-full rounded-full bg-gradient-to-r from-blood-deep to-blood-glow transition-all duration-700 group-hover:opacity-100" style={{ width: `${i * 25}%`, opacity: 0.55 }} />
          </div>
          <span className="w-24 text-right">{l}</span>
        </div>
      ))}
    </div>
  );
}

export function Bento() {
  return (
    <section id="features" className="scroll-mt-24 py-14 md:py-18">
      <div className="container-x">
        <SectionHead
          eyebrow="Features"
          title={<>Everything a meeting needs. <span className="italic text-blood-glow">And one thing it shouldn't.</span></>}
        />
        <div className="grid gap-4 md:grid-cols-6">
          <Card className="md:col-span-4" icon={Video} title="A meeting you'd actually use" body="Crisp video and audio, screen sharing, chat, a participant list, device selection and active speaker highlighting. Guests join from a link, with a prejoin screen to check camera and mic first.">
            <div className="grid grid-cols-4 gap-2">
              {[205, 28, 150, 285].map((h) => (
                <div key={h} className="aspect-video rounded-lg border border-white/[0.06]" style={{ background: `linear-gradient(160deg, hsl(${h} 18% 16%), hsl(${h} 20% 7%))` }} />
              ))}
            </div>
          </Card>
          <Card className="md:col-span-2" icon={SlidersHorizontal} title="Intensity, bounded" body="Five levels cap what the director can do. A ceiling, never a target." delay={0.08}>
            <Intensity />
          </Card>
          <Card className="md:col-span-2" icon={KeyRound} title="Director is a server role" body="Never a display name or a local flag. Typing a secret command grants nothing." delay={0.05} />
          <Card className="md:col-span-2" icon={Headphones} title="Spatial sound" body="Footsteps from the left, a whisper from behind. Built on the Web Audio API with independent volume." delay={0.1} />
          <Card className="md:col-span-2" icon={Layers} title="Presentation layer only" body="Effects never touch the real media stream. Remove the overlay and the call is untouched." delay={0.15} />
          <Card className="md:col-span-3" icon={ShieldCheck} title="Consent comes first" body="Every participant opts in before joining. Anyone can stop effects, mute horror audio or enable reduced motion at any moment." delay={0.05} />
          <Card className="md:col-span-3" icon={Link2} title="Invite in one link" body="Create a meeting, copy the link, send it to a friend. No downloads and no account required for guests." delay={0.1} />
          <Card className="md:col-span-6" icon={Users} title="Built for 2–6 friends" body="Tuned for small groups where a single shared scare lands hardest. Larger rooms are a future goal, not a claim." delay={0.05} />
        </div>
      </div>
    </section>
  );
}
