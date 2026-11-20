import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { Eye, Ghost, Hand, MessageSquare, Mic, MonitorUp, PhoneOff, RotateCcw, Radio, Siren, Skull, Video, Waves, Zap } from "lucide-react";
import { SectionHead } from "./Reveal";
import { Face } from "./Face";
import { ShadowFigure } from "./ShadowFigure";
import { RealisticCobwebs } from "./RealisticCobwebs";
import { playCue } from "../hooks/audio";
import { jumpscaresAllowed } from "../hooks/fx";

type Msg = { id: number; from: string; text: string; omen?: boolean };
type ArjunPhase = "live" | "static" | "chair";

function Person({ hue, dark = false }: { hue: number; dark?: boolean }) {
  const l = dark ? 1 : 0;
  return (
    <svg viewBox="0 0 160 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <rect width="160" height="100" fill={`hsl(${hue} 20% ${l ? 4 : 9}%)`} />
      <circle cx="80" cy="46" r="15" fill={`hsl(${hue} 12% ${l ? 8 : 24}%)`} />
      <path d="M40 100C42 74 60 66 80 66C100 66 118 74 120 100Z" fill={`hsl(${hue} 12% ${l ? 7 : 19}%)`} />
    </svg>
  );
}

function Chair() {
  return (
    <div className="absolute inset-0 grid place-items-end justify-center bg-[#050507]">
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 90%, rgba(120,110,95,0.25), transparent 70%)" }} />
      <svg viewBox="0 0 80 90" className="rocking mb-1 h-[78%]" aria-hidden>
        <rect x="22" y="8" width="36" height="42" rx="3" fill="#15130f" stroke="#2c2820" />
        <rect x="18" y="50" width="44" height="9" rx="2" fill="#1b1812" stroke="#2c2820" />
        <rect x="22" y="59" width="4" height="28" fill="#15130f" />
        <rect x="54" y="59" width="4" height="28" fill="#15130f" />
      </svg>
    </div>
  );
}

type Kind = "host" | "target" | "arjun";
function Tile({ kind, name, glitch, shadow, dim, breach, arjun, speaking }: {
  kind: Kind; name: string; glitch: boolean; shadow: boolean; dim: boolean; breach: boolean; arjun: ArjunPhase; speaking?: boolean;
}) {
  const showStatic = breach || (kind === "arjun" && arjun === "static");
  return (
    <div className="relative aspect-video overflow-hidden rounded-xl border border-white/[0.07] bg-ink-900">
      <div className={`absolute inset-0 transition-[filter] duration-700 ${dim ? "brightness-[0.4] saturate-50" : ""}`}>
        {kind === "arjun" && arjun === "chair" && !breach ? <Chair /> : <Person hue={kind === "host" ? 215 : kind === "target" ? 28 : 150} />}
        {kind === "host" && (
          <div className="flicker absolute left-0 top-1/4 h-1/2 w-1/3" style={{ background: "radial-gradient(ellipse at 0% 50%, rgba(150,190,255,0.28), transparent 70%)" }} />
        )}
        {kind === "target" && (
          <svg viewBox="0 0 160 100" className="wall-shadow absolute inset-0 h-full w-full mix-blend-multiply" preserveAspectRatio="xMidYMax slice" aria-hidden>
            <circle cx="122" cy="38" r="18" fill="#000" />
            <path d="M92 100C96 66 108 58 122 58C140 58 150 66 154 100Z" fill="#000" />
          </svg>
        )}
        {glitch && (
          <>
            <div className="glitch-layer-r absolute inset-0"><Person hue={28} /></div>
            <div className="glitch-layer-b absolute inset-0"><Person hue={28} /></div>
            <div className="scanlines absolute inset-0 opacity-80" />
          </>
        )}
      </div>
      {showStatic && <div className={`static-noise absolute inset-0 ${breach ? "opacity-70" : "opacity-60"}`} />}
      {breach && <div className="absolute inset-0 bg-blood-glow/35 mix-blend-multiply" />}
      <AnimatePresence>
        {shadow && (
          <motion.div
            key="shadow"
            initial={{ x: "-30%", opacity: 0 }}
            animate={{ x: "390%", opacity: [0, 0.95, 0.95, 0.95, 0] }}
            transition={{ duration: 3.6, ease: "linear" }}
            className="pointer-events-none absolute -bottom-1 left-0 h-[112%] w-[26%]"
          >
            <ShadowFigure className="h-full w-full" />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-black/60 px-2 py-0.5 text-[10.5px] backdrop-blur">
        {speaking && !breach && <span className="h-1.5 w-1.5 rounded-full bg-live" />}
        {breach ? "▒▒▒▒▒▒" : name}
      </div>
      {speaking && !breach && <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-live/50" />}
    </div>
  );
}

function OmenTile({ breach }: { breach: boolean }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      className="relative aspect-video overflow-hidden rounded-xl border border-blood-glow/50 bg-black shadow-[0_0_40px_-8px_rgba(255,48,80,0.5)]"
    >
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 100%, rgba(120,8,22,0.6), #000 72%)" }} />
      <motion.div className="face-jitter absolute inset-0 grid place-items-center" animate={{ opacity: breach ? [0.9, 1] : [0.0, 0.7, 0.05, 0.5, 0.0] }} transition={{ duration: breach ? 0.3 : 7, repeat: breach ? 0 : Infinity }}>
        <Face className="h-[130%] -translate-y-2 contrast-150" />
      </motion.div>
      <div className="static-noise absolute inset-0 opacity-30" />
      <div className="scanlines absolute inset-0 opacity-70" />
      <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-black/80 px-2 py-0.5 text-[10.5px] text-blood-glow"><Eye size={11} /> OMEN</div>
      <div className="absolute right-2 top-2 font-mono text-[9px] uppercase tracking-widest text-blood-glow/80">[null, null]</div>
    </motion.div>
  );
}

export function Simulator() {
  const [glitch, setGlitch] = useState(false);
  const [omen, setOmen] = useState(false);
  const [shadow, setShadow] = useState(false);
  const [possessed, setPossessed] = useState(false);
  const [breach, setBreach] = useState(false);
  const [scare, setScare] = useState(false);
  const [typing, setTyping] = useState(false);
  const [arjun, setArjun] = useState<ArjunPhase>("live");
  const [log, setLog] = useState<string[]>(["Session idle. Eligible targets: 2"]);
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 1, from: "Arjun", text: "can you guys hear me?" },
    { id: 2, from: "Harshita", text: "loud and clear lol" },
  ]);
  const timers = useRef<number[]>([]);
  const idc = useRef(10);
  const chatRef = useRef<HTMLDivElement>(null);

  const later = useCallback((fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); }, []);
  const note = (s: string) => setLog((l) => [s, ...l].slice(0, 4));
  const say = useCallback((text: string) => setMsgs((m) => [...m, { id: idc.current++, from: "OMEN", text, omen: true }].slice(-30)), []);

  useEffect(() => { chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: "smooth" }); }, [msgs, typing]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Arjun's feed misbehaves on its own: live → static → empty rocking chair → live
  useEffect(() => {
    const seq: [ArjunPhase, number][] = [["live", 6500], ["static", 1500], ["chair", 5000]];
    let i = 0;
    let t = 0;
    const step = () => { setArjun(seq[i][0]); t = window.setTimeout(() => { i = (i + 1) % seq.length; step(); }, seq[i][1]); };
    step();
    return () => clearTimeout(t);
  }, []);

  const active = glitch || omen || shadow || possessed || breach;

  const release = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setGlitch(false); setOmen(false); setShadow(false); setPossessed(false); setBreach(false); setScare(false); setTyping(false);
    playCue("release");
    setLog((l) => ["Purged. All effects cleared. Meeting restored.", ...l].slice(0, 4));
  }, []);

  // Esc always purges
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") release(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [release]);

  const triggerGlitch = () => { setGlitch(true); playCue("static"); note("Signal corruption → Harshita"); later(() => setGlitch(false), 1300); };
  const triggerShadow = () => { setShadow(true); playCue("steps"); note("Shadow apparition → Harshita"); later(() => setShadow(false), 3500); };
  const triggerPossess = () => { setPossessed(true); playCue("static"); note("Screen possession → Harshita"); later(() => playCue("sting"), 900); later(() => setPossessed(false), 2800); };
  const summon = () => {
    if (omen) return;
    setOmen(true); playCue("breath"); note("OMEN summoned. Phantom participant joined.");
    later(() => setTyping(true), 1800);
    later(() => { setTyping(false); say("I have been here the whole time."); }, 4200);
  };

  // ── FULL POSSESSION: bounded, one-shot sequence; auto-restores after 14s ──
  const fullPossession = () => {
    release();
    note("▲ FULL POSSESSION → Harshita");
    setBreach(true); setOmen(true); playCue("static");
    later(() => {
      playCue("screech");
      if (jumpscaresAllowed()) { setScare(true); later(() => setScare(false), 1500); }
    }, 700);
    later(() => playCue("breath"), 2300);
    ["I AM IN YOUR ROOM.", "I AM IN YOUR ROOM.", "I AM IN YOUR ROOM.", "LOOK UP.", "I AM IN YOUR ROOM."].forEach((s, i) => later(() => say(s), 1300 + i * 900));
    later(() => playCue("knock"), 6500);
    later(release, 14000);
  };

  const controls: { label: string; icon: typeof Zap; fn: () => void }[] = [
    { label: "Summon OMEN", icon: Ghost, fn: summon },
    { label: "Signal corruption", icon: Zap, fn: triggerGlitch },
    { label: "Shadow apparition", icon: Radio, fn: triggerShadow },
    { label: "Screen possession", icon: Skull, fn: triggerPossess },
    { label: "Whisper", icon: Waves, fn: () => { playCue("whisper"); note("Whisper → Harshita"); } },
  ];

  return (
    <section id="simulator" className="relative scroll-mt-24 py-28 md:py-40">
      <RealisticCobwebs position="top-right" opacity={0.6} />
      <RealisticCobwebs position="bottom-left" opacity={0.5} />

      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/3 h-[600px] bg-[radial-gradient(ellipse_at_center,rgba(211,18,47,0.18),transparent_65%)]" />

      <div className="container-x relative">
        <div className="mb-8 flex items-center justify-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-blood-glow">
            CHAPTER II // THE WHISPERING CORRIDOR
          </span>
        </div>

        <SectionHead
          eyebrow="Interactive Possession Simulator"
          title={<>The Witch in the <span className="chroma italic text-blood-glow">Wardrobe.</span></>}
          sub="As you walk through the long hallway, an ancient wardrobe looms in the dark. Test the Director console to control the haunting. Turn sound on. Press Esc at any time to purge."
        />

        {/* The Wardrobe Witch Showcase Banner */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="mx-auto mb-8 max-w-4xl overflow-hidden rounded-2xl border border-blood-glow/30 bg-black/80 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.9)]"
        >
          <div className="grid items-center gap-6 md:grid-cols-[220px_1fr]">
            <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-white/10">
              <img
                src="/palace/witch-wardrobe.jpg"
                alt="The Wardrobe Witch"
                className="h-full w-full object-cover filter contrast-125 brightness-90 hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <span className="absolute bottom-2 left-2 font-mono text-[10px] uppercase tracking-wider text-blood-glow">
                PERCHED // WARDROBE
              </span>
            </div>
            <div className="space-y-3 text-left">
              <div className="font-mono text-xs uppercase tracking-[0.2em] text-bone-mute">
                Entity Manifestation · Case 404
              </div>
              <h3 className="font-serif text-2xl text-bone">
                "She waits atop the heavy oak, watching the meeting unfold."
              </h3>
              <p className="font-sans text-sm text-bone-dim leading-relaxed">
                In OMEN, the director triggers environmental disruptions: sound desyncs, flickering feeds, and shadowy figures crossing the camera. Use the private console below to test each live paranormal effect.
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 60, rotateX: 8 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformPerspective: 1600 }}
          className="grid gap-4 lg:grid-cols-[1fr_300px]"
        >
          <div className={`glass relative overflow-hidden rounded-2xl p-3 shadow-[0_60px_120px_-40px_rgba(0,0,0,1)] transition-[border-color,box-shadow] duration-700 md:p-4 ${breach ? "!border-blood-glow/60 shadow-[0_0_80px_-10px_rgba(255,48,80,0.45)]" : ""}`}>
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className="flex gap-1.5" aria-hidden><i className="h-2.5 w-2.5 rounded-full bg-white/10" /><i className="h-2.5 w-2.5 rounded-full bg-white/10" /><i className="h-2.5 w-2.5 rounded-full bg-white/10" /></span>
                <span className="ml-2 font-mono text-[11px] text-bone-mute">omen.app/m/k7q-x4mz-9ht</span>
              </div>
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-bone-dim"><span className={`h-1.5 w-1.5 rounded-full ${breach ? "rec-dot bg-blood-glow" : "bg-live"}`} /> 12:41</span>
            </div>

            <div className="grid gap-4 md:grid-cols-[1fr_190px]">
              <div className={`grid grid-cols-2 gap-2.5 transition duration-700 ${possessed ? "scale-[0.985]" : ""}`}>
                <Tile kind="host" name="Vicky (host)" glitch={false} shadow={false} dim={possessed} breach={breach} arjun={arjun} />
                <Tile kind="target" name="Harshita" speaking glitch={glitch} shadow={shadow} dim={possessed} breach={breach} arjun={arjun} />
                <Tile kind="arjun" name="Arjun" glitch={false} shadow={false} dim={possessed} breach={breach} arjun={arjun} />
                <AnimatePresence mode="popLayout">
                  {omen ? <OmenTile key="omen" breach={breach} /> : <div key="slot" className="aspect-video rounded-xl border border-dashed border-white/[0.06]" />}
                </AnimatePresence>
              </div>

              <div className="flex min-h-[200px] flex-col rounded-xl border border-white/[0.06] bg-black/30 p-2.5">
                <div className="mb-2 flex items-center gap-1.5 text-[11px] text-bone-mute"><MessageSquare size={12} /> Chat</div>
                <div ref={chatRef} className="flex-1 space-y-2 overflow-y-auto text-[12px]" style={{ maxHeight: 210 }}>
                  {msgs.map((m) => (
                    <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                      <div className={m.omen ? "font-mono text-[10px] uppercase tracking-widest text-blood-glow" : "text-[10.5px] text-bone-mute"}>{m.from}</div>
                      <div className={m.omen ? "chroma font-serif text-[15px] italic text-bone" : "text-bone-dim"}>{m.text}</div>
                    </motion.div>
                  ))}
                  {typing && <div className="font-serif text-[13px] italic text-blood-glow/80">OMEN is typing…</div>}
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-center gap-2" aria-hidden>
              {[Mic, Video, MonitorUp, Hand].map((I, i) => <span key={i} className="grid h-9 w-9 place-items-center rounded-full bg-white/[0.06] text-bone-dim"><I size={15} /></span>)}
              <span className="grid h-9 w-12 place-items-center rounded-full bg-blood-glow/90 text-white"><PhoneOff size={15} /></span>
            </div>

            <AnimatePresence>
              {possessed && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }} className="pointer-events-none absolute inset-0 grid place-items-center bg-black/70">
                  <div className="scanlines absolute inset-0 opacity-60" />
                  <svg width="84" height="84" viewBox="0 0 84 84" fill="none" stroke="#ff3050" strokeWidth="1.2"><circle cx="42" cy="42" r="30" /><circle cx="42" cy="42" r="12" /><path d="M42 6v22M42 56v22M6 42h22M56 42h22" /></svg>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <aside aria-label="Director console (simulation)" className={`glass rounded-2xl p-4 transition-colors duration-700 ${active ? "!border-blood-glow/40" : ""}`}>
            <div className="mb-4 flex items-center justify-between">
              <span className="eyebrow !text-blood-glow">Director console</span>
              <span className="font-mono text-[10px] text-bone-mute">PRIVATE</span>
            </div>
            <div className="space-y-2">
              {controls.map(({ label, icon: I, fn }) => (
                <button key={label} onClick={fn} className="group flex w-full items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2.5 text-left text-[13px] text-bone-dim transition hover:border-white/20 hover:text-bone active:scale-[0.98]">
                  <span className="flex items-center gap-2.5"><I size={14} />{label}</span>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-bone-mute group-hover:text-bone-dim">fire</span>
                </button>
              ))}
              <button onClick={fullPossession} className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-lg border border-blood-glow/70 bg-blood/40 px-3 py-3 text-[13px] font-medium tracking-wide text-bone shadow-[0_0_30px_-6px_rgba(255,48,80,0.7)] transition hover:bg-blood/70 active:scale-[0.98]">
                <Siren size={15} className="rec-dot" /> TRIGGER FULL POSSESSION
              </button>
              <button onClick={release} className={`mt-1 flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-[13px] transition active:scale-[0.98] ${active ? "border-live/60 bg-live/20 text-live" : "border-live/25 bg-live/5 text-live/80"} hover:bg-live/25`}>
                <RotateCcw size={14} /> Emergency purge · restore
              </button>
            </div>
            <div className="mt-4 rounded-lg bg-black/50 p-3 font-mono text-[10.5px] leading-relaxed text-bone-mute" aria-live="polite">
              {log.map((l, i) => <div key={i} className={i === 0 ? "text-bone-dim" : ""}>{i === 0 ? "› " : "  "}{l}</div>)}
            </div>
          </aside>
        </motion.div>

        <p className="mt-5 text-center font-mono text-[11px] text-bone-mute">Simulation · participants are fictional · effects run locally in your browser only</p>
      </div>

      {/* Full-screen manifestation: one fade-in, one hold, one fade-out. Click or Esc dismisses. */}
      <AnimatePresence>
        {scare && (
          <motion.div
            role="presentation"
            onClick={() => setScare(false)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.6 } }}
            transition={{ duration: 0.06 }}
            className="fixed inset-0 z-[95] grid cursor-pointer place-items-center bg-black"
          >
            <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, rgba(211,18,47,0.45), #000 72%)" }} />
            <div aria-hidden className="static-noise absolute inset-0 opacity-30" />
            <motion.div initial={{ scale: 0.7 }} animate={{ scale: 1.25 }} transition={{ duration: 1.5, ease: "easeIn" }} className="face-jitter relative h-[88vh] w-[88vw]">
              <Face className="h-full w-full contrast-150" />
            </motion.div>
            <span className="absolute bottom-6 font-mono text-[10px] uppercase tracking-[0.3em] text-bone-mute">Click or press Esc to dismiss</span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
