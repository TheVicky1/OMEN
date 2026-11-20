import { Play } from "lucide-react";
import { Reveal, SectionHead } from "./Reveal";
import { onSpotlightMove } from "../hooks/useSpotlight";
import { playCue } from "../hooks/audio";
import { FlickerText } from "./FlickerText";

function Frame({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-lg border border-white/[0.07] bg-black">
      {children}
      <div className="static-noise pointer-events-none absolute inset-0 opacity-[0.12]" />
      <div className="scanlines pointer-events-none absolute inset-0 opacity-60" />
      <span className="absolute left-2 top-2 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-blood-glow"><i className="rec-dot h-1.5 w-1.5 rounded-full bg-blood-glow" />{label}</span>
    </div>
  );
}

function Torso({ x, hand, grin }: { x: number; hand?: "hand" | "hand-delayed"; grin?: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <circle cx="40" cy="50" r="13" fill="#2a2a2f" />
      <path d="M12 110C14 82 26 74 40 74C54 74 66 82 68 110Z" fill="#202025" />
      {hand && (
        <g className={hand}>
          <rect x="60" y="48" width="7" height="30" rx="3.5" fill="#2a2a2f" />
        </g>
      )}
      {grin && <path className="grin" d="M31 54Q40 66 49 54" stroke="#ff3050" strokeWidth="1.6" fill="none" />}
    </g>
  );
}

function Mirror() {
  return (
    <Frame label="CAM 02 · 017">
      <svg viewBox="0 0 200 100" className="h-full w-full" preserveAspectRatio="xMidYMax slice">
        <rect width="200" height="100" fill="#07080b" />
        <line x1="100" y1="0" x2="100" y2="100" stroke="#ffffff10" />
        <Torso x={10} hand="hand" />
        <Torso x={110} hand="hand-delayed" grin />
      </svg>
    </Frame>
  );
}

function FifthWindow() {
  return (
    <Frame label="CAM 04 · 042">
      <div className="grid h-full grid-cols-2 gap-1 p-1">
        {[215, 28, 150, 285].map((h) => <div key={h} className="rounded" style={{ background: `linear-gradient(160deg, hsl(${h} 18% 14%), hsl(${h} 20% 5%))` }} />)}
      </div>
      <div className="static-noise absolute -right-3 -top-2 h-[46%] w-[46%] rotate-[6deg] border border-blood-glow/60 bg-black opacity-90 shadow-[0_0_20px_rgba(255,48,80,0.5)]">
        <span className="absolute bottom-1 left-1 font-mono text-[8px] text-blood-glow">[NULL, NULL]</span>
      </div>
    </Frame>
  );
}

function StolenVoice() {
  const bars = Array.from({ length: 36 }, (_, i) => i);
  return (
    <Frame label="MIC 01 · 089">
      <div className="flex h-full items-center justify-center gap-[3px] px-5">
        {bars.map((i) => {
          const foreign = i >= 20 && i <= 27;
          const h = 20 + ((i * 37) % 60);
          return (
            <i key={i} className={`wave-bar w-[3px] rounded-full ${foreign ? "bg-blood-glow" : "bg-bone-dim/60"}`} style={{ height: `${h}%`, animationDelay: `${(i % 9) * 0.12}s`, animationDuration: foreign ? "0.5s" : "1.4s" }} />
          );
        })}
      </div>
      <span className="absolute bottom-2 right-2 font-mono text-[9px] uppercase tracking-widest text-blood-glow">▒▒▒▒ unknown voice · 00:07</span>
    </Frame>
  );
}

const files = [
  {
    n: "017",
    cleanTitle: "The Mirror Delay",
    cursedTitle: "NOT HER REFLECTION",
    body: "A participant raised her hand. Her reflection stayed motionless for four seconds, then grinned.",
    visual: <Mirror />,
  },
  {
    n: "042",
    cleanTitle: "The Fifth Window",
    cursedTitle: "THEY NEVER LEFT",
    body: "A four-person call grew an impossible fifth tile, anchored at coordinates [NULL, NULL].",
    visual: <FifthWindow />,
  },
  {
    n: "089",
    cleanTitle: "The Stolen Voice",
    cursedTitle: "IT SPOKE YOUR NAME",
    body: "One microphone captured a voice that nobody in the room recognised. It said a name.",
    visual: <StolenVoice />,
    play: true,
  },
];

export function IncidentArchive() {
  return (
    <section id="incidents" className="relative scroll-mt-24 py-28 md:py-36">
      <div className="container-x">
        <SectionHead
          eyebrow="Black box recordings"
          title={<>The incident <span className="chroma italic text-blood-glow">archive.</span></>}
          sub={
            <FlickerText
              clean="Case files recovered from OMEN sessions. Three of them you would not want to be in."
              cursed="RECORDING TIMESTAMP OVERWRITTEN. UNIDENTIFIED PRESENCE DETECTED."
              trigger="both"
            />
          }
        />
        <div className="grid gap-4 md:grid-cols-3">
          {files.map((f, i) => (
            <Reveal key={f.n} delay={i * 0.1}>
              <article onMouseMove={onSpotlightMove} className="spotlight glass group h-full rounded-2xl p-4 transition-transform duration-500 hover:-translate-y-1">
                {f.visual}
                <div className="px-2 pb-3 pt-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-blood-glow">Incident {f.n}</p>
                  <h3 className="display mb-2 mt-2 text-3xl">
                    <FlickerText clean={f.cleanTitle} cursed={f.cursedTitle} trigger="hover" />
                  </h3>
                  <p className="text-[14.5px] leading-relaxed text-bone-dim">{f.body}</p>
                  {f.play && (
                    <button onClick={() => playCue("whisper")} className="mt-4 inline-flex items-center gap-2 rounded-full border border-blood-glow/40 px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest text-blood-glow transition hover:bg-blood/30">
                      <Play size={11} /> Play recording
                    </button>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-center font-mono text-[11px] text-bone-mute">Fictional case files · created for the OMEN experience</p>
      </div>
    </section>
  );
}
