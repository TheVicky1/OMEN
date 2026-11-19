import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ScanLine } from "lucide-react";
import { SectionHead } from "./Reveal";
import { Face } from "./Face";
import { playCue } from "../hooks/audio";
import { jumpscaresAllowed } from "../hooks/fx";

type Phase = "idle" | "scanning" | "result";

const script: { at: number; text: string; warn?: boolean }[] = [
  { at: 300, text: "calibrating optics…" },
  { at: 1400, text: "thermal pass 1/3 … ok" },
  { at: 2400, text: "thermal pass 2/3 … anomaly" },
  { at: 3400, text: "thermal pass 3/3 … !!" },
  { at: 4300, text: "[!] 2 BIOMETRIC SIGNATURES DETECTED IN YOUR FRAME.", warn: true },
  { at: 5400, text: "[!] ENTITY LOCATED: 1.2 m DIRECTLY BEHIND YOUR LEFT SHOULDER.", warn: true },
];

/**
 * Purely fictional scanner. No camera is requested or accessed; the feed is a
 * procedurally generated static field.
 */
export function Scanner() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [lines, setLines] = useState<typeof script>([]);
  const [peek, setPeek] = useState(false);
  const timers = useRef<number[]>([]);

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => clear, []);

  const start = () => {
    clear();
    setPhase("scanning"); setLines([]); setPeek(false);
    script.forEach((l) => timers.current.push(window.setTimeout(() => {
      setLines((x) => [...x, l]);
      if (l.warn) playCue("sting");
    }, l.at)));
    timers.current.push(window.setTimeout(() => {
      setPhase("result");
      if (jumpscaresAllowed()) {
        setPeek(true);
        playCue("screech");
        timers.current.push(window.setTimeout(() => setPeek(false), 650));
      }
    }, 5600));
  };
  const reset = () => { clear(); setPhase("idle"); setLines([]); setPeek(false); };

  return (
    <section id="scanner" className="relative scroll-mt-24 py-28 md:py-36">
      <div className="container-x">
        <SectionHead
          eyebrow="Paranormal calibration"
          title={<>Scan your stream for <span className="chroma italic text-blood-glow">anomalies.</span></>}
          sub="OMEN's calibration tool checks a feed for unexplained presences. Run it. You will not enjoy the result."
        />
        <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-[1.3fr_1fr]">
          <div className="relative aspect-video overflow-hidden rounded-2xl border border-crt/25 bg-black shadow-[0_0_60px_-20px_rgba(45,255,122,0.35)]">
            <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 60%, #0a120d, #000 75%)" }} />
            <div className="static-noise absolute inset-0 opacity-[0.22]" />
            <div className="crt-lines absolute inset-0" />

            {/* a figure that only the scan reveals */}
            <AnimatePresence>
              {phase === "result" && (
                <motion.svg key="fig" initial={{ opacity: 0 }} animate={{ opacity: 0.85 }} transition={{ duration: 2.5 }} viewBox="0 0 100 100" className="absolute bottom-0 left-[8%] h-[88%]" preserveAspectRatio="xMidYMax meet">
                  <ellipse cx="50" cy="22" rx="10" ry="14" fill="#000" stroke="#2dff7a" strokeOpacity="0.5" />
                  <path d="M34 38C26 60 28 82 32 100H68C72 82 74 60 66 38Z" fill="#000" stroke="#2dff7a" strokeOpacity="0.4" />
                </motion.svg>
              )}
            </AnimatePresence>

            {phase === "scanning" && (
              <>
                <div className="radar-sweep absolute left-1/2 top-1/2 h-[170%] w-[170%] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: "conic-gradient(from 0deg, rgba(45,255,122,0.0) 0deg, rgba(45,255,122,0.28) 40deg, transparent 41deg)" }} />
                <motion.div className="absolute inset-x-0 h-px bg-crt/70 shadow-[0_0_12px_#2dff7a]" initial={{ top: "0%" }} animate={{ top: ["0%", "100%", "0%"] }} transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }} />
              </>
            )}

            <div aria-hidden className="absolute inset-6 border border-crt/20">
              <i className="absolute -left-px -top-px h-3 w-3 border-l-2 border-t-2 border-crt" /><i className="absolute -right-px -top-px h-3 w-3 border-r-2 border-t-2 border-crt" />
              <i className="absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-crt" /><i className="absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-crt" />
            </div>
            {phase === "result" && <div className="absolute bottom-[14%] left-[6%] h-[74%] w-[26%] border border-blood-glow/80 shadow-[0_0_24px_rgba(255,48,80,0.5)]"><span className="absolute -top-4 left-0 bg-blood-glow px-1 font-mono text-[9px] text-black">ENTITY</span></div>}
            <span className="absolute left-8 top-8 font-mono text-[10px] uppercase tracking-widest text-crt/80">SIM FEED · NO CAMERA ACCESSED</span>

            <AnimatePresence>
              {peek && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35 } }} transition={{ duration: 0.05 }} className="absolute inset-0 grid place-items-center bg-black">
                  <div className="static-noise absolute inset-0 opacity-30" />
                  <Face className="face-jitter h-[120%] contrast-150" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="glass flex flex-col rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.25em] text-crt/80"><span>Scan log</span><span>{phase}</span></div>
            <div className="min-h-[190px] flex-1 space-y-1.5 font-mono text-[12px] leading-relaxed" aria-live="polite">
              {lines.length === 0 && <p className="text-bone-mute">Awaiting input<span className="caret">_</span></p>}
              {lines.map((l) => <p key={l.text} className={l.warn ? "chroma font-semibold text-blood-glow" : "text-crt/80"}>› {l.text}</p>)}
            </div>
            {phase === "idle" && <button onClick={start} className="btn-primary mt-4 justify-center"><ScanLine size={16} /> Scan for anomalies</button>}
            {phase === "scanning" && <button disabled className="btn-ghost mt-4 justify-center opacity-60">Scanning…</button>}
            {phase === "result" && <button onClick={reset} className="btn-ghost mt-4 justify-center">Reset scanner</button>}
          </div>
        </div>
        <p className="mt-5 text-center font-mono text-[11px] text-bone-mute">Fiction. The scanner never touches your camera, microphone or screen.</p>
      </div>
    </section>
  );
}
