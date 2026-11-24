import { useEffect, useRef, useState, type FormEvent } from "react";
import { SectionHead } from "./Reveal";
import { playCue } from "../hooks/audio";

type Line = { who: "omen" | "you"; text: string };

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

const quickSpontaneous = [
  "I hear you breathing.",
  "Do not look away from your screen.",
  "Look at the doorway behind your chair.",
  "I was already in your last video call.",
  "Your camera indicator flickered. Did you see it?",
  "Why are you hesitating?",
  "I am already in your audio feed.",
  "You cannot close this tab fast enough.",
];

const quickChips = [
  "Who are you?",
  "What do you want?",
  "Let me leave",
  "Are you watching me?",
];

function Typed({ text, instant, onDone }: { text: string; instant?: boolean; onDone: () => void }) {
  const [n, setN] = useState(instant ? text.length : 0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (instant) { done.current(); return; }
    const id = window.setInterval(() => {
      setN((v) => {
        if (v + 1 >= text.length) { clearInterval(id); window.setTimeout(() => done.current(), 120); }
        return v + 1;
      });
    }, 10);
    return () => clearInterval(id);
  }, [text, instant]);
  return <>{text.slice(0, n)}{n < text.length && <span className="text-[#ff334b] animate-pulse">▌</span>}</>;
}

/** Deterministic, fully local "OMEN" terminal. Nothing is sent anywhere. */
export function OmenTerminal() {
  const ref = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [shown, setShown] = useState(0);
  const [val, setVal] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const fb = useRef(0);
  const spontIdx = useRef(0);

  // Auto-scroll on new characters or lines
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" }); }, [lines, shown]);

  // Periodic quick spontaneous horror messages from OMEN only after conversation starts
  useEffect(() => {
    if (lines.length === 0 || shown < lines.length) return;
    const timer = window.setTimeout(() => {
      const msg = quickSpontaneous[spontIdx.current % quickSpontaneous.length];
      spontIdx.current++;
      setLines((l) => [...l.slice(-20), { who: "omen", text: msg }]);
      playCue("whisper");
    }, 5000);
    return () => clearTimeout(timer);
  }, [lines.length, shown]);

  const sendMessage = (text: string) => {
    const q = text.trim().slice(0, 120);
    if (!q) return;
    const hit = replies.find(([re]) => re.test(q));
    const reply = hit ? hit[1] : fallback[fb.current++ % fallback.length];
    setLines((l) => [...l.slice(-20), { who: "you", text: q }, { who: "omen", text: reply }]);
    setVal("");
    playCue("whisper");
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(val);
  };

  return (
    <section id="terminal" className="relative scroll-mt-24 py-14 md:py-18">
      <div className="container-x">
        <SectionHead eyebrow="It knows you're here" title={<>Talk to <span className="chroma italic text-blood-glow">OMEN.</span></>} />
        <div ref={ref} className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-[#8F1D2C]/40 bg-[#060608]/95 shadow-[0_0_60px_-20px_rgba(181,43,60,0.45)]">
          <div className="flex items-center justify-between border-b border-[#8F1D2C]/25 px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest text-[#B52B3C]">
            <div className="flex items-center gap-2">
              <span className="rec-dot h-1.5 w-1.5 rounded-full bg-[#ff122f] shadow-[0_0_8px_#ff122f]" /> omen@room_404 — tty1
            </div>
            <span className="text-[10px] text-[#ff334b]/80 tracking-wider animate-pulse">STREAM ACTIVE</span>
          </div>

          <div ref={scroller} className="relative h-[320px] overflow-y-auto p-5 font-mono text-[14px] leading-relaxed scrollbar-thin" aria-live="polite">
            {lines.length === 0 ? (
              <div className="flex h-full flex-col justify-start space-y-3">
                <div className="flex items-center gap-2.5 font-mono text-[13px] text-[#ff334b]">
                  <span className="text-[#8F1D2C] select-none">omen@room_404:~$</span>
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#ff122f] shadow-[0_0_10px_#ff122f] animate-pulse" />
                  <span className="text-[#B6AAA3]/50 italic text-xs select-none">Terminal ready · Type a message or click a prompt below…</span>
                </div>
              </div>
            ) : (
              lines.map((l, i) => {
                const past = i < shown;
                const cur = i === shown;
                if (!past && !cur) return null;
                return (
                  <p key={i} className={`mb-3 ${l.who === "omen" ? "text-[#E8DFD4]" : "text-[#B6AAA3]"}`}>
                    <span className={l.who === "omen" ? "text-[#ff334b] font-semibold tracking-wide" : "text-[#B6AAA3]/60"}>{l.who === "omen" ? "OMEN › " : "you › "}</span>
                    {past ? l.text : <Typed text={l.text} instant={l.who === "you"} onDone={() => setShown((s) => s + 1)} />}
                  </p>
                );
              })
            )}
          </div>

          {/* Quick Response Interactive Prompt Chips */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[#8F1D2C]/15 bg-[#0a0709] px-4 py-2 font-mono text-[11px]">
            <span className="text-[#8F1D2C] text-[10px] uppercase tracking-wider mr-1">Quick Prompts:</span>
            {quickChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                className="rounded-md border border-[#8F1D2C]/40 bg-[#160b0e] px-2.5 py-1 text-[#E8DFD4] transition hover:border-[#ff334b]/60 hover:bg-[#2b1016] hover:text-[#ff334b] active:scale-95"
              >
                {chip}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="flex items-center gap-2.5 border-t border-[#8F1D2C]/25 px-5 py-3 font-mono text-[14px]">
            <div className="flex items-center gap-1.5 shrink-0 text-[#ff334b]">
              <span>›</span>
              <span className="inline-block h-2 w-2 rounded-full bg-[#ff122f] shadow-[0_0_8px_#ff122f] animate-pulse" />
            </div>
            <input value={val} onChange={(e) => setVal(e.target.value)} maxLength={120} aria-label="Message to OMEN" placeholder="type something or select a quick prompt above…" className="w-full bg-transparent text-[#F5EFE6] placeholder:text-[#B6AAA3]/35 focus:outline-none" />
          </form>
        </div>
      </div>
    </section>
  );
}
