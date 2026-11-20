import { useEffect, useRef, useState, type FormEvent } from "react";
import { useInView } from "framer-motion";
import { SectionHead } from "./Reveal";
import { playCue } from "../hooks/audio";
import { HornedAltarSkull } from "./OssuarySkulls";
import { RealisticCobwebs } from "./RealisticCobwebs";

type Line = { who: "omen" | "you"; text: string };

function greeting(): string[] {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const h = d.getHours();
  const tail =
    h < 5
      ? "Everyone in your house is asleep. Everyone except you."
      : h < 12
      ? "Morning light will not help you in this palace."
      : h < 18
      ? "Daylight is only a thin curtain."
      : "The dark started without you noticing.";
  return [
    `It is ${hh}:${mm}. ${tail}`,
    "I have been waiting inside the palace crypt.",
    "Why haven't you turned around to check the hallway?",
  ];
}

const replies: [RegExp, string][] = [
  [/\b(hi|hello|hey)\b/i, "I know. I heard you the first time."],
  [/\b(who|what) (are|r) you\b/i, "I am the entity that was already inside this palace."],
  [/\b(name)\b/i, "Names are for people who can still escape."],
  [/\b(where)\b/i, "Closer than the door you thought you locked."],
  [/\b(help|please|stop)\b/i, "Nobody is coming. They are in the call with me."],
  [/\b(scared|afraid|fear)\b/i, "Good. Your heartbeat is louder than you think."],
  [/\b(real|fake|joke)\b/i, "Then why did you just check behind you?"],
  [/\b(leave|exit|bye)\b/i, "You can run. But I will still be in your next meeting."],
];
const fallback = [
  "Interesting. Speak it into your microphone, quieter.",
  "I have etched your words into the stone altar.",
  "Do not look at the top corners of your screen.",
  "Your fingers tremble when you type.",
];

function Typed({ text, instant, onDone }: { text: string; instant?: boolean; onDone: () => void }) {
  const [n, setN] = useState(instant ? text.length : 0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (instant) {
      done.current();
      return;
    }
    const id = window.setInterval(() => {
      setN((v) => {
        if (v + 1 >= text.length) {
          clearInterval(id);
          window.setTimeout(() => done.current(), 700);
        }
        return v + 1;
      });
    }, 38);
    return () => clearInterval(id);
  }, [text, instant]);
  return (
    <>
      {text.slice(0, n)}
      {n < text.length && <span className="caret">▌</span>}
    </>
  );
}

/** Deterministic, fully local "OMEN" terminal embedded in the palace crypt altar. */
export function OmenTerminal() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const [lines, setLines] = useState<Line[]>([]);
  const [shown, setShown] = useState(0);
  const [val, setVal] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const fb = useRef(0);

  useEffect(() => {
    if (inView && lines.length === 0)
      setLines(greeting().map((text) => ({ who: "omen", text })));
  }, [inView, lines.length]);
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [lines, shown]);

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
      <RealisticCobwebs position="top-left" opacity={0.65} />
      <RealisticCobwebs position="top-right" opacity={0.65} />

      <div className="container-x relative">
        <div className="mb-4 flex items-center justify-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-blood-glow">
            CHAPTER V // THE OCCULT CRYPT ALTAR
          </span>
        </div>

        <SectionHead
          eyebrow="The Crypt Grimoire"
          title={
            <>
              Commune with the <span className="chroma italic text-blood-glow">entity.</span>
            </>
          }
          sub="Deep within the palace basement stands a horned altar terminal. It knows you are reading this. Ask it anything."
        />

        {/* Horned Ram/Goat Skull Altar Crest */}
        <div className="mx-auto -mb-6 flex justify-center">
          <HornedAltarSkull className="z-10" />
        </div>

        <div
          ref={ref}
          className="relative z-10 mx-auto max-w-3xl overflow-hidden rounded-2xl border-2 border-[#3b121a] bg-[#050306] shadow-[0_0_80px_-20px_rgba(255,48,80,0.45)]"
        >
          <div className="flex items-center justify-between border-b border-blood-glow/20 bg-[#0d070b] px-5 py-3 font-mono text-[11px] uppercase tracking-widest text-blood-glow">
            <div className="flex items-center gap-2">
              <span className="rec-dot h-2 w-2 rounded-full bg-blood-glow" />
              omen@crypt_altar — grimoire_tty
            </div>
            <span className="text-[10px] text-bone-mute">SANCTUM 666</span>
          </div>

          <div
            ref={scroller}
            className="crt-lines relative h-[320px] overflow-y-auto p-6 font-mono text-[14px] leading-relaxed"
            aria-live="polite"
          >
            {lines.map((l, i) => {
              const past = i < shown;
              const cur = i === shown;
              if (!past && !cur) return null;
              return (
                <p key={i} className={`mb-3.5 ${l.who === "omen" ? "text-bone" : "text-bone-dim"}`}>
                  <span
                    className={
                      l.who === "omen" ? "text-blood-glow font-bold" : "text-amber-500/80"
                    }
                  >
                    {l.who === "omen" ? "OMEN › " : "you › "}
                  </span>
                  {past ? (
                    l.text
                  ) : (
                    <Typed
                      text={l.text}
                      instant={l.who === "you"}
                      onDone={() => setShown((s) => s + 1)}
                    />
                  )}
                </p>
              );
            })}
          </div>

          <form
            onSubmit={submit}
            className="flex items-center gap-2 border-t border-blood-glow/20 bg-[#0a0508] px-5 py-3.5 font-mono text-[14px]"
          >
            <span className="text-blood-glow font-bold">›</span>
            <input
              value={val}
              onChange={(e) => setVal(e.target.value)}
              maxLength={120}
              aria-label="Message to OMEN"
              placeholder="type into the dark…"
              className="w-full bg-transparent text-bone placeholder:text-bone-mute/40 focus:outline-none"
            />
          </form>
        </div>
      </div>
    </section>
  );
}
