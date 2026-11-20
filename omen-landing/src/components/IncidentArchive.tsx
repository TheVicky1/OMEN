import { Play } from "lucide-react";
import { Reveal, SectionHead } from "./Reveal";
import { onSpotlightMove } from "../hooks/useSpotlight";
import { playCue } from "../hooks/audio";
import { RealisticCobwebs } from "./RealisticCobwebs";
import { useRef, useEffect } from "react";

function Frame({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-lg border border-amber-900/40 bg-black shadow-[inset_0_4px_12px_rgba(0,0,0,0.9)]">
      {children}
      <div className="static-noise pointer-events-none absolute inset-0 opacity-[0.12]" />
      <div className="scanlines pointer-events-none absolute inset-0 opacity-60" />
      <span className="absolute left-2 top-2 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-blood-glow">
        <i className="rec-dot h-1.5 w-1.5 rounded-full bg-blood-glow" />
        {label}
      </span>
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
        {[215, 28, 150, 285].map((h) => (
          <div
            key={h}
            className="rounded"
            style={{
              background: `linear-gradient(160deg, hsl(${h} 18% 14%), hsl(${h} 20% 5%))`,
            }}
          />
        ))}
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
            <i
              key={i}
              className={`wave-bar w-[3px] rounded-full ${
                foreign ? "bg-blood-glow" : "bg-bone-dim/60"
              }`}
              style={{
                height: `${h}%`,
                animationDelay: `${(i % 9) * 0.12}s`,
                animationDuration: foreign ? "0.5s" : "1.4s",
              }}
            />
          );
        })}
      </div>
      <span className="absolute bottom-2 right-2 font-mono text-[9px] uppercase tracking-widest text-blood-glow">
        ▒▒▒▒ unknown voice · 00:07
      </span>
    </Frame>
  );
}

const files = [
  {
    n: "017",
    title: "The Mirror Delay",
    body: "A participant raised her hand. Her reflection stayed motionless for four seconds, then grinned.",
    visual: <Mirror />,
  },
  {
    n: "042",
    title: "The Fifth Window",
    body: "A four-person call grew an impossible fifth tile, anchored at coordinates [NULL, NULL].",
    visual: <FifthWindow />,
  },
  {
    n: "089",
    title: "The Stolen Voice",
    body: "One microphone captured a voice that nobody in the room recognised. It said a name.",
    visual: <StolenVoice />,
    play: true,
  },
];

export function IncidentArchive() {
  const frameRef = useRef<HTMLDivElement>(null);

  // Parallax subtle tilt on the Chudail frame
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (window.innerWidth / 2);
      const dy = (e.clientY - cy) / (window.innerHeight / 2);
      el.style.transform = `perspective(900px) rotateY(${dx * 9}deg) rotateX(${-dy * 7}deg)`;
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <section id="archive" className="relative scroll-mt-24 py-28 md:py-36">
      <RealisticCobwebs position="top-left" opacity={0.65} />
      <RealisticCobwebs position="top-right" opacity={0.65} />

      <div className="container-x relative">
        <div className="mb-4 flex items-center justify-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-blood-glow">
            CHAPTER III // THE GALLERY OF CURSED PORTRAITS
          </span>
        </div>

        <SectionHead
          eyebrow="Gothic Portrait Gallery & Evidence"
          title={
            <>
              The cursed <span className="chroma italic text-blood-glow">portraits.</span>
            </>
          }
          sub="Crooked baroque oil frames hang along the decaying stone walls. Recovered evidence from calls where the entity took hold."
        />

        {/* Master Centerpiece: The Chudail Photoframe with Noose */}
        <div className="mx-auto mb-16 max-w-3xl">
          <div
            ref={frameRef}
            className="group relative overflow-hidden rounded-xl border-[6px] border-[#2e261a] bg-[#0c0a0d] p-3 shadow-[0_25px_70px_rgba(0,0,0,0.95),inset_0_0_25px_rgba(0,0,0,0.9)] transition-transform duration-200 ease-out"
          >
            {/* Tarnished Gold Leaf Ornate Filigree Corner Accents */}
            <div className="pointer-events-none absolute left-0 top-0 h-8 w-8 border-t-2 border-l-2 border-amber-500/40" />
            <div className="pointer-events-none absolute right-0 top-0 h-8 w-8 border-t-2 border-r-2 border-amber-500/40" />
            <div className="pointer-events-none absolute left-0 bottom-0 h-8 w-8 border-b-2 border-l-2 border-amber-500/40" />
            <div className="pointer-events-none absolute right-0 bottom-0 h-8 w-8 border-b-2 border-r-2 border-amber-500/40" />

            <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-black sm:aspect-[16/9]">
              <img
                src="/palace/witch-portrait.jpg"
                alt="Portrait of the Chudail with Noose"
                className="h-full w-full object-cover object-center filter brightness-90 contrast-125 transition-transform duration-700 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <div className="static-noise pointer-events-none absolute inset-0 opacity-15" />

              {/* Plaque on bottom of frame */}
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between border-t border-amber-900/30 pt-2 font-mono text-xs">
                <div>
                  <span className="text-blood-glow uppercase tracking-[0.2em]">EXHIBIT #01: THE HANGED MATRIARCH</span>
                  <p className="text-[10px] text-bone-mute tracking-wider mt-0.5">Found hanging above the haveli cellar · 1892</p>
                </div>
                <span className="rounded bg-blood/30 px-2 py-0.5 text-[10px] text-blood-glow uppercase tracking-widest border border-blood/50">
                  CLASS IV ENTITY
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* The 3 Incident Files */}
        <div className="grid gap-6 md:grid-cols-3">
          {files.map((f, i) => (
            <Reveal key={f.n} delay={i * 0.15}>
              <div
                onMouseMove={onSpotlightMove}
                className="spotlight glass group relative flex h-full flex-col justify-between rounded-xl p-5 border border-bone-mute/15"
              >
                <div>
                  <div className="mb-4">{f.visual}</div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-mono text-xs text-blood-glow tracking-widest">INCIDENT_{f.n}</span>
                    {f.play && (
                      <button
                        onClick={() => playCue("whisper")}
                        className="flex items-center gap-1 rounded-full border border-blood-glow/40 bg-blood/20 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-blood-glow transition hover:bg-blood/40"
                      >
                        <Play size={10} fill="currentColor" /> Play audio
                      </button>
                    )}
                  </div>
                  <h3 className="font-serif text-xl text-bone mb-2">{f.title}</h3>
                  <p className="font-sans text-xs text-bone-dim leading-relaxed">{f.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
