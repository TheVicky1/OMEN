import { Play } from "lucide-react";
import { Reveal, SectionHead } from "./Reveal";
import { onSpotlightMove } from "../hooks/useSpotlight";
import { playCue } from "../hooks/audio";
import { FlickerText } from "./FlickerText";

function Frame({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-lg border border-white/[0.08] bg-black shadow-[inset_0_0_20px_rgba(0,0,0,0.9)]">
      {children}
      <div className="static-noise pointer-events-none absolute inset-0 opacity-[0.14]" />
      <div className="scanlines pointer-events-none absolute inset-0 opacity-60" />
      <span className="absolute left-2 top-2 z-10 flex items-center gap-1.5 font-ibm text-[9px] uppercase tracking-widest text-[#B52B3C] bg-black/80 px-1.5 py-0.5 rounded border border-[#B52B3C]/30">
        <i className="rec-dot h-1.5 w-1.5 rounded-full bg-[#ff122f]" />
        {label}
      </span>
    </div>
  );
}

function WebStreamVisual() {
  return (
    <Frame label="WEBRTC · 1080P FEED CORRUPTION">
      <div className="relative h-full w-full overflow-hidden bg-black">
        <img
          src="/simulator/vicky.jpg"
          alt="Host feed desync"
          className="h-full w-full object-cover brightness-90 contrast-125"
        />
        {/* Desync ghost echo */}
        <div className="glitch-layer-r absolute inset-0 mix-blend-screen opacity-70">
          <img src="/simulator/vicky.jpg" alt="" className="h-full w-full object-cover" />
        </div>
        {/* Stream Telemetry */}
        <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded bg-black/85 px-2 py-0.5 font-ibm text-[9.5px] text-[#E8DFD4] border border-white/10">
          <span className="h-1.5 w-1.5 rounded-full bg-[#B52B3C] animate-pulse" />
          <span>DEVON (HOST) · DESYNC: +4.2s</span>
        </div>
      </div>
    </Frame>
  );
}

function GridInjectionVisual() {
  return (
    <Frame label="LIVEKIT SFU · UNAUTHORIZED INJECTION">
      <div className="grid h-full grid-cols-2 gap-1 p-1 bg-black">
        <div className="relative overflow-hidden rounded bg-[#08080c]">
          <img src="/simulator/vicky.jpg" alt="" className="h-full w-full object-cover opacity-85" />
          <span className="absolute bottom-1 left-1 text-[8px] font-ibm text-white/70 bg-black/75 px-1 rounded">Devon</span>
        </div>
        <div className="relative overflow-hidden rounded bg-[#08080c]">
          <img src="/simulator/harshita.jpg" alt="" className="h-full w-full object-cover opacity-85" />
          <span className="absolute bottom-1 left-1 text-[8px] font-ibm text-white/70 bg-black/75 px-1 rounded">Maya</span>
        </div>
        <div className="relative overflow-hidden rounded bg-[#08080c]">
          <img src="/simulator/arjun.jpg" alt="" className="h-full w-full object-cover opacity-85" />
          <span className="absolute bottom-1 left-1 text-[8px] font-ibm text-white/70 bg-black/75 px-1 rounded">Arjun</span>
        </div>
        <div className="relative overflow-hidden rounded border border-[#B52B3C] bg-[#1a080d] shadow-[inset_0_0_12px_rgba(181,43,60,0.6)]">
          <img src="/simulator/omen-entity.jpg" alt="OMEN injected" className="h-full w-full object-cover brightness-105 contrast-130" />
          <span className="absolute bottom-1 left-1 text-[7.5px] font-ibm text-[#ff122f] bg-black/90 px-1 rounded border border-[#ff122f]/40 font-bold">
            [OMEN · SFU TRACK]
          </span>
        </div>
      </div>
    </Frame>
  );
}

function SubsonicVoiceVisual() {
  const bars = Array.from({ length: 32 }, (_, i) => i);
  return (
    <Frame label="OPUS 48KHZ · MUTED MIC INTERCEPTION">
      <div className="flex h-full flex-col justify-between p-3 bg-black">
        <div className="flex items-center justify-between text-[10px] font-ibm text-[#B6AAA3]">
          <span className="flex items-center gap-1.5 text-[#B52B3C]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff122f] animate-ping" />
            LIVE AUDIO STREAM // 28.4 Hz
          </span>
          <span className="text-white/60">OPUS · STEREO</span>
        </div>
        <div className="flex h-16 items-center justify-center gap-[3px] px-2">
          {bars.map((i) => {
            const anomaly = i >= 12 && i <= 20;
            const h = 25 + ((i * 47) % 65);
            return (
              <i
                key={i}
                className={`w-[4px] rounded-full transition-all ${
                  anomaly
                    ? "bg-[#ff122f] shadow-[0_0_8px_#ff122f] animate-pulse"
                    : "bg-[#8F1D2C]/40"
                }`}
                style={{
                  height: `${h}%`,
                  animationDelay: `${(i % 8) * 0.1}s`,
                }}
              />
            );
          })}
        </div>
        <div className="flex items-center justify-between font-ibm text-[9.5px]">
          <span className="text-white/50">ACTIVE MIC: MAYA (MUTED)</span>
          <span className="text-[#B52B3C] tracking-wider uppercase font-semibold">"SCATTER."</span>
        </div>
      </div>
    </Frame>
  );
}

const files = [
  {
    n: "01",
    cleanTitle: "WebRTC Feed Corruption",
    cursedTitle: "NOT YOUR HOST'S STREAM",
    body: "During an encrypted peer-to-peer call, the host's 1080p video stream desynchronized. The video feed locked while physical silhouettes continued shifting in the background.",
    visual: <WebStreamVisual />,
  },
  {
    n: "02",
    cleanTitle: "Phantom SFU Track Injection",
    cursedTitle: "THEY NEVER LEFT",
    body: "A three-party conference room automatically allocated an unauthorized fourth video tile. The entity joined without a guest token, bypassing WebRTC authentication.",
    visual: <GridInjectionVisual />,
  },
  {
    n: "03",
    cleanTitle: "Subsonic Audio Interception",
    cursedTitle: "IT SPOKE YOUR NAME",
    body: "Real-time noise filtering bypassed. Opus audio streams captured an uninvited 28.4Hz subsonic vocal frequency murmuring through hardware-muted participant microphones.",
    visual: <SubsonicVoiceVisual />,
    play: true,
  },
];

export function IncidentArchive() {
  return (
    <section id="incidents" className="relative scroll-mt-24 py-14 md:py-18">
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
              <article
                onMouseMove={onSpotlightMove}
                className="spotlight group h-full rounded-2xl border border-white/[0.08] bg-[#060608]/40 p-4 backdrop-blur-[2.5px] transition-all duration-500 hover:-translate-y-1 hover:border-[#B52B3C]/50 hover:shadow-[0_20px_60px_-15px_rgba(181,43,60,0.25)]"
              >
                {f.visual}
                <div className="px-2 pb-3 pt-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-blood-glow">Incident {f.n}</p>
                  <h3 className="display mb-2 mt-2 text-2xl font-semibold tracking-tight text-[#E8DFD4]">
                    <FlickerText clean={f.cleanTitle} cursed={f.cursedTitle} trigger="hover" />
                  </h3>
                  <p className="text-[14px] leading-relaxed text-bone-dim">{f.body}</p>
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
