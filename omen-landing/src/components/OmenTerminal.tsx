import { useEffect, useRef, useState, type FormEvent } from "react";
import { useInView } from "framer-motion";
import { SectionHead } from "./Reveal";
import { playCue } from "../hooks/audio";

type Line = { who: "omen" | "you"; text: string };

function greeting(): string[] {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const h = d.getHours();
  const tail =
    h < 5 ? "Everyone in your house is asleep. Everyone except you."
    : h < 12 ? "Morning light will not help you."
    : h < 18 ? "Daylight is only a thin curtain."
    : "The dark started without you noticing.";
  return [`It is ${hh}:${mm}. ${tail}`, "I have been waiting.", "Why haven't you turned around to check the hallway?"];
}

const replies: [RegExp, string][] = [
  [/\b(hi|hello|hey)\b/i, "I know. I heard you the first time."],
  [/\b(who|what) (are|r) you\b/i, "I am the one who was already in the call."],
  [/\b(name)\b/i, "Names are for people who can be found."],
  [/\b(where)\b/i, "Closer than the door you did not lock."],
  [/\b(help|please|stop)\b/i, "Nobody is coming. They are in the call with me."],
  [/\b(scared|afraid|fear)\b/i, "Good. Your heart is louder than you think."],
  [/\b(real|fake|joke)\b/i, "Then why did you look behind you?"],
  [/\b(leave|exit|bye)\b/i, "You can. But I will still be in your next meeting."],
];
const fallback = [
  "Interesting. Say it again, quieter.",
  "I have written that down.",
  "Do not look at the corner of your screen.",
  "You type faster when you are afraid.",
];

function Typed({ text, instant, onDone }: { text: string; instant?: boolean; onDone: () => void }) {
  const [n, setN] = useState(instant ? text.length : 0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (instant) { done.current(); return; }
    const id = window.setInterval(() => {
      setN((v) => {
        if (v + 1 >= text.length) { clearInterval(id); window.setTimeout(() => done.current(), 700); }
        return v + 1;
      });
    }, 38);
    return () => clearInterval(id);
  }, [text, instant]);
  return <>{text.slice(0, n)}{n < text.length && <span className="caret">▌</span>}</>;
}

/** Deterministic, fully local "OMEN" terminal. Nothing is sent anywhere. */
export function OmenTerminal() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const [lines, setLines] = useState<Line[]>([]);
  const [shown, setShown] = useState(0);
  const [val, setVal] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const fb = useRef(0);

  useEffect(() => {
    if (inView && lines.length === 0) setLines(greeting().map((text) => ({ who: "omen", text })));
  }, [inView, lines.length]);
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight }); }, [lines, shown]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = val.trim().slice(0, 120);
    if (!q || shown < lines.length) return;
    const hit = replies.find(([re]) => re.test(q));
    const reply = hit ? hit[1] : fallback[fb.current++ % fallback.length];
    setLines((l) => [...l, { who: "you", text: q }, { who: "omen", text: reply }]);
    setVal("");
    playCue("whisper");
  };

  return (
    <section id="terminal" className="relative scroll-mt-24 py-28 md:py-36">
      <div className="container-x">
        <SectionHead eyebrow="It knows you're here" title={<>Talk to <span className="chroma italic text-blood-glow">it.</span></>} sub="OMEN reads only your clock, locally. Say something." />
        <div ref={ref} className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-crt/25 bg-black shadow-[0_0_60px_-24px_rgba(45,255,122,0.35)]">
          <div className="flex items-center gap-2 border-b border-crt/15 px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest text-crt/70">
            <span className="rec-dot h-1.5 w-1.5 rounded-full bg-crt" /> omen@room_404 — tty1
          </div>
          <div ref={scroller} className="crt-lines relative h-[320px] overflow-y-auto p-5 font-mono text-[14px] leading-relaxed" aria-live="polite">
            {lines.map((l, i) => {
              const past = i < shown;
              const cur = i === shown;
              if (!past && !cur) return null;
              return (
                <p key={i} className={`mb-3 ${l.who === "omen" ? "text-crt" : "text-bone-dim"}`}>
                  <span className={l.who === "omen" ? "text-blood-glow" : "text-bone-mute"}>{l.who === "omen" ? "OMEN › " : "you › "}</span>
                  {past ? l.text : <Typed text={l.text} instant={l.who === "you"} onDone={() => setShown((s) => s + 1)} />}
                </p>
              );
            })}
          </div>
          <form onSubmit={submit} className="flex items-center gap-2 border-t border-crt/15 px-5 py-3 font-mono text-[14px]">
            <span className="text-crt">›</span>
            <input value={val} onChange={(e) => setVal(e.target.value)} maxLength={120} aria-label="Message to OMEN" placeholder="type something…" className="w-full bg-transparent text-crt placeholder:text-crt/30 focus:outline-none" />
          </form>
        </div>
      </div>
    </section>
  );
}
